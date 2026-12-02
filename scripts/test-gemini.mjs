import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("GEMINI_API_KEY is missing.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

async function main() {
  try {
    console.log("Connecting to Gemini API...\n");

    const models = await ai.models.list();

    for await (const model of models) {
      console.log(model.name);
    }

    console.log("\nGemini API connection successful!");
  } catch (error) {
    console.error("Gemini API connection failed.");
    console.error(error.message);
    process.exitCode = 1;
  }
}

main();