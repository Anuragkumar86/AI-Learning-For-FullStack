import { pool, readSampleDocument, saveChunks, type Chunk } from "./shared.js";

function splitSentences(paragraph: string): string[] {
  return paragraph
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
}

function chunkByParagraphs(text: string, maxChars = 900): Chunk[] {
  const paragraphs = text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: Chunk[] = [];
  let current = "";

  const pushCurrent = () => {
    const trimmed = current.trim();
    if (!trimmed) return;

    chunks.push({
      chunkIndex: chunks.length,
      text: trimmed,
      metadata: {
        strategy: "paragraph",
        maxChars,
      },
    });

    current = "";
  };

  for (const paragraph of paragraphs) {
    if (paragraph.length > maxChars) {
      const sentences = splitSentences(paragraph);

      for (const sentence of sentences) {
        const candidate = current ? `${current} ${sentence}` : sentence;

        if (candidate.length > maxChars) {
          pushCurrent();
          current = sentence;
        } else {
          current = candidate;
        }
      }

      continue;
    }

    const candidate = current ? `${current}\n\n${paragraph}` : paragraph;

    if (candidate.length > maxChars) {
      pushCurrent();
      current = paragraph;
    } else {
      current = candidate;
    }
  }

  pushCurrent();
  return chunks;
}

async function main() {
  const text = readSampleDocument();
  const chunks = chunkByParagraphs(text, 900);

  console.log("\nPARAGRAPH CHUNKS\n");
  chunks.forEach((chunk) => {
    console.log(`Chunk ${chunk.chunkIndex}`);
    console.log(chunk.text);
    console.log("-----");
  });

  await saveChunks("data/sample.md", "paragraph", chunks);
  console.log(`Saved ${chunks.length} paragraph chunks.`);
  await pool.end();
}

main().catch(async (err) => {
  console.error(err);
  await pool.end();
  process.exit(1);
});