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
