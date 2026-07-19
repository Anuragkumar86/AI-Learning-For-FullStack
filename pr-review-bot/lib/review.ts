import { model } from "./llm/gemini";
import { reviewPrompt } from "./prompts/review";
import { reviewSchema, type Review } from "./schemas/review-schema";

export async function reviewCode(diff: string): Promise<Review> {
  const prompt = await reviewPrompt.invoke({ diff });

  const structuredModel = model.withStructuredOutput(reviewSchema);

  const review = await structuredModel.invoke(prompt);

  return review;
}