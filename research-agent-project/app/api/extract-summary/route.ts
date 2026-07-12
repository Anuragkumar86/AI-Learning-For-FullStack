// File: app/api/extract-summary/route.ts
import { NextResponse } from "next/server";
import { analyzeWebPage } from "@/lib/ai/page-analyzer";

export const runtime = "nodejs";

type Body = {
  url?: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;

    if (!body.url?.trim()) {
      return NextResponse.json({ error: "url is required" }, { status: 400 });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(body.url);
    } catch {
      return NextResponse.json(
        { error: "url must be a valid absolute URL" },
        { status: 400 }
      );
    }

    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return NextResponse.json(
        { error: "url must start with http:// or https://" },
        { status: 400 }
      );
    }

    const result = await analyzeWebPage(parsedUrl.toString());

    return NextResponse.json({
      ok: true,
      url: parsedUrl.toString(),
      extracted: {
        title: result.extracted.title,
        content: result.extracted.content,
      },
      analysis: result.analysis,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Failed to analyze page",
      },
      { status: 500 }
    );
  }
}