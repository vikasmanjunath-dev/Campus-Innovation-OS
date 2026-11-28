-- Departments a new user can join, readable before sign-in. Run after 20261128000005.
CREATE OR REPLACE FUNCTION public.list_signup_departments()
RETURNS TABLE (id UUID, institution_id UUID, name TEXT)
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT d.id, d.institution_id, d.name FROM public.departments d ORDER BY d.name;
$$;
REVOKE EXECUTE ON FUNCTION public.list_signup_departments() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_signup_departments() TO anon, authenticated;
