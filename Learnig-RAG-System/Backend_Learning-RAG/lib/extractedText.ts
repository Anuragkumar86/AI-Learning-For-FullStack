import fs from "node:fs/promises";
import { PDFParse } from "pdf-parse";
import { load } from "cheerio";

export async function extractTextFromFile(filePath: string): Promise<string> {
  const lower = filePath.toLowerCase();

  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    return fs.readFile(filePath, "utf8");
  }

  if (lower.endsWith(".pdf")) {
    const buffer = await fs.readFile(filePath);

    const parser = new PDFParse({ data: buffer });

    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  if (lower.endsWith(".html") || lower.endsWith(".htm")) {
    const html = await fs.readFile(filePath, "utf8");
    const $ = load(html);

    $("script, style, noscript, header, footer, nav").remove();

    return $("body").text().replace(/\s+/g, " ").trim();
  }

  throw new Error(`Unsupported file type: ${filePath}`);
}