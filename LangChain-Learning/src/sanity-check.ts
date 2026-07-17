// src/sanity-check.ts
import "dotenv/config"; // loads GOOGLE_API_KEY from .env
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage } from "@langchain/core/messages";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash", // fast + cheap, good default while learning
  temperature: 0.2,          // low = more deterministic, good for code review tasks
});

const response = await model.invoke([
  new HumanMessage("Reply with just the word: connected"),
]);

console.log(response.content); // should print "connected"