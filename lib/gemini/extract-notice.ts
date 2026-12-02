import {
  getGeminiClient,
  getGeminiModel,
} from "./client";

import { NOTICE_EXTRACTION_PROMPT } from "./prompts";

import {
  noticeSchema,
  NOTICE_CATEGORIES,
  type NoticeData,
} from "../validations/notice";

import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE,
} from "../validations/image";

const extractionResponseSchema = {
  type: "object",

  properties: {
    title: {
      type: "string",
    },

    description: {
      type: ["string", "null"],
    },

    category: {
      type: "string",
      enum: [...NOTICE_CATEGORIES],
    },

    event_date: {
      type: ["string", "null"],
    },

    event_time: {
      type: ["string", "null"],
    },

    deadline: {
      type: ["string", "null"],
    },

    venue: {
      type: ["string", "null"],
    },
  },

  required: [
    "title",
    "description",
    "category",
    "event_date",
    "event_time",
    "deadline",
    "venue",
  ],
};

export async function extractNoticeFromImage(
  imageBuffer: Buffer,
  mimeType: string
): Promise<NoticeData> {

  // Validate image type
  if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
    throw new Error("Unsupported image type.");
  }

  // Validate image size
  if (imageBuffer.length === 0) {
    throw new Error("Image is empty.");
  }

  if (imageBuffer.length > MAX_IMAGE_SIZE) {
    throw new Error("Image size must not exceed 3 MB.");
  }

  // Initialize Gemini
  const ai = getGeminiClient();
  const model = getGeminiModel();

  // Convert image to Base64
  const base64Image = imageBuffer.toString("base64");

  // Send image and prompt to Gemini
  const response = await ai.models.generateContent({
    model,

    contents: [
      {
        role: "user",

        parts: [
          {
            text: NOTICE_EXTRACTION_PROMPT,
          },

          {
            inlineData: {
              mimeType,
              data: base64Image,
            },
          },
        ],
      },
    ],

    config: {
      responseMimeType: "application/json",
      responseJsonSchema: extractionResponseSchema,
    },
  });

  // Check whether Gemini returned a response
  const responseText = response.text;

  if (!responseText) {
    throw new Error("Gemini returned an empty response.");
  }

  // Convert JSON text to JavaScript object
  let parsedData: unknown;

  try {
    parsedData = JSON.parse(responseText);
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }

  // Validate extracted data
  const result = noticeSchema.safeParse(parsedData);

  if (!result.success) {
    throw new Error(
      "AI extraction validation failed: " +
        result.error.issues
          .map(
            (issue) =>
              `${issue.path.join(".")}: ${issue.message}`
          )
          .join("; ")
    );
  }

  // Return validated notice information
  return result.data;
}