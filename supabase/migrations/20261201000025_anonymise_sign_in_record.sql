-- Deletion also removes the name and email held by sign-in, and blocks the account.
CREATE OR REPLACE FUNCTION public.anonymise_user(p_user_id UUID)
RETURNS SETOF TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_email TEXT;
BEGIN
  PERFORM 1 FROM public.deletion_requests WHERE user_id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'This user has no deletion request'; END IF;
  SELECT email INTO v_email FROM auth.users WHERE id = p_user_id;

  RETURN QUERY
    DELETE FROM public.evidence_files e
    WHERE e.owner_user_id = p_user_id AND e.achievement_id IN (
      SELECT id FROM public.achievements WHERE user_id = p_user_id AND verification_status <> 'verified')
    RETURNING e.storage_path;
  DELETE FROM public.achievements WHERE user_id = p_user_id AND verification_status <> 'verified';
  UPDATE public.achievements SET visibility = 'private' WHERE user_id = p_user_id;

  UPDATE public.profiles SET display_name = 'Deleted user', slug = 'deleted-' || left(replace(p_user_id::text, '-', ''), 22),
    bio = NULL, programme = NULL, study_year = NULL, skills = '{}', interests = '{}', github_url = NULL,
    linkedin_url = NULL, website_url = NULL, avatar_url = NULL, visibility = 'private'
  WHERE id = p_user_id;
  UPDATE public.memberships SET status = 'rejected' WHERE user_id = p_user_id;
  UPDATE public.project_members SET contribution_summary = NULL WHERE user_id = p_user_id;
  UPDATE public.collaboration_opportunities SET status = 'closed' WHERE owner_id = p_user_id;
  DELETE FROM public.collaboration_applications WHERE applicant_id = p_user_id;
  DELETE FROM public.collaboration_invitations WHERE invitee_id = p_user_id OR inviter_id = p_user_id;
  DELETE FROM public.notifications WHERE user_id = p_user_id;
  DELETE FROM public.waitlist_signups WHERE lower(email) = lower(v_email);
  -- The sign-in record holds the name and email too. Keep the row (history refers to it), unusable.
  UPDATE auth.users SET email = 'deleted-' || p_user_id::text || '@deleted.invalid',
    raw_user_meta_data = '{}'::jsonb, banned_until = '9999-12-31' WHERE id = p_user_id;
  IF to_regclass('auth.identities') IS NOT NULL THEN
    DELETE FROM auth.identities WHERE user_id = p_user_id;
  END IF;
  IF to_regclass('auth.sessions') IS NOT NULL THEN
    DELETE FROM auth.sessions WHERE user_id = p_user_id;
  END IF;
  DELETE FROM public.deletion_requests WHERE user_id = p_user_id;
  INSERT INTO public.audit_events (actor_user_id, action, target_type, target_id)
  VALUES (NULL, 'USER_ANONYMISED', 'profile', p_user_id);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.anonymise_user(UUID) FROM PUBLIC, anon, authenticated;
