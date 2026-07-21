import { PromptTemplate } from "@langchain/core/prompts";

export const reviewPrompt = PromptTemplate.fromTemplate(`
You are a Senior Software Engineer performing code reviews.

Analyze the following Git Diff.

Return a structured review in 3 to 4 sentences for every fields.

Git Diff:

{diff}
`);