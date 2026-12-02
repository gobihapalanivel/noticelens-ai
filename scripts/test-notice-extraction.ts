import { readFile } from "node:fs/promises";
import { extname } from "node:path";

import { extractNoticeFromImage } from "../lib/gemini/extract-notice";

async function main() {
  try {
    const imagePath =
      process.argv[2] || "samples/notice 1.png";

    const extensions: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
    };

    const extension = extname(imagePath).toLowerCase();
    const mimeType = extensions[extension];

    if (!mimeType) {
      throw new Error("Unsupported image extension.");
    }

    console.log("NoticeLens AI - Image Extraction Test");
    console.log("------------------------------------");
    console.log("Model:", process.env.GEMINI_MODEL);
    console.log("Image:", imagePath);
    console.log("MIME Type:", mimeType);

    const imageBuffer = await readFile(imagePath);

    console.log(
      "Image size:",
      (imageBuffer.length / 1024).toFixed(2),
      "KB"
    );

    console.log("\nExtracting notice information...\n");

    const startTime = Date.now();

    const result = await extractNoticeFromImage(
      imageBuffer,
      mimeType
    );

    const duration = Date.now() - startTime;

    console.log("Extracted Notice:");
    console.log(JSON.stringify(result, null, 2));

    console.log("\nResponse time:", duration, "ms");
    console.log("Zod validation: PASSED");
    console.log("\nNotice extraction successful!");

  } catch (error: unknown) {
    console.error("\nNotice extraction failed.");

    console.error(
      error instanceof Error
        ? error.message
        : "Unknown error."
    );

    process.exitCode = 1;
  }
}

main();