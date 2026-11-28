-- Limits for the two paths the per-table submission limits do not cover: student search and the waitlist.

CREATE TABLE IF NOT EXISTS public.rate_events (
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_events_lookup ON public.rate_events (user_id, action, created_at);
-- No policies: only the definer function below touches it.
ALTER TABLE public.rate_events ENABLE ROW LEVEL SECURITY;

-- Same results as before; now at most 300 searches per signed-in user per hour.
CREATE OR REPLACE FUNCTION public.search_students(p_query TEXT)
RETURNS TABLE (id UUID, display_name TEXT, slug TEXT, programme TEXT, study_year INTEGER, skills TEXT[])
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public VOLATILE AS $$
#variable_conflict use_column
BEGIN
  IF auth.uid() IS NULL THEN RETURN; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('search' || auth.uid()::text));
  DELETE FROM public.rate_events e
    WHERE e.user_id = auth.uid() AND e.action = 'search' AND e.created_at <= now() - interval '1 hour';
  IF (SELECT count(*) FROM public.rate_events e WHERE e.user_id = auth.uid() AND e.action = 'search') >= 300 THEN
    RAISE EXCEPTION 'Too many searches. Try again in an hour.';
  END IF;
  INSERT INTO public.rate_events (user_id, action) VALUES (auth.uid(), 'search');
  RETURN QUERY
    SELECT p.id, p.display_name, p.slug, p.programme, p.study_year, p.skills
    FROM public.profiles p
    WHERE p.id <> auth.uid() AND p.visibility <> 'private'
      AND EXISTS (SELECT 1 FROM public.memberships s JOIN public.memberships me
                    ON me.institution_id = s.institution_id AND me.user_id = auth.uid() AND me.status = 'active'
                  WHERE s.user_id = p.id AND s.role = 'student' AND s.status = 'active')
      AND (coalesce(trim(p_query), '') = ''
           OR strpos(lower(p.display_name || ' ' || coalesce(p.programme, '') || ' ' || array_to_string(p.skills, ' ')),
                     lower(trim(p_query))) > 0)
    ORDER BY p.display_name LIMIT 20;
END;
$$;

-- The waitlist is anonymous and the database cannot see the visitor's address, so the cap is
-- global: it bounds stored rows, at the cost that a flood can pause sign-ups for an hour.
CREATE OR REPLACE FUNCTION public.limit_waitlist()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('waitlist_signups'));
  IF (SELECT count(*) FROM public.waitlist_signups WHERE created_at > now() - interval '1 hour') >= 200 THEN
    RAISE EXCEPTION 'Too many sign-ups right now. Try again in an hour.';
  END IF;
  -- A caller-supplied timestamp must not slip a row outside the counted window.
  NEW.created_at := now();
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_limit_waitlist ON public.waitlist_signups;
CREATE TRIGGER trg_limit_waitlist BEFORE INSERT ON public.waitlist_signups
  FOR EACH ROW EXECUTE FUNCTION public.limit_waitlist();
