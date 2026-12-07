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
