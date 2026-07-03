import { pool, readSampleDocument, saveChunks, type Chunk } from "./shared.js";

function chunkFixedSize(text: string, maxChars = 500, overlap = 50): Chunk[] {
  const clean = text.replace(/\r\n/g, "\n");
  const chunks: Chunk[] = [];

  let start = 0;
  let index = 0;

  while (start < clean.length) {
    let end = Math.min(start + maxChars, clean.length);

    if (end < clean.length) {
      const paragraphBoundary = clean.lastIndexOf("\n\n", end);
      if (paragraphBoundary > start + 100) {
        end = paragraphBoundary + 2;
      } else {
        const spaceBoundary = clean.lastIndexOf(" ", end);
        if (spaceBoundary > start + 100) {
          end = spaceBoundary;
        }
      }
    }

    const piece = clean.slice(start, end).trim();

    if (piece) {
      chunks.push({
        chunkIndex: index,
        text: piece,
        metadata: {
          strategy: "fixed",
          maxChars,
          overlap,
          startChar: start,
          endChar: end,
        },
      });
      index++;
    }

    if (end >= clean.length) break;

    start = Math.max(0, end - overlap);

    while (start < clean.length && /\s/.test(clean[start])) {
      start++;
    }
  }

  return chunks;
}

async function main() {
  const text = readSampleDocument();
  const chunks = chunkFixedSize(text, 500, 50);

  console.log("\nFIXED-SIZE CHUNKS\n");
  chunks.forEach((chunk) => {
    console.log(`Chunk ${chunk.chunkIndex}`);
    console.log(chunk.text);
    console.log("-----");
  });

  await saveChunks("data/sample.md", "fixed", chunks);
  console.log(`Saved ${chunks.length} fixed chunks.`);
  await pool.end();
}

main().catch(async (err) => {
  console.error(err);
  await pool.end();
  process.exit(1);
});