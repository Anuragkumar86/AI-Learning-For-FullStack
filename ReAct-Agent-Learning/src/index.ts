import dotenv from "dotenv"
import { generateText, tool, stepCountIs } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";

dotenv.config();

const getWeather = tool({
  description: "Get the current weather for a city",
  inputSchema: z.object({
    city: z.string().describe("City name, for example Delhi"),
  }),
  execute: async ({ city }) => {
    // In a real app, call your weather API here.
    return {
      city,
      temperatureC: 31,
      condition: "Cloudy",
    };
  },
});

async function main() {
    console.log("Main function Started....✅✅")
  const result = await generateText({
    model: google("gemini-2.5-flash"),
    prompt: "Should I carry an umbrella if I am going out in Delhi today?",
    tools: {
      getWeather,
    },
    stopWhen: stepCountIs(5),
  });

  console.log(result.text);
}

main().catch(console.error);