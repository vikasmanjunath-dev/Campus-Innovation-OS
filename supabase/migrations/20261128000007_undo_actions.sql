-- Cancel invitations, close opportunities, leave or remove team members, withdraw submissions. Run after 20261128000006.
CREATE OR REPLACE FUNCTION public.cancel_invitation(p_invitation_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.collaboration_invitations SET status = 'cancelled', updated_at = now()
  WHERE id = p_invitation_id AND inviter_id = auth.uid() AND status = 'pending';
  IF NOT FOUND THEN RAISE EXCEPTION 'No pending invitation of yours with that ID'; END IF;
END;
$$;

-- The creator removes others; anyone else may remove only themselves. The creator always stays.
CREATE OR REPLACE FUNCTION public.remove_member(p_project_id UUID, p_user_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_creator UUID;
BEGIN
  SELECT created_by INTO v_creator FROM public.projects WHERE id = p_project_id;
  IF v_creator IS NULL OR (auth.uid() IS DISTINCT FROM v_creator AND auth.uid() IS DISTINCT FROM p_user_id) THEN
    RAISE EXCEPTION 'You cannot remove this member';
  END IF;
  IF p_user_id = v_creator THEN RAISE EXCEPTION 'The project creator cannot be removed'; END IF;
  DELETE FROM public.project_members WHERE project_id = p_project_id AND user_id = p_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Not a member of this project'; END IF;
END;
$$;

-- A submitter may withdraw a request nobody has decided. Achievements go back to draft.
CREATE OR REPLACE FUNCTION public.withdraw_stage_request(p_request_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.stage_requests WHERE id = p_request_id AND requested_by = auth.uid() AND status = 'submitted';
  IF NOT FOUND THEN RAISE EXCEPTION 'Only your own undecided request can be withdrawn'; END IF;
END;
$$;

DO $$
DECLARE f TEXT;
BEGIN
  FOREACH f IN ARRAY ARRAY['cancel_invitation(uuid)','remove_member(uuid,uuid)','withdraw_stage_request(uuid)'] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION public.%s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO authenticated', f);
  END LOOP;
END $$;
