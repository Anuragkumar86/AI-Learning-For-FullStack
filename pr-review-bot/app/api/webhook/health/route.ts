import { NextResponse } from "next/server";

export async function GET() {
  console.log("Health route hit");
  return NextResponse.json({ ok: true });
}