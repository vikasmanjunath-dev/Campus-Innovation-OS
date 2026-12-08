-- Same people see the same rows. These policies ran a lookup per candidate row; each now works out
-- the caller's departments or mentees once per query. Under 200 users they dominated read time.
ALTER POLICY "Faculty and HOD view department achievements" ON public.achievements USING (
  department_id IN (SELECT m.department_id FROM public.memberships m
    WHERE m.user_id = (SELECT auth.uid()) AND m.status = 'active' AND m.role = 'department_admin')
  OR (verification_status <> 'draft' AND department_id IN (SELECT m.department_id FROM public.memberships m
    WHERE m.user_id = (SELECT auth.uid()) AND m.status = 'active' AND m.role = 'mentor'))
);

ALTER POLICY "Reviewers view achievement submitters" ON public.profiles USING (
  id IN (SELECT a.user_id FROM public.achievements a
    WHERE a.verification_status <> 'draft' AND a.department_id IN (SELECT m.department_id FROM public.memberships m
      WHERE m.user_id = (SELECT auth.uid()) AND m.status = 'active' AND m.role IN ('mentor', 'department_admin')))
);

ALTER POLICY "Mentors view mentee profiles" ON public.profiles USING (
  id IN (SELECT pr.created_by FROM public.projects pr WHERE pr.mentor_id = (SELECT auth.uid()))
);

ALTER POLICY "Department admins view department profiles" ON public.profiles USING (
  id IN (SELECT m.user_id FROM public.memberships m
    WHERE (SELECT public.is_platform_admin(auth.uid()))
      OR m.department_id IN (SELECT own.department_id FROM public.memberships own
        WHERE own.user_id = (SELECT auth.uid()) AND own.status = 'active' AND own.role = 'department_admin'))
);
