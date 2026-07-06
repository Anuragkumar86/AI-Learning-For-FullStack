import { prisma } from "../lib/prisma";
import { embedText, generateAnswer } from "../lib/gemini";
import { toPgVectorLiteral } from "../lib/vector";

type SearchResult = {
  content: string;
  distance: number;
  documentId: number;
  chunkIndex: number;
};

export async function searchAndAnswer(question: string) {
  const questionEmbedding = await embedText(question);
  const embeddingLiteral = toPgVectorLiteral(questionEmbedding);

  const chunks = await prisma.$queryRaw<SearchResult[]>`
    SELECT
      c.content,
      c."documentId",
      c."chunkIndex",
      (c.embedding <=> ${embeddingLiteral}::vector) AS distance
    FROM "Chunk" c
    ORDER BY c.embedding <=> ${embeddingLiteral}::vector
    LIMIT 2
  `;

  const context = chunks
    .map(
      (chunk, index) =>
        `Chunk ${index + 1} (distance: ${chunk.distance.toFixed(4)}):\n${chunk.content}`
    )
    .join("\n\n");

  const prompt = `
You are a helpful assistant. Answer the question only from the context below.
If the context does not contain the answer, say you do not know.

Context:
${context}

Question:
${question}
`.trim();

  const answer = await generateAnswer(prompt);

  return {
    answer,
    chunks,
  };
}