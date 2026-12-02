import {
  noticeSchema,
  type NoticeData,
} from "@/lib/validations/notice";

export async function extractNotice(
  imagePath: string
): Promise<NoticeData> {
  const response = await fetch("/api/notices/extract", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      imagePath,
    }),
  });

  // Handle authentication redirects
  if (
    response.redirected &&
    new URL(response.url).pathname === "/auth/login"
  ) {
    throw new Error(
      "Your session has expired. Please log in again."
    );
  }

  // Verify response format
  const contentType =
    response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    throw new Error(
      "Unexpected response from the server."
    );
  }

  const result = await response.json();

  // Handle API errors
  if (!response.ok || result.success !== true) {
    throw new Error(
      typeof result.error === "string"
        ? result.error
        : "Unable to extract notice information."
    );
  }

  // Validate extracted data
  const validation = noticeSchema.safeParse(result.data);

  if (!validation.success) {
    throw new Error(
      "The extracted notice contains invalid data."
    );
  }

  return validation.data;
}