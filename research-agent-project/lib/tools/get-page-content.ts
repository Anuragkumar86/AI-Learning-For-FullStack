// File: lib/tools/get-page-content.ts
import { tool } from "ai";
import { z } from "zod";
import * as cheerio from "cheerio";

function normalizeText(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

export async function getPageContent(url: string) {
  const response = await fetch(url, {
    headers: {
      // Helps some sites return a normal HTML page.
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch page (${response.status}) for URL: ${url}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  $("script, style, noscript, svg, iframe, nav, header, footer, aside").remove();

  const title =
    $("title").text().trim() ||
    $("h1").first().text().trim() ||
    new URL(url).hostname;

  const content = normalizeText($("body").text()).slice(0, 12000);

  return {
    url,
    title,
    content,
  };
}

export const getPageContentTool = tool({
  description: "Fetch a URL and extract the readable article text from the page.",
  inputSchema: z.object({
    url: z.string().url().describe("The page URL to read"),
  }),
  execute: async ({ url }) => {
    return getPageContent(url);
  },
});