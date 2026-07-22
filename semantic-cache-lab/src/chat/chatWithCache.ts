import { ChatGoogle } from "@langchain/google";
import "dotenv/config";
import { analyzeQuery } from "../analysis/analyzeQuery";
import { getCachedResponse, setCachedResponse } from "../cache/semanticCache";

const answerModel = new ChatGoogle({
  model: "gemini-3.5-flash",
  temperature: 0.2,
  apiKey: process.env.GOOGLE_API_KEY!,
});

type ChatResult = {
  answer: string;
  cacheHit: boolean;
  hitType?: "exact" | "semantic";
  similarity?: number;
  analysis?: {
    canonicalTopic: string;
    intent: string;
    entities: string[];
    normalizedQuery: string;
    confidence: number;
    cacheable: boolean;
  };
};

function normalizeMessageContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          return String((part as { text?: string }).text ?? "");
        }
        return "";
      })
      .join("");
  }
  return String(content ?? "");
}

export async function chatWithCache(question: string): Promise<ChatResult> {
  const analysis = await analyzeQuery(question);

  const cached = await getCachedResponse(question, analysis);

  if (cached) {
    console.log("[cache HIT]...✅✅✅", question);
    return {
      answer: cached.response,
      cacheHit: true,
      hitType: cached.hitType,
      similarity: cached.similarity,
      analysis,
    };
  }

  console.log("[cache MISS]...❌❌❌", question);

  const response = await answerModel.invoke(question);
  const answer = normalizeMessageContent(response.content);

  await setCachedResponse(question, analysis, answer);

  return {
    answer,
    cacheHit: false,
    analysis,
  };
}