import { z } from "zod";

export const queryAnalysisSchema = z.object({
  canonicalTopic: z.string().min(1),
  intent: z.enum([
    "definition",
    "comparison",
    "how_to",
    "troubleshooting",
    "recommendation",
    "other",
  ]),
  entities: z.array(z.string()).default([]),
  normalizedQuery: z.string().min(1),
  cacheable: z.boolean(),
  confidence: z.number().min(0).max(1),
});

export type QueryAnalysis = z.infer<typeof queryAnalysisSchema>;