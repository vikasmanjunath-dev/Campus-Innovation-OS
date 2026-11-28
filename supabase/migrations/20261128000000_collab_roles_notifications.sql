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
