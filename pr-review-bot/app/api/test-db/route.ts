import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { ReviewModel } from "@/lib/models/Review";

export async function GET() {
  await connectDB();

  const doc = await ReviewModel.create({
    owner: "test-owner",
    repo: "test-repo",
    pullNumber: 1,
    title: "Test PR",
    author: "Anurag",
    action: "opened",
    event: "pull_request",
    deliveryId: "manual-test",
    diff: "diff --git a/test.ts b/test.ts",
    review: {
      summary: "Test summary",
      positives: ["Test positive"],
      issues: [],
      security: [],
      performance: [],
      suggestions: ["Test suggestion"],
      recommendation: "Approve",
    },
    githubCommentUrl: "https://github.com/test/comment",
  });

  return NextResponse.json({
    message: "MongoDB save successful",
    id: doc._id,
  });
}