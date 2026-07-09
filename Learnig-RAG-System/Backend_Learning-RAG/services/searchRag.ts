import { prisma } from "../lib/prisma";
import { embedText, generateAnswer, streamAnswer } from "../lib/gemini";
import { toPgVectorLiteral } from "../lib/vector";
import { buildContext } from "./buildContext";
import { buildPrompt } from "./buildPrompt";
import { buildCitation } from "./buildCitation";

type RetrievedChunk = {
  content: string;
  documentId: number;
  chunkIndex: number;
  distance: number;
  filename?: string;
};

type Message = {
  role: "user" | "assistant";
  content: string;
};

export async function searchRag(question: string, documentId?: number, conversationHistory?: Message[]) {
  const questionEmbedding = await embedText(question);
  const questionVector = toPgVectorLiteral(questionEmbedding);

  const chunks = documentId
    ? await prisma.$queryRaw<RetrievedChunk[]>`
        SELECT
          c.content,
          c."documentId",
          c."chunkIndex",
          (c.embedding <=> ${questionVector}::vector) AS distance,
          d.filename
        FROM "Chunk" c
        JOIN "Document" d ON d.id = c."documentId"
        WHERE c."documentId" = ${documentId}
        ORDER BY c.embedding <=> ${questionVector}::vector
        LIMIT 5;
      `
    : await prisma.$queryRaw<RetrievedChunk[]>`
        SELECT
          c.content,
          c."documentId",
          c."chunkIndex",
          (c.embedding <=> ${questionVector}::vector) AS distance,
          d.filename
        FROM "Chunk" c
        JOIN "Document" d ON d.id = c."documentId"
        ORDER BY c.embedding <=> ${questionVector}::vector
        LIMIT 5;
      `;

  if (!chunks.length) {
    return {
      answer: "I don't know.",
      chunks: [],
      context: "",
    };
  }

  const context = buildContext(chunks, { maxChunks: 5 });

  const prompt = buildPrompt({
    context,
    question,
    conversationHistory
  });

  const stream = await streamAnswer(prompt);
  const citations = buildCitation(chunks);

  return {
    stream,
    citations,
    context
  }
}