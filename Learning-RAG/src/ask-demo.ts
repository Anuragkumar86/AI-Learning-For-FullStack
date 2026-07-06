import "dotenv/config";
import { searchAndAnswer } from "../services/searchRag";

async function main() {
  const result = await searchAndAnswer("Tell me the book written by Anurag? What is the unique features of Anshpandey");
  console.log("\nANSWER:\n");
  console.log(result.answer);
  console.log("\nTOP CHUNKS:\n");
  console.dir(result.chunks, { depth: null });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});