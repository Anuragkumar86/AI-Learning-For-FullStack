type Message = {
  role: "user" | "assistant";
  content: string;
};

type BuildPromptInput = {
  context: string;
  question: string;
  conversationHistory?: Message[];
};


export function buildPrompt({
  context,
  question,
  conversationHistory = [],
}: BuildPromptInput): string {

    const historyText = conversationHistory
  ?.map(msg => `${msg.role.toUpperCase()}: ${msg.content}`)
  .join("\n") ?? "";

  return `
==============================
SYSTEM ROLE
==============================

You are an AI assistant that answers questions ONLY from the retrieved documents.

==============================
RULES
==============================

1. Answer only using the retrieved context.
2. Never invent information.
3. If the answer is not present, reply:
   "I don't know based on the provided documents."
4. Keep answers clear and concise.
5. Mention the source whenever possible.

==============================
RETRIEVED CONTEXT
==============================

${context}

==============================
CHAT HISTORY
==============================

${historyText}

==============================
USER QUESTION
==============================

${question}
`.trim();
}