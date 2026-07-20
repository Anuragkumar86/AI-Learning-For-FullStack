import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { Octokit } from "octokit";
import { startActiveObservation, propagateAttributes } from "@langfuse/tracing";
import { flushLangfuse } from "@/lib/observability";
import { reviewCode } from "@/lib/review";
import { formatReview } from "@/lib/formatter";
import { connectDB } from "@/lib/mongodb";
import { ReviewModel } from "@/lib/models/Review";

const WEBHOOK_SECRET = process.env.GITHUB_WEBHOOK_SECRET!;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN!;
const octokit = new Octokit({ auth: GITHUB_TOKEN });

function verifySignature(rawBody: string, signatureHeader: string | null): boolean {
  if (!signatureHeader) return false;

  const expectedSignature =
    "sha256=" +
    crypto.createHmac("sha256", WEBHOOK_SECRET).update(rawBody).digest("hex");

  const expected = Buffer.from(expectedSignature, "utf8");
  const received = Buffer.from(signatureHeader, "utf8");

  if (expected.length !== received.length) return false;
  return crypto.timingSafeEqual(expected, received);
}

export async function POST(request: NextRequest) {
  return startActiveObservation(
    "github-pr-webhook",
    async (trace) => {
      try {
        const event = request.headers.get("x-github-event");
        const delivery = request.headers.get("x-github-delivery");
        const signature = request.headers.get("x-hub-signature-256");
        const rawBody = await request.text();

        if (!verifySignature(rawBody, signature)) {
          trace.update({
            input: { event, delivery },
            output: { error: "Invalid signature" },
          });
          return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
        }

        const payload = JSON.parse(rawBody);

        if (payload.action !== "opened" && payload.action !== "synchronize") {
          trace.update({
            input: { event, delivery, action: payload.action },
            output: { skipped: true },
          });
          return NextResponse.json({ skipped: true });
        }

        const owner = payload.repository.owner.login;
        const repo = payload.repository.name;
        const pull_number = payload.pull_request.number;

        return await propagateAttributes(
          {
            traceName: "github-pr-review",
            userId: payload.pull_request.user.login,
            sessionId: `${owner}/${repo}#${pull_number}`,
            tags: ["github", "pull-request", "pr-review-bot"],
            metadata: {
              event,
              delivery,
              owner,
              repo,
              pullNumber: pull_number,
              action: payload.action,
            },
          },
          async () => {
            const diff = await startActiveObservation("fetch-pr-diff", async (span) => {
              const { data } = await octokit.rest.pulls.get({
                owner,
                repo,
                pull_number,
                mediaType: { format: "diff" },
              });

              span.update({
                input: { owner, repo, pull_number },
                output: { diffLength: String(data).length },
              });

              return String(data);
            });

            const aiReview = await reviewCode(diff);
            const reviewMarkdown = formatReview(aiReview);

            const commentResponse = await startActiveObservation(
              "post-github-comment",
              async (span) => {
                const response = await octokit.rest.issues.createComment({
                  owner,
                  repo,
                  issue_number: pull_number,
                  body: reviewMarkdown,
                });

                span.update({
                  input: { owner, repo, pull_number },
                  output: { url: response.data.html_url },
                });

                return response;
              }
            );

            await startActiveObservation("save-review-mongodb", async (span) => {
              await connectDB();

              const savedReview = await ReviewModel.findOneAndUpdate(
                { owner, repo, pullNumber: pull_number },
                {
                  owner,
                  repo,
                  pullNumber: pull_number,
                  title: payload.pull_request.title,
                  author: payload.pull_request.user.login,
                  action: payload.action,
                  event,
                  deliveryId: delivery,
                  diff,
                  review: aiReview,
                  githubCommentUrl: commentResponse.data.html_url,
                },
                {
                  upsert: true,
                  new: true,
                  setDefaultsOnInsert: true,
                }
              );

              span.update({
                input: { owner, repo, pull_number },
                output: { reviewId: String(savedReview._id) },
              });
            });

            trace.update({
              input: { owner, repo, pull_number, event, delivery },
              output: {
                recommendation: aiReview.recommendation,
                githubCommentUrl: commentResponse.data.html_url,
              },
            });

            return NextResponse.json({ received: true });
          }
        );
      } finally {
        await flushLangfuse();
      }
    }
  );
}