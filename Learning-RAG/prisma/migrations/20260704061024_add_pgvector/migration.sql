CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE "Document" (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER NOT NULL,
  filename TEXT NOT NULL,
  "totalChunks" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Chunk" (
  id SERIAL PRIMARY KEY,
  "documentId" INTEGER NOT NULL REFERENCES "Document"(id) ON DELETE CASCADE,
  "chunkIndex" INTEGER NOT NULL,
  content TEXT NOT NULL,
  embedding VECTOR(1536) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "Chunk_documentId_chunkIndex_idx"
  ON "Chunk" ("documentId", "chunkIndex");

CREATE INDEX "Chunk_embedding_hnsw_idx"
  ON "Chunk"
  USING hnsw (embedding vector_cosine_ops);