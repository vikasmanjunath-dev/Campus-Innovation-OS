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
