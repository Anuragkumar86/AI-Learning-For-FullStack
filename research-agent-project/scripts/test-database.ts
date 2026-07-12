// File: scripts/test-database.ts
import "dotenv/config";
import { prisma } from "../lib/prisma";

async function main() {
  console.log("Testing database connection...");

  const sessionCount = await prisma.researchSession.count();

  console.log("Connected successfully.");
  console.log(`Research sessions in DB: ${sessionCount}`);
}

main()
  .catch((error) => {
    console.error("Database test failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });