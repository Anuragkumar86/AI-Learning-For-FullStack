// File: app/api/extract/route.ts
import { NextResponse } from "next/server";
import { getPageContent } from "@/lib/tools/get-page-content";

export async function POST(req: Request) {
  const body = (await req.json()) as { url?: string };

  if (!body.url) {
    return NextResponse.json({ error: "url is required" }, { status: 400 });
  }

  try {
    const page = await getPageContent(body.url);
    return NextResponse.json(page);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to extract page",
      },
      { status: 500 }
    );
  }
}