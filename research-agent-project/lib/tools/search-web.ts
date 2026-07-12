// File: lib/tools/search-web.ts
import { tool } from "ai";
import { z } from "zod";

export type WebSearchResult = {
  title: string;
  url: string;
  content?: string;
  score?: number;
};

async function tavilySearch(query: string, maxResults: number) {
  const apiKey = process.env.TAVILY_API_KEY;

  if (!apiKey) {
    throw new Error("TAVILY_API_KEY is missing from environment variables.");
  }

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      search_depth: "basic",
      max_results: maxResults,
      topic: "general",
      include_answer: false,
      chunks_per_source: 3,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Tavily search failed (${response.status}): ${errorText}`);
  }

  const data = (await response.json()) as {
    results?: WebSearchResult[];
  };

  return data.results ?? [];
}

export async function searchWeb(query: string, maxResults = 5) {
  const results = await tavilySearch(query, maxResults);

  return {
    query,
    results,
  };
}

export const searchWebTool = tool({
  description: "Search the web for reliable pages relevant to the user's research question.",
  inputSchema: z.object({
    query: z.string().min(3).describe("Natural-language search query"),
    maxResults: z.number().int().min(1).max(10).default(5).describe("Maximum number of results"),
  }),
  execute: async ({ query, maxResults }) => {
    return searchWeb(query, maxResults);
  },
});