-- Campus Innovation OS: Project Enhancements & Stage Guard Triggers
-- Migration: 20261113000000_project_enhancements.sql

-- 1. Add expected_outcome to projects table
ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS expected_outcome TEXT;

-- 2. Add progress_description to stage_requests table
ALTER TABLE public.stage_requests
ADD COLUMN IF NOT EXISTS progress_description TEXT;

-- 3. Database Trigger: Prevent direct modification of current_stage by client updates
-- Stage progression must occur exclusively through decide_stage_transition RPC
CREATE OR REPLACE FUNCTION public.guard_project_stage_modification()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    -- If current_stage is being altered directly outside of the authorized transition RPC
    IF OLD.current_stage IS DISTINCT FROM NEW.current_stage THEN
        IF current_setting('campus_os.stage_transition_in_progress', true) IS DISTINCT FROM 'true' THEN
            RAISE EXCEPTION 'Security Violation: Approved current_stage cannot be directly modified. Submit an evidence-backed stage_request for mentor review.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_project_stage ON public.projects;
CREATE TRIGGER trg_guard_project_stage
BEFORE UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION public.guard_project_stage_modification();

-- 4. Update decide_stage_transition to set transaction flag allowing current_stage update
CREATE OR REPLACE FUNCTION public.decide_stage_transition(
    p_request_id UUID,
    p_decision TEXT, -- 'approved', 'changes_requested', 'rejected'
    p_feedback TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_req RECORD;
    v_actor_id UUID;
    v_is_authorized BOOLEAN;
    v_history_id UUID;
BEGIN
    v_actor_id := auth.uid();
    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'Unauthenticated request';
    END IF;

    -- Fetch stage request with project details
    SELECT sr.*, p.department_id, p.mentor_id, p.current_stage AS proj_stage
    INTO v_req
    FROM public.stage_requests sr
    JOIN public.projects p ON sr.project_id = p.id
    WHERE sr.id = p_request_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Stage request not found';
    END IF;

    -- Verify reviewer authorization (Assigned mentor or Department Admin)
    v_is_authorized := (v_req.mentor_id = v_actor_id) OR public.is_department_admin(v_actor_id, v_req.department_id);
    IF NOT v_is_authorized THEN
        RAISE EXCEPTION 'Unauthorized: Only the assigned mentor or department admin may decide this stage transition';
    END IF;

    IF v_req.status NOT IN ('submitted', 'under_review') THEN
        RAISE EXCEPTION 'Stage request has already been resolved';
    END IF;

    IF p_decision NOT IN ('approved', 'changes_requested', 'rejected') THEN
        RAISE EXCEPTION 'Invalid decision value';
    END IF;

    -- Apply decision atomically
    IF p_decision = 'approved' THEN
        -- Set session variable allowing trigger to permit stage advance
        PERFORM set_config('campus_os.stage_transition_in_progress', 'true', true);

        -- 1. Update request status
        UPDATE public.stage_requests
        SET status = 'verified',
            reviewer_id = v_actor_id,
            reviewer_feedback = p_feedback,
            reviewed_at = timezone('utc'::text, now())
        WHERE id = p_request_id;

        -- 2. Advance project stage
        UPDATE public.projects
        SET current_stage = v_req.to_stage,
            updated_at = timezone('utc'::text, now())
        WHERE id = v_req.project_id;

        -- 3. Append immutable stage history record
        INSERT INTO public.project_stage_history (
            project_id,
            stage_request_id,
            from_stage,
            to_stage,
            approved_by,
            evidence_summary,
            created_at
        ) VALUES (
            v_req.project_id,
            p_request_id,
            v_req.from_stage,
            v_req.to_stage,
            v_actor_id,
            COALESCE(v_req.progress_description, v_req.student_notes),
            timezone('utc'::text, now())
        ) RETURNING id INTO v_history_id;

    ELSIF p_decision = 'changes_requested' THEN
        UPDATE public.stage_requests
        SET status = 'changes_requested',
            reviewer_id = v_actor_id,
            reviewer_feedback = p_feedback,
            reviewed_at = timezone('utc'::text, now())
        WHERE id = p_request_id;

    ELSIF p_decision = 'rejected' THEN
        UPDATE public.stage_requests
        SET status = 'rejected',
            reviewer_id = v_actor_id,
            reviewer_feedback = p_feedback,
            reviewed_at = timezone('utc'::text, now())
        WHERE id = p_request_id;
    END IF;

    -- Record in reviews table
    INSERT INTO public.reviews (
        reviewer_id,
        target_type,
        target_id,
        decision,
        feedback,
        created_at
    ) VALUES (
        v_actor_id,
        'stage_request',
        p_request_id,
        p_decision,
        p_feedback,
        timezone('utc'::text, now())
    );

    -- Log tamper-evident audit event
    INSERT INTO public.audit_events (
        actor_user_id,
        action,
        target_type,
        target_id,
        metadata
    ) VALUES (
        v_actor_id,
        'STAGE_TRANSITION_' || UPPER(p_decision),
        'stage_request',
        p_request_id,
        jsonb_build_object(
            'project_id', v_req.project_id,
            'from_stage', v_req.from_stage,
            'to_stage', v_req.to_stage,
            'decision', p_decision
        )
    );

    RETURN jsonb_build_object(
        'success', true,
        'decision', p_decision,
        'new_stage', CASE WHEN p_decision = 'approved' THEN v_req.to_stage ELSE v_req.from_stage END
    );
END;
$$;
