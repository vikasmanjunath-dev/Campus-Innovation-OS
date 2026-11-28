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
