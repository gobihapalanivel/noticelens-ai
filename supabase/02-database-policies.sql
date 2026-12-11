-- NoticeLens AI
-- 02: Database access policies
-- Run after 01-create-notices-table.sql.

BEGIN;

ALTER TABLE public.notices
ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.notices TO authenticated;

REVOKE ALL ON public.notices FROM anon;

CREATE POLICY "Users can view own notices"
ON public.notices
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own notices"
ON public.notices
FOR INSERT
TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own notices"
ON public.notices
FOR UPDATE
TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own notices"
ON public.notices
FOR DELETE
TO authenticated
USING ((SELECT auth.uid()) = user_id);

COMMIT;
