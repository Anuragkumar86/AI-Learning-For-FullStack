// File: app/api/research/route.ts
import { google } from "@ai-sdk/google";
import { streamText, stepCountIs } from "ai";

import {
  searchWebTool,
  getPageContentTool,
  createSaveResearchTool,
} from "@/lib/tools";
import { RESEARCH_SYSTEM_PROMPT } from "@/lib/agent/research-system-prompt";
import {
  completeResearchSession,
  failResearchSession,
  getOrCreateResearchSession,
  saveResearchCheckpoint,
  saveResearchTranscript,
} from "@/lib/research-session";

export const runtime = "nodejs";

type ResearchRequestBody = {
  sessionId?: string;
  topic: string;
  prompt: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ResearchRequestBody;

    if (!body.topic?.trim() || !body.prompt?.trim()) {
      return Response.json(
        { error: "topic and prompt are required" },
        { status: 400 }
      );
    }

    const session = await getOrCreateResearchSession({
      sessionId: body.sessionId,
      topic: body.topic.trim(),
      prompt: body.prompt.trim(),
    });

    const result = streamText({
      model: google("gemini-2.5-flash"),
      system: RESEARCH_SYSTEM_PROMPT,
      prompt: body.prompt.trim(),
      tools: {
        searchWeb: searchWebTool,
        getPageContent: getPageContentTool,
        saveResearch: createSaveResearchTool(session.id),
      },
      stopWhen: stepCountIs(8),

      onStepFinish: async ({ stepNumber, finishReason, usage }) => {
        // Save a lightweight checkpoint every 3 steps.
        // The latest AI SDK step callback does NOT provide the full messages array here.
        if ((stepNumber + 1) % 3 !== 0) return;

        try {
          await saveResearchCheckpoint({
            sessionId: session.id,
            stepNumber: stepNumber + 1,
            checkpoint: {
              type: "step-checkpoint",
              stepNumber: stepNumber + 1,
              finishReason,
              usage,
              savedAt: new Date().toISOString(),
            },
          });
        } catch (error) {
          console.error("Checkpoint save failed:", error);
        }
      },

      onError({ error }) {
        void (async () => {
          try {
            await failResearchSession({
              sessionId: session.id,
              reason:
                error instanceof Error
                  ? error.message
                  : "Unknown agent error",
            });
          } catch (dbError) {
            console.error("Failed to mark session as failed:", dbError);
          }
        })();
      },

      onFinish: async ({ text, usage }) => {
        try {
          await completeResearchSession({
            sessionId: session.id,
            finalAnswer: text,
            totalTokens: usage.totalTokens,
          });

          await saveResearchTranscript({
            sessionId: session.id,
            topic: body.topic,
            prompt: body.prompt,
            finalAnswer: text,
          });
        } catch (error) {
          console.error("Final save failed:", error);
        }
      },
    });

    return result.toUIMessageStreamResponse({
      getErrorMessage(error) {
        console.error("============= AGENT ERROR =============");
        console.error(error);
        console.error("=======================================");

        if (error instanceof Error) {
          return error.message;
        }

        return JSON.stringify(error);
      },
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Unknown server error" },
      { status: 500 }
    );
  }
}