import { createClient } from "@/lib/supabase/client";
import { validateImage } from "@/lib/validations/image";

const BUCKET_NAME = "notice-images";

// Upload image
export async function uploadNoticeImage(
  file: File
): Promise<string> {
  const validationError = validateImage(file);

  if (validationError) {
    throw new Error(validationError);
  }

  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please log in before uploading.");
  }

  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const extension = extensions[file.type];

  const fileName = `${crypto.randomUUID()}.${extension}`;

  const filePath = `${user.id}/${fileName}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  return data.path;
}

// Delete unused image
export async function deleteNoticeImage(
  filePath: string
): Promise<void> {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please log in before deleting.");
  }

  // Validate folder ownership
  if (!filePath.startsWith(`${user.id}/`)) {
    throw new Error("Unauthorized image access.");
  }

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath]);

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    throw new Error("Unable to confirm image deletion.");
  }
}