import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

import {
  extractNoticeFromImage,
} from "@/lib/gemini/extract-notice";

import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE,
} from "@/lib/validations/image";

const requestSchema = z.object({
  imagePath: z.string().min(1).max(500),
}).strict();

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    {
      success: false,
      error: message,
    },
    {
      status,
      headers: {
        "Cache-Control": "private, no-store",
      },
    }
  );
}

export async function POST(request: Request) {
  try {
    // 1. Initialize Supabase server client
    const supabase = await createClient();

    // 2. Authenticate the user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return errorResponse(
        "Authentication required.",
        401
      );
    }

    // 3. Read and validate request body
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse(
        "Invalid JSON request.",
        400
      );
    }

    const validation = requestSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(
        "A valid image path is required.",
        400
      );
    }

    const { imagePath } = validation.data;

    // 4. Verify image ownership
    const pathParts = imagePath.split("/");

    if (pathParts[0] !== user.id) {
      return errorResponse(
        "You do not have access to this image.",
        403
      );
    }

    // 5. Validate generated image path format
    const validFileName =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

    if (
      pathParts.length !== 2 ||
      !validFileName.test(pathParts[1])
    ) {
      return errorResponse(
        "Invalid image path format.",
        400
      );
    }

    // 6. Download private image from Supabase
    const { data: image, error: storageError } =
      await supabase.storage
        .from("notice-images")
        .download(imagePath);

    if (storageError || !image) {
      return errorResponse(
        "Unable to retrieve the image.",
        404
      );
    }

    // 7. Validate image type
    if (!ALLOWED_IMAGE_TYPES.includes(image.type)) {
      return errorResponse(
        "Unsupported image type.",
        415
      );
    }

    // 8. Validate image size
    if (image.size === 0) {
      return errorResponse(
        "The image is empty.",
        400
      );
    }

    if (image.size > MAX_IMAGE_SIZE) {
      return errorResponse(
        "Image size must not exceed 3 MB.",
        413
      );
    }

    // 9. Convert image into a Node.js Buffer
    const imageBuffer = Buffer.from(
      await image.arrayBuffer()
    );

    // 10. Extract notice information using Gemini
    const extractedNotice =
      await extractNoticeFromImage(
        imageBuffer,
        image.type
      );

    // 11. Return validated notice information
    return NextResponse.json(
      {
        success: true,
        data: extractedNotice,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );

  } catch {
    // Do not expose internal API errors or credentials
    console.error("Notice extraction request failed.");

    return errorResponse(
      "Unable to extract notice information. Please try again.",
      500
    );
  }
}