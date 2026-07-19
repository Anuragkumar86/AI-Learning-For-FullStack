import { NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { ReviewModel } from "@/lib/models/Review";

export async function GET() {
  await connectDB();

  const reviews = await ReviewModel.find()
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json(reviews);
}