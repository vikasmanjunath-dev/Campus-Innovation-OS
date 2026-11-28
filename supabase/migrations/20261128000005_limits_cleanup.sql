-- Hourly submission limits and removal of unreferenced uploads. Run after 20261128000004.

CREATE OR REPLACE FUNCTION public.enforce_rate_limit()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count INTEGER;
BEGIN
  -- Server-side jobs and seeds have no user and are not limited.
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  -- Serialise one user's inserts per table so parallel requests cannot slip past the count.
  PERFORM pg_advisory_xact_lock(hashtext(TG_TABLE_NAME || auth.uid()::text));
  EXECUTE format('SELECT count(*) FROM public.%I WHERE %I = $1 AND created_at > timezone(''utc'', now()) - interval ''1 hour''',
                 TG_TABLE_NAME, TG_ARGV[0]) INTO v_count USING auth.uid();
  IF v_count >= TG_ARGV[1]::int THEN
    RAISE EXCEPTION 'Too many submissions. Try again in an hour.';
  END IF;
  RETURN NEW;
END;
$$;

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('collaboration_invitations', 'inviter_id', 20),
    ('collaboration_applications', 'applicant_id', 10),
    ('collaboration_opportunities', 'owner_id', 10),
    ('achievements', 'user_id', 20),
    ('stage_requests', 'requested_by', 10),
    ('projects', 'created_by', 10)
  ) AS t(tbl, col, lim) LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_rate_limit ON public.%I', r.tbl);
    EXECUTE format('CREATE TRIGGER trg_rate_limit BEFORE INSERT ON public.%I FOR EACH ROW EXECUTE FUNCTION public.enforce_rate_limit(%L, %L)',
                   r.tbl, r.col, r.lim);
  END LOOP;
END $$;

-- A user may delete their own upload only while no record refers to it.
CREATE OR REPLACE FUNCTION public.is_evidence_referenced(p_path TEXT)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM public.evidence_files WHERE storage_path = p_path);
$$;
DROP POLICY IF EXISTS "Users remove unreferenced uploads" ON storage.objects;
CREATE POLICY "Users remove unreferenced uploads" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'evidence' AND (storage.foldername(name))[1] = auth.uid()::text
         AND NOT public.is_evidence_referenced(name));
