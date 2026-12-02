import { createClient } from "@/lib/supabase/client";

import { deleteNoticeImage } from "@/lib/supabase/storage";

import {
  noticeSchema,
  type NoticeData,
} from "@/lib/validations/notice";

import type {
  Notice,
  CreateNoticeInput,
} from "@/lib/types/notice";


// Create a new notice
export async function createNotice(
  input: CreateNoticeInput
): Promise<Notice> {

  const validation = noticeSchema.safeParse(input);

  if (!validation.success) {
    throw new Error("Invalid notice information.");
  }

  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error(
      "Please log in before saving a notice."
    );
  }

  const pathParts = input.image_path.split("/");

  const validFileName =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

  if (
    pathParts.length !== 2 ||
    pathParts[0] !== user.id ||
    !validFileName.test(pathParts[1])
  ) {
    throw new Error("Invalid notice image path.");
  }

  const { data, error } = await supabase
    .from("notices")
    .insert({
      ...validation.data,
      user_id: user.id,
      image_path: input.image_path,
    })
    .select()
    .single();

  if (error) {
    console.error(
      "Create notice failed:",
      error.code
    );

    throw new Error(
      "Unable to save the notice. Please try again."
    );
  }

  return data as Notice;
}


// Retrieve all notices using database pagination
export async function getNotices(): Promise<Notice[]> {

  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Authentication required.");
  }

  const PAGE_SIZE = 100;

  const notices: Notice[] = [];

  let offset = 0;

  while (true) {

    const { data, error } = await supabase
      .from("notices")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", {
        ascending: false,
      })
      .order("id", {
        ascending: true,
      })
      .range(
        offset,
        offset + PAGE_SIZE - 1
      );

    if (error) {

      console.error(
        "Retrieve notices failed:",
        error.code
      );

      throw new Error(
        "Unable to retrieve notices."
      );
    }

    const page = (data ?? []) as Notice[];

    notices.push(...page);

    // All available records have been retrieved
    if (page.length < PAGE_SIZE) {
      break;
    }

    // Continue with the next batch
    offset += PAGE_SIZE;

  }

  return notices;
}


// Retrieve an individual notice
export async function getNoticeById(
  noticeId: string
): Promise<Notice> {

  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Authentication required.");
  }

  const { data, error } = await supabase
    .from("notices")
    .select("*")
    .eq("id", noticeId)
    .eq("user_id", user.id)
    .single();

  if (error || !data) {
    throw new Error(
      "Notice not found or unavailable."
    );
  }

  return data as Notice;
}


// Update an existing notice
export async function updateNotice(
  noticeId: string,
  input: NoticeData
): Promise<Notice> {

  // 1. Validate notice ID
  const validId =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!validId.test(noticeId)) {
    throw new Error("Invalid notice ID.");
  }

  // 2. Validate updated notice information
  const validation = noticeSchema.safeParse(input);

  if (!validation.success) {
    throw new Error(
      "Invalid notice information."
    );
  }

  // 3. Initialize Supabase
  const supabase = createClient();

  // 4. Authenticate the current user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error(
      "Please log in before updating a notice."
    );
  }

  // 5. Update the selected notice
  const { data, error } = await supabase
    .from("notices")
    .update({
      ...validation.data,
    })
    .eq("id", noticeId)
    .eq("user_id", user.id)
    .select()
    .single();

  // 6. Handle database errors
  if (error || !data) {

    console.error(
      "Update notice failed:",
      error?.code
    );

    throw new Error(
      "Unable to update the notice. Please try again."
    );
  }

  // 7. Return the updated record
  return data as Notice;
}


// Delete an existing notice
export async function deleteNotice(
  noticeId: string
): Promise<{
  deleted: boolean;
  imageDeleted: boolean;
  warning: string | null;
}> {

  // 1. Validate notice ID
  const validId =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!validId.test(noticeId)) {
    throw new Error("Invalid notice ID.");
  }

  // 2. Initialize Supabase
  const supabase = createClient();

  // 3. Authenticate the current user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error(
      "Please log in before deleting a notice."
    );
  }

  // 4. Delete the database record
  // and retrieve its associated image path
  const { data, error } = await supabase
    .from("notices")
    .delete()
    .eq("id", noticeId)
    .eq("user_id", user.id)
    .select("id, image_path")
    .single();

  // 5. Handle database deletion errors
  if (error || !data) {

    console.error(
      "Delete notice failed:",
      error?.code
    );

    throw new Error(
      "Unable to confirm notice deletion. Please refresh My Notices."
    );
  }

  // 6. Check whether an image exists
  if (!data.image_path) {

    return {
      deleted: true,
      imageDeleted: true,
      warning: null,
    };
  }

  // 7. Remove the associated image
  try {

    // Check whether another notice uses this image
    const {
      count,
      error: referenceError,
    } = await supabase
      .from("notices")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("user_id", user.id)
      .eq("image_path", data.image_path);

    if (referenceError || count === null) {
      throw new Error(
        "Unable to verify image references."
      );
    }

    // Preserve images used by another notice
    if (count > 0) {

      return {
        deleted: true,
        imageDeleted: false,
        warning:
          "Notice deleted. The original image was retained because another notice uses it.",
      };
    }

    await deleteNoticeImage(data.image_path);

    return {
      deleted: true,
      imageDeleted: true,
      warning: null,
    };

  } catch {

    console.error(
      "Notice deleted, but image cleanup failed."
    );

    return {
      deleted: true,
      imageDeleted: false,
      warning:
        "Notice deleted successfully, but its original image could not be removed.",
    };
  }
}