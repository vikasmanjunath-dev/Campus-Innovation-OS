-- ADMIN-04: an institution may stop signed-out visitors from seeing anything marked public.
-- Nothing is changed or deleted, each person's own setting is kept, and signed-in users are unaffected.
ALTER TABLE public.institutions ADD COLUMN IF NOT EXISTS public_profiles_allowed BOOLEAN NOT NULL DEFAULT true;

CREATE OR REPLACE FUNCTION public.institution_allows_public(p_institution UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT public_profiles_allowed FROM public.institutions WHERE id = p_institution), true);
$$;

-- Hidden if any membership, current or past, is in an institution that forbids it.
CREATE OR REPLACE FUNCTION public.person_allows_public(p_user UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.memberships m JOIN public.institutions i ON i.id = m.institution_id
    WHERE m.user_id = p_user AND NOT i.public_profiles_allowed);
$$;

DROP POLICY IF EXISTS "Institution may close public profiles" ON public.profiles;
CREATE POLICY "Institution may close public profiles" ON public.profiles AS RESTRICTIVE FOR SELECT TO anon
  USING (public.person_allows_public(id));
DROP POLICY IF EXISTS "Institution may close public achievements" ON public.achievements;
CREATE POLICY "Institution may close public achievements" ON public.achievements AS RESTRICTIVE FOR SELECT TO anon
  USING (public.institution_allows_public(institution_id));
DROP POLICY IF EXISTS "Institution may close public projects" ON public.projects;
CREATE POLICY "Institution may close public projects" ON public.projects AS RESTRICTIVE FOR SELECT TO anon
  USING (public.institution_allows_public(institution_id));

CREATE OR REPLACE FUNCTION public.audit_institution_update()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (NEW.name, NEW.allowed_email_domains, NEW.public_profiles_allowed)
     IS DISTINCT FROM (OLD.name, OLD.allowed_email_domains, OLD.public_profiles_allowed) THEN
    INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
    VALUES (auth.uid(), 'INSTITUTION_UPDATED', 'institution', NEW.id,
            jsonb_build_object('title', NEW.name, 'public_profiles_allowed', NEW.public_profiles_allowed));
  END IF;
  RETURN NEW;
END;
$$;
