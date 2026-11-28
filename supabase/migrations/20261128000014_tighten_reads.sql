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
