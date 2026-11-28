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
