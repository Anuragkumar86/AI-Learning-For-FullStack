import { ImageResponseSchema } from "@/lib/schema";
import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!(file instanceof File)) {
      return Response.json({ error: "No image file received" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return Response.json({ error: "Please upload an image file" }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    console.log("Bytes: ", bytes)

    const result = await generateText({
      model: google("gemini-2.5-flash"),
      output: Output.object({
        schema: ImageResponseSchema
      }),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text:
                "Analyze this image in a beginner-friendly way. " +
                "Provide me all data according to schema",
            },
            {
              type: "file",
              data: bytes,
              mediaType: file.type,
            },
          ],

        },
      ],
    });
    // console.log(result.text)
    return Response.json({ analysis: result.text });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Image analysis failed" },
      { status: 500 }
    );
  }
}