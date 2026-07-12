// File: lib/tools/save-research.ts
import { tool } from "ai";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export async function saveResearch(params: {
  sessionId: string;
  topic: string;
  findings: string;
}) {
  const { sessionId, topic, findings } = params;

  return prisma.researchNote.create({
    data: {
      sessionId,
      topic,
      findings: {
        summary: findings,
      },
    },
  });
}

export function createSaveResearchTool(sessionId: string) {
  return tool({
    description: "Save the final synthesized research findings into PostgreSQL.",
    inputSchema: z.object({
      topic: z.string().min(1).describe("Research topic"),
      findings: z.string().min(1).describe("Final synthesized research summary"),
    }),
    execute: async ({ topic, findings }) => {
      return saveResearch({
        sessionId,
        topic,
        findings,
      });
    },
  });
}