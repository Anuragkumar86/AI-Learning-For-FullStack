import "dotenv/config";
import { chatWithCache } from "./chat/chatWithCache";

async function main() {
  console.log("Main started...");

  const questions = [
    // "what is bank of india",
    "what is bank of river means?",
    // "What is React?",
    // "Tell me about React.",
    // "Can you explain what React.js is?",
    // "What is React Native?",
    // "Tell me about React Native.",
    // "What is Vue?",
    // "Explain Vue.js to me.",
  ];

  for (const question of questions) {
    const result = await chatWithCache(question);

    console.log("\nQuestion:", question);
    console.log("Cache hit:", result.cacheHit);
    if (result.hitType) console.log("Hit type:", result.hitType);
    if (typeof result.similarity === "number") {
      console.log("Similarity:", result.similarity.toFixed(4));
    }
    if (result.analysis) {
      console.log("Canonical topic:", result.analysis.canonicalTopic);
      console.log("Intent:", result.analysis.intent);
      console.log("Entities:", result.analysis.entities);
      console.log("Confidence:", result.analysis.confidence);
    }
    console.log("Answer:", result.answer.slice(0, 180), "...");
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});