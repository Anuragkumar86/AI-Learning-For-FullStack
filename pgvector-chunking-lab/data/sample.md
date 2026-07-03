# MockSentry Learning Notes

## Overview

MockSentry is a mock interview practice platform for students who want to improve their HR and technical interview skills. The goal is to make practice feel structured, realistic, and easy to revisit later.

My Name Is Anurag kumar and  I am doing btech in cse from cambridge school of university.

The application stores interview questions, feedback, and performance notes. It also helps users understand weak areas so they can prepare better for the next round.


## Setup

The system runs with Node.js, PostgreSQL, pgvector, and Gemini embeddings. The database stores document chunks together with their embeddings so semantic search can find the most relevant pieces later.

To start the app, install dependencies, configure environment variables, run the database, and then seed the documents. Each step is intentionally kept simple so a beginner can follow it without confusion.

## Chunking

Long documents are split into smaller chunks before embedding. Fixed-size chunking is easy to build. Paragraph chunking keeps related ideas together. Semantic chunking goes one step further and tries to keep meaning together.

If the text is too large, the model may lose useful context. If the chunks are too tiny, they may not carry enough meaning. Good chunking tries to balance those two extremes.

## Database Storage

Each chunk is stored with its source file, method name, chunk index, original text, and embedding. That way, later you can inspect exactly which chunk came from where.

This is useful for debugging, citations, and retrieval quality checks. When the answer feels wrong, the first thing to inspect is often the chunking strategy.

## Troubleshooting

If the database does not start, check Docker Desktop. If embeddings fail, check the Gemini API key. If search results look strange, inspect the chunk size and the metadata.

A lot of AI retrieval issues are not model issues at all. They are usually document structure issues, chunking issues, or retrieval configuration issues.