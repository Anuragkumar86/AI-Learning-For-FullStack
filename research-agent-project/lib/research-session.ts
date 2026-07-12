// File: lib/research-session.ts
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/app/generated/prisma/client";

export async function getOrCreateResearchSession(params: {
  sessionId?: string;
  topic: string;
  prompt: string;
}) {
  const { sessionId, topic, prompt } = params;

  if (sessionId) {
    const existing = await prisma.researchSession.findUnique({
      where: { id: sessionId },
    });

    if (existing) {
      return existing;
    }
  }

  return prisma.researchSession.create({
    data: {
      topic,
      title: topic,
      userPrompt: prompt,
      status: "ACTIVE",
    },
  });
}

export async function saveResearchCheckpoint(params: {
  sessionId: string;
  stepNumber: number;
  checkpoint: Prisma.InputJsonValue;
}) {
  const { sessionId, stepNumber, checkpoint } = params;

  return prisma.researchCheckpoint.create({
    data: {
      sessionId,
      stepNumber,
      messages: checkpoint,
    },
  });
}

export async function completeResearchSession(params: {
  sessionId: string;
  finalAnswer: string;
  totalTokens?: number | null;
}) {
  const { sessionId, finalAnswer, totalTokens } = params;

  return prisma.researchSession.update({
    where: { id: sessionId },
    data: {
      status: "COMPLETED",
      finalAnswer,
      totalTokens: totalTokens ?? null,
    },
  });
}

export async function failResearchSession(params: {
  sessionId: string;
  reason: string;
}) {
  const { sessionId, reason } = params;

  return prisma.researchSession.update({
    where: { id: sessionId },
    data: {
      status: "FAILED",
      finalAnswer: reason,
    },
  });
}

export async function saveResearchTranscript(params: {
  sessionId: string;
  topic: string;
  prompt: string;
  finalAnswer: string;
}) {
  const { sessionId, topic, prompt, finalAnswer } = params;

  return prisma.$transaction([
    prisma.researchMessage.create({
      data: {
        sessionId,
        role: "USER",
        content: { text: prompt },
        stepNumber: 0,
      },
    }),
    prisma.researchMessage.create({
      data: {
        sessionId,
        role: "ASSISTANT",
        content: { text: finalAnswer },
      },
    }),
    prisma.researchNote.create({
      data: {
        sessionId,
        topic,
        findings: {
          summary: finalAnswer,
        },
      },
    }),
  ]);
}