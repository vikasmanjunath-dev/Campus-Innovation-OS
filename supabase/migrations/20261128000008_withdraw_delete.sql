-- Withdraw a pending achievement; delete an untouched draft project. Run after 20261128000007.
CREATE OR REPLACE FUNCTION public.withdraw_achievement(p_achievement_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM set_config('campus_os.achievement_review', 'true', true);
  UPDATE public.achievements SET verification_status = 'draft'
  WHERE id = p_achievement_id AND user_id = auth.uid() AND verification_status = 'submitted';
  IF NOT FOUND THEN
    PERFORM set_config('campus_os.achievement_review', 'false', true);
    RAISE EXCEPTION 'Only your own undecided achievement can be withdrawn';
  END IF;
  PERFORM set_config('campus_os.achievement_review', 'false', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_draft_project(p_project_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.projects p
  WHERE p.id = p_project_id AND p.created_by = auth.uid() AND p.status = 'draft'
    AND NOT EXISTS (SELECT 1 FROM public.stage_requests r WHERE r.project_id = p.id)
    AND NOT EXISTS (SELECT 1 FROM public.project_stage_history h WHERE h.project_id = p.id);
  IF NOT FOUND THEN RAISE EXCEPTION 'Only your own unused draft can be deleted'; END IF;
END;
$$;

DO $$
DECLARE f TEXT;
BEGIN
  FOREACH f IN ARRAY ARRAY['withdraw_achievement(uuid)','delete_draft_project(uuid)'] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
