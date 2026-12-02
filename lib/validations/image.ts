export const MAX_IMAGE_SIZE = 3_000_000;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export function validateImage(file: File): string | null {
  // Validate file type
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Invalid file type. Please select a JPG, PNG or WebP image.";
  }

  // Validate empty file
  if (file.size === 0) {
    return "The selected image is empty.";
  }

  // Validate file size
  if (file.size > MAX_IMAGE_SIZE) {
    return "Image size must not exceed 3 MB.";
  }

  return null;
}