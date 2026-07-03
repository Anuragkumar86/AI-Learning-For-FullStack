import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import pgvector from "pgvector/pg";
import { GoogleGenAI } from "@google/genai";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  onConnect: async (client) => {
    await pgvector.registerTypes(client);
  },
});

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export type Chunk = {
  chunkIndex: number;
  text: string;
  metadata: Record<string, unknown>;
};

export function readSampleDocument(): string {
  return fs.readFileSync(path.join(process.cwd(), "data", "sample.md"), "utf8");
}

export async function embedText(text: string): Promise<number[]> {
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

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;

  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }

  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export async function saveChunks(
  sourceFile: string,
  chunkMethod: string,
  chunks: Chunk[]
): Promise<void> {
  await pool.query(
    `DELETE FROM document_chunks
     WHERE source_file = $1 AND chunk_method = $2`,
    [sourceFile, chunkMethod]
  );

  for (const chunk of chunks) {
    const embedding = await embedText(chunk.text);

    await pool.query(
      `INSERT INTO document_chunks
       (source_file, chunk_method, chunk_index, chunk_text, embedding, metadata)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [
        sourceFile,
        chunkMethod,
        chunk.chunkIndex,
        chunk.text,
        pgvector.toSql(embedding),
        JSON.stringify(chunk.metadata),
      ]
    );
  }
}