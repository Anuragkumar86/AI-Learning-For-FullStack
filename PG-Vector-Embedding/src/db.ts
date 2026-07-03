import "dotenv/config";
import pg from "pg";
import pgvector from "pgvector/pg";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  onConnect: async (client) => {
    // Register pgvector types for this DB connection
    await pgvector.registerTypes(client);
  },
});