// src/llm.ts
import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

// A cheap, fast model — summarizing a short note doesn't need your
// most powerful (and most expensive) option. Same "right model for
// the job" thinking from Day 3.
export const llm = new ChatGoogleGenerativeAI({
  model: "gemini-3.1-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  maxOutputTokens: 200,
});

export async function summarizeText(text: string): Promise<string> {
  const prompt = `Summarize the following note in 2-3 sentences:\n\n${text}`;
  const response = await llm.invoke(prompt);

  // LangChain's response content can technically be a string or a more
  // complex structure depending on the model; for Gemini text responses
  // it's a plain string, but we handle both defensively.
  return typeof response.content === "string"
    ? response.content
    : JSON.stringify(response.content);
}