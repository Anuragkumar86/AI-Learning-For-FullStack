// File: scripts/test-tools.ts
import "dotenv/config";
import { searchWeb } from "../lib/tools/search-web";
import { getPageContent } from "../lib/tools/get-page-content";

async function main() {
  console.log("Testing searchWeb...");
  const search = await searchWeb("Top JavaScript frameworks in 2025", 3);
  console.log(JSON.stringify(search, null, 2));

  if (search.results.length > 0) {
    console.log("\nTesting getPageContent on the first result...");
    const firstUrl = search.results[0].url;
    const page = await getPageContent(firstUrl);
    console.log(JSON.stringify(page, null, 2));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});