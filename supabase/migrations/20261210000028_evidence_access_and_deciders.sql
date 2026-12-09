-- Q7: department admins may read evidence (read only); only the assigned mentor decides a stage request.
-- Before: admins could decide but could not open the file, because the evidence_files policy hid the rows.
DROP POLICY IF EXISTS "Evidence files viewable only by owner, project team or mentor" ON public.evidence_files;
CREATE POLICY "Evidence files viewable only by owner, project team or mentor" ON public.evidence_files FOR SELECT TO authenticated
USING (
    owner_user_id = auth.uid()
    OR (project_id IS NOT NULL AND (
        public.is_project_member(auth.uid(), project_id)
        OR public.is_assigned_mentor(auth.uid(), project_id)
        OR EXISTS (SELECT 1 FROM public.projects p WHERE p.id = evidence_files.project_id
                   AND public.is_department_admin(auth.uid(), p.department_id))
    ))
    OR (achievement_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.achievements a
        JOIN public.memberships m ON a.department_id = m.department_id
        WHERE a.id = evidence_files.achievement_id AND m.user_id = auth.uid()
          AND m.role IN ('mentor', 'department_admin') AND m.status = 'active'
    ))
);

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
  IF NOT COALESCE(v_req.mentor_id = v_actor, false) THEN
    RAISE EXCEPTION 'Unauthorized: only the assigned mentor may decide';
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
