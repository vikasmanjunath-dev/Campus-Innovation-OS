"use server";

import { demo } from "@/lib/demo/store";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { orThrow } from "@/lib/supabase/or-throw";
import { nextSteps } from "./next-steps";

/** The signed-in student's own first steps; empty when there is nothing to show. */
export async function getNextStepsAction() {
  if (isDemoMode) return nextSteps({ ...demo.profile, hasWork: true });
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const [profile, projects, evidence] = await Promise.all([
    supabase.from("profiles").select("bio, programme, study_year, skills").eq("id", user.id).maybeSingle(),
    supabase
      .from("project_members")
      .select("project_id, projects!inner(status)", { count: "exact", head: true })
      .eq("user_id", user.id)
      .neq("projects.status", "draft"),
    supabase.from("evidence_files").select("id", { count: "exact", head: true }).eq("owner_user_id", user.id),
  ]);
  orThrow(profile);
  orThrow(projects);
  orThrow(evidence);
  if (!profile.data) return [];

  const { bio, programme, study_year, skills } = profile.data;
  return nextSteps({ bio, programme, studyYear: study_year, skills, hasWork: !!projects.count || !!evidence.count });
}
