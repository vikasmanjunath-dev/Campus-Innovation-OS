-- Review rows were readable only by their author and platform admins, so department reports
-- counted none and people could not read decisions about their own work.
CREATE OR REPLACE FUNCTION public.can_read_review(p_type TEXT, p_target UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM (
      SELECT s.requested_by AS owner_id, p.department_id FROM public.stage_requests s
        JOIN public.projects p ON p.id = s.project_id WHERE p_type = 'stage_request' AND s.id = p_target
      UNION ALL
      SELECT a.user_id, a.department_id FROM public.achievements a WHERE p_type = 'achievement' AND a.id = p_target
    ) t
    WHERE t.owner_id = auth.uid() OR EXISTS (
      SELECT 1 FROM public.memberships m WHERE m.user_id = auth.uid() AND m.department_id = t.department_id
        AND m.role = 'department_admin' AND m.status = 'active')
  );
$$;
REVOKE EXECUTE ON FUNCTION public.can_read_review(TEXT, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_read_review(TEXT, UUID) TO authenticated;

DROP POLICY IF EXISTS "Owners and department admins read reviews" ON public.reviews;
CREATE POLICY "Owners and department admins read reviews" ON public.reviews FOR SELECT TO authenticated
  USING (public.can_read_review(target_type, target_id));
