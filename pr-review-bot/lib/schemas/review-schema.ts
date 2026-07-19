import { z } from "zod";

export const reviewSchema = z.object({
  summary: z.string(),

  positives: z.array(z.string()),

  issues: z.array(z.string()),

  security: z.array(z.string()),

  performance: z.array(z.string()),

  suggestions: z.array(z.string()),

  recommendation: z.enum([
    "Approve",
    "Approve with Suggestions",
    "Request Changes",
  ]),
});

export type Review = z.infer<typeof reviewSchema>;