// src/scripts/index-demo.ts

import "dotenv/config";
import { indexDocument } from "../services/indexDocument";

async function main() {
  const result = await indexDocument({
    userId: 1,
    filename: "sample.md",
    filePath: "./sample.md",
    onProgress: (progress) => {
      console.log(
        `Processing chunk ${progress.processedChunks}/${progress.totalChunks} | ` +
        `Batch ${progress.currentBatch}/${progress.totalBatches}`
      );
    },
  });

  console.log("Indexed document:", result);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});