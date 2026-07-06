export function chunkText(
  text: string,
  maxWords = 50,
  overlapWords = 20
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];

  if (words.length === 0) return chunks;

  for (let start = 0; start < words.length; ) {
    const end = Math.min(start + maxWords, words.length);
    const chunk = words.slice(start, end).join(" ");
    chunks.push(chunk);

    if (end === words.length) break;
    start = Math.max(end - overlapWords, start + 1);
  }

  return chunks;
}