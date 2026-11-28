-- Evidence cannot be added to an achievement that has already been decided. Run after 20261128000001.
DROP POLICY IF EXISTS "Users upload own evidence files" ON public.evidence_files;
CREATE POLICY "Users upload own evidence files" ON public.evidence_files FOR INSERT TO authenticated
  WITH CHECK (owner_user_id = auth.uid() AND split_part(storage_path, '/', 1) = auth.uid()::text
              AND stage_request_id IS NULL  -- request evidence is written only by submit_stage_request
              AND (project_id IS NULL OR public.is_project_member(auth.uid(), project_id))
              AND (achievement_id IS NULL OR EXISTS (SELECT 1 FROM public.achievements a
                   WHERE a.id = achievement_id AND a.user_id = auth.uid()
                     AND a.verification_status NOT IN ('verified', 'rejected'))));
