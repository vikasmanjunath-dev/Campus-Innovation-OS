-- Optional per-institution limit on sign-up email domains. NULL or empty means any address.
-- Set it with: update public.institutions set allowed_email_domains = '{college.edu}' where id = '...';
ALTER TABLE public.institutions ADD COLUMN IF NOT EXISTS allowed_email_domains TEXT[];

CREATE OR REPLACE FUNCTION public.check_signup_domain()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_allowed TEXT[];
BEGIN
  -- Only app sign-ups carry an institution; dashboard-created users are left alone.
  IF NEW.raw_user_meta_data->>'slug' IS NULL THEN RETURN NEW; END IF;
  SELECT allowed_email_domains INTO v_allowed FROM public.institutions
    WHERE id = (NEW.raw_user_meta_data->>'institution_id')::uuid;
  IF coalesce(cardinality(v_allowed), 0) > 0 AND NOT EXISTS (
    SELECT 1 FROM unnest(v_allowed) d WHERE lower(split_part(coalesce(NEW.email, ''), '@', 2)) = lower(d)
  ) THEN
    RAISE EXCEPTION 'Use your institution email address to sign up';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS check_signup_domain ON auth.users;
CREATE TRIGGER check_signup_domain BEFORE INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.check_signup_domain();
