-- NoticeLens AI
-- 03: Create the private notice image bucket.
-- Run on a new Supabase project only.

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'notice-images',
    'notice-images',
    false,
    3145728,
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp'
    ]
);
