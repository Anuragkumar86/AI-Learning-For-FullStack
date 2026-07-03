import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import pgvector from "pgvector/pg";
import { pool } from "./db.js";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const sampleDocs = [
  {
    content: "My pet's name is Bruno.",
    category: "personal",
  },
  {
    content: "I visited Goa last month.",
    category: "travel",
  },
  {
    content: "My favorite programming language is TypeScript.",
    category: "tech",
  },
  {
    content: "I forgot my password and cannot sign in.",
    category: "support",
  },
];

async function getEmbedding(text: string): Promise<number[]> {
  const response = await ai.models.embedContent({
    model: "gemini-embedding-2",
    contents: text,
    config: {
      outputDimensionality: 1536,
    },
  });

  const values = response.embeddings?.[0]?.values;
  if (!values) {
    throw new Error("No embedding returned from Gemini.");
  }

  return values;
}

async function main() {
  // Optional: clear old demo data so you can run this again safely
  await pool.query(`DELETE FROM documents`);

  for (const doc of sampleDocs) {
    const embedding = await getEmbedding(doc.content);

    await pool.query(
      `INSERT INTO documents (content, category, embedding)
       VALUES ($1, $2, $3)`,
      [doc.content, doc.category, pgvector.toSql(embedding)]
    );

    console.log("Inserted:", doc.content);
    console.log("Embedding length:", embedding.length);
    console.log("First 5 values:", embedding.slice(0, 5));
    console.log("---");
  }

  await pool.end();
}

main().catch(async (err) => {
  console.error(err);
  await pool.end();
  process.exit(1);
});