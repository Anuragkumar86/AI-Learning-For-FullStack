import { NextResponse } from "next/server";
import { reviewCode } from "@/lib/review";

export async function GET() {
  const result = await reviewCode(`
+ const password = process.env.PASSWORD
- const password = "123456"
`);

  console.log(result);

  return NextResponse.json({
    review: result,
  });
}