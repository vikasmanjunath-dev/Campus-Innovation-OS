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
