-- NoticeLens AI
-- 04: Storage access policies.
-- Run after creating the notice-images bucket.

BEGIN;

CREATE POLICY "Users can view own images"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'notice-images'
    AND (storage.foldername(name))[1]
        = (SELECT auth.uid()::text)
);

CREATE POLICY "Users can upload own images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'notice-images'
    AND (storage.foldername(name))[1]
        = (SELECT auth.uid()::text)
);

CREATE POLICY "Users can update own images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'notice-images'
    AND (storage.foldername(name))[1]
        = (SELECT auth.uid()::text)
)
WITH CHECK (
    bucket_id = 'notice-images'
    AND (storage.foldername(name))[1]
        = (SELECT auth.uid()::text)
);

CREATE POLICY "Users can delete own images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'notice-images'
    AND (storage.foldername(name))[1]
        = (SELECT auth.uid()::text)
);

COMMIT;
