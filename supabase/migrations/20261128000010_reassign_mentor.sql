-- Department admins change a project's mentor (e.g. faculty leave). Run after 20261128000009.
CREATE OR REPLACE FUNCTION public.reassign_mentor(p_project_id UUID, p_mentor_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.projects%ROWTYPE;
BEGIN
  SELECT * INTO p FROM public.projects WHERE id = p_project_id FOR UPDATE;
  IF NOT FOUND OR NOT (public.is_department_admin(auth.uid(), p.department_id) OR public.is_platform_admin(auth.uid())) THEN
    RAISE EXCEPTION 'Only a department admin may reassign the mentor';
  END IF;
  -- trg_guard_project_mentor checks that the new mentor is eligible.
  UPDATE public.projects SET mentor_id = p_mentor_id WHERE id = p.id;
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (auth.uid(), 'MENTOR_REASSIGNED', 'project', p.id, jsonb_build_object('from', p.mentor_id, 'to', p_mentor_id));
  INSERT INTO public.notifications (user_id, message, href)
  VALUES (p_mentor_id, 'You are now mentoring ' || p.title, '/dashboard/mentor/projects'),
         (p.created_by, 'New mentor assigned to ' || p.title, '/dashboard/student/projects/' || p.id);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.reassign_mentor(UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reassign_mentor(UUID, UUID) TO authenticated;
