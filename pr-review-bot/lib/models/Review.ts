import mongoose, { Schema, models, model } from "mongoose";

const AIReviewSchema = new Schema(
  {
    summary: { type: String, required: true },
    positives: { type: [String], default: [] },
    issues: { type: [String], default: [] },
    security: { type: [String], default: [] },
    performance: { type: [String], default: [] },
    suggestions: { type: [String], default: [] },
    recommendation: {
      type: String,
      enum: ["Approve", "Approve with Suggestions", "Request Changes"],
      required: true,
    },
  },
  { _id: false }
);

const ReviewSchema = new Schema(
  {
    owner: { type: String, required: true },
    repo: { type: String, required: true },
    pullNumber: { type: Number, required: true },
    title: { type: String, required: true },
    author: { type: String, required: true },
    action: { type: String, required: true },
    event: { type: String, required: true },
    deliveryId: { type: String, required: true },
    diff: { type: String, required: true },
    review: { type: AIReviewSchema, required: true },
    githubCommentUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

// Prevent duplicate records for the same PR in the same repo.
ReviewSchema.index({ owner: 1, repo: 1, pullNumber: 1 }, { unique: true });

export const ReviewModel = models.Review || model("Review", ReviewSchema);
