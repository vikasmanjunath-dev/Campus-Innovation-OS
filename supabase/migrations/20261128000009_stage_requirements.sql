-- Department-specific evidence requirements per stage (ADMIN-04). Run after 20261128000008.
CREATE TABLE IF NOT EXISTS public.stage_requirements (
  department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
  stage TEXT NOT NULL CHECK (stage IN ('prototype', 'validation', 'pilot', 'launched')),
  requirement TEXT NOT NULL CHECK (char_length(trim(requirement)) BETWEEN 10 AND 500),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  PRIMARY KEY (department_id, stage)
);
ALTER TABLE public.stage_requirements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Signed-in users read requirements" ON public.stage_requirements;
CREATE POLICY "Signed-in users read requirements" ON public.stage_requirements FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Department admins manage requirements" ON public.stage_requirements;
CREATE POLICY "Department admins manage requirements" ON public.stage_requirements FOR ALL TO authenticated
  USING (public.is_department_admin(auth.uid(), department_id) OR public.is_platform_admin(auth.uid()))
  WITH CHECK (public.is_department_admin(auth.uid(), department_id) OR public.is_platform_admin(auth.uid()));
