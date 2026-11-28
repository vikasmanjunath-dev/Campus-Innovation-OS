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
