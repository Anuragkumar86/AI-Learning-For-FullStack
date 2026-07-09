type RetrievedChunk = {
  content: string;
  documentId: number;
  chunkIndex: number;
  distance?: number;
  filename?: string;
  pageNumber?: number;
};

type BuildContextOptions = {
  maxChunks?: number;
};

export function buildContext(
  chunks: RetrievedChunk[],
  options: BuildContextOptions = {}
): string {
  const { maxChunks = 5 } = options;

  if (!chunks.length) {
    return "";
  }

  const selectedChunks = chunks.slice(0, maxChunks);

  const contextBlocks = selectedChunks.map((chunk, index) => {
    const sourceParts = [];

    if (chunk.filename) {
      sourceParts.push(`File: ${chunk.filename}`);
    }

    if (typeof chunk.pageNumber === "number") {
      sourceParts.push(`Page: ${chunk.pageNumber}`);
    }

    sourceParts.push(`Chunk: ${chunk.chunkIndex}`);

    const sourceLine = sourceParts.join(" | ");

    return `Source ${index + 1}
[${sourceLine}]
${chunk.content}`;
  });

  return contextBlocks.join("\n\n---\n\n");
}