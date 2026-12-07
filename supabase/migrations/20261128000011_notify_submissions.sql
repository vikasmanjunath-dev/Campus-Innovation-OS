-- Tell department faculty when an achievement enters the review queue. Run after 20261128000010.
CREATE OR REPLACE FUNCTION public.notify_achievement_submitted()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.verification_status = 'submitted' AND (TG_OP = 'INSERT' OR OLD.verification_status <> 'submitted') THEN
    INSERT INTO public.notifications (user_id, message, href)
    SELECT m.user_id, 'Achievement to verify: ' || NEW.title, '/dashboard/mentor/queue'
    FROM public.memberships m
    WHERE m.department_id = NEW.department_id AND m.role = 'mentor' AND m.status = 'active' AND m.user_id <> NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_notify_submitted ON public.achievements;
CREATE TRIGGER trg_notify_submitted AFTER INSERT OR UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.notify_achievement_submitted();
