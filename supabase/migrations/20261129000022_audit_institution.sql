-- Record changes to an institution's name or sign-up domains (only platform admins can make them).
CREATE OR REPLACE FUNCTION public.audit_institution_update()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (NEW.name, NEW.allowed_email_domains) IS DISTINCT FROM (OLD.name, OLD.allowed_email_domains) THEN
    INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
    VALUES (auth.uid(), 'INSTITUTION_UPDATED', 'institution', NEW.id, jsonb_build_object('title', NEW.name));
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_audit_institution ON public.institutions;
CREATE TRIGGER trg_audit_institution AFTER UPDATE ON public.institutions
  FOR EACH ROW EXECUTE FUNCTION public.audit_institution_update();
