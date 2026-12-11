-- NoticeLens AI
-- 01: Database schema
-- Run only when setting up a new Supabase project.

BEGIN;

CREATE TABLE public.notices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    title TEXT NOT NULL,
    description TEXT,

    category TEXT NOT NULL DEFAULT 'Other'
        CHECK (category IN (
            'Assignment',
            'Examination',
            'Workshop',
            'Event',
            'Academic',
            'Announcement',
            'Other'
        )),

    event_date DATE,
    event_time TIME,
    deadline DATE,
    venue TEXT,
    image_path TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security immediately.

ALTER TABLE public.notices
ENABLE ROW LEVEL SECURITY;

-- Database indexes.

CREATE INDEX idx_notices_user_id
ON public.notices (user_id);

CREATE INDEX idx_notices_user_category
ON public.notices (user_id, category);

CREATE INDEX idx_notices_user_event_date
ON public.notices (user_id, event_date);

CREATE INDEX idx_notices_user_deadline
ON public.notices (user_id, deadline);

-- Automatically maintain the updated_at timestamp.

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER notices_updated_at
BEFORE UPDATE ON public.notices
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMIT;
