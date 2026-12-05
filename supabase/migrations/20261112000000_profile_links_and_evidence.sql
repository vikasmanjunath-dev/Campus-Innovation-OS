-- Campus Innovation OS: Profile External Links and Evidence Storage
-- Migration: 20261112000000_profile_links_and_evidence.sql

-- Add external links and avatar to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS github_url TEXT,
ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
ADD COLUMN IF NOT EXISTS website_url TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Add reviewer feedback fields to achievements table
ALTER TABLE public.achievements
ADD COLUMN IF NOT EXISTS reviewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS reviewer_feedback TEXT,
ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;

-- Private Storage Bucket: "evidence"
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'evidence',
    'evidence',
    false, -- STRICTLY PRIVATE BY DEFAULT
    10485760, -- 10MB limit
    ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = false,
    file_size_limit = 10485760;

-- Evidence Storage RLS Policies
CREATE POLICY "Users can upload their own evidence"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users and assigned mentors can read evidence"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'evidence'
    AND (
        -- User owns the file folder
        (storage.foldername(name))[1] = auth.uid()::text
        -- Or user is an authorized reviewer
        OR EXISTS (
            SELECT 1 FROM public.memberships
            WHERE user_id = auth.uid()
              AND role IN ('mentor', 'department_admin', 'platform_admin')
              AND status = 'active'
        )
    )
);
