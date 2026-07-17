
import 'dotenv/config'
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { CodeReview, codeReviewSchema } from "./lib/shcema";
import { reviewPrompt } from "./lib/prompt";

const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    temperature: 0.1, // low temperature — you want consistent, focused reviews, not creative ones
});

const structuredModel = model.withStructuredOutput(codeReviewSchema);


const codeReviewChain = reviewPrompt.pipe(structuredModel);

async function reviewPR(diff: string, prTitle: string): Promise<CodeReview> {
    const result = await codeReviewChain.invoke({ diff, prTitle });
    return result; // fully typed: { issues: string[], suggestions: string[], score: number, summary: string }
}


const fakeTitle = "feat: add user authentication layout and login route";

const fakeDiff = `
diff --git a/src/auth.ts b/src/auth.ts
index e69de29..b3a2a11 100644
--- a/src/auth.ts
+++ b/src/auth.ts
@@ -1,5 +1,12 @@
 export function loginUser(username: string, pass: string) {
-  // TODO: implement authentication logic
+  if (username === "admin" && pass === "password123") {
+    console.log("User successfully authenticated!");
+    return { status: "success", token: "secret-token-abc" };
+  }
+  
+  // Missing error handling for failed logins
+  return null;
 }
`;


const review = await reviewPR(fakeDiff, fakeTitle)

console.dir(review, {maxdepth: null})