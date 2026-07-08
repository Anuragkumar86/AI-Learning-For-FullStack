// src/services/buildCitation.ts

type RetrievedChunk = {
  documentId: number;
  filename?: string;
  chunkIndex: number;
};

export type Citation = {
  documentId: number;
  filename: string;
  chunkIndex: number;
};

export function buildCitation(
  chunks: RetrievedChunk[]
): Citation[] {

  return chunks.map(chunk => ({
    documentId: chunk.documentId,
    filename: chunk.filename ?? "Unknown",
    chunkIndex: chunk.chunkIndex
  }));

}