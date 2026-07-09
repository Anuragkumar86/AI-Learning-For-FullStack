// src/services/batchEmbed.ts

import { embedText } from "../lib/gemini";

export type BatchEmbedProgress = {
  processedChunks: number;
  totalChunks: number;
  currentBatch: number;
  totalBatches: number;
};

type BatchEmbedOptions = {
  batchSize?: number;
  delayMs?: number;
  onProgress?: (progress: BatchEmbedProgress) => void;
};

export async function batchEmbedChunks(
  chunks: string[],
  options: BatchEmbedOptions = {}
) {
  const {
    batchSize = 20,
    delayMs = 100,
    onProgress,
  } = options;

  const totalChunks = chunks.length;
  const totalBatches = Math.ceil(totalChunks / batchSize);

  const results: Array<{
    content: string;
    embedding: number[];
    chunkIndex: number;
  }> = [];

  let processedChunks = 0;

  for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
    const start = batchIndex * batchSize;
    const end = Math.min(start + batchSize, totalChunks);
    const batch = chunks.slice(start, end);

    const batchResults = await Promise.all(
      batch.map(async (content, indexInBatch) => {
        const embedding = await embedText(content);

        return {
          content,
          embedding,
          chunkIndex: start + indexInBatch,
        };
      })
    );

    results.push(...batchResults);
    processedChunks += batch.length;

    onProgress?.({
      processedChunks,
      totalChunks,
      currentBatch: batchIndex + 1,
      totalBatches,
    });

    if (batchIndex < totalBatches - 1) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  return results;
}