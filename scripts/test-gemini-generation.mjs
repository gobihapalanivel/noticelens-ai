import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL;

if (!apiKey || !model) {
  console.error("Gemini configuration is missing.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

async function main() {
  try {
    console.log("Testing Gemini text generation...");
    console.log("Model:", model);

    const startTime = Date.now();

    const response = await ai.models.generateContent({
      model: model,
      contents:
        "Explain NoticeLens AI, an intelligent university notice assistant, in one short sentence.",
    });

    const duration = Date.now() - startTime;

    console.log("\nAI Response:");
    console.log(response.text);

    console.log("\nResponse time:", duration, "ms");

    console.log("\nText generation successful!");
  } catch (error) {
    console.error("Text generation failed.");
    console.error(error.message);
    process.exitCode = 1;
  }
}

main();
