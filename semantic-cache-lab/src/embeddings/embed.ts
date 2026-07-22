import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY!,
});

export async function embedQuery(text: string): Promise<number[]> {
  const response = await ai.models.embedContent({
    model: "gemini-embedding-2",
    contents: text,
    config: {
      outputDimensionality: 768,
      taskType: "SEMANTIC_SIMILARITY",
    },
  });

  return response.embeddings[0].values;
}


// import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
// import "dotenv/config";

// const embeddings = new GoogleGenerativeAIEmbeddings({
//   model: "gemini-embedding-001",
//   apiKey: process.env.GOOGLE_API_KEY!,
// });

// export async function embedQuery(text: string): Promise<number[]> {
//   return embeddings.embedQuery(text);
// }