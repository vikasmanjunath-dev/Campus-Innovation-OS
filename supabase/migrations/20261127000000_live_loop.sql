-- Makes the student -> mentor loop work: sign-up, mentor choice, evidence, review, points.
-- Apply after all earlier migrations. Do NOT combine with production_schema_consolidated.sql.

-- 1. SIGN-UP: create profile + membership in the database, so it works with or without email confirmation.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  m JSONB := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  v_slug TEXT := m->>'slug';
  v_role TEXT := m->>'role';
  v_dept public.departments%ROWTYPE;
BEGIN
  -- Users created without app sign-up data (e.g. from the dashboard) are left alone.
  IF v_slug IS NULL THEN RETURN NEW; END IF;
  -- Metadata is client-controlled: only unprivileged roles are accepted.
  IF v_role IS NULL OR v_role NOT IN ('student', 'mentor') THEN
    RAISE EXCEPTION 'Invalid sign-up role';
  END IF;
  IF v_slug !~ '^[a-z0-9-]{3,30}$' THEN RAISE EXCEPTION 'Invalid profile handle'; END IF;
  SELECT * INTO v_dept FROM public.departments
    WHERE id = (m->>'department_id')::uuid AND institution_id = (m->>'institution_id')::uuid;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown department'; END IF;
  -- The app pre-check cannot see private profiles, so resolve collisions here.
  IF EXISTS (SELECT 1 FROM public.profiles WHERE slug = v_slug) THEN
    v_slug := left(v_slug, 21) || '-' || left(NEW.id::text, 8);
  END IF;

  INSERT INTO public.profiles (id, display_name, slug)
  VALUES (NEW.id, left(COALESCE(NULLIF(trim(m->>'display_name'), ''), 'New user'), 60), v_slug);

  INSERT INTO public.memberships (user_id, institution_id, department_id, role, status)
  VALUES (NEW.id, v_dept.institution_id, v_dept.id, v_role,
          CASE WHEN v_role = 'mentor' THEN 'pending' ELSE 'active' END);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. PROJECTS: the creator must be able to read the row returned by INSERT.
DROP POLICY IF EXISTS "Creators view own projects" ON public.projects;
CREATE POLICY "Creators view own projects" ON public.projects FOR SELECT TO authenticated
  USING (created_by = auth.uid());

-- 3. MENTORS: list them for students, and validate every assignment.
CREATE OR REPLACE FUNCTION public.list_department_mentors(p_department_id UUID)
RETURNS TABLE (id UUID, display_name TEXT)
LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT p.id, p.display_name
  FROM public.memberships m JOIN public.profiles p ON p.id = m.user_id
  WHERE m.department_id = p_department_id AND m.role = 'mentor' AND m.status = 'active'
    AND EXISTS (SELECT 1 FROM public.memberships me
                WHERE me.user_id = auth.uid() AND me.department_id = p_department_id AND me.status = 'active')
  ORDER BY p.display_name;
$$;
REVOKE EXECUTE ON FUNCTION public.list_department_mentors(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_department_mentors(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.guard_project_mentor()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.mentor_id IS NOT DISTINCT FROM OLD.mentor_id AND NEW.department_id = OLD.department_id THEN
      RETURN NEW;
    END IF;
    IF auth.uid() IS NOT NULL AND NOT public.is_department_admin(auth.uid(), OLD.department_id)
       AND (OLD.mentor_id IS NOT NULL OR NEW.department_id <> OLD.department_id) THEN
      RAISE EXCEPTION 'Only a department admin may change the mentor or department';
    END IF;
  END IF;
  IF NEW.mentor_id IS NOT NULL AND (
       NEW.mentor_id = NEW.created_by
       OR EXISTS (SELECT 1 FROM public.project_members WHERE project_id = NEW.id AND user_id = NEW.mentor_id)
       OR NOT EXISTS (SELECT 1 FROM public.memberships WHERE user_id = NEW.mentor_id
            AND department_id = NEW.department_id AND role = 'mentor' AND status = 'active')) THEN
    RAISE EXCEPTION 'Mentor must be an active mentor of this department and not on the team';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_project_mentor ON public.projects;
CREATE TRIGGER trg_guard_project_mentor BEFORE INSERT OR UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.guard_project_mentor();

-- Mentors may see the names of students whose projects they mentor.
DROP POLICY IF EXISTS "Mentors view mentee profiles" ON public.profiles;
CREATE POLICY "Mentors view mentee profiles" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.projects pr
                 WHERE pr.created_by = profiles.id AND pr.mentor_id = auth.uid()));

-- 4. EVIDENCE: link files to requests, restrict who can register and read them.
ALTER TABLE public.evidence_files
  ADD COLUMN IF NOT EXISTS stage_request_id UUID REFERENCES public.stage_requests(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_evidence_stage_request ON public.evidence_files(stage_request_id);

DROP POLICY IF EXISTS "Users upload own evidence files" ON public.evidence_files;
CREATE POLICY "Users upload own evidence files" ON public.evidence_files FOR INSERT TO authenticated
  WITH CHECK (owner_user_id = auth.uid() AND split_part(storage_path, '/', 1) = auth.uid()::text
              AND stage_request_id IS NULL  -- request evidence is written only by submit_stage_request
              AND (project_id IS NULL OR public.is_project_member(auth.uid(), project_id)));

-- Previously any active mentor in any institution could read every file.
DROP POLICY IF EXISTS "Users and assigned mentors can read evidence" ON storage.objects;
CREATE POLICY "Users and assigned mentors can read evidence" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'evidence' AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR EXISTS (
      SELECT 1 FROM public.evidence_files e
      LEFT JOIN public.projects p ON p.id = e.project_id
      LEFT JOIN public.achievements a ON a.id = e.achievement_id
      WHERE e.storage_path = objects.name AND (
        p.mentor_id = auth.uid()
        OR public.is_project_member(auth.uid(), p.id)
        OR public.is_department_admin(auth.uid(), p.department_id)
        OR EXISTS (SELECT 1 FROM public.memberships m WHERE m.user_id = auth.uid()
                   AND m.department_id = a.department_id AND m.status = 'active'
                   AND m.role IN ('mentor', 'department_admin'))))));

-- 5. STAGE REQUESTS: one atomic, validated entry point instead of direct inserts.
CREATE OR REPLACE FUNCTION public.submit_stage_request(
  p_project_id UUID, p_from TEXT, p_to TEXT, p_progress TEXT, p_notes TEXT,
  p_file_name TEXT, p_storage_path TEXT, p_mime TEXT, p_size BIGINT)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_project public.projects%ROWTYPE;
  v_id UUID;
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'Unauthenticated request'; END IF;
  SELECT * INTO v_project FROM public.projects WHERE id = p_project_id FOR UPDATE;
  IF NOT FOUND OR NOT public.is_project_member(v_actor, p_project_id) THEN
    RAISE EXCEPTION 'Project not found';
  END IF;
  IF v_project.mentor_id IS NULL THEN RAISE EXCEPTION 'Assign a mentor before requesting a stage change'; END IF;
  IF v_project.current_stage <> p_from OR NOT public.is_valid_stage_progression(p_from, p_to) THEN
    RAISE EXCEPTION 'Invalid stage progression';
  END IF;
  IF EXISTS (SELECT 1 FROM public.stage_requests WHERE project_id = p_project_id
             AND status IN ('submitted', 'under_review')) THEN
    RAISE EXCEPTION 'A request is already pending for this project';
  END IF;
  IF split_part(p_storage_path, '/', 1) <> v_actor::text OR NOT EXISTS (
       SELECT 1 FROM storage.objects WHERE bucket_id = 'evidence' AND name = p_storage_path) THEN
    RAISE EXCEPTION 'Evidence file was not uploaded';
  END IF;

  INSERT INTO public.stage_requests (project_id, requested_by, from_stage, to_stage, status, progress_description, student_notes)
  VALUES (p_project_id, v_actor, p_from, p_to, 'submitted', p_progress, COALESCE(NULLIF(p_notes, ''), p_progress))
  RETURNING id INTO v_id;
  INSERT INTO public.evidence_files (owner_user_id, project_id, stage_request_id, storage_path, file_name, mime_type, file_size)
  VALUES (v_actor, p_project_id, v_id, p_storage_path, p_file_name, p_mime, p_size);
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (v_actor, 'STAGE_TRANSITION_REQUESTED', 'stage_request', v_id,
          jsonb_build_object('projectId', p_project_id, 'fromStage', p_from, 'toStage', p_to));
  RETURN v_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.submit_stage_request(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, BIGINT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_stage_request(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, BIGINT) TO authenticated;
DROP POLICY IF EXISTS "Project members can insert stage requests" ON public.stage_requests;

-- 6. DECISIONS + POINTS: no self-review, no stale or skipped stages, points awarded in the same transaction.
CREATE OR REPLACE FUNCTION public.decide_stage_transition(p_request_id UUID, p_decision TEXT, p_feedback TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_req RECORD;
  v_actor UUID := auth.uid();
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'Unauthenticated request'; END IF;
  SELECT sr.*, p.department_id, p.mentor_id, p.current_stage AS proj_stage
    INTO v_req
    FROM public.stage_requests sr JOIN public.projects p ON p.id = sr.project_id
    WHERE sr.id = p_request_id FOR UPDATE OF sr, p;
  IF NOT FOUND THEN RAISE EXCEPTION 'Stage request not found'; END IF;
  IF NOT COALESCE(v_req.mentor_id = v_actor, false)
     AND NOT public.is_department_admin(v_actor, v_req.department_id) THEN
    RAISE EXCEPTION 'Unauthorized: only the assigned mentor or department admin may decide';
  END IF;
  IF v_req.requested_by = v_actor OR public.is_project_member(v_actor, v_req.project_id) THEN
    RAISE EXCEPTION 'You cannot review your own project';
  END IF;
  IF v_req.status NOT IN ('submitted', 'under_review') THEN RAISE EXCEPTION 'Stage request has already been resolved'; END IF;
  IF p_decision IS NULL OR p_decision NOT IN ('approved', 'changes_requested', 'rejected') THEN
    RAISE EXCEPTION 'Invalid decision value';
  END IF;
  IF p_decision = 'approved' AND (v_req.proj_stage <> v_req.from_stage
       OR NOT public.is_valid_stage_progression(v_req.from_stage, v_req.to_stage)) THEN
    RAISE EXCEPTION 'Invalid stage progression';
  END IF;

  UPDATE public.stage_requests
  SET status = CASE WHEN p_decision = 'approved' THEN 'verified' ELSE p_decision END,
      reviewer_id = v_actor, reviewer_feedback = p_feedback, reviewed_at = now()
  WHERE id = p_request_id;

  IF p_decision = 'approved' THEN
    PERFORM set_config('campus_os.stage_transition_in_progress', 'true', true);
    UPDATE public.projects SET current_stage = v_req.to_stage, updated_at = now() WHERE id = v_req.project_id;
    PERFORM set_config('campus_os.stage_transition_in_progress', 'false', true);
    INSERT INTO public.project_stage_history (project_id, stage_request_id, from_stage, to_stage, approved_by, evidence_summary)
    VALUES (v_req.project_id, p_request_id, v_req.from_stage, v_req.to_stage, v_actor,
            COALESCE(v_req.progress_description, v_req.student_notes));
    INSERT INTO public.project_points (project_id, user_id, points, reason, source_type, source_id)
    VALUES (v_req.project_id, v_req.requested_by, 25,
            'Stage progression to ' || v_req.to_stage || ' approved', 'stage_transition_approved', p_request_id)
    ON CONFLICT (user_id, source_type, source_id) DO NOTHING;
  END IF;

  INSERT INTO public.reviews (reviewer_id, target_type, target_id, decision, feedback)
  VALUES (v_actor, 'stage_request', p_request_id, p_decision, p_feedback);
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (v_actor, 'STAGE_TRANSITION_' || upper(p_decision), 'stage_request', p_request_id,
          jsonb_build_object('project_id', v_req.project_id, 'from_stage', v_req.from_stage,
                             'to_stage', v_req.to_stage, 'decision', p_decision));
  RETURN jsonb_build_object('success', true, 'decision', p_decision,
    'new_stage', CASE WHEN p_decision = 'approved' THEN v_req.to_stage ELSE v_req.from_stage END);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.decide_stage_transition(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.decide_stage_transition(UUID, TEXT, TEXT) TO authenticated;

-- Points are now written only by database functions (clients could previously insert any value).
DROP POLICY IF EXISTS "Authenticated users award points via verified actions" ON public.project_points;
