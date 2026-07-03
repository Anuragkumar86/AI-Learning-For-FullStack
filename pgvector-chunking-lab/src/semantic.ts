import { pool, readSampleDocument, saveChunks, embedText, cosineSimilarity, type Chunk } from "./shared.js";

function splitSentences(text: string): string[] {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
}

async function chunkSemantically(
  text: string,
  threshold = 0.78,
  maxChars = 1000
): Promise<Chunk[]> {
  const sentences = splitSentences(text);
  const chunks: Chunk[] = [];

  let currentSentences: string[] = [];
  let previousEmbedding: number[] | null = null;

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i];
    const sentenceEmbedding = await embedText(sentence);

    if (currentSentences.length === 0) {
      currentSentences.push(sentence);
      previousEmbedding = sentenceEmbedding;
      continue;
    }

    const similarity = cosineSimilarity(previousEmbedding!, sentenceEmbedding);
    const projected = `${currentSentences.join(" ")} ${sentence}`.trim();

    const topicShift = similarity < threshold;
    const tooLong = projected.length > maxChars;

    console.log(
      `Sentence ${i}: similarity with previous = ${similarity.toFixed(3)}`
    );

    if (topicShift || tooLong) {
      chunks.push({
        chunkIndex: chunks.length,
        text: currentSentences.join(" "),
        metadata: {
          strategy: "semantic",
          threshold,
          reason: topicShift ? "topic shift" : "size limit",
        },
      });

      currentSentences = [sentence];
    } else {
      currentSentences.push(sentence);
    }

    previousEmbedding = sentenceEmbedding;
  }

  if (currentSentences.length > 0) {
    chunks.push({
      chunkIndex: chunks.length,
      text: currentSentences.join(" "),
      metadata: {
        strategy: "semantic",
        threshold,
        reason: "final chunk",
      },
    });
  }

  return chunks;
}

async function main() {
  const text = readSampleDocument();
  const chunks = await chunkSemantically(text, 0.78, 1000);

  console.log("\nSEMANTIC CHUNKS\n");
  chunks.forEach((chunk) => {
    console.log(`Chunk ${chunk.chunkIndex}`);
    console.log(chunk.text);
    console.log("-----");
  });

  await saveChunks("data/sample.md", "semantic", chunks);
  console.log(`Saved ${chunks.length} semantic chunks.`);
  await pool.end();
}

main().catch(async (err) => {
  console.error(err);
  await pool.end();
  process.exit(1);
});