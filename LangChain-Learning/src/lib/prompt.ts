import { ChatPromptTemplate } from "@langchain/core/prompts";

export const reviewPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    "You are a senior software engineer performing a thorough, honest code review. " +
    "Be specific — reference exact lines or patterns from the diff. Do not be vague.",
  ],
  [
    "human",
    "Review this code diff from a pull request titled \"{prTitle}\":\n\n```diff\n{diff}\n```",
  ],
]);