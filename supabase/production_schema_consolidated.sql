-- Campus Innovation OS: all migrations in order, for a FRESH database. Generated; do not edit by hand.
-- Regenerate: npm run db:consolidate. Then run supabase/seed.sql.

-- ===== 20261111000000_core_schema.sql =====
-- Campus Innovation OS: Core Relational Schema
-- Migration: 20261111000000_core_schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. INSTITUTIONS
CREATE TABLE IF NOT EXISTS public.institutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    is_demo BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_institutions_slug ON public.institutions(slug);

-- 2. DEPARTMENTS
CREATE TABLE IF NOT EXISTS public.departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_institution_dept_code UNIQUE (institution_id, code)
);

CREATE INDEX IF NOT EXISTS idx_departments_institution ON public.departments(institution_id);

-- 3. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    bio TEXT,
    programme TEXT,
    study_year INTEGER CHECK (study_year >= 1 AND study_year <= 5),
    skills TEXT[] NOT NULL DEFAULT '{}',
    interests TEXT[] NOT NULL DEFAULT '{}',
    visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'institution_only', 'public')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_profiles_slug ON public.profiles(slug);
CREATE INDEX IF NOT EXISTS idx_profiles_visibility ON public.profiles(visibility);

-- 4. MEMBERSHIPS
CREATE TABLE IF NOT EXISTS public.memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('student', 'mentor', 'department_admin', 'platform_admin')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_user_dept_membership UNIQUE (user_id, department_id)
);

CREATE INDEX IF NOT EXISTS idx_memberships_user ON public.memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_memberships_dept_role ON public.memberships(department_id, role, status);

-- 5. PROJECTS
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
    created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    mentor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    problem_statement TEXT NOT NULL,
    solution_description TEXT NOT NULL,
    technology_stack TEXT[] NOT NULL DEFAULT '{}',
    current_stage TEXT NOT NULL DEFAULT 'idea' CHECK (current_stage IN ('idea', 'prototype', 'validation', 'pilot', 'launched')),
    visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'institution_only', 'public')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_projects_dept_stage ON public.projects(department_id, current_stage);
CREATE INDEX IF NOT EXISTS idx_projects_mentor ON public.projects(mentor_id);
CREATE INDEX IF NOT EXISTS idx_projects_created_by ON public.projects(created_by);

-- 6. PROJECT MEMBERS
CREATE TABLE IF NOT EXISTS public.project_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    contribution_summary TEXT,
    membership_role TEXT NOT NULL DEFAULT 'contributor' CHECK (membership_role IN ('lead', 'contributor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_project_member UNIQUE (project_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_project_members_user ON public.project_members(user_id);

-- 7. STAGE REQUESTS
CREATE TABLE IF NOT EXISTS public.stage_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    requested_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    from_stage TEXT NOT NULL CHECK (from_stage IN ('idea', 'prototype', 'validation', 'pilot', 'launched')),
    to_stage TEXT NOT NULL CHECK (to_stage IN ('idea', 'prototype', 'validation', 'pilot', 'launched')),
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'verified', 'changes_requested', 'rejected')),
    student_notes TEXT NOT NULL,
    reviewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewer_feedback TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_stage_requests_project ON public.stage_requests(project_id);
CREATE INDEX IF NOT EXISTS idx_stage_requests_reviewer ON public.stage_requests(reviewer_id, status);

-- 8. PROJECT STAGE HISTORY
CREATE TABLE IF NOT EXISTS public.project_stage_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    stage_request_id UUID REFERENCES public.stage_requests(id) ON DELETE SET NULL,
    from_stage TEXT NOT NULL CHECK (from_stage IN ('idea', 'prototype', 'validation', 'pilot', 'launched')),
    to_stage TEXT NOT NULL CHECK (to_stage IN ('idea', 'prototype', 'validation', 'pilot', 'launched')),
    approved_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    evidence_summary TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_stage_history_project ON public.project_stage_history(project_id, created_at);

-- 9. ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    achievement_type TEXT NOT NULL,
    description TEXT NOT NULL,
    achieved_on DATE NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'draft' CHECK (verification_status IN ('draft', 'submitted', 'under_review', 'verified', 'changes_requested', 'rejected')),
    visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'institution_only', 'public')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_achievements_user ON public.achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_achievements_dept_status ON public.achievements(department_id, verification_status);

-- 10. EVIDENCE FILES
CREATE TABLE IF NOT EXISTS public.evidence_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    achievement_id UUID REFERENCES public.achievements(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_evidence_project ON public.evidence_files(project_id);
CREATE INDEX IF NOT EXISTS idx_evidence_achievement ON public.evidence_files(achievement_id);
CREATE INDEX IF NOT EXISTS idx_evidence_owner ON public.evidence_files(owner_user_id);

-- 11. REVIEWS
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    target_type TEXT NOT NULL CHECK (target_type IN ('stage_request', 'achievement')),
    target_id UUID NOT NULL,
    decision TEXT NOT NULL CHECK (decision IN ('approved', 'changes_requested', 'rejected')),
    feedback TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_reviews_target ON public.reviews(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer ON public.reviews(reviewer_id);

-- 12. AUDIT EVENTS
CREATE TABLE IF NOT EXISTS public.audit_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id UUID,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_audit_events_action ON public.audit_events(action, created_at);

-- ===== 20261111000001_rls_policies.sql =====
-- Campus Innovation OS: Row Level Security (RLS) & Security Policies
-- Migration: 20261111000001_rls_policies.sql

-- Enable RLS on all tables
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stage_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_stage_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

-- Security Helper Functions (SECURITY DEFINER to avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.is_platform_admin(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.memberships
        WHERE user_id = p_user_id
          AND role = 'platform_admin'
          AND status = 'active'
    );
$$;

CREATE OR REPLACE FUNCTION public.is_department_admin(p_user_id UUID, p_dept_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.memberships
        WHERE user_id = p_user_id
          AND department_id = p_dept_id
          AND role = 'department_admin'
          AND status = 'active'
    ) OR public.is_platform_admin(p_user_id);
$$;

CREATE OR REPLACE FUNCTION public.is_project_member(p_user_id UUID, p_project_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.projects
        WHERE id = p_project_id AND created_by = p_user_id
    ) OR EXISTS (
        SELECT 1 FROM public.project_members
        WHERE project_id = p_project_id AND user_id = p_user_id
    );
$$;

CREATE OR REPLACE FUNCTION public.is_assigned_mentor(p_user_id UUID, p_project_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.projects
        WHERE id = p_project_id AND mentor_id = p_user_id
    );
$$;

-- 1. INSTITUTIONS POLICIES
CREATE POLICY "Institutions viewable by authenticated users"
ON public.institutions FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Institutions manageable only by platform admin"
ON public.institutions FOR ALL
TO authenticated
USING (public.is_platform_admin(auth.uid()))
WITH CHECK (public.is_platform_admin(auth.uid()));

-- 2. DEPARTMENTS POLICIES
CREATE POLICY "Departments viewable by authenticated users"
ON public.departments FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Departments manageable by platform admin"
ON public.departments FOR ALL
TO authenticated
USING (public.is_platform_admin(auth.uid()))
WITH CHECK (public.is_platform_admin(auth.uid()));

-- 3. PROFILES POLICIES
CREATE POLICY "Public profiles viewable by anyone"
ON public.profiles FOR SELECT
USING (visibility = 'public');

CREATE POLICY "Institution profiles viewable by institution members"
ON public.profiles FOR SELECT
TO authenticated
USING (
    visibility = 'institution_only' AND EXISTS (
        SELECT 1 FROM public.memberships m1
        JOIN public.memberships m2 ON m1.institution_id = m2.institution_id
        WHERE m1.user_id = auth.uid() AND m2.user_id = profiles.id
    )
);

CREATE POLICY "Users can always view their own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- 4. MEMBERSHIPS POLICIES
CREATE POLICY "Users view own membership"
ON public.memberships FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Department admin views department memberships"
ON public.memberships FOR SELECT
TO authenticated
USING (public.is_department_admin(auth.uid(), department_id));

CREATE POLICY "Users can request pending membership"
ON public.memberships FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid()
    AND status = 'pending'
    AND role IN ('student', 'mentor') -- Students/mentors request; privileged roles require admin
);

CREATE POLICY "Department admin updates department memberships"
ON public.memberships FOR UPDATE
TO authenticated
USING (public.is_department_admin(auth.uid(), department_id))
WITH CHECK (public.is_department_admin(auth.uid(), department_id));

-- 5. PROJECTS POLICIES
CREATE POLICY "Public projects viewable by anyone"
ON public.projects FOR SELECT
USING (visibility = 'public' AND status = 'active');

CREATE POLICY "Department members view department projects"
ON public.projects FOR SELECT
TO authenticated
USING (
    visibility IN ('institution_only', 'public') AND EXISTS (
        SELECT 1 FROM public.memberships
        WHERE user_id = auth.uid()
          AND department_id = projects.department_id
          AND status = 'active'
    )
);

CREATE POLICY "Project team and mentor can always view project"
ON public.projects FOR SELECT
TO authenticated
USING (
    public.is_project_member(auth.uid(), id)
    OR mentor_id = auth.uid()
    OR public.is_department_admin(auth.uid(), department_id)
);

CREATE POLICY "Active students can create projects"
ON public.projects FOR INSERT
TO authenticated
WITH CHECK (
    created_by = auth.uid()
    AND EXISTS (
        SELECT 1 FROM public.memberships
        WHERE user_id = auth.uid()
          AND department_id = projects.department_id
          AND role = 'student'
          AND status = 'active'
    )
);

CREATE POLICY "Project members can update project details"
ON public.projects FOR UPDATE
TO authenticated
USING (public.is_project_member(auth.uid(), id))
WITH CHECK (public.is_project_member(auth.uid(), id));

-- 6. PROJECT MEMBERS POLICIES
CREATE POLICY "Project members viewable by project viewers"
ON public.project_members FOR SELECT
TO authenticated
USING (
    EXISTS (SELECT 1 FROM public.projects WHERE id = project_members.project_id)
);

CREATE POLICY "Project creators can manage team members"
ON public.project_members FOR ALL
TO authenticated
USING (
    EXISTS (SELECT 1 FROM public.projects WHERE id = project_members.project_id AND created_by = auth.uid())
)
WITH CHECK (
    EXISTS (SELECT 1 FROM public.projects WHERE id = project_members.project_id AND created_by = auth.uid())
);

-- 7. STAGE REQUESTS POLICIES
CREATE POLICY "Stage requests viewable by project team, mentor and HOD"
ON public.stage_requests FOR SELECT
TO authenticated
USING (
    public.is_project_member(auth.uid(), project_id)
    OR public.is_assigned_mentor(auth.uid(), project_id)
    OR EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = stage_requests.project_id
          AND public.is_department_admin(auth.uid(), p.department_id)
    )
);

CREATE POLICY "Project members can insert stage requests"
ON public.stage_requests FOR INSERT
TO authenticated
WITH CHECK (
    requested_by = auth.uid()
    AND public.is_project_member(auth.uid(), project_id)
);

CREATE POLICY "Only assigned mentor or HOD can update review decisions"
ON public.stage_requests FOR UPDATE
TO authenticated
USING (
    public.is_assigned_mentor(auth.uid(), project_id)
    OR EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = stage_requests.project_id
          AND public.is_department_admin(auth.uid(), p.department_id)
    )
)
WITH CHECK (
    public.is_assigned_mentor(auth.uid(), project_id)
    OR EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = stage_requests.project_id
          AND public.is_department_admin(auth.uid(), p.department_id)
    )
);

-- 8. PROJECT STAGE HISTORY POLICIES
CREATE POLICY "Stage history viewable by authorized project observers"
ON public.project_stage_history FOR SELECT
TO authenticated
USING (
    public.is_project_member(auth.uid(), project_id)
    OR public.is_assigned_mentor(auth.uid(), project_id)
    OR EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = project_stage_history.project_id
          AND public.is_department_admin(auth.uid(), p.department_id)
    )
);

-- 9. ACHIEVEMENTS POLICIES
CREATE POLICY "Public verified achievements viewable by anyone"
ON public.achievements FOR SELECT
USING (visibility = 'public' AND verification_status = 'verified');

CREATE POLICY "Users view own achievements"
ON public.achievements FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Faculty and HOD view department achievements"
ON public.achievements FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.memberships
        WHERE user_id = auth.uid()
          AND department_id = achievements.department_id
          AND role IN ('mentor', 'department_admin')
          AND status = 'active'
    )
);

CREATE POLICY "Students insert own achievements"
ON public.achievements FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid()
    AND verification_status IN ('draft', 'submitted')
);

CREATE POLICY "Students update own unverified achievements"
ON public.achievements FOR UPDATE
TO authenticated
USING (user_id = auth.uid() AND verification_status IN ('draft', 'changes_requested'))
WITH CHECK (user_id = auth.uid());

-- 10. EVIDENCE FILES POLICIES
CREATE POLICY "Evidence files viewable only by owner, project team or mentor"
ON public.evidence_files FOR SELECT
TO authenticated
USING (
    owner_user_id = auth.uid()
    OR (project_id IS NOT NULL AND (
        public.is_project_member(auth.uid(), project_id)
        OR public.is_assigned_mentor(auth.uid(), project_id)
    ))
    OR (achievement_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.achievements a
        JOIN public.memberships m ON a.department_id = m.department_id
        WHERE a.id = evidence_files.achievement_id
          AND m.user_id = auth.uid()
          AND m.role IN ('mentor', 'department_admin')
          AND m.status = 'active'
    ))
);

CREATE POLICY "Users upload own evidence files"
ON public.evidence_files FOR INSERT
TO authenticated
WITH CHECK (owner_user_id = auth.uid());

-- 11. REVIEWS POLICIES
CREATE POLICY "Reviews viewable by involved reviewer, owner or HOD"
ON public.reviews FOR SELECT
TO authenticated
USING (
    reviewer_id = auth.uid()
    OR public.is_platform_admin(auth.uid())
);

CREATE POLICY "Authorized mentors insert reviews"
ON public.reviews FOR INSERT
TO authenticated
WITH CHECK (reviewer_id = auth.uid());

-- 12. AUDIT EVENTS POLICIES
CREATE POLICY "Audit events readable only by Department and Platform Admins"
ON public.audit_events FOR SELECT
TO authenticated
USING (public.is_platform_admin(auth.uid()));

CREATE POLICY "Authenticated users can append audit events"
ON public.audit_events FOR INSERT
TO authenticated
WITH CHECK (actor_user_id = auth.uid());

-- ===== 20261111000002_stage_transition_rpc.sql =====
-- Campus Innovation OS: Transactional Stage Transition RPCs
-- Migration: 20261111000002_stage_transition_rpc.sql

-- Helper: validate stage succession
CREATE OR REPLACE FUNCTION public.is_valid_stage_progression(from_stage TEXT, to_stage TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
    RETURN (
        (from_stage = 'idea' AND to_stage = 'prototype') OR
        (from_stage = 'prototype' AND to_stage = 'validation') OR
        (from_stage = 'validation' AND to_stage = 'pilot') OR
        (from_stage = 'pilot' AND to_stage = 'launched')
    );
END;
$$;

-- Transactional Stage Transition Decision Function
CREATE OR REPLACE FUNCTION public.decide_stage_transition(
    p_request_id UUID,
    p_decision TEXT, -- 'approved', 'changes_requested', 'rejected'
    p_feedback TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_req RECORD;
    v_actor_id UUID;
    v_is_authorized BOOLEAN;
    v_history_id UUID;
BEGIN
    v_actor_id := auth.uid();
    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'Unauthenticated request';
    END IF;

    -- Fetch stage request with project details
    SELECT sr.*, p.department_id, p.mentor_id, p.current_stage AS proj_stage
    INTO v_req
    FROM public.stage_requests sr
    JOIN public.projects p ON sr.project_id = p.id
    WHERE sr.id = p_request_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Stage request not found';
    END IF;

    -- Verify reviewer authorization (Assigned mentor or Department Admin)
    v_is_authorized := (v_req.mentor_id = v_actor_id) OR public.is_department_admin(v_actor_id, v_req.department_id);
    IF NOT v_is_authorized THEN
        RAISE EXCEPTION 'Unauthorized: Only the assigned mentor or department admin may decide this stage transition';
    END IF;

    IF v_req.status NOT IN ('submitted', 'under_review') THEN
        RAISE EXCEPTION 'Stage request has already been resolved';
    END IF;

    IF p_decision NOT IN ('approved', 'changes_requested', 'rejected') THEN
        RAISE EXCEPTION 'Invalid decision value';
    END IF;

    -- Apply decision atomically
    IF p_decision = 'approved' THEN
        -- 1. Update request status
        UPDATE public.stage_requests
        SET status = 'verified',
            reviewer_id = v_actor_id,
            reviewer_feedback = p_feedback,
            reviewed_at = timezone('utc'::text, now())
        WHERE id = p_request_id;

        -- 2. Advance project stage
        UPDATE public.projects
        SET current_stage = v_req.to_stage,
            updated_at = timezone('utc'::text, now())
        WHERE id = v_req.project_id;

        -- 3. Append immutable stage history record
        INSERT INTO public.project_stage_history (
            project_id,
            stage_request_id,
            from_stage,
            to_stage,
            approved_by,
            evidence_summary,
            created_at
        ) VALUES (
            v_req.project_id,
            p_request_id,
            v_req.from_stage,
            v_req.to_stage,
            v_actor_id,
            v_req.student_notes,
            timezone('utc'::text, now())
        ) RETURNING id INTO v_history_id;

    ELSIF p_decision = 'changes_requested' THEN
        UPDATE public.stage_requests
        SET status = 'changes_requested',
            reviewer_id = v_actor_id,
            reviewer_feedback = p_feedback,
            reviewed_at = timezone('utc'::text, now())
        WHERE id = p_request_id;

    ELSIF p_decision = 'rejected' THEN
        UPDATE public.stage_requests
        SET status = 'rejected',
            reviewer_id = v_actor_id,
            reviewer_feedback = p_feedback,
            reviewed_at = timezone('utc'::text, now())
        WHERE id = p_request_id;
    END IF;

    -- Record in reviews table
    INSERT INTO public.reviews (
        reviewer_id,
        target_type,
        target_id,
        decision,
        feedback,
        created_at
    ) VALUES (
        v_actor_id,
        'stage_request',
        p_request_id,
        p_decision,
        p_feedback,
        timezone('utc'::text, now())
    );

    -- Log tamper-evident audit event
    INSERT INTO public.audit_events (
        actor_user_id,
        action,
        target_type,
        target_id,
        metadata
    ) VALUES (
        v_actor_id,
        'STAGE_TRANSITION_' || UPPER(p_decision),
        'stage_request',
        p_request_id,
        jsonb_build_object(
            'project_id', v_req.project_id,
            'from_stage', v_req.from_stage,
            'to_stage', v_req.to_stage,
            'decision', p_decision
        )
    );

    RETURN jsonb_build_object(
        'success', true,
        'decision', p_decision,
        'new_stage', CASE WHEN p_decision = 'approved' THEN v_req.to_stage ELSE v_req.from_stage END
    );
END;
$$;

-- ===== 20261112000000_profile_links_and_evidence.sql =====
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

-- ===== 20261113000000_project_enhancements.sql =====
-- Campus Innovation OS: Project Enhancements & Stage Guard Triggers
-- Migration: 20261113000000_project_enhancements.sql

-- 1. Add expected_outcome to projects table
ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS expected_outcome TEXT;

-- 2. Add progress_description to stage_requests table
ALTER TABLE public.stage_requests
ADD COLUMN IF NOT EXISTS progress_description TEXT;

-- 3. Database Trigger: Prevent direct modification of current_stage by client updates
-- Stage progression must occur exclusively through decide_stage_transition RPC
CREATE OR REPLACE FUNCTION public.guard_project_stage_modification()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    -- If current_stage is being altered directly outside of the authorized transition RPC
    IF OLD.current_stage IS DISTINCT FROM NEW.current_stage THEN
        IF current_setting('campus_os.stage_transition_in_progress', true) IS DISTINCT FROM 'true' THEN
            RAISE EXCEPTION 'Security Violation: Approved current_stage cannot be directly modified. Submit an evidence-backed stage_request for mentor review.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_project_stage ON public.projects;
CREATE TRIGGER trg_guard_project_stage
BEFORE UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION public.guard_project_stage_modification();

-- 4. Update decide_stage_transition to set transaction flag allowing current_stage update
CREATE OR REPLACE FUNCTION public.decide_stage_transition(
    p_request_id UUID,
    p_decision TEXT, -- 'approved', 'changes_requested', 'rejected'
    p_feedback TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_req RECORD;
    v_actor_id UUID;
    v_is_authorized BOOLEAN;
    v_history_id UUID;
BEGIN
    v_actor_id := auth.uid();
    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'Unauthenticated request';
    END IF;

    -- Fetch stage request with project details
    SELECT sr.*, p.department_id, p.mentor_id, p.current_stage AS proj_stage
    INTO v_req
    FROM public.stage_requests sr
    JOIN public.projects p ON sr.project_id = p.id
    WHERE sr.id = p_request_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Stage request not found';
    END IF;

    -- Verify reviewer authorization (Assigned mentor or Department Admin)
    v_is_authorized := (v_req.mentor_id = v_actor_id) OR public.is_department_admin(v_actor_id, v_req.department_id);
    IF NOT v_is_authorized THEN
        RAISE EXCEPTION 'Unauthorized: Only the assigned mentor or department admin may decide this stage transition';
    END IF;

    IF v_req.status NOT IN ('submitted', 'under_review') THEN
        RAISE EXCEPTION 'Stage request has already been resolved';
    END IF;

    IF p_decision NOT IN ('approved', 'changes_requested', 'rejected') THEN
        RAISE EXCEPTION 'Invalid decision value';
    END IF;

    -- Apply decision atomically
    IF p_decision = 'approved' THEN
        -- Set session variable allowing trigger to permit stage advance
        PERFORM set_config('campus_os.stage_transition_in_progress', 'true', true);

        -- 1. Update request status
        UPDATE public.stage_requests
        SET status = 'verified',
            reviewer_id = v_actor_id,
            reviewer_feedback = p_feedback,
            reviewed_at = timezone('utc'::text, now())
        WHERE id = p_request_id;

        -- 2. Advance project stage
        UPDATE public.projects
        SET current_stage = v_req.to_stage,
            updated_at = timezone('utc'::text, now())
        WHERE id = v_req.project_id;

        -- 3. Append immutable stage history record
        INSERT INTO public.project_stage_history (
            project_id,
            stage_request_id,
            from_stage,
            to_stage,
            approved_by,
            evidence_summary,
            created_at
        ) VALUES (
            v_req.project_id,
            p_request_id,
            v_req.from_stage,
            v_req.to_stage,
            v_actor_id,
            COALESCE(v_req.progress_description, v_req.student_notes),
            timezone('utc'::text, now())
        ) RETURNING id INTO v_history_id;

    ELSIF p_decision = 'changes_requested' THEN
        UPDATE public.stage_requests
        SET status = 'changes_requested',
            reviewer_id = v_actor_id,
            reviewer_feedback = p_feedback,
            reviewed_at = timezone('utc'::text, now())
        WHERE id = p_request_id;

    ELSIF p_decision = 'rejected' THEN
        UPDATE public.stage_requests
        SET status = 'rejected',
            reviewer_id = v_actor_id,
            reviewer_feedback = p_feedback,
            reviewed_at = timezone('utc'::text, now())
        WHERE id = p_request_id;
    END IF;

    -- Record in reviews table
    INSERT INTO public.reviews (
        reviewer_id,
        target_type,
        target_id,
        decision,
        feedback,
        created_at
    ) VALUES (
        v_actor_id,
        'stage_request',
        p_request_id,
        p_decision,
        p_feedback,
        timezone('utc'::text, now())
    );

    -- Log tamper-evident audit event
    INSERT INTO public.audit_events (
        actor_user_id,
        action,
        target_type,
        target_id,
        metadata
    ) VALUES (
        v_actor_id,
        'STAGE_TRANSITION_' || UPPER(p_decision),
        'stage_request',
        p_request_id,
        jsonb_build_object(
            'project_id', v_req.project_id,
            'from_stage', v_req.from_stage,
            'to_stage', v_req.to_stage,
            'decision', p_decision
        )
    );

    RETURN jsonb_build_object(
        'success', true,
        'decision', p_decision,
        'new_stage', CASE WHEN p_decision = 'approved' THEN v_req.to_stage ELSE v_req.from_stage END
    );
END;
$$;

-- ===== 20261113000001_enhancements_schema.sql =====
-- Campus Innovation OS: Additive Enhancements Schema
-- Migration: 20261113000001_enhancements_schema.sql
-- Features: Project Points, Collaboration Invitations, Opportunities & Applications

-- 1. PROJECT POINTS (LIGHT GAMIFICATION)
CREATE TABLE IF NOT EXISTS public.project_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    points INTEGER NOT NULL CHECK (points > 0),
    reason TEXT NOT NULL,
    source_type TEXT NOT NULL CHECK (
        source_type IN (
            'project_created',
            'stage_transition_approved',
            'achievement_verified',
            'contributor_added'
        )
    ),
    source_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_project_points_source UNIQUE (user_id, source_type, source_id)
);

CREATE INDEX IF NOT EXISTS idx_project_points_project ON public.project_points(project_id);
CREATE INDEX IF NOT EXISTS idx_project_points_user ON public.project_points(user_id);
CREATE INDEX IF NOT EXISTS idx_project_points_created ON public.project_points(created_at);

-- 2. COLLABORATION INVITATIONS
CREATE TABLE IF NOT EXISTS public.collaboration_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    inviter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    invitee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    contribution_role TEXT NOT NULL DEFAULT 'contributor',
    message TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_collab_invitations_invitee ON public.collaboration_invitations(invitee_id, status);
CREATE INDEX IF NOT EXISTS idx_collab_invitations_project ON public.collaboration_invitations(project_id);

-- 3. OPEN COLLABORATION OPPORTUNITIES
CREATE TABLE IF NOT EXISTS public.collaboration_opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    required_skills TEXT[] NOT NULL DEFAULT '{}',
    spots_available INTEGER NOT NULL DEFAULT 1 CHECK (spots_available >= 1),
    expected_contribution TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_collab_opportunities_status ON public.collaboration_opportunities(status, created_at);
CREATE INDEX IF NOT EXISTS idx_collab_opportunities_project ON public.collaboration_opportunities(project_id);

-- 4. COLLABORATION APPLICATIONS
CREATE TABLE IF NOT EXISTS public.collaboration_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    opportunity_id UUID NOT NULL REFERENCES public.collaboration_opportunities(id) ON DELETE CASCADE,
    applicant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    statement TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_opp_applicant UNIQUE (opportunity_id, applicant_id)
);

CREATE INDEX IF NOT EXISTS idx_collab_applications_opportunity ON public.collaboration_applications(opportunity_id);
CREATE INDEX IF NOT EXISTS idx_collab_applications_applicant ON public.collaboration_applications(applicant_id);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

ALTER TABLE public.project_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_applications ENABLE ROW LEVEL SECURITY;

-- 1. Project Points RLS
CREATE POLICY "Project points viewable by project viewers"
ON public.project_points FOR SELECT
TO authenticated
USING (
    public.is_project_member(auth.uid(), project_id)
    OR user_id = auth.uid()
    OR EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = project_points.project_id AND p.visibility = 'public'
    )
);

CREATE POLICY "Authenticated users award points via verified actions"
ON public.project_points FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid()
    OR public.is_project_member(auth.uid(), project_id)
);

-- 2. Collaboration Invitations RLS
CREATE POLICY "Invitations viewable by inviter, invitee, or project members"
ON public.collaboration_invitations FOR SELECT
TO authenticated
USING (
    invitee_id = auth.uid()
    OR inviter_id = auth.uid()
    OR public.is_project_member(auth.uid(), project_id)
);

CREATE POLICY "Project members can create invitations"
ON public.collaboration_invitations FOR INSERT
TO authenticated
WITH CHECK (
    inviter_id = auth.uid()
    AND public.is_project_member(auth.uid(), project_id)
);

CREATE POLICY "Invitee or inviter can update invitation status"
ON public.collaboration_invitations FOR UPDATE
TO authenticated
USING (
    invitee_id = auth.uid()
    OR inviter_id = auth.uid()
)
WITH CHECK (
    invitee_id = auth.uid()
    OR inviter_id = auth.uid()
);

-- 3. Collaboration Opportunities RLS
CREATE POLICY "Open opportunities viewable by authenticated users"
ON public.collaboration_opportunities FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Project leads can create opportunities"
ON public.collaboration_opportunities FOR INSERT
TO authenticated
WITH CHECK (
    owner_id = auth.uid()
    AND public.is_project_member(auth.uid(), project_id)
);

CREATE POLICY "Opportunity owners can update opportunities"
ON public.collaboration_opportunities FOR UPDATE
TO authenticated
USING (owner_id = auth.uid())
WITH CHECK (owner_id = auth.uid());

-- 4. Collaboration Applications RLS
CREATE POLICY "Applications viewable by applicant or opportunity owner"
ON public.collaboration_applications FOR SELECT
TO authenticated
USING (
    applicant_id = auth.uid()
    OR EXISTS (
        SELECT 1 FROM public.collaboration_opportunities o
        WHERE o.id = collaboration_applications.opportunity_id
          AND o.owner_id = auth.uid()
    )
);

CREATE POLICY "Students can apply for opportunities"
ON public.collaboration_applications FOR INSERT
TO authenticated
WITH CHECK (applicant_id = auth.uid());

CREATE POLICY "Opportunity owners can update application status"
ON public.collaboration_applications FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.collaboration_opportunities o
        WHERE o.id = collaboration_applications.opportunity_id
          AND o.owner_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.collaboration_opportunities o
        WHERE o.id = collaboration_applications.opportunity_id
          AND o.owner_id = auth.uid()
    )
);

-- ===== 20261124000000_waitlist.sql =====
-- Landing-page waitlist. Anyone may add a row; nobody can read rows without the service role.
create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null check (position('@' in email) > 1 and length(email) <= 254),
  role text not null check (role in ('student', 'teacher', 'recruiter')),
  college text check (college is null or length(college) <= 120),
  created_at timestamptz not null default now()
);

create unique index if not exists waitlist_signups_email_role_key on public.waitlist_signups (lower(email), role);

alter table public.waitlist_signups enable row level security;

drop policy if exists "anyone can join the waitlist" on public.waitlist_signups;
create policy "anyone can join the waitlist" on public.waitlist_signups
  for insert to anon, authenticated with check (true);
-- No select, update or delete policy: rows are readable only through the service role.

-- ===== 20261127000000_live_loop.sql =====
-- Makes the student -> mentor loop work: sign-up, mentor choice, evidence, review, points.
-- Apply after all earlier migrations. Do NOT combine with production_schema_consolidated.sql.

-- 1. SIGN-UP: create profile + membership in the database, so it works with or without email confirmation.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  m JSONB := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  v_slug TEXT := m->>'slug';
  v_role TEXT := m->>'role';
  v_dept public.departments%ROWTYPE;
BEGIN
  -- Users created without app sign-up data (e.g. from the dashboard) are left alone.
  IF v_slug IS NULL THEN RETURN NEW; END IF;
  -- Metadata is client-controlled: only unprivileged roles are accepted.
  IF v_role IS NULL OR v_role NOT IN ('student', 'mentor') THEN
    RAISE EXCEPTION 'Invalid sign-up role';
  END IF;
  IF v_slug !~ '^[a-z0-9-]{3,30}$' THEN RAISE EXCEPTION 'Invalid profile handle'; END IF;
  SELECT * INTO v_dept FROM public.departments
    WHERE id = (m->>'department_id')::uuid AND institution_id = (m->>'institution_id')::uuid;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown department'; END IF;
  -- The app pre-check cannot see private profiles, so resolve collisions here.
  IF EXISTS (SELECT 1 FROM public.profiles WHERE slug = v_slug) THEN
    v_slug := left(v_slug, 21) || '-' || left(NEW.id::text, 8);
  END IF;

  INSERT INTO public.profiles (id, display_name, slug)
  VALUES (NEW.id, left(COALESCE(NULLIF(trim(m->>'display_name'), ''), 'New user'), 60), v_slug);

  INSERT INTO public.memberships (user_id, institution_id, department_id, role, status)
  VALUES (NEW.id, v_dept.institution_id, v_dept.id, v_role,
          CASE WHEN v_role = 'mentor' THEN 'pending' ELSE 'active' END);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. PROJECTS: the creator must be able to read the row returned by INSERT.
DROP POLICY IF EXISTS "Creators view own projects" ON public.projects;
CREATE POLICY "Creators view own projects" ON public.projects FOR SELECT TO authenticated
  USING (created_by = auth.uid());

-- 3. MENTORS: list them for students, and validate every assignment.
CREATE OR REPLACE FUNCTION public.list_department_mentors(p_department_id UUID)
RETURNS TABLE (id UUID, display_name TEXT)
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT p.id, p.display_name
  FROM public.memberships m JOIN public.profiles p ON p.id = m.user_id
  WHERE m.department_id = p_department_id AND m.role = 'mentor' AND m.status = 'active'
    AND EXISTS (SELECT 1 FROM public.memberships me
                WHERE me.user_id = auth.uid() AND me.department_id = p_department_id AND me.status = 'active')
  ORDER BY p.display_name;
$$;
REVOKE EXECUTE ON FUNCTION public.list_department_mentors(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_department_mentors(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.guard_project_mentor()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.mentor_id IS NOT DISTINCT FROM OLD.mentor_id AND NEW.department_id = OLD.department_id THEN
      RETURN NEW;
    END IF;
    IF auth.uid() IS NOT NULL AND NOT public.is_department_admin(auth.uid(), OLD.department_id)
       AND (OLD.mentor_id IS NOT NULL OR NEW.department_id <> OLD.department_id) THEN
      RAISE EXCEPTION 'Only a department admin may change the mentor or department';
    END IF;
  END IF;
  IF NEW.mentor_id IS NOT NULL AND (
       NEW.mentor_id = NEW.created_by
       OR EXISTS (SELECT 1 FROM public.project_members WHERE project_id = NEW.id AND user_id = NEW.mentor_id)
       OR NOT EXISTS (SELECT 1 FROM public.memberships WHERE user_id = NEW.mentor_id
            AND department_id = NEW.department_id AND role = 'mentor' AND status = 'active')) THEN
    RAISE EXCEPTION 'Mentor must be an active mentor of this department and not on the team';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_project_mentor ON public.projects;
CREATE TRIGGER trg_guard_project_mentor BEFORE INSERT OR UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.guard_project_mentor();

-- Mentors may see the names of students whose projects they mentor.
DROP POLICY IF EXISTS "Mentors view mentee profiles" ON public.profiles;
CREATE POLICY "Mentors view mentee profiles" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.projects pr
                 WHERE pr.created_by = profiles.id AND pr.mentor_id = auth.uid()));

-- 4. EVIDENCE: link files to requests, restrict who can register and read them.
ALTER TABLE public.evidence_files
  ADD COLUMN IF NOT EXISTS stage_request_id UUID REFERENCES public.stage_requests(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_evidence_stage_request ON public.evidence_files(stage_request_id);

DROP POLICY IF EXISTS "Users upload own evidence files" ON public.evidence_files;
CREATE POLICY "Users upload own evidence files" ON public.evidence_files FOR INSERT TO authenticated
  WITH CHECK (owner_user_id = auth.uid() AND split_part(storage_path, '/', 1) = auth.uid()::text
              AND stage_request_id IS NULL  -- request evidence is written only by submit_stage_request
              AND (project_id IS NULL OR public.is_project_member(auth.uid(), project_id)));

-- Previously any active mentor in any institution could read every file.
DROP POLICY IF EXISTS "Users and assigned mentors can read evidence" ON storage.objects;
CREATE POLICY "Users and assigned mentors can read evidence" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'evidence' AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR EXISTS (
      SELECT 1 FROM public.evidence_files e
      LEFT JOIN public.projects p ON p.id = e.project_id
      LEFT JOIN public.achievements a ON a.id = e.achievement_id
      WHERE e.storage_path = objects.name AND (
        p.mentor_id = auth.uid()
        OR public.is_project_member(auth.uid(), p.id)
        OR public.is_department_admin(auth.uid(), p.department_id)
        OR EXISTS (SELECT 1 FROM public.memberships m WHERE m.user_id = auth.uid()
                   AND m.department_id = a.department_id AND m.status = 'active'
                   AND m.role IN ('mentor', 'department_admin'))))));

-- 5. STAGE REQUESTS: one atomic, validated entry point instead of direct inserts.
CREATE OR REPLACE FUNCTION public.submit_stage_request(
  p_project_id UUID, p_from TEXT, p_to TEXT, p_progress TEXT, p_notes TEXT,
  p_file_name TEXT, p_storage_path TEXT, p_mime TEXT, p_size BIGINT)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_project public.projects%ROWTYPE;
  v_id UUID;
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'Unauthenticated request'; END IF;
  SELECT * INTO v_project FROM public.projects WHERE id = p_project_id FOR UPDATE;
  IF NOT FOUND OR NOT public.is_project_member(v_actor, p_project_id) THEN
    RAISE EXCEPTION 'Project not found';
  END IF;
  IF v_project.mentor_id IS NULL THEN RAISE EXCEPTION 'Assign a mentor before requesting a stage change'; END IF;
  IF v_project.current_stage <> p_from OR NOT public.is_valid_stage_progression(p_from, p_to) THEN
    RAISE EXCEPTION 'Invalid stage progression';
  END IF;
  IF EXISTS (SELECT 1 FROM public.stage_requests WHERE project_id = p_project_id
             AND status IN ('submitted', 'under_review')) THEN
    RAISE EXCEPTION 'A request is already pending for this project';
  END IF;
  IF split_part(p_storage_path, '/', 1) <> v_actor::text OR NOT EXISTS (
       SELECT 1 FROM storage.objects WHERE bucket_id = 'evidence' AND name = p_storage_path) THEN
    RAISE EXCEPTION 'Evidence file was not uploaded';
  END IF;

  INSERT INTO public.stage_requests (project_id, requested_by, from_stage, to_stage, status, progress_description, student_notes)
  VALUES (p_project_id, v_actor, p_from, p_to, 'submitted', p_progress, COALESCE(NULLIF(p_notes, ''), p_progress))
  RETURNING id INTO v_id;
  INSERT INTO public.evidence_files (owner_user_id, project_id, stage_request_id, storage_path, file_name, mime_type, file_size)
  VALUES (v_actor, p_project_id, v_id, p_storage_path, p_file_name, p_mime, p_size);
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (v_actor, 'STAGE_TRANSITION_REQUESTED', 'stage_request', v_id,
          jsonb_build_object('projectId', p_project_id, 'fromStage', p_from, 'toStage', p_to));
  RETURN v_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.submit_stage_request(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, BIGINT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_stage_request(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, BIGINT) TO authenticated;
DROP POLICY IF EXISTS "Project members can insert stage requests" ON public.stage_requests;

-- 6. DECISIONS + POINTS: no self-review, no stale or skipped stages, points awarded in the same transaction.
CREATE OR REPLACE FUNCTION public.decide_stage_transition(p_request_id UUID, p_decision TEXT, p_feedback TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_req RECORD;
  v_actor UUID := auth.uid();
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'Unauthenticated request'; END IF;
  SELECT sr.*, p.department_id, p.mentor_id, p.current_stage AS proj_stage
    INTO v_req
    FROM public.stage_requests sr JOIN public.projects p ON p.id = sr.project_id
    WHERE sr.id = p_request_id FOR UPDATE OF sr, p;
  IF NOT FOUND THEN RAISE EXCEPTION 'Stage request not found'; END IF;
  IF NOT COALESCE(v_req.mentor_id = v_actor, false)
     AND NOT public.is_department_admin(v_actor, v_req.department_id) THEN
    RAISE EXCEPTION 'Unauthorized: only the assigned mentor or department admin may decide';
  END IF;
  IF v_req.requested_by = v_actor OR public.is_project_member(v_actor, v_req.project_id) THEN
    RAISE EXCEPTION 'You cannot review your own project';
  END IF;
  IF v_req.status NOT IN ('submitted', 'under_review') THEN RAISE EXCEPTION 'Stage request has already been resolved'; END IF;
  IF p_decision IS NULL OR p_decision NOT IN ('approved', 'changes_requested', 'rejected') THEN
    RAISE EXCEPTION 'Invalid decision value';
  END IF;
  IF p_decision = 'approved' AND (v_req.proj_stage <> v_req.from_stage
       OR NOT public.is_valid_stage_progression(v_req.from_stage, v_req.to_stage)) THEN
    RAISE EXCEPTION 'Invalid stage progression';
  END IF;

  UPDATE public.stage_requests
  SET status = CASE WHEN p_decision = 'approved' THEN 'verified' ELSE p_decision END,
      reviewer_id = v_actor, reviewer_feedback = p_feedback, reviewed_at = now()
  WHERE id = p_request_id;

  IF p_decision = 'approved' THEN
    PERFORM set_config('campus_os.stage_transition_in_progress', 'true', true);
    UPDATE public.projects SET current_stage = v_req.to_stage, updated_at = now() WHERE id = v_req.project_id;
    PERFORM set_config('campus_os.stage_transition_in_progress', 'false', true);
    INSERT INTO public.project_stage_history (project_id, stage_request_id, from_stage, to_stage, approved_by, evidence_summary)
    VALUES (v_req.project_id, p_request_id, v_req.from_stage, v_req.to_stage, v_actor,
            COALESCE(v_req.progress_description, v_req.student_notes));
    INSERT INTO public.project_points (project_id, user_id, points, reason, source_type, source_id)
    VALUES (v_req.project_id, v_req.requested_by, 25,
            'Stage progression to ' || v_req.to_stage || ' approved', 'stage_transition_approved', p_request_id)
    ON CONFLICT (user_id, source_type, source_id) DO NOTHING;
  END IF;

  INSERT INTO public.reviews (reviewer_id, target_type, target_id, decision, feedback)
  VALUES (v_actor, 'stage_request', p_request_id, p_decision, p_feedback);
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (v_actor, 'STAGE_TRANSITION_' || upper(p_decision), 'stage_request', p_request_id,
          jsonb_build_object('project_id', v_req.project_id, 'from_stage', v_req.from_stage,
                             'to_stage', v_req.to_stage, 'decision', p_decision));
  RETURN jsonb_build_object('success', true, 'decision', p_decision,
    'new_stage', CASE WHEN p_decision = 'approved' THEN v_req.to_stage ELSE v_req.from_stage END);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.decide_stage_transition(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.decide_stage_transition(UUID, TEXT, TEXT) TO authenticated;

-- Points are now written only by database functions (clients could previously insert any value).
DROP POLICY IF EXISTS "Authenticated users award points via verified actions" ON public.project_points;

-- ===== 20261127000001_achievement_review.sql =====
-- Achievements: only a department reviewer can decide them. Apply after 20261127000000_live_loop.sql.

-- Students previously could set their own draft to 'verified'. Guard the protected columns for all client writes.
CREATE OR REPLACE FUNCTION public.guard_achievement_review()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF auth.uid() IS NULL OR current_setting('campus_os.achievement_review', true) = 'true' THEN RETURN NEW; END IF;
  IF NEW.verification_status NOT IN ('draft', 'submitted')
     OR (TG_OP = 'INSERT' AND (NEW.reviewer_id IS NOT NULL OR NEW.reviewer_feedback IS NOT NULL OR NEW.reviewed_at IS NOT NULL))
     OR (TG_OP = 'UPDATE' AND (NEW.reviewer_id, NEW.reviewer_feedback, NEW.reviewed_at, NEW.user_id)
         IS DISTINCT FROM (OLD.reviewer_id, OLD.reviewer_feedback, OLD.reviewed_at, OLD.user_id)) THEN
    RAISE EXCEPTION 'Only a faculty reviewer can verify an achievement';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.memberships WHERE user_id = auth.uid() AND status = 'active'
                 AND department_id = NEW.department_id AND institution_id = NEW.institution_id) THEN
    RAISE EXCEPTION 'You are not a member of that department';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_achievement_review ON public.achievements;
CREATE TRIGGER trg_guard_achievement_review BEFORE INSERT OR UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.guard_achievement_review();

CREATE OR REPLACE FUNCTION public.decide_achievement(p_achievement_id UUID, p_decision TEXT, p_feedback TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_actor UUID := auth.uid();
  v public.achievements%ROWTYPE;
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'Unauthenticated request'; END IF;
  SELECT * INTO v FROM public.achievements WHERE id = p_achievement_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Achievement not found'; END IF;
  IF v.user_id = v_actor THEN RAISE EXCEPTION 'You cannot review your own achievement'; END IF;
  IF NOT public.is_platform_admin(v_actor) AND NOT EXISTS (
       SELECT 1 FROM public.memberships WHERE user_id = v_actor AND department_id = v.department_id
       AND role IN ('mentor', 'department_admin') AND status = 'active') THEN
    RAISE EXCEPTION 'Unauthorized: only faculty of this department may review';
  END IF;
  IF v.verification_status NOT IN ('submitted', 'under_review') THEN RAISE EXCEPTION 'Achievement is not awaiting review'; END IF;
  IF p_decision IS NULL OR p_decision NOT IN ('verified', 'changes_requested', 'rejected') THEN RAISE EXCEPTION 'Invalid decision value'; END IF;
  IF length(trim(COALESCE(p_feedback, ''))) < 5 THEN RAISE EXCEPTION 'Feedback is required'; END IF;

  PERFORM set_config('campus_os.achievement_review', 'true', true);
  UPDATE public.achievements SET verification_status = p_decision, reviewer_id = v_actor,
         reviewer_feedback = p_feedback, reviewed_at = now() WHERE id = v.id;
  PERFORM set_config('campus_os.achievement_review', 'false', true);
  INSERT INTO public.reviews (reviewer_id, target_type, target_id, decision, feedback)
  VALUES (v_actor, 'achievement', v.id, CASE WHEN p_decision = 'verified' THEN 'approved' ELSE p_decision END, p_feedback);
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (v_actor, 'ACHIEVEMENT_' || upper(p_decision), 'achievement', v.id, jsonb_build_object('decision', p_decision));
END;
$$;
REVOKE EXECUTE ON FUNCTION public.decide_achievement(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.decide_achievement(UUID, TEXT, TEXT) TO authenticated;

-- Reviews are written only by the decision functions.
DROP POLICY IF EXISTS "Authorized mentors insert reviews" ON public.reviews;

DROP POLICY IF EXISTS "Reviewers view achievement submitters" ON public.profiles;
CREATE POLICY "Reviewers view achievement submitters" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.achievements a JOIN public.memberships m ON m.department_id = a.department_id
                 WHERE a.user_id = profiles.id AND a.verification_status <> 'draft'
                 AND m.user_id = auth.uid() AND m.role IN ('mentor', 'department_admin') AND m.status = 'active'));

-- Evidence may only be attached to one's own achievement.
DROP POLICY IF EXISTS "Users upload own evidence files" ON public.evidence_files;
CREATE POLICY "Users upload own evidence files" ON public.evidence_files FOR INSERT TO authenticated
  WITH CHECK (owner_user_id = auth.uid() AND split_part(storage_path, '/', 1) = auth.uid()::text
              AND stage_request_id IS NULL
              AND (project_id IS NULL OR public.is_project_member(auth.uid(), project_id))
              AND (achievement_id IS NULL OR EXISTS (SELECT 1 FROM public.achievements a
                   WHERE a.id = achievement_id AND a.user_id = auth.uid())));

-- ===== 20261128000000_collab_roles_notifications.sql =====
-- Collaboration loop, membership governance, notifications. Run after 20261127000001.

-- 1. MEMBERSHIPS: all decisions go through decide_membership (department admins could previously grant any role).
DROP POLICY IF EXISTS "Department admin updates department memberships" ON public.memberships;

CREATE OR REPLACE FUNCTION public.list_memberships()
RETURNS TABLE (id UUID, user_id UUID, display_name TEXT, role TEXT, status TEXT, department TEXT, created_at TIMESTAMPTZ)
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT m.id, m.user_id, p.display_name, m.role, m.status, d.name, m.created_at
  FROM public.memberships m
  JOIN public.profiles p ON p.id = m.user_id
  JOIN public.departments d ON d.id = m.department_id
  WHERE public.is_platform_admin(auth.uid()) OR public.is_department_admin(auth.uid(), m.department_id)
  ORDER BY (m.status = 'pending') DESC, p.display_name;
$$;

CREATE OR REPLACE FUNCTION public.decide_membership(p_membership_id UUID, p_decision TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m public.memberships%ROWTYPE;
BEGIN
  IF p_decision NOT IN ('active', 'rejected') THEN RAISE EXCEPTION 'Invalid decision'; END IF;
  SELECT * INTO m FROM public.memberships WHERE id = p_membership_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Membership not found'; END IF;
  IF m.user_id = auth.uid() THEN RAISE EXCEPTION 'You cannot decide your own membership'; END IF;
  IF NOT (public.is_platform_admin(auth.uid())
          OR (public.is_department_admin(auth.uid(), m.department_id) AND m.role IN ('student', 'mentor'))) THEN
    RAISE EXCEPTION 'Not authorized to decide this membership';
  END IF;
  UPDATE public.memberships SET status = p_decision WHERE id = m.id;
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'MEMBERSHIP_' || upper(p_decision), 'membership', m.id,
          jsonb_build_object('user_id', m.user_id, 'role', m.role));
END;
$$;

-- Clients may only append the events the app itself writes; decision events come from functions.
DROP POLICY IF EXISTS "Authenticated users can append audit events" ON public.audit_events;
CREATE POLICY "Authenticated users can append audit events" ON public.audit_events FOR INSERT TO authenticated
  WITH CHECK (actor_user_id = auth.uid() AND action IN ('PROJECT_CREATED', 'ACHIEVEMENT_SUBMITTED', 'POINTS_AWARDED'));

-- 2. COLLABORATION
CREATE UNIQUE INDEX IF NOT EXISTS uq_pending_invitation
  ON public.collaboration_invitations(project_id, invitee_id) WHERE status = 'pending';

DROP POLICY IF EXISTS "Project members can create invitations" ON public.collaboration_invitations;
CREATE POLICY "Project members can create invitations" ON public.collaboration_invitations FOR INSERT TO authenticated
  WITH CHECK (inviter_id = auth.uid() AND status = 'pending' AND invitee_id <> auth.uid()
              AND public.is_project_member(auth.uid(), project_id)
              AND NOT public.is_project_member(invitee_id, project_id));
DROP POLICY IF EXISTS "Invitee or inviter can update invitation status" ON public.collaboration_invitations;

DROP POLICY IF EXISTS "Students can apply for opportunities" ON public.collaboration_applications;
CREATE POLICY "Students can apply for opportunities" ON public.collaboration_applications FOR INSERT TO authenticated
  WITH CHECK (applicant_id = auth.uid() AND status = 'pending' AND EXISTS (
    SELECT 1 FROM public.collaboration_opportunities o
    WHERE o.id = opportunity_id AND o.status = 'open' AND o.owner_id <> auth.uid()
      AND NOT public.is_project_member(auth.uid(), o.project_id)));
DROP POLICY IF EXISTS "Opportunity owners can update application status" ON public.collaboration_applications;

CREATE OR REPLACE FUNCTION public.respond_invitation(p_invitation_id UUID, p_decision TEXT)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE i public.collaboration_invitations%ROWTYPE;
BEGIN
  IF p_decision NOT IN ('accepted', 'declined') THEN RAISE EXCEPTION 'Invalid decision'; END IF;
  SELECT * INTO i FROM public.collaboration_invitations WHERE id = p_invitation_id FOR UPDATE;
  IF NOT FOUND OR i.invitee_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Invitation not found'; END IF;
  IF i.status <> 'pending' THEN RAISE EXCEPTION 'Invitation already answered'; END IF;
  UPDATE public.collaboration_invitations SET status = p_decision, updated_at = now() WHERE id = i.id;
  IF p_decision = 'accepted' THEN
    INSERT INTO public.project_members (project_id, user_id, membership_role, contribution_summary)
    VALUES (i.project_id, i.invitee_id, 'contributor', i.contribution_role)
    ON CONFLICT (project_id, user_id) DO NOTHING;
  END IF;
  RETURN i.project_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.respond_application(p_application_id UUID, p_decision TEXT)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  a public.collaboration_applications%ROWTYPE;
  o public.collaboration_opportunities%ROWTYPE;
BEGIN
  IF p_decision NOT IN ('accepted', 'rejected') THEN RAISE EXCEPTION 'Invalid decision'; END IF;
  SELECT * INTO a FROM public.collaboration_applications WHERE id = p_application_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Application not found'; END IF;
  -- Lock the opportunity so concurrent accepts cannot exceed the spots.
  SELECT * INTO o FROM public.collaboration_opportunities WHERE id = a.opportunity_id FOR UPDATE;
  IF o.owner_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Application not found'; END IF;
  SELECT * INTO a FROM public.collaboration_applications WHERE id = p_application_id FOR UPDATE;
  IF a.status <> 'pending' THEN RAISE EXCEPTION 'Application already decided'; END IF;
  IF p_decision = 'accepted' AND o.status <> 'open' THEN RAISE EXCEPTION 'No spots left'; END IF;
  UPDATE public.collaboration_applications SET status = p_decision WHERE id = a.id;
  IF p_decision = 'accepted' THEN
    INSERT INTO public.project_members (project_id, user_id, membership_role, contribution_summary)
    VALUES (o.project_id, a.applicant_id, 'contributor', left('Hub: ' || o.title, 200))
    ON CONFLICT (project_id, user_id) DO NOTHING;
    IF (SELECT count(*) FROM public.collaboration_applications WHERE opportunity_id = o.id AND status = 'accepted') >= o.spots_available THEN
      UPDATE public.collaboration_opportunities SET status = 'closed', updated_at = now() WHERE id = o.id;
    END IF;
  END IF;
  RETURN o.project_id;
END;
$$;

-- Students of the caller's institution who have not made their profile private.
CREATE OR REPLACE FUNCTION public.search_students(p_query TEXT)
RETURNS TABLE (id UUID, display_name TEXT, slug TEXT, programme TEXT, study_year INTEGER, skills TEXT[])
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT p.id, p.display_name, p.slug, p.programme, p.study_year, p.skills
  FROM public.profiles p
  WHERE p.id <> auth.uid() AND p.visibility <> 'private'
    AND EXISTS (SELECT 1 FROM public.memberships s JOIN public.memberships me
                  ON me.institution_id = s.institution_id AND me.user_id = auth.uid() AND me.status = 'active'
                WHERE s.user_id = p.id AND s.role = 'student' AND s.status = 'active')
    AND (coalesce(trim(p_query), '') = ''
         OR strpos(lower(p.display_name || ' ' || coalesce(p.programme, '') || ' ' || array_to_string(p.skills, ' ')),
                   lower(trim(p_query))) > 0)
  ORDER BY p.display_name LIMIT 20;
$$;

-- People in a collaboration may see each other's profile; invitees may see the project.
CREATE OR REPLACE FUNCTION public.shares_collaboration(p_a UUID, p_b UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.project_members x JOIN public.project_members y USING (project_id)
                 WHERE x.user_id = p_a AND y.user_id = p_b)
      OR EXISTS (SELECT 1 FROM public.collaboration_invitations i
                 WHERE (i.inviter_id = p_a AND i.invitee_id = p_b) OR (i.inviter_id = p_b AND i.invitee_id = p_a))
      OR EXISTS (SELECT 1 FROM public.collaboration_applications a
                 JOIN public.collaboration_opportunities o ON o.id = a.opportunity_id
                 WHERE o.owner_id = p_a AND a.applicant_id = p_b);
$$;
DROP POLICY IF EXISTS "Collaborators view each other" ON public.profiles;
CREATE POLICY "Collaborators view each other" ON public.profiles FOR SELECT TO authenticated
  USING (public.shares_collaboration(auth.uid(), id));

CREATE OR REPLACE FUNCTION public.has_pending_invitation(p_user UUID, p_project UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.collaboration_invitations
                 WHERE invitee_id = p_user AND project_id = p_project AND status = 'pending');
$$;
DROP POLICY IF EXISTS "Invitees view invited projects" ON public.projects;
CREATE POLICY "Invitees view invited projects" ON public.projects FOR SELECT TO authenticated
  USING (public.has_pending_invitation(auth.uid(), id));

-- 3. NOTIFICATIONS: written only by triggers; the recipient reads and marks them.
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  href TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, created_at DESC);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.notifications FROM anon, authenticated;
GRANT SELECT, UPDATE (read_at) ON public.notifications TO authenticated;
DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
CREATE POLICY "Users read own notifications" ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Users mark own notifications" ON public.notifications;
CREATE POLICY "Users mark own notifications" ON public.notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.notify_event()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_user UUID; v_msg TEXT; v_href TEXT; v_title TEXT;
BEGIN
  IF TG_TABLE_NAME = 'stage_requests' THEN
    SELECT title, mentor_id INTO v_title, v_user FROM public.projects WHERE id = NEW.project_id;
    IF TG_OP = 'INSERT' THEN
      v_msg := 'Stage review requested for ' || v_title; v_href := '/dashboard/mentor/queue';
    ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
      v_user := NEW.requested_by; v_href := '/dashboard/student/projects/' || NEW.project_id;
      v_msg := v_title || ': stage request ' || replace(NEW.status, '_', ' ');
    END IF;
  ELSIF TG_TABLE_NAME = 'achievements' THEN
    IF NEW.verification_status IS DISTINCT FROM OLD.verification_status
       AND NEW.verification_status IN ('verified', 'changes_requested', 'rejected') THEN
      v_user := NEW.user_id; v_href := '/dashboard/student/achievements';
      v_msg := NEW.title || ': ' || replace(NEW.verification_status, '_', ' ');
    END IF;
  ELSIF TG_TABLE_NAME = 'collaboration_invitations' THEN
    SELECT title INTO v_title FROM public.projects WHERE id = NEW.project_id;
    IF TG_OP = 'INSERT' THEN
      v_user := NEW.invitee_id; v_msg := 'You are invited to join ' || v_title; v_href := '/dashboard/student/collaborate';
    ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
      v_user := NEW.inviter_id; v_msg := 'Invitation to ' || v_title || ' ' || NEW.status;
      v_href := '/dashboard/student/projects/' || NEW.project_id;
    END IF;
  ELSIF TG_TABLE_NAME = 'collaboration_applications' THEN
    SELECT title, owner_id INTO v_title, v_user FROM public.collaboration_opportunities WHERE id = NEW.opportunity_id;
    v_href := '/dashboard/student/collaborate';
    IF TG_OP = 'INSERT' THEN v_msg := 'New application for ' || v_title;
    ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
      v_user := NEW.applicant_id; v_msg := 'Your application for ' || v_title || ' was ' || NEW.status;
    END IF;
  ELSIF TG_TABLE_NAME = 'memberships' THEN
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      v_user := NEW.user_id; v_msg := 'Your ' || NEW.role || ' membership is ' || NEW.status; v_href := '/dashboard';
    END IF;
  END IF;
  IF v_user IS NOT NULL AND v_msg IS NOT NULL AND v_user IS DISTINCT FROM auth.uid() THEN
    INSERT INTO public.notifications (user_id, message, href) VALUES (v_user, v_msg, v_href);
  END IF;
  RETURN NEW;
END;
$$;

DO $$
DECLARE t TEXT; ev TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['stage_requests','achievements','collaboration_invitations','collaboration_applications','memberships'] LOOP
    ev := CASE WHEN t IN ('achievements','memberships') THEN 'UPDATE' ELSE 'INSERT OR UPDATE' END;
    EXECUTE format('DROP TRIGGER IF EXISTS trg_notify ON public.%I', t);
    EXECUTE format('CREATE TRIGGER trg_notify AFTER %s ON public.%I FOR EACH ROW EXECUTE FUNCTION public.notify_event()', ev, t);
  END LOOP;
END $$;

DO $$
DECLARE f TEXT;
BEGIN
  FOREACH f IN ARRAY ARRAY['list_memberships()','decide_membership(uuid,text)','respond_invitation(uuid,text)',
      'respond_application(uuid,text)','search_students(text)'] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

-- 4. REPORTING: department administrators see the names of people in their department.
DROP POLICY IF EXISTS "Department admins view department profiles" ON public.profiles;
CREATE POLICY "Department admins view department profiles" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.memberships m
                 WHERE m.user_id = profiles.id AND public.is_department_admin(auth.uid(), m.department_id)));

-- ===== 20261128000001_archive_feedback.sql =====
-- Project archive (PROJ-09), mentor feedback (MENT-05), updated_at for reporting (DASH-04). Run after 20261128000000.

-- 1. Archiving keeps every record; only the creator or a department admin may archive or restore.
CREATE OR REPLACE FUNCTION public.guard_project_archive()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (OLD.status = 'archived') IS DISTINCT FROM (NEW.status = 'archived') AND auth.uid() IS NOT NULL
     AND auth.uid() <> OLD.created_by AND NOT public.is_department_admin(auth.uid(), OLD.department_id) THEN
    RAISE EXCEPTION 'Only the project creator or a department admin may archive or restore';
  END IF;
  NEW.updated_at := timezone('utc'::text, now());
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_project_archive ON public.projects;
CREATE TRIGGER trg_guard_project_archive BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.guard_project_archive();

-- Deleting would erase history.
DROP POLICY IF EXISTS "Creators delete own projects" ON public.projects;

CREATE OR REPLACE FUNCTION public.guard_archived_request()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.projects WHERE id = NEW.project_id AND status = 'archived') THEN
    RAISE EXCEPTION 'This project is archived';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_archived_request ON public.stage_requests;
CREATE TRIGGER trg_guard_archived_request BEFORE INSERT ON public.stage_requests
  FOR EACH ROW EXECUTE FUNCTION public.guard_archived_request();

-- 2. General feedback from the assigned mentor or department admin. Append-only.
CREATE TABLE IF NOT EXISTS public.project_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  body TEXT NOT NULL CHECK (char_length(trim(body)) BETWEEN 10 AND 2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_project_feedback ON public.project_feedback(project_id, created_at DESC);
ALTER TABLE public.project_feedback ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.can_advise_project(p_user UUID, p_project UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.projects pr WHERE pr.id = p_project
                 AND (pr.mentor_id = p_user OR public.is_department_admin(p_user, pr.department_id)));
$$;
DROP POLICY IF EXISTS "Team and advisers read feedback" ON public.project_feedback;
CREATE POLICY "Team and advisers read feedback" ON public.project_feedback FOR SELECT TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.can_advise_project(auth.uid(), project_id));
DROP POLICY IF EXISTS "Advisers write feedback" ON public.project_feedback;
CREATE POLICY "Advisers write feedback" ON public.project_feedback FOR INSERT TO authenticated
  WITH CHECK (author_id = auth.uid() AND public.can_advise_project(auth.uid(), project_id));

CREATE OR REPLACE FUNCTION public.notify_feedback()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.notifications (user_id, message, href)
  SELECT m.user_id, 'New mentor feedback on ' || p.title, '/dashboard/student/projects/' || p.id
  FROM public.project_members m JOIN public.projects p ON p.id = m.project_id
  WHERE m.project_id = NEW.project_id AND m.user_id <> NEW.author_id;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_notify_feedback ON public.project_feedback;
CREATE TRIGGER trg_notify_feedback AFTER INSERT ON public.project_feedback
  FOR EACH ROW EXECUTE FUNCTION public.notify_feedback();

-- ===== 20261128000002_evidence_lock.sql =====
-- Evidence cannot be added to an achievement that has already been decided. Run after 20261128000001.
DROP POLICY IF EXISTS "Users upload own evidence files" ON public.evidence_files;
CREATE POLICY "Users upload own evidence files" ON public.evidence_files FOR INSERT TO authenticated
  WITH CHECK (owner_user_id = auth.uid() AND split_part(storage_path, '/', 1) = auth.uid()::text
              AND stage_request_id IS NULL  -- request evidence is written only by submit_stage_request
              AND (project_id IS NULL OR public.is_project_member(auth.uid(), project_id))
              AND (achievement_id IS NULL OR EXISTS (SELECT 1 FROM public.achievements a
                   WHERE a.id = achievement_id AND a.user_id = auth.uid()
                     AND a.verification_status NOT IN ('verified', 'rejected'))));

-- ===== 20261128000003_milestones.sql =====
-- Project milestones (PROJ-08) and immutable ownership columns. Run after 20261128000002.

-- A team member could previously rewrite created_by and take over a project.
CREATE OR REPLACE FUNCTION public.guard_project_ownership()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND (NEW.created_by <> OLD.created_by OR NEW.institution_id <> OLD.institution_id) THEN
    RAISE EXCEPTION 'Project ownership cannot be changed';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_project_ownership ON public.projects;
CREATE TRIGGER trg_guard_project_ownership BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.guard_project_ownership();

CREATE TABLE IF NOT EXISTS public.project_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) BETWEEN 3 AND 120),
  due_on DATE,
  done_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_project_milestones ON public.project_milestones(project_id, created_at);
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Team manages milestones" ON public.project_milestones;
CREATE POLICY "Team manages milestones" ON public.project_milestones FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id))
  WITH CHECK (public.is_project_member(auth.uid(), project_id));
DROP POLICY IF EXISTS "Advisers read milestones" ON public.project_milestones;
CREATE POLICY "Advisers read milestones" ON public.project_milestones FOR SELECT TO authenticated
  USING (public.can_advise_project(auth.uid(), project_id));

-- ===== 20261128000004_drafts_roles_audit.sql =====
-- Draft projects (PROJ-02), role changes, database-written audit events. Run after 20261128000003.

-- 1. A draft or archived project cannot request a stage; a submitted project cannot go back to draft.
CREATE OR REPLACE FUNCTION public.guard_archived_request()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_status TEXT;
BEGIN
  SELECT status INTO v_status FROM public.projects WHERE id = NEW.project_id;
  IF v_status = 'archived' THEN RAISE EXCEPTION 'This project is archived'; END IF;
  IF v_status = 'draft' THEN RAISE EXCEPTION 'Submit the project before requesting a stage'; END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.guard_project_draft()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NEW.status = 'draft' AND OLD.status <> 'draft' THEN
    RAISE EXCEPTION 'A submitted project cannot return to draft';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_project_draft ON public.projects;
CREATE TRIGGER trg_guard_project_draft BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.guard_project_draft();

-- 2. Role changes. Platform admins set any role; department admins move people between student and mentor.
CREATE OR REPLACE FUNCTION public.set_member_role(p_membership_id UUID, p_role TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m public.memberships%ROWTYPE;
BEGIN
  IF p_role NOT IN ('student', 'mentor', 'department_admin', 'platform_admin') THEN RAISE EXCEPTION 'Unknown role'; END IF;
  SELECT * INTO m FROM public.memberships WHERE id = p_membership_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Membership not found'; END IF;
  IF m.user_id = auth.uid() THEN RAISE EXCEPTION 'You cannot change your own role'; END IF;
  IF NOT (public.is_platform_admin(auth.uid())
          OR (public.is_department_admin(auth.uid(), m.department_id)
              AND m.role IN ('student', 'mentor') AND p_role IN ('student', 'mentor'))) THEN
    RAISE EXCEPTION 'Not authorized to change this role';
  END IF;
  UPDATE public.memberships SET role = p_role WHERE id = m.id;
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'MEMBERSHIP_ROLE_ASSIGNED', 'membership', m.id, jsonb_build_object('from', m.role, 'to', p_role));
END;
$$;
REVOKE EXECUTE ON FUNCTION public.set_member_role(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_member_role(UUID, TEXT) TO authenticated;

-- 3. The database records creation events, so clients no longer write the audit log at all.
CREATE OR REPLACE FUNCTION public.audit_created()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r JSONB := to_jsonb(NEW);
BEGIN
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), TG_ARGV[0], TG_ARGV[1], NEW.id,
          jsonb_strip_nulls(jsonb_build_object('title', r->'title', 'points', r->'points', 'reason', r->'reason')));
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_audit_created ON public.projects;
CREATE TRIGGER trg_audit_created AFTER INSERT ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.audit_created('PROJECT_CREATED', 'project');
DROP TRIGGER IF EXISTS trg_audit_created ON public.achievements;
CREATE TRIGGER trg_audit_created AFTER INSERT ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.audit_created('ACHIEVEMENT_SUBMITTED', 'achievement');
DROP TRIGGER IF EXISTS trg_audit_created ON public.project_points;
CREATE TRIGGER trg_audit_created AFTER INSERT ON public.project_points
  FOR EACH ROW EXECUTE FUNCTION public.audit_created('POINTS_AWARDED', 'project_point');
DROP POLICY IF EXISTS "Authenticated users can append audit events" ON public.audit_events;

-- ===== 20261128000005_limits_cleanup.sql =====
-- Hourly submission limits and removal of unreferenced uploads. Run after 20261128000004.

CREATE OR REPLACE FUNCTION public.enforce_rate_limit()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count INTEGER;
BEGIN
  -- Server-side jobs and seeds have no user and are not limited.
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  -- Serialise one user's inserts per table so parallel requests cannot slip past the count.
  PERFORM pg_advisory_xact_lock(hashtext(TG_TABLE_NAME || auth.uid()::text));
  EXECUTE format('SELECT count(*) FROM public.%I WHERE %I = $1 AND created_at > timezone(''utc'', now()) - interval ''1 hour''',
                 TG_TABLE_NAME, TG_ARGV[0]) INTO v_count USING auth.uid();
  IF v_count >= TG_ARGV[1]::int THEN
    RAISE EXCEPTION 'Too many submissions. Try again in an hour.';
  END IF;
  RETURN NEW;
END;
$$;

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('collaboration_invitations', 'inviter_id', 20),
    ('collaboration_applications', 'applicant_id', 10),
    ('collaboration_opportunities', 'owner_id', 10),
    ('achievements', 'user_id', 20),
    ('stage_requests', 'requested_by', 10),
    ('projects', 'created_by', 10)
  ) AS t(tbl, col, lim) LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_rate_limit ON public.%I', r.tbl);
    EXECUTE format('CREATE TRIGGER trg_rate_limit BEFORE INSERT ON public.%I FOR EACH ROW EXECUTE FUNCTION public.enforce_rate_limit(%L, %L)',
                   r.tbl, r.col, r.lim);
  END LOOP;
END $$;

-- A user may delete their own upload only while no record refers to it.
CREATE OR REPLACE FUNCTION public.is_evidence_referenced(p_path TEXT)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.evidence_files WHERE storage_path = p_path);
$$;
DROP POLICY IF EXISTS "Users remove unreferenced uploads" ON storage.objects;
CREATE POLICY "Users remove unreferenced uploads" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'evidence' AND (storage.foldername(name))[1] = auth.uid()::text
         AND NOT public.is_evidence_referenced(name));

-- ===== 20261128000006_signup_departments.sql =====
-- Departments a new user can join, readable before sign-in. Run after 20261128000005.
CREATE OR REPLACE FUNCTION public.list_signup_departments()
RETURNS TABLE (id UUID, institution_id UUID, name TEXT)
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT d.id, d.institution_id, d.name FROM public.departments d ORDER BY d.name;
$$;
REVOKE EXECUTE ON FUNCTION public.list_signup_departments() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_signup_departments() TO anon, authenticated;

-- ===== 20261128000007_undo_actions.sql =====
-- Cancel invitations, close opportunities, leave or remove team members, withdraw submissions. Run after 20261128000006.
CREATE OR REPLACE FUNCTION public.cancel_invitation(p_invitation_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.collaboration_invitations SET status = 'cancelled', updated_at = now()
  WHERE id = p_invitation_id AND inviter_id = auth.uid() AND status = 'pending';
  IF NOT FOUND THEN RAISE EXCEPTION 'No pending invitation of yours with that ID'; END IF;
END;
$$;

-- The creator removes others; anyone else may remove only themselves. The creator always stays.
CREATE OR REPLACE FUNCTION public.remove_member(p_project_id UUID, p_user_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_creator UUID;
BEGIN
  SELECT created_by INTO v_creator FROM public.projects WHERE id = p_project_id;
  IF v_creator IS NULL OR (auth.uid() IS DISTINCT FROM v_creator AND auth.uid() IS DISTINCT FROM p_user_id) THEN
    RAISE EXCEPTION 'You cannot remove this member';
  END IF;
  IF p_user_id = v_creator THEN RAISE EXCEPTION 'The project creator cannot be removed'; END IF;
  DELETE FROM public.project_members WHERE project_id = p_project_id AND user_id = p_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Not a member of this project'; END IF;
END;
$$;

-- A submitter may withdraw a request nobody has decided. Achievements go back to draft.
CREATE OR REPLACE FUNCTION public.withdraw_stage_request(p_request_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.stage_requests WHERE id = p_request_id AND requested_by = auth.uid() AND status = 'submitted';
  IF NOT FOUND THEN RAISE EXCEPTION 'Only your own undecided request can be withdrawn'; END IF;
END;
$$;

DO $$
DECLARE f TEXT;
BEGIN
  FOREACH f IN ARRAY ARRAY['cancel_invitation(uuid)','remove_member(uuid,uuid)','withdraw_stage_request(uuid)'] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

-- ===== 20261128000008_withdraw_delete.sql =====
-- Withdraw a pending achievement; delete an untouched draft project. Run after 20261128000007.
CREATE OR REPLACE FUNCTION public.withdraw_achievement(p_achievement_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM set_config('campus_os.achievement_review', 'true', true);
  UPDATE public.achievements SET verification_status = 'draft'
  WHERE id = p_achievement_id AND user_id = auth.uid() AND verification_status = 'submitted';
  IF NOT FOUND THEN
    PERFORM set_config('campus_os.achievement_review', 'false', true);
    RAISE EXCEPTION 'Only your own undecided achievement can be withdrawn';
  END IF;
  PERFORM set_config('campus_os.achievement_review', 'false', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_draft_project(p_project_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.projects p
  WHERE p.id = p_project_id AND p.created_by = auth.uid() AND p.status = 'draft'
    AND NOT EXISTS (SELECT 1 FROM public.stage_requests r WHERE r.project_id = p.id)
    AND NOT EXISTS (SELECT 1 FROM public.project_stage_history h WHERE h.project_id = p.id);
  IF NOT FOUND THEN RAISE EXCEPTION 'Only your own unused draft can be deleted'; END IF;
END;
$$;

DO $$
DECLARE f TEXT;
BEGIN
  FOREACH f IN ARRAY ARRAY['withdraw_achievement(uuid)','delete_draft_project(uuid)'] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

-- ===== 20261128000009_stage_requirements.sql =====
-- Department-specific evidence requirements per stage (ADMIN-04). Run after 20261128000008.
CREATE TABLE IF NOT EXISTS public.stage_requirements (
  department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
  stage TEXT NOT NULL CHECK (stage IN ('prototype', 'validation', 'pilot', 'launched')),
  requirement TEXT NOT NULL CHECK (char_length(trim(requirement)) BETWEEN 10 AND 500),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (department_id, stage)
);
ALTER TABLE public.stage_requirements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Signed-in users read requirements" ON public.stage_requirements;
CREATE POLICY "Signed-in users read requirements" ON public.stage_requirements FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Department admins manage requirements" ON public.stage_requirements;
CREATE POLICY "Department admins manage requirements" ON public.stage_requirements FOR ALL TO authenticated
  USING (public.is_department_admin(auth.uid(), department_id) OR public.is_platform_admin(auth.uid()))
  WITH CHECK (public.is_department_admin(auth.uid(), department_id) OR public.is_platform_admin(auth.uid()));

-- ===== 20261128000010_reassign_mentor.sql =====
-- Department admins change a project's mentor (e.g. faculty leave). Run after 20261128000009.
CREATE OR REPLACE FUNCTION public.reassign_mentor(p_project_id UUID, p_mentor_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.projects%ROWTYPE;
BEGIN
  SELECT * INTO p FROM public.projects WHERE id = p_project_id FOR UPDATE;
  IF NOT FOUND OR NOT (public.is_department_admin(auth.uid(), p.department_id) OR public.is_platform_admin(auth.uid())) THEN
    RAISE EXCEPTION 'Only a department admin may reassign the mentor';
  END IF;
  -- trg_guard_project_mentor checks that the new mentor is eligible.
  UPDATE public.projects SET mentor_id = p_mentor_id WHERE id = p.id;
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'MENTOR_REASSIGNED', 'project', p.id, jsonb_build_object('from', p.mentor_id, 'to', p_mentor_id));
  INSERT INTO public.notifications (user_id, message, href)
  VALUES (p_mentor_id, 'You are now mentoring ' || p.title, '/dashboard/mentor/projects'),
         (p.created_by, 'New mentor assigned to ' || p.title, '/dashboard/student/projects/' || p.id);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.reassign_mentor(UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reassign_mentor(UUID, UUID) TO authenticated;

-- ===== 20261128000011_notify_submissions.sql =====
-- Tell department faculty when an achievement enters the review queue. Run after 20261128000010.
CREATE OR REPLACE FUNCTION public.notify_achievement_submitted()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.verification_status = 'submitted' AND (TG_OP = 'INSERT' OR OLD.verification_status <> 'submitted') THEN
    INSERT INTO public.notifications (user_id, message, href)
    SELECT m.user_id, 'Achievement to verify: ' || NEW.title, '/dashboard/mentor/queue'
    FROM public.memberships m
    WHERE m.department_id = NEW.department_id AND m.role = 'mentor' AND m.status = 'active' AND m.user_id <> NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_notify_submitted ON public.achievements;
CREATE TRIGGER trg_notify_submitted AFTER INSERT OR UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.notify_achievement_submitted();

-- ===== 20261128000012_guard_department_delete.sql =====
-- Deleting a department cascades to memberships, projects and achievements. Refuse unless it is empty.
-- Run after 20261128000011.
CREATE OR REPLACE FUNCTION public.guard_department_delete()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.memberships WHERE department_id = OLD.id)
     OR EXISTS (SELECT 1 FROM public.projects WHERE department_id = OLD.id)
     OR EXISTS (SELECT 1 FROM public.achievements WHERE department_id = OLD.id) THEN
    RAISE EXCEPTION 'This department still has members or records';
  END IF;
  RETURN OLD;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_department_delete ON public.departments;
CREATE TRIGGER trg_guard_department_delete BEFORE DELETE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION public.guard_department_delete();

-- ===== 20261128000013_close_write_holes.sql =====
-- Closes direct-API writes that bypass the app's rules. Run after 20261128000012.

-- 1. A new project always starts at Idea (it could be inserted as "launched").
CREATE OR REPLACE FUNCTION public.guard_project_insert()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND (NEW.current_stage <> 'idea' OR NEW.status NOT IN ('draft', 'submitted')) THEN
    RAISE EXCEPTION 'A new project starts at the Idea stage as draft or submitted';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_project_insert ON public.projects;
CREATE TRIGGER trg_guard_project_insert BEFORE INSERT ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.guard_project_insert();

-- 2. Decisions only through decide_stage_transition (a mentor could set "verified" directly).
DROP POLICY IF EXISTS "Only assigned mentor or HOD can update review decisions" ON public.stage_requests;

-- 3. Teams grow only by accepted invitation or application (a creator could add anyone, exposing their profile).
DROP POLICY IF EXISTS "Project creators can manage team members" ON public.project_members;
DROP POLICY IF EXISTS "Creator joins own project" ON public.project_members;
CREATE POLICY "Creator joins own project" ON public.project_members FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid()
              AND EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.created_by = auth.uid()));

-- 4. An opportunity cannot be moved to another project or owner.
CREATE OR REPLACE FUNCTION public.guard_opportunity_identity()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND (NEW.project_id <> OLD.project_id OR NEW.owner_id <> OLD.owner_id) THEN
    RAISE EXCEPTION 'An opportunity cannot be moved';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_opportunity ON public.collaboration_opportunities;
CREATE TRIGGER trg_guard_opportunity BEFORE UPDATE ON public.collaboration_opportunities
  FOR EACH ROW EXECUTE FUNCTION public.guard_opportunity_identity();

-- Someone who left the project can no longer add people through an old posting or invitation.
CREATE OR REPLACE FUNCTION public.guard_member_source()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_TABLE_NAME = 'collaboration_applications' THEN
    IF NEW.status = 'accepted' AND NOT EXISTS (
         SELECT 1 FROM public.collaboration_opportunities o
         WHERE o.id = NEW.opportunity_id AND public.is_project_member(o.owner_id, o.project_id)) THEN
      RAISE EXCEPTION 'The owner is no longer on this project';
    END IF;
  ELSIF NEW.status = 'accepted' AND NOT public.is_project_member(NEW.inviter_id, NEW.project_id) THEN
    RAISE EXCEPTION 'This invitation is no longer valid';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_member_source ON public.collaboration_applications;
CREATE TRIGGER trg_guard_member_source BEFORE UPDATE ON public.collaboration_applications
  FOR EACH ROW EXECUTE FUNCTION public.guard_member_source();
DROP TRIGGER IF EXISTS trg_guard_member_source ON public.collaboration_invitations;
CREATE TRIGGER trg_guard_member_source BEFORE UPDATE ON public.collaboration_invitations
  FOR EACH ROW EXECUTE FUNCTION public.guard_member_source();

-- ===== 20261128000014_tighten_reads.sql =====
-- Read-permission review. Run after 20261128000013.

CREATE OR REPLACE FUNCTION public.is_active_in_institution(p_user UUID, p_institution UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.memberships WHERE user_id = p_user AND institution_id = p_institution AND status = 'active');
$$;

-- 1. "Institution only" profiles need an APPROVED viewer (a pending sign-up could read them).
CREATE OR REPLACE FUNCTION public.shares_institution(p_viewer UUID, p_subject UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.memberships v JOIN public.memberships s USING (institution_id)
                 WHERE v.user_id = p_viewer AND v.status = 'active' AND s.user_id = p_subject);
$$;
DROP POLICY IF EXISTS "Institution profiles viewable by institution members" ON public.profiles;
CREATE POLICY "Institution profiles viewable by institution members" ON public.profiles FOR SELECT TO authenticated
  USING (visibility = 'institution_only' AND public.shares_institution(auth.uid(), id));

-- 2. Only non-private people of your institution can be invited (an invitation revealed any profile).
CREATE OR REPLACE FUNCTION public.is_invitable(p_inviter UUID, p_invitee UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_invitee AND p.visibility <> 'private')
     AND public.shares_institution(p_inviter, p_invitee);
$$;
DROP POLICY IF EXISTS "Project members can create invitations" ON public.collaboration_invitations;
CREATE POLICY "Project members can create invitations" ON public.collaboration_invitations FOR INSERT TO authenticated
  WITH CHECK (inviter_id = auth.uid() AND status = 'pending' AND invitee_id <> auth.uid()
              AND public.is_project_member(auth.uid(), project_id)
              AND NOT public.is_project_member(invitee_id, project_id)
              AND public.is_invitable(auth.uid(), invitee_id));

-- 3. Drafts stay with the team: not visible to the rest of the department.
DROP POLICY IF EXISTS "Department members view department projects" ON public.projects;
CREATE POLICY "Department members view department projects" ON public.projects FOR SELECT TO authenticated
  USING (status <> 'draft' AND visibility IN ('institution_only', 'public') AND EXISTS (
    SELECT 1 FROM public.memberships m WHERE m.user_id = auth.uid() AND m.department_id = projects.department_id AND m.status = 'active'));

-- Mentors see achievements once submitted; department admins keep draft rows for their counts.
DROP POLICY IF EXISTS "Faculty and HOD view department achievements" ON public.achievements;
CREATE POLICY "Faculty and HOD view department achievements" ON public.achievements FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.memberships m WHERE m.user_id = auth.uid() AND m.department_id = achievements.department_id
                 AND m.status = 'active'
                 AND (m.role = 'department_admin' OR (m.role = 'mentor' AND achievements.verification_status <> 'draft'))));

-- 4. Collaboration postings are for approved members of the same institution.
CREATE OR REPLACE FUNCTION public.project_institution(p_project UUID)
RETURNS UUID LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT institution_id FROM public.projects WHERE id = p_project;
$$;
DROP POLICY IF EXISTS "Open opportunities viewable by authenticated users" ON public.collaboration_opportunities;
CREATE POLICY "Open opportunities viewable by authenticated users" ON public.collaboration_opportunities FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR public.is_active_in_institution(auth.uid(), public.project_institution(project_id)));

-- 5. Helper functions are not an anonymous lookup service.
DO $$
DECLARE f TEXT;
BEGIN
  FOREACH f IN ARRAY ARRAY['is_platform_admin(uuid)','is_department_admin(uuid,uuid)','is_project_member(uuid,uuid)',
      'is_assigned_mentor(uuid,uuid)','shares_collaboration(uuid,uuid)','has_pending_invitation(uuid,uuid)',
      'can_advise_project(uuid,uuid)','is_evidence_referenced(text)','is_active_in_institution(uuid,uuid)',
      'shares_institution(uuid,uuid)','is_invitable(uuid,uuid)','project_institution(uuid)'] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;

-- ===== 20261128000015_safe_links.sql =====
-- Profile links appear on public pages: only web addresses (a "javascript:" link would run script).
-- Run after 20261128000014.
UPDATE public.profiles SET
  github_url = CASE WHEN github_url ~* '^https?://' THEN github_url END,
  linkedin_url = CASE WHEN linkedin_url ~* '^https?://' THEN linkedin_url END,
  website_url = CASE WHEN website_url ~* '^https?://' THEN website_url END
WHERE (github_url IS NOT NULL AND github_url !~* '^https?://')
   OR (linkedin_url IS NOT NULL AND linkedin_url !~* '^https?://')
   OR (website_url IS NOT NULL AND website_url !~* '^https?://');
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_web_links;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_web_links CHECK (
  (github_url IS NULL OR github_url ~* '^https?://') AND
  (linkedin_url IS NULL OR linkedin_url ~* '^https?://') AND
  (website_url IS NULL OR website_url ~* '^https?://'));

-- ===== 20261128000016_text_limits.sql =====
-- The forms limit text length, but the database API did not. NOT VALID: existing rows are left alone.
-- Run after 20261128000015. Limits are at or above the form limits.
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('profiles', 'display_name', 60), ('profiles', 'bio', 500), ('profiles', 'programme', 100),
    ('projects', 'title', 120), ('projects', 'problem_statement', 2000), ('projects', 'solution_description', 2000),
    ('projects', 'expected_outcome', 1000),
    ('achievements', 'title', 120), ('achievements', 'description', 1000), ('achievements', 'achievement_type', 40),
    ('collaboration_invitations', 'contribution_role', 60), ('collaboration_invitations', 'message', 500),
    ('collaboration_opportunities', 'title', 120), ('collaboration_opportunities', 'description', 1500),
    ('collaboration_opportunities', 'expected_contribution', 600),
    ('collaboration_applications', 'statement', 1000)
  ) AS t(tbl, col, max_len) LOOP
    EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT IF EXISTS %I', r.tbl, 'len_' || r.col);
    EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I CHECK (char_length(%I) <= %s) NOT VALID', r.tbl, 'len_' || r.col, r.col, r.max_len);
  END LOOP;
END $$;

-- ===== 20261128000017_activate_projects.sql =====
-- A submitted project becomes active at its first approved stage. Without this, no project was ever
-- "active", so public projects could never be seen publicly. Run after 20261128000016.
CREATE OR REPLACE FUNCTION public.activate_on_advance()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.current_stage <> OLD.current_stage AND NEW.status = 'submitted' THEN NEW.status := 'active'; END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_activate_on_advance ON public.projects;
-- Named to run after the stage guard (triggers fire in name order).
DROP TRIGGER IF EXISTS trg_zz_activate_on_advance ON public.projects;
CREATE TRIGGER trg_zz_activate_on_advance BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.activate_on_advance();
UPDATE public.projects SET status = 'active' WHERE status = 'submitted' AND current_stage <> 'idea';

-- ===== 20261128000018_deletion_requests.sql =====
-- Users can ask for their account to be deleted. Nothing is deleted automatically: retention rules are
-- the institution's decision. Run after 20261128000017.
CREATE TABLE IF NOT EXISTS public.deletion_requests (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
ALTER TABLE public.deletion_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own deletion request" ON public.deletion_requests;
CREATE POLICY "Users manage own deletion request" ON public.deletion_requests FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "Administrators read deletion requests" ON public.deletion_requests;
CREATE POLICY "Administrators read deletion requests" ON public.deletion_requests FOR SELECT TO authenticated
  USING (public.is_platform_admin(auth.uid()) OR EXISTS (
    SELECT 1 FROM public.memberships m WHERE m.user_id = deletion_requests.user_id
      AND public.is_department_admin(auth.uid(), m.department_id)));

CREATE OR REPLACE FUNCTION public.audit_deletion_request()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id)
  VALUES (auth.uid(), CASE TG_OP WHEN 'INSERT' THEN 'DELETION_REQUESTED' ELSE 'DELETION_REQUEST_WITHDRAWN' END,
          'profile', COALESCE(NEW.user_id, OLD.user_id));
  RETURN COALESCE(NEW, OLD);
END;
$$;
DROP TRIGGER IF EXISTS trg_audit_deletion_request ON public.deletion_requests;
CREATE TRIGGER trg_audit_deletion_request AFTER INSERT OR DELETE ON public.deletion_requests
  FOR EACH ROW EXECUTE FUNCTION public.audit_deletion_request();

-- ===== 20261128000019_search_waitlist_limits.sql =====
-- Limits for the two paths the per-table submission limits do not cover: student search and the waitlist.

CREATE TABLE IF NOT EXISTS public.rate_events (
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_events_lookup ON public.rate_events (user_id, action, created_at);
-- No policies: only the definer function below touches it.
ALTER TABLE public.rate_events ENABLE ROW LEVEL SECURITY;

-- Same results as before; now at most 300 searches per signed-in user per hour.
CREATE OR REPLACE FUNCTION public.search_students(p_query TEXT)
RETURNS TABLE (id UUID, display_name TEXT, slug TEXT, programme TEXT, study_year INTEGER, skills TEXT[])
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public VOLATILE AS $$
#variable_conflict use_column
BEGIN
  IF auth.uid() IS NULL THEN RETURN; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('search' || auth.uid()::text));
  DELETE FROM public.rate_events e
    WHERE e.user_id = auth.uid() AND e.action = 'search' AND e.created_at <= now() - interval '1 hour';
  IF (SELECT count(*) FROM public.rate_events e WHERE e.user_id = auth.uid() AND e.action = 'search') >= 300 THEN
    RAISE EXCEPTION 'Too many searches. Try again in an hour.';
  END IF;
  INSERT INTO public.rate_events (user_id, action) VALUES (auth.uid(), 'search');
  RETURN QUERY
    SELECT p.id, p.display_name, p.slug, p.programme, p.study_year, p.skills
    FROM public.profiles p
    WHERE p.id <> auth.uid() AND p.visibility <> 'private'
      AND EXISTS (SELECT 1 FROM public.memberships s JOIN public.memberships me
                    ON me.institution_id = s.institution_id AND me.user_id = auth.uid() AND me.status = 'active'
                  WHERE s.user_id = p.id AND s.role = 'student' AND s.status = 'active')
      AND (coalesce(trim(p_query), '') = ''
           OR strpos(lower(p.display_name || ' ' || coalesce(p.programme, '') || ' ' || array_to_string(p.skills, ' ')),
                     lower(trim(p_query))) > 0)
    ORDER BY p.display_name LIMIT 20;
END;
$$;

-- The waitlist is anonymous and the database cannot see the visitor's address, so the cap is
-- global: it bounds stored rows, at the cost that a flood can pause sign-ups for an hour.
CREATE OR REPLACE FUNCTION public.limit_waitlist()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('waitlist_signups'));
  IF (SELECT count(*) FROM public.waitlist_signups WHERE created_at > now() - interval '1 hour') >= 200 THEN
    RAISE EXCEPTION 'Too many sign-ups right now. Try again in an hour.';
  END IF;
  -- A caller-supplied timestamp must not slip a row outside the counted window.
  NEW.created_at := now();
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_limit_waitlist ON public.waitlist_signups;
CREATE TRIGGER trg_limit_waitlist BEFORE INSERT ON public.waitlist_signups
  FOR EACH ROW EXECUTE FUNCTION public.limit_waitlist();

-- ===== 20261128000020_signup_domains.sql =====
-- Optional per-institution limit on sign-up email domains. NULL or empty means any address.
-- Set it with: update public.institutions set allowed_email_domains = '{college.edu}' where id = '...';
ALTER TABLE public.institutions ADD COLUMN IF NOT EXISTS allowed_email_domains TEXT[];

CREATE OR REPLACE FUNCTION public.check_signup_domain()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_allowed TEXT[];
BEGIN
  -- Only app sign-ups carry an institution; dashboard-created users are left alone.
  IF NEW.raw_user_meta_data->>'slug' IS NULL THEN RETURN NEW; END IF;
  SELECT allowed_email_domains INTO v_allowed FROM public.institutions
    WHERE id = (NEW.raw_user_meta_data->>'institution_id')::uuid;
  IF coalesce(cardinality(v_allowed), 0) > 0 AND NOT EXISTS (
    SELECT 1 FROM unnest(v_allowed) d WHERE lower(split_part(coalesce(NEW.email, ''), '@', 2)) = lower(d)
  ) THEN
    RAISE EXCEPTION 'Use your institution email address to sign up';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS check_signup_domain ON auth.users;
CREATE TRIGGER check_signup_domain BEFORE INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.check_signup_domain();

-- ===== 20261128000021_anonymise_user.sql =====
-- Carries out a deletion request: removes what identifies the person and keeps verified decisions.
-- Retention assumed until the institution says otherwise: verified records and their evidence 3 years.
-- Irreversible. Database owner only (SQL editor); no app role may call it. See docs/RUNBOOK.md.
-- Returns the storage paths of files to remove by hand.
CREATE OR REPLACE FUNCTION public.anonymise_user(p_user_id UUID)
RETURNS SETOF TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_email TEXT;
BEGIN
  PERFORM 1 FROM public.deletion_requests WHERE user_id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'This user has no deletion request'; END IF;
  SELECT email INTO v_email FROM auth.users WHERE id = p_user_id;

  RETURN QUERY
    DELETE FROM public.evidence_files e
    WHERE e.owner_user_id = p_user_id AND e.achievement_id IN (
      SELECT id FROM public.achievements WHERE user_id = p_user_id AND verification_status <> 'verified')
    RETURNING e.storage_path;
  DELETE FROM public.achievements WHERE user_id = p_user_id AND verification_status <> 'verified';
  UPDATE public.achievements SET visibility = 'private' WHERE user_id = p_user_id;

  UPDATE public.profiles SET display_name = 'Deleted user', slug = 'deleted-' || left(replace(p_user_id::text, '-', ''), 22),
    bio = NULL, programme = NULL, study_year = NULL, skills = '{}', interests = '{}', github_url = NULL,
    linkedin_url = NULL, website_url = NULL, avatar_url = NULL, visibility = 'private'
  WHERE id = p_user_id;
  UPDATE public.memberships SET status = 'rejected' WHERE user_id = p_user_id;
  UPDATE public.project_members SET contribution_summary = NULL WHERE user_id = p_user_id;
  UPDATE public.collaboration_opportunities SET status = 'closed' WHERE owner_id = p_user_id;
  DELETE FROM public.collaboration_applications WHERE applicant_id = p_user_id;
  DELETE FROM public.collaboration_invitations WHERE invitee_id = p_user_id OR inviter_id = p_user_id;
  DELETE FROM public.notifications WHERE user_id = p_user_id;
  DELETE FROM public.waitlist_signups WHERE lower(email) = lower(v_email);
  DELETE FROM public.deletion_requests WHERE user_id = p_user_id;
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id)
  VALUES (NULL, 'USER_ANONYMISED', 'profile', p_user_id);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.anonymise_user(UUID) FROM PUBLIC, anon, authenticated;

-- ===== 20261129000022_audit_institution.sql =====
-- Record changes to an institution's name or sign-up domains (only platform admins can make them).
CREATE OR REPLACE FUNCTION public.audit_institution_update()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (NEW.name, NEW.allowed_email_domains) IS DISTINCT FROM (OLD.name, OLD.allowed_email_domains) THEN
    INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
    VALUES (auth.uid(), 'INSTITUTION_UPDATED', 'institution', NEW.id, jsonb_build_object('title', NEW.name));
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_audit_institution ON public.institutions;
CREATE TRIGGER trg_audit_institution AFTER UPDATE ON public.institutions
  FOR EACH ROW EXECUTE FUNCTION public.audit_institution_update();

-- ===== 20261129000023_public_visibility_policy.sql =====
-- ADMIN-04: an institution may stop signed-out visitors from seeing anything marked public.
-- Nothing is changed or deleted, each person's own setting is kept, and signed-in users are unaffected.
ALTER TABLE public.institutions ADD COLUMN IF NOT EXISTS public_profiles_allowed BOOLEAN NOT NULL DEFAULT true;

CREATE OR REPLACE FUNCTION public.institution_allows_public(p_institution UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT public_profiles_allowed FROM public.institutions WHERE id = p_institution), true);
$$;

-- Hidden if any membership, current or past, is in an institution that forbids it.
CREATE OR REPLACE FUNCTION public.person_allows_public(p_user UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.memberships m JOIN public.institutions i ON i.id = m.institution_id
    WHERE m.user_id = p_user AND NOT i.public_profiles_allowed);
$$;

DROP POLICY IF EXISTS "Institution may close public profiles" ON public.profiles;
CREATE POLICY "Institution may close public profiles" ON public.profiles AS RESTRICTIVE FOR SELECT TO anon
  USING (public.person_allows_public(id));
DROP POLICY IF EXISTS "Institution may close public achievements" ON public.achievements;
CREATE POLICY "Institution may close public achievements" ON public.achievements AS RESTRICTIVE FOR SELECT TO anon
  USING (public.institution_allows_public(institution_id));
DROP POLICY IF EXISTS "Institution may close public projects" ON public.projects;
CREATE POLICY "Institution may close public projects" ON public.projects AS RESTRICTIVE FOR SELECT TO anon
  USING (public.institution_allows_public(institution_id));

CREATE OR REPLACE FUNCTION public.audit_institution_update()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (NEW.name, NEW.allowed_email_domains, NEW.public_profiles_allowed)
     IS DISTINCT FROM (OLD.name, OLD.allowed_email_domains, OLD.public_profiles_allowed) THEN
    INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
    VALUES (auth.uid(), 'INSTITUTION_UPDATED', 'institution', NEW.id,
            jsonb_build_object('title', NEW.name, 'public_profiles_allowed', NEW.public_profiles_allowed));
  END IF;
  RETURN NEW;
END;
$$;

-- ===== 20261129000024_achievement_submitted_at.sql =====
-- When an achievement was handed in for review. created_at is only when it was drafted.
-- first_submitted_at never changes (review turnaround); submitted_at is the latest hand-in (overdue list).
ALTER TABLE public.achievements ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMPTZ;
ALTER TABLE public.achievements ADD COLUMN IF NOT EXISTS first_submitted_at TIMESTAMPTZ;
-- Best available value for rows that already exist.
UPDATE public.achievements SET submitted_at = created_at, first_submitted_at = created_at
  WHERE verification_status <> 'draft' AND submitted_at IS NULL;

CREATE OR REPLACE FUNCTION public.stamp_achievement_submission()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  -- App users cannot choose these times; database jobs and seeds may.
  IF auth.uid() IS NOT NULL THEN
    IF TG_OP = 'INSERT' THEN
      NEW.submitted_at := NULL;
      NEW.first_submitted_at := NULL;
    ELSE
      NEW.submitted_at := OLD.submitted_at;
      NEW.first_submitted_at := OLD.first_submitted_at;
    END IF;
  END IF;
  IF NEW.verification_status = 'submitted' THEN
    IF TG_OP = 'INSERT' THEN
      NEW.submitted_at := COALESCE(NEW.submitted_at, now());
    ELSIF OLD.verification_status IS DISTINCT FROM 'submitted' THEN
      NEW.submitted_at := now();
    END IF;
    NEW.first_submitted_at := COALESCE(NEW.first_submitted_at, NEW.submitted_at);
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_stamp_submission ON public.achievements;
CREATE TRIGGER trg_stamp_submission BEFORE INSERT OR UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.stamp_achievement_submission();

-- ===== 20261201000025_anonymise_sign_in_record.sql =====
-- Deletion also removes the name and email held by sign-in, and blocks the account.
CREATE OR REPLACE FUNCTION public.anonymise_user(p_user_id UUID)
RETURNS SETOF TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_email TEXT;
BEGIN
  PERFORM 1 FROM public.deletion_requests WHERE user_id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'This user has no deletion request'; END IF;
  SELECT email INTO v_email FROM auth.users WHERE id = p_user_id;

  RETURN QUERY
    DELETE FROM public.evidence_files e
    WHERE e.owner_user_id = p_user_id AND e.achievement_id IN (
      SELECT id FROM public.achievements WHERE user_id = p_user_id AND verification_status <> 'verified')
    RETURNING e.storage_path;
  DELETE FROM public.achievements WHERE user_id = p_user_id AND verification_status <> 'verified';
  UPDATE public.achievements SET visibility = 'private' WHERE user_id = p_user_id;

  UPDATE public.profiles SET display_name = 'Deleted user', slug = 'deleted-' || left(replace(p_user_id::text, '-', ''), 22),
    bio = NULL, programme = NULL, study_year = NULL, skills = '{}', interests = '{}', github_url = NULL,
    linkedin_url = NULL, website_url = NULL, avatar_url = NULL, visibility = 'private'
  WHERE id = p_user_id;
  UPDATE public.memberships SET status = 'rejected' WHERE user_id = p_user_id;
  UPDATE public.project_members SET contribution_summary = NULL WHERE user_id = p_user_id;
  UPDATE public.collaboration_opportunities SET status = 'closed' WHERE owner_id = p_user_id;
  DELETE FROM public.collaboration_applications WHERE applicant_id = p_user_id;
  DELETE FROM public.collaboration_invitations WHERE invitee_id = p_user_id OR inviter_id = p_user_id;
  DELETE FROM public.notifications WHERE user_id = p_user_id;
  DELETE FROM public.waitlist_signups WHERE lower(email) = lower(v_email);
  -- The sign-in record holds the name and email too. Keep the row (history refers to it), unusable.
  UPDATE auth.users SET email = 'deleted-' || p_user_id::text || '@deleted.invalid',
    raw_user_meta_data = '{}'::jsonb, banned_until = '9999-12-31' WHERE id = p_user_id;
  IF to_regclass('auth.identities') IS NOT NULL THEN
    DELETE FROM auth.identities WHERE user_id = p_user_id;
  END IF;
  IF to_regclass('auth.sessions') IS NOT NULL THEN
    DELETE FROM auth.sessions WHERE user_id = p_user_id;
  END IF;
  DELETE FROM public.deletion_requests WHERE user_id = p_user_id;
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id)
  VALUES (NULL, 'USER_ANONYMISED', 'profile', p_user_id);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.anonymise_user(UUID) FROM PUBLIC, anon, authenticated;

-- ===== 20261201000026_review_readers.sql =====
-- Review rows were readable only by their author and platform admins, so department reports
-- counted none and people could not read decisions about their own work.
CREATE OR REPLACE FUNCTION public.can_read_review(p_type TEXT, p_target UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM (
      SELECT s.requested_by AS owner_id, p.department_id FROM public.stage_requests s
        JOIN public.projects p ON p.id = s.project_id WHERE p_type = 'stage_request' AND s.id = p_target
      UNION ALL
      SELECT a.user_id, a.department_id FROM public.achievements a WHERE p_type = 'achievement' AND a.id = p_target
    ) t
    WHERE t.owner_id = auth.uid() OR EXISTS (
      SELECT 1 FROM public.memberships m WHERE m.user_id = auth.uid() AND m.department_id = t.department_id
        AND m.role = 'department_admin' AND m.status = 'active')
  );
$$;
REVOKE EXECUTE ON FUNCTION public.can_read_review(TEXT, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_read_review(TEXT, UUID) TO authenticated;

DROP POLICY IF EXISTS "Owners and department admins read reviews" ON public.reviews;
CREATE POLICY "Owners and department admins read reviews" ON public.reviews FOR SELECT TO authenticated
  USING (public.can_read_review(target_type, target_id));

-- ===== 20261207000027_faster_read_policies.sql =====
-- Same people see the same rows. These policies ran a lookup per candidate row; each now works out
-- the caller's departments or mentees once per query. Under 200 users they dominated read time.
ALTER POLICY "Faculty and HOD view department achievements" ON public.achievements USING (
  department_id IN (SELECT m.department_id FROM public.memberships m
    WHERE m.user_id = (SELECT auth.uid()) AND m.status = 'active' AND m.role = 'department_admin')
  OR (verification_status <> 'draft' AND department_id IN (SELECT m.department_id FROM public.memberships m
    WHERE m.user_id = (SELECT auth.uid()) AND m.status = 'active' AND m.role = 'mentor'))
);

ALTER POLICY "Reviewers view achievement submitters" ON public.profiles USING (
  id IN (SELECT a.user_id FROM public.achievements a
    WHERE a.verification_status <> 'draft' AND a.department_id IN (SELECT m.department_id FROM public.memberships m
      WHERE m.user_id = (SELECT auth.uid()) AND m.status = 'active' AND m.role IN ('mentor', 'department_admin')))
);

ALTER POLICY "Mentors view mentee profiles" ON public.profiles USING (
  id IN (SELECT pr.created_by FROM public.projects pr WHERE pr.mentor_id = (SELECT auth.uid()))
);

ALTER POLICY "Department admins view department profiles" ON public.profiles USING (
  id IN (SELECT m.user_id FROM public.memberships m
    WHERE (SELECT public.is_platform_admin(auth.uid()))
      OR m.department_id IN (SELECT own.department_id FROM public.memberships own
        WHERE own.user_id = (SELECT auth.uid()) AND own.status = 'active' AND own.role = 'department_admin'))
);

-- ===== 20261210000028_evidence_access_and_deciders.sql =====
-- Q7: department admins may read evidence (read only); only the assigned mentor decides a stage request.
-- Before: admins could decide but could not open the file, because the evidence_files policy hid the rows.
DROP POLICY IF EXISTS "Evidence files viewable only by owner, project team or mentor" ON public.evidence_files;
CREATE POLICY "Evidence files viewable only by owner, project team or mentor" ON public.evidence_files FOR SELECT TO authenticated
USING (
    owner_user_id = auth.uid()
    OR (project_id IS NOT NULL AND (
        public.is_project_member(auth.uid(), project_id)
        OR public.is_assigned_mentor(auth.uid(), project_id)
        OR EXISTS (SELECT 1 FROM public.projects p WHERE p.id = evidence_files.project_id
                   AND public.is_department_admin(auth.uid(), p.department_id))
    ))
    OR (achievement_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.achievements a
        JOIN public.memberships m ON a.department_id = m.department_id
        WHERE a.id = evidence_files.achievement_id AND m.user_id = auth.uid()
          AND m.role IN ('mentor', 'department_admin') AND m.status = 'active'
    ))
);

CREATE OR REPLACE FUNCTION public.decide_stage_transition(p_request_id UUID, p_decision TEXT, p_feedback TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_req RECORD;
  v_actor UUID := auth.uid();
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'Unauthenticated request'; END IF;
  SELECT sr.*, p.department_id, p.mentor_id, p.current_stage AS proj_stage
    INTO v_req
    FROM public.stage_requests sr JOIN public.projects p ON p.id = sr.project_id
    WHERE sr.id = p_request_id FOR UPDATE OF sr, p;
  IF NOT FOUND THEN RAISE EXCEPTION 'Stage request not found'; END IF;
  IF NOT COALESCE(v_req.mentor_id = v_actor, false) THEN
    RAISE EXCEPTION 'Unauthorized: only the assigned mentor may decide';
  END IF;
  IF v_req.requested_by = v_actor OR public.is_project_member(v_actor, v_req.project_id) THEN
    RAISE EXCEPTION 'You cannot review your own project';
  END IF;
  IF v_req.status NOT IN ('submitted', 'under_review') THEN RAISE EXCEPTION 'Stage request has already been resolved'; END IF;
  IF p_decision IS NULL OR p_decision NOT IN ('approved', 'changes_requested', 'rejected') THEN
    RAISE EXCEPTION 'Invalid decision value';
  END IF;
  IF p_decision = 'approved' AND (v_req.proj_stage <> v_req.from_stage
       OR NOT public.is_valid_stage_progression(v_req.from_stage, v_req.to_stage)) THEN
    RAISE EXCEPTION 'Invalid stage progression';
  END IF;

  UPDATE public.stage_requests
  SET status = CASE WHEN p_decision = 'approved' THEN 'verified' ELSE p_decision END,
      reviewer_id = v_actor, reviewer_feedback = p_feedback, reviewed_at = now()
  WHERE id = p_request_id;

  IF p_decision = 'approved' THEN
    PERFORM set_config('campus_os.stage_transition_in_progress', 'true', true);
    UPDATE public.projects SET current_stage = v_req.to_stage, updated_at = now() WHERE id = v_req.project_id;
    PERFORM set_config('campus_os.stage_transition_in_progress', 'false', true);
    INSERT INTO public.project_stage_history (project_id, stage_request_id, from_stage, to_stage, approved_by, evidence_summary)
    VALUES (v_req.project_id, p_request_id, v_req.from_stage, v_req.to_stage, v_actor,
            COALESCE(v_req.progress_description, v_req.student_notes));
    INSERT INTO public.project_points (project_id, user_id, points, reason, source_type, source_id)
    VALUES (v_req.project_id, v_req.requested_by, 25,
            'Stage progression to ' || v_req.to_stage || ' approved', 'stage_transition_approved', p_request_id)
    ON CONFLICT (user_id, source_type, source_id) DO NOTHING;
  END IF;

  INSERT INTO public.reviews (reviewer_id, target_type, target_id, decision, feedback)
  VALUES (v_actor, 'stage_request', p_request_id, p_decision, p_feedback);
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (v_actor, 'STAGE_TRANSITION_' || upper(p_decision), 'stage_request', p_request_id,
          jsonb_build_object('project_id', v_req.project_id, 'from_stage', v_req.from_stage,
                             'to_stage', v_req.to_stage, 'decision', p_decision));
  RETURN jsonb_build_object('success', true, 'decision', p_decision,
    'new_stage', CASE WHEN p_decision = 'approved' THEN v_req.to_stage ELSE v_req.from_stage END);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.decide_stage_transition(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.decide_stage_transition(UUID, TEXT, TEXT) TO authenticated;
