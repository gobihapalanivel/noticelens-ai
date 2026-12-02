import { createClient } from "@/lib/supabase/client";

export async function getNoticeImageUrl(
  imagePath: string
): Promise<string> {

  const supabase = createClient();

  // Authenticate the current user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Authentication required.");
  }

  // Validate image ownership
  const pathParts = imagePath.split("/");

  const validFileName =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

  if (
    pathParts.length !== 2 ||
    pathParts[0] !== user.id ||
    !validFileName.test(pathParts[1])
  ) {
    throw new Error("Unauthorized image access.");
  }

  // Generate a signed URL valid for 10 minutes
  const { data, error } = await supabase.storage
    .from("notice-images")
    .createSignedUrl(imagePath, 600);

  if (error || !data?.signedUrl) {
    throw new Error(
      "Unable to retrieve the original notice image."
    );
  }

  return data.signedUrl;
}
