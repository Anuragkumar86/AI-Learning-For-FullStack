CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS document_chunks (
  id bigserial PRIMARY KEY,
  source_file text NOT NULL,
  chunk_method text NOT NULL,
  chunk_index int NOT NULL,
  chunk_text text NOT NULL,
  embedding vector(1536) NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);