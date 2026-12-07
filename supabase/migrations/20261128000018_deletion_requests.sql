-- Users can ask for their account to be deleted. Nothing is deleted automatically: retention rules are
-- the institution's decision. Run after 20261128000017.
CREATE TABLE IF NOT EXISTS public.deletion_requests (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
ALTER TABLE public.deletion_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own deletion request" ON public.deletion_requests;
CREATE POLICY "Users manage own deletion request" ON public.deletion_requests FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "Administrators read deletion requests" ON public.deletion_requests;
CREATE POLICY "Administrators read deletion requests" ON public.deletion_requests FOR SELECT TO authenticated
  USING (public.is_platform_admin(auth.uid()) OR EXISTS (
    SELECT 1 FROM public.memberships m WHERE m.user_id = deletion_requests.user_id
      AND public.is_department_admin(auth.uid(), m.department_id)));

CREATE OR REPLACE FUNCTION public.audit_deletion_request()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id)
  VALUES (auth.uid(), CASE TG_OP WHEN 'INSERT' THEN 'DELETION_REQUESTED' ELSE 'DELETION_REQUEST_WITHDRAWN' END,
          'profile', COALESCE(NEW.user_id, OLD.user_id));
  RETURN COALESCE(NEW, OLD);
END;
$$;
DROP TRIGGER IF EXISTS trg_audit_deletion_request ON public.deletion_requests;
CREATE TRIGGER trg_audit_deletion_request AFTER INSERT OR DELETE ON public.deletion_requests
  FOR EACH ROW EXECUTE FUNCTION public.audit_deletion_request();
