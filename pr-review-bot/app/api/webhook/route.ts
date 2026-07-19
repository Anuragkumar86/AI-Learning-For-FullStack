import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { Octokit } from "octokit";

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
  console.log("Webhook route hit");

  const event = request.headers.get("x-github-event");
  const delivery = request.headers.get("x-github-delivery");
  const signature = request.headers.get("x-hub-signature-256");

  console.log("Headers received:", {
    event,
    delivery,
    hasSignature: !!signature,
  });

  const rawBody = await request.text();
  console.log("Raw body length:", rawBody.length);
  console.log("Raw body preview:", rawBody.slice(0, 300));

  if (!verifySignature(rawBody, signature)) {
    console.log("Signature verification failed");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  console.log("Signature verified successfully");

  const payload = JSON.parse(rawBody);
  console.log("Parsed payload action:", payload.action);

  if (payload.action !== "opened" && payload.action !== "synchronize") {
    console.log("Skipped action:", payload.action);
    return NextResponse.json({ skipped: true });
  }

  const owner = payload.repository.owner.login;
  const repo = payload.repository.name;
  const pull_number = payload.pull_request.number;

  console.log("Fetching diff for:", { owner, repo, pull_number });

  const { data: diff } = await octokit.rest.pulls.get({
    owner,
    repo,
    pull_number,
    mediaType: { format: "diff" },
  });

  console.log("Diff received. Type:", typeof diff);
  console.log("Diff preview:", String(diff).slice(0, 500));

  console.log("Posting comment...");
  const commentResponse = await octokit.rest.issues.createComment({
    owner,
    repo,
    issue_number: pull_number,
    body: "Debug comment: webhook + diff fetch worked.",
  });

  console.log("Comment created:", commentResponse.data.html_url);

  return NextResponse.json({ received: true });
}