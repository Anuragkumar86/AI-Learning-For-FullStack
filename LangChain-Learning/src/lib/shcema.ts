import { z } from "zod";

export const codeReviewSchema = z.object({
  issues: z
    .array(z.string())
    .describe("Specific problems found in the diff — bugs, security issues, bad practices"),
  suggestions: z
    .array(z.string())
    .describe("Concrete improvements the author could make"),
  score: z
    .number()
    .min(0)
    .max(10)
    .describe("Overall code quality score for this diff, 0 = very poor, 10 = excellent"),

    summary: z.string().describe("over")
});

// TypeScript now knows the exact shape of a valid review, inferred from the schema:
export type CodeReview = z.infer<typeof codeReviewSchema>;
// type CodeReview = { issues: string[]; suggestions: string[]; score: number; summary: string }