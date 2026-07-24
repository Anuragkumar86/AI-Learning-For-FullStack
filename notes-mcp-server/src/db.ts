// src/db.ts
import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export interface Note {
  id: number;
  title: string;
  content: string;
  created_at: string;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
}

export async function searchNotes(query: string): Promise<Note[]> {
  const result = await pool.query<Note>(
    `SELECT id, title, content, created_at FROM notes
     WHERE title ILIKE $1 OR content ILIKE $1
     ORDER BY created_at DESC
     LIMIT 5`,
    [`%${query}%`]
  );
  return result.rows;
}

export async function createNote(title: string, content: string): Promise<Note> {
  const result = await pool.query<Note>(
    `INSERT INTO notes (title, content) VALUES ($1, $2)
     RETURNING id, title, content, created_at`,
    [title, content]
  );
  return result.rows[0];
}

export async function getNoteById(id: number): Promise<Note | null> {
  const result = await pool.query<Note>(
    `SELECT id, title, content, created_at FROM notes WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
}

export async function listNotes(): Promise<Note[]> {
  const result = await pool.query<Note>(
    `SELECT id, title, content, created_at FROM notes ORDER BY created_at DESC`
  );
  return result.rows;
}

export async function getUserProfile(userId: number): Promise<UserProfile | null> {
  const result = await pool.query<UserProfile>(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [userId]
  );
  return result.rows[0] ?? null;
}