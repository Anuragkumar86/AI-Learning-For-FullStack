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
      const structuredModel = model.withStructuredOutput(reviewSchema, {
        includeRaw: true,
      });

      const result = await structuredModel.invoke(promptValue);

      if (!result.parsed) {
        throw new Error("Gemini returned no structured review");
      }

      // console.log("RESULT: ", result);
      const review = result.parsed;
      const raw = result.raw;
      
      // console.log("RAW: ", raw);
      
      generation.update({
        model: "gemini-2.5-flash",
        input: promptText,
        output: JSON.stringify(review, null, 2),
        usageDetails: {
          input: raw?.usage_metadata?.input_tokens ?? 0,
          output: raw?.usage_metadata?.output_tokens ?? 0,
          total: raw?.usage_metadata?.total_tokens ?? 0,
        },
      });

      return review;
    },
    { asType: "generation" }
  );
}