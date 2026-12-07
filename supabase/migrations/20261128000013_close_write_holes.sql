-- Closes direct-API writes that bypass the app's rules. Run after 20261128000012.

-- 1. A new project always starts at Idea (it could be inserted as "launched").
CREATE OR REPLACE FUNCTION public.guard_project_insert()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND (NEW.current_stage <> 'idea' OR NEW.status NOT IN ('draft', 'submitted')) THEN
    RAISE EXCEPTION 'A new project starts at the Idea stage as draft or submitted';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_project_insert ON public.projects;
CREATE TRIGGER trg_guard_project_insert BEFORE INSERT ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.guard_project_insert();

-- 2. Decisions only through decide_stage_transition (a mentor could set "verified" directly).
DROP POLICY IF EXISTS "Only assigned mentor or HOD can update review decisions" ON public.stage_requests;

-- 3. Teams grow only by accepted invitation or application (a creator could add anyone, exposing their profile).
DROP POLICY IF EXISTS "Project creators can manage team members" ON public.project_members;
DROP POLICY IF EXISTS "Creator joins own project" ON public.project_members;
CREATE POLICY "Creator joins own project" ON public.project_members FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid()
              AND EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.created_by = auth.uid()));

-- 4. An opportunity cannot be moved to another project or owner.
CREATE OR REPLACE FUNCTION public.guard_opportunity_identity()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND (NEW.project_id <> OLD.project_id OR NEW.owner_id <> OLD.owner_id) THEN
    RAISE EXCEPTION 'An opportunity cannot be moved';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_opportunity ON public.collaboration_opportunities;
CREATE TRIGGER trg_guard_opportunity BEFORE UPDATE ON public.collaboration_opportunities
  FOR EACH ROW EXECUTE FUNCTION public.guard_opportunity_identity();

-- Someone who left the project can no longer add people through an old posting or invitation.
CREATE OR REPLACE FUNCTION public.guard_member_source()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_TABLE_NAME = 'collaboration_applications' THEN
    IF NEW.status = 'accepted' AND NOT EXISTS (
         SELECT 1 FROM public.collaboration_opportunities o
         WHERE o.id = NEW.opportunity_id AND public.is_project_member(o.owner_id, o.project_id)) THEN
      RAISE EXCEPTION 'The owner is no longer on this project';
    END IF;
  ELSIF NEW.status = 'accepted' AND NOT public.is_project_member(NEW.inviter_id, NEW.project_id) THEN
    RAISE EXCEPTION 'This invitation is no longer valid';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_guard_member_source ON public.collaboration_applications;
CREATE TRIGGER trg_guard_member_source BEFORE UPDATE ON public.collaboration_applications
  FOR EACH ROW EXECUTE FUNCTION public.guard_member_source();
DROP TRIGGER IF EXISTS trg_guard_member_source ON public.collaboration_invitations;
CREATE TRIGGER trg_guard_member_source BEFORE UPDATE ON public.collaboration_invitations
  FOR EACH ROW EXECUTE FUNCTION public.guard_member_source();
