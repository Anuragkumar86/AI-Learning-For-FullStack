// src/services/indexDocument.ts

import { prisma } from "../lib/prisma";
import { extractTextFromFile } from "../lib/extractedText";
import { chunkText } from "../lib/chunkText";
import { batchEmbedChunks, BatchEmbedProgress } from "./batchEmbed";
import { toPgVectorLiteral } from "../lib/vector";

type IndexDocumentInput = {
  userId: number;
  filename: string;
  filePath: string;
  onProgress?: (progress: BatchEmbedProgress) => void;
};

export async function indexDocument(input: IndexDocumentInput) {
  const rawText = await extractTextFromFile(input.filePath);
  const chunks = chunkText(rawText);

  const document = await prisma.document.create({
    data: {
      userId: input.userId,
      filename: input.filename,
      totalChunks: chunks.length,
    },
  });

  const embeddedChunks = await batchEmbedChunks(chunks, {
    batchSize: 20,
    delayMs: 100,
    onProgress: input.onProgress,
  });

  for (const item of embeddedChunks) {
    const embeddingLiteral = toPgVectorLiteral(item.embedding);

    await prisma.$executeRawUnsafe(
      `
      INSERT INTO "Chunk" ("documentId", "chunkIndex", content, embedding)
      VALUES ($1, $2, $3, $4::vector)
      `,
      document.id,
      item.chunkIndex,
      item.content,
      embeddingLiteral
    );
  }

  return document;
}