-- Achievements: only a department reviewer can decide them. Apply after 20261127000000_live_loop.sql.

-- Students previously could set their own draft to 'verified'. Guard the protected columns for all client writes.
CREATE OR REPLACE FUNCTION public.guard_achievement_review()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF auth.uid() IS NULL OR current_setting('campus_os.achievement_review', true) = 'true' THEN RETURN NEW; END IF;
  IF NEW.verification_status NOT IN ('draft', 'submitted')
     OR (TG_OP = 'INSERT' AND (NEW.reviewer_id IS NOT NULL OR NEW.reviewer_feedback IS NOT NULL OR NEW.reviewed_at IS NOT NULL))
     OR (TG_OP = 'UPDATE' AND (NEW.reviewer_id, NEW.reviewer_feedback, NEW.reviewed_at, NEW.user_id)
         IS DISTINCT FROM (OLD.reviewer_id, OLD.reviewer_feedback, OLD.reviewed_at, OLD.user_id)) THEN
    RAISE EXCEPTION 'Only a faculty reviewer can verify an achievement';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.memberships WHERE user_id = auth.uid() AND status = 'active'
                 AND department_id = NEW.department_id AND institution_id = NEW.institution_id) THEN
    RAISE EXCEPTION 'You are not a member of that department';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_achievement_review ON public.achievements;
CREATE TRIGGER trg_guard_achievement_review BEFORE INSERT OR UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.guard_achievement_review();

CREATE OR REPLACE FUNCTION public.decide_achievement(p_achievement_id UUID, p_decision TEXT, p_feedback TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_actor UUID := auth.uid();
  v public.achievements%ROWTYPE;
BEGIN
  IF v_actor IS NULL THEN RAISE EXCEPTION 'Unauthenticated request'; END IF;
  SELECT * INTO v FROM public.achievements WHERE id = p_achievement_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Achievement not found'; END IF;
  IF v.user_id = v_actor THEN RAISE EXCEPTION 'You cannot review your own achievement'; END IF;
  IF NOT public.is_platform_admin(v_actor) AND NOT EXISTS (
       SELECT 1 FROM public.memberships WHERE user_id = v_actor AND department_id = v.department_id
       AND role IN ('mentor', 'department_admin') AND status = 'active') THEN
    RAISE EXCEPTION 'Unauthorized: only faculty of this department may review';
  END IF;
  IF v.verification_status NOT IN ('submitted', 'under_review') THEN RAISE EXCEPTION 'Achievement is not awaiting review'; END IF;
  IF p_decision IS NULL OR p_decision NOT IN ('verified', 'changes_requested', 'rejected') THEN RAISE EXCEPTION 'Invalid decision value'; END IF;
  IF length(trim(COALESCE(p_feedback, ''))) < 5 THEN RAISE EXCEPTION 'Feedback is required'; END IF;

  PERFORM set_config('campus_os.achievement_review', 'true', true);
  UPDATE public.achievements SET verification_status = p_decision, reviewer_id = v_actor,
         reviewer_feedback = p_feedback, reviewed_at = now() WHERE id = v.id;
  PERFORM set_config('campus_os.achievement_review', 'false', true);
  INSERT INTO public.reviews (reviewer_id, target_type, target_id, decision, feedback)
  VALUES (v_actor, 'achievement', v.id, CASE WHEN p_decision = 'verified' THEN 'approved' ELSE p_decision END, p_feedback);
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id, metadata)
  VALUES (v_actor, 'ACHIEVEMENT_' || upper(p_decision), 'achievement', v.id, jsonb_build_object('decision', p_decision));
END;
$$;
REVOKE EXECUTE ON FUNCTION public.decide_achievement(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.decide_achievement(UUID, TEXT, TEXT) TO authenticated;

-- Reviews are written only by the decision functions.
DROP POLICY IF EXISTS "Authorized mentors insert reviews" ON public.reviews;

DROP POLICY IF EXISTS "Reviewers view achievement submitters" ON public.profiles;
CREATE POLICY "Reviewers view achievement submitters" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.achievements a JOIN public.memberships m ON m.department_id = a.department_id
                 WHERE a.user_id = profiles.id AND a.verification_status <> 'draft'
                 AND m.user_id = auth.uid() AND m.role IN ('mentor', 'department_admin') AND m.status = 'active'));

-- Evidence may only be attached to one's own achievement.
DROP POLICY IF EXISTS "Users upload own evidence files" ON public.evidence_files;
CREATE POLICY "Users upload own evidence files" ON public.evidence_files FOR INSERT TO authenticated
  WITH CHECK (owner_user_id = auth.uid() AND split_part(storage_path, '/', 1) = auth.uid()::text
              AND stage_request_id IS NULL
              AND (project_id IS NULL OR public.is_project_member(auth.uid(), project_id))
              AND (achievement_id IS NULL OR EXISTS (SELECT 1 FROM public.achievements a
                   WHERE a.id = achievement_id AND a.user_id = auth.uid())));
