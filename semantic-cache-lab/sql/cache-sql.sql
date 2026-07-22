CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS semantic_cache (
  id SERIAL PRIMARY KEY,
  query_text TEXT NOT NULL,
  query_embedding vector(768) NOT NULL,
  response TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS semantic_cache_query_embedding_idx
  ON semantic_cache
  USING ivfflat (query_embedding vector_cosine_ops)
  WITH (lists = 100);