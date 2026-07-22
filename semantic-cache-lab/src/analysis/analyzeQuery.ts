import "dotenv/config";
import { PromptTemplate } from "@langchain/core/prompts";
import { ChatGoogle } from "@langchain/google";
import { queryAnalysisSchema, type QueryAnalysis } from "../types/queryAnalysis";

const routerModel = new ChatGoogle({
  model: "gemini-3.5-flash",
  temperature: 0,
  apiKey: process.env.GOOGLE_API_KEY!,
});

const routerPrompt = PromptTemplate.fromTemplate(`
You are a semantic cache query router.

Your job is NOT to answer the question.
Your job is to classify the query so a cache can decide whether to reuse a previous answer.

Return structured data with:
- canonicalTopic: the underlying stable topic/entity
- intent: one of ["definition", "comparison", "how_to", "troubleshooting", "recommendation", "other"]
- entities: important named entities mentioned in the question
- normalizedQuery: short normalized version of the question
- cacheable: false for personal, private, user-specific, time-sensitive, or highly ambiguous questions
- confidence: a number from 0 to 1

Rules:
- Canonical topic should normalize surface forms of the same idea.
  Example: "React", "React.js", "ReactJS" => "react"
- Different entities should stay different.
  Example: "React" and "React Native" are not the same canonical topic.
- If unsure, lower confidence.
- If the question is not safe to cache, set cacheable to false.

Question:
{question}
`);

export async function analyzeQuery(question: string): Promise<QueryAnalysis> {
  const promptValue = await routerPrompt.invoke({ question });
  const structuredModel = routerModel.withStructuredOutput(queryAnalysisSchema);
  return structuredModel.invoke(promptValue);
}