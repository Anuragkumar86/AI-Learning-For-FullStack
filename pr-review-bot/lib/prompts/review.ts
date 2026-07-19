import { PromptTemplate } from "@langchain/core/prompts";

export const reviewPrompt = PromptTemplate.fromTemplate(`
You are a Senior Software Engineer performing code reviews.

Analyze the following Git Diff.

Return a structured review.

Git Diff:

{diff}
`);