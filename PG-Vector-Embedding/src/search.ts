import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import pgvector from "pgvector/pg";
import { pool } from "./db.js";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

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
  const queryText = process.argv.slice(2).join(" ");

  if (!queryText) {
    console.log('Usage: npm run search -- "I forgot my password"');
    process.exit(1);
  }

  const queryEmbedding = await getEmbedding(queryText);

  const result = await pool.query(
    `
      SELECT
        id,
        content,
        category,
        created_at,
        (embedding <=> $1) AS distance
      FROM documents
      ORDER BY embedding <=> $1
      LIMIT 3
    `,
    [pgvector.toSql(queryEmbedding)]
  );

  console.log("Query:", queryText);
  console.log("Top matches:");
  console.table(result.rows);

  await pool.end();
}

main().catch(async (err) => {
  console.error(err);
  await pool.end();
  process.exit(1);
});