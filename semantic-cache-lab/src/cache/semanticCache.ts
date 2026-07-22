import crypto from "crypto";
import { pool } from "../db/pool";
import { embedQuery } from "../embeddings/embed";
import type { QueryAnalysis } from "../types/queryAnalysis";

const SIMILARITY_THRESHOLD = 0.90;
const CACHE_TTL_HOURS = 24;

type CacheHit = {
  response: string;
  similarity: number;
  hitType: "exact" | "semantic";
  cachedQuestion: string;
};

function buildCacheKey(analysis: QueryAnalysis): string {
  const entities = [...analysis.entities].map((e) => e.toLowerCase().trim()).sort();
  const raw = [
    analysis.canonicalTopic.toLowerCase().trim(),
    analysis.intent,
    analysis.normalizedQuery.toLowerCase().trim(),
    ...entities,
  ].join("||");

  return crypto.createHash("sha256").update(raw).digest("hex");
}

function normalizeEntities(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {}
  }
  return [];
}

function entityOverlap(a: string[], b: string[]): boolean {
  const setA = new Set(a.map((x) => x.toLowerCase().trim()));
  return b.some((item) => setA.has(item.toLowerCase().trim()));
}

function toVectorLiteral(values: number[]) {
  return `[${values.join(",")}]`;
}

export async function getCachedResponse(
  question: string,
  analysis: QueryAnalysis
): Promise<CacheHit | null> {
  if (!analysis.cacheable || analysis.confidence < 0.7) {
    return null;
  }

  const cacheKey = buildCacheKey(analysis);

  const exact = await pool.query(
    `
      SELECT response, query_text
      FROM semantic_cache
      WHERE cache_key = $1
        AND created_at > now() - interval '${CACHE_TTL_HOURS} hours'
      LIMIT 1
    `,
    [cacheKey]
  );

  if (exact.rows.length > 0) {
    return {
      response: exact.rows[0].response,
      cachedQuestion: exact.rows[0].query_text,
      similarity: 1,
      hitType: "exact",
    };
  }

  const embedding = await embedQuery(question);
  const vectorLiteral = toVectorLiteral(embedding);

  const candidates = await pool.query(
    `
      SELECT
        response,
        query_text,
        entities,
        1 - (query_embedding <=> $1::vector) AS similarity
      FROM semantic_cache
      WHERE canonical_topic = $2
        AND intent = $3
        AND created_at > now() - interval '${CACHE_TTL_HOURS} hours'
      ORDER BY query_embedding <=> $1::vector
      LIMIT 5
    `,
    [vectorLiteral, analysis.canonicalTopic, analysis.intent]
  );

  for (const row of candidates.rows) {
    const candidateEntities = normalizeEntities(row.entities);

    const similarity = Number(row.similarity);
    const overlapOk =
      analysis.entities.length === 0 ||
      candidateEntities.length === 0 ||
      entityOverlap(candidateEntities, analysis.entities);

    if (similarity >= SIMILARITY_THRESHOLD && overlapOk) {
      return {
        response: row.response,
        cachedQuestion: row.query_text,
        similarity,
        hitType: "semantic",
      };
    }
  }

  return null;
}

export async function setCachedResponse(
  question: string,
  analysis: QueryAnalysis,
  response: string
): Promise<void> {
  const cacheKey = buildCacheKey(analysis);
  const embedding = await embedQuery(question);
  const vectorLiteral = toVectorLiteral(embedding);

  await pool.query(
    `
      INSERT INTO semantic_cache (
        cache_key,
        canonical_topic,
        intent,
        entities,
        normalized_query,
        query_text,
        query_embedding,
        response
      )
      VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7::vector, $8)
      ON CONFLICT (cache_key)
      DO UPDATE SET
        response = EXCLUDED.response,
        query_embedding = EXCLUDED.query_embedding,
        entities = EXCLUDED.entities,
        normalized_query = EXCLUDED.normalized_query,
        created_at = now()
    `,
    [
      cacheKey,
      analysis.canonicalTopic,
      analysis.intent,
      JSON.stringify(analysis.entities),
      analysis.normalizedQuery,
      question,
      vectorLiteral,
      response,
    ]
  );
}