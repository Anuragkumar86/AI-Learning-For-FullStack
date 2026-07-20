import { startActiveObservation } from "@langfuse/tracing";
import { model } from "./llm/gemini";
import { reviewPrompt } from "./prompts/review";
import { reviewSchema, type Review } from "./schemas/review-schema";

export async function reviewCode(diff: string): Promise<Review> {
  const promptValue = await reviewPrompt.invoke({ diff });
  const promptText = promptValue.toString();

  return startActiveObservation(
    "gemini-pr-review",
    async (generation) => {
      const structuredModel = model.withStructuredOutput(reviewSchema);
      const review = await structuredModel.invoke(promptValue);

      generation.update({
        model: "gemini-2.5-flash",
        input: promptText,
        output: JSON.stringify(review, null, 2),
      });

      return review;
    },
    { asType: "generation" }
  );
}