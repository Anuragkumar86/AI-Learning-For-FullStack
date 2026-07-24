// src/index.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { searchNotes, createNote, getUserProfile, getNoteById, listNotes } from "./db.js";
import { summarizeText } from "./llm.js";

// Create the server, naming and describing what it's for.
// This "instructions" text becomes context any connected AI client sees.
const server = new McpServer(
  { name: "notes-mcp-server", version: "1.0.0" },
  {
    instructions:
      "Exposes a simple notes app: search notes, create notes, look up user profiles, and generate AI summaries of notes with Gemini.",
  }
);

// ============ TOOLS ============
// Tools are callable actions — the model decides WHEN to call these
// based on reading the description below. This is exactly the tool
// design discipline from Week 7 — be specific about when to use it.

server.registerTool(
  "searchNotes",
  {
    title: "Search notes",
    description:
      "Search the user's saved notes by keyword. Use this when the user asks about something that might already be written down in one of their notes.",
    inputSchema: {
      query: z.string().describe("Keyword or phrase to search for"),
    },
  },
  async ({ query }) => {
    const notes = await searchNotes(query);
    return {
      content: [{ type: "text", text: JSON.stringify(notes, null, 2) }],
    };
  }
);

server.registerTool(
  "createNote",
  {
    title: "Create a note",
    description:
      "Create a new note with a title and content. Use this when the user explicitly asks to save, jot down, or remember something.",
    inputSchema: {
      title: z.string().describe("A short title for the note"),
      content: z.string().describe("The full text content of the note"),
    },
  },
  async ({ title, content }) => {
    const note = await createNote(title, content);
    return {
      content: [{ type: "text", text: `Created note #${note.id}: "${note.title}"` }],
    };
  }
);

server.registerTool(
  "getUserProfile",
  {
    title: "Get user profile",
    description: "Look up a user's profile (name and email) by their numeric user ID.",
    inputSchema: {
      userId: z.number().describe("The user's numeric ID"),
    },
  },
  async ({ userId }) => {
    const profile = await getUserProfile(userId);
    if (!profile) {
      // isError signals to the client that the call didn't succeed —
      // the model sees this and can react (e.g., tell the user, or try
      // a different ID) instead of silently treating garbage as a result.
      return {
        content: [{ type: "text", text: `No user found with ID ${userId}` }],
        isError: true,
      };
    }
    return { content: [{ type: "text", text: JSON.stringify(profile) }] };
  }
);

server.registerTool(
  "summarizeNote",
  {
    title: "Summarize a note",
    description: "Generate a short AI-written summary of a specific note, given its numeric ID.",
    inputSchema: {
      noteId: z.number().describe("The note's numeric ID"),
    },
  },
  async ({ noteId }) => {
    const note = await getNoteById(noteId);
    if (!note) {
      return {
        content: [{ type: "text", text: `No note found with ID ${noteId}` }],
        isError: true,
      };
    }
    const summary = await summarizeText(note.content);
    return { content: [{ type: "text", text: summary }] };
  }
);

// ============ RESOURCES ============
// Resources are passive, read-only data — not "invoked" by the model
// deciding to act, just fetched and handed over as context.

server.registerResource(
  "notes-list",
  "notes://list",
  { title: "All notes", mimeType: "application/json" },
  async (uri) => {
    const notes = await listNotes();
    return {
      contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(notes) }],
    };
  }
);

// ============ PROMPTS ============
// Prompts are reusable templates a HUMAN user picks, not the model
// deciding automatically — think "saved macro" or slash command.

server.registerPrompt(
  "draft-note",
  {
    title: "Draft a note",
    description: "Generates a starting prompt for drafting a new note on a given topic.",
    argsSchema: { topic: z.string() },
  },
  ({ topic }) => ({
    messages: [
      {
        role: "user",
        content: { type: "text", text: `Write a short, clear note about: ${topic}` },
      },
    ],
  })
);

// ============ START THE SERVER ============

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // CRITICAL: never use console.log() anywhere in a stdio MCP server.
  // stdout is entirely reserved for JSON-RPC protocol messages — a stray
  // console.log() will corrupt the stream and break the connection in
  // ways that are genuinely confusing to debug. Always use console.error()
  // instead, which writes to stderr and is completely safe.
  console.error("notes-mcp-server is running on stdio");
}

main().catch((err) => {
  console.error("Fatal error starting notes-mcp-server:", err);
  process.exit(1);
});