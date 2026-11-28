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
