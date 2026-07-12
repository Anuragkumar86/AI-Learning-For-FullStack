// File: lib/ai/page-analyzer.ts
import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import { getPageContent } from "@/lib/tools/get-page-content";

export const PageAnalysisSchema = z.object({
  url: z.string().url(),
  pageTitle: z.string(),
  siteName: z.string().optional(),
  summary: z.string(),
  whatThisSiteIs: z.string(),
  targetAudience: z.string(),
  keyPoints: z.array(z.string()).min(3).max(8),
  sections: z.array(
    z.object({
      heading: z.string(),
      body: z.string(),
    })
  ).min(2).max(8),
  warnings: z.array(z.string()).optional(),
});

export type PageAnalysis = z.infer<typeof PageAnalysisSchema>;

export async function analyzeWebPage(url: string) {
  const extracted = await getPageContent(url);

  const { output } = await generateText({
    model: google("gemini-2.5-flash"),
    system: `
You are a careful website analyst.

Your job:
- Read the extracted webpage content.
- Convert it into clean, human-friendly, structured output.
- Ignore repeated navigation text, footer text, and obvious boilerplate.
- Focus on what the website is actually about.
- Keep the writing concise, polished, and easy to scan.
- Do not invent facts that are not supported by the extracted text.
`,
    prompt: `
Analyze the website content below and return structured output.

URL:
${url}

Page title:
${extracted.title}

Extracted content:
${extracted.content}
`,
    output: Output.object({
      schema: PageAnalysisSchema,
    }),
  });

  return {
    extracted,
    analysis: output,
  };
}