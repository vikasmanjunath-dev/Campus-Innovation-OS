"use server";

import { adminDemo } from "@/lib/admin/store";
import { orThrow } from "@/lib/supabase/or-throw";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { demo, DEMO_USER } from "@/lib/demo/store";
import { activeMembership } from "@/lib/auth/membership";
import type { LifecycleStage } from "@/types";

export interface ExploreProject {
  id: string;
  title: string;
  problem_statement: string;
  current_stage: LifecycleStage;
  technology_stack: string[];
}

// Demo rows carry more than a visitor may see; return the listed fields only.
const pick = ({ id, title, problem_statement, current_stage, technology_stack }: ExploreProject): ExploreProject => ({
  id, title, problem_statement, current_stage, technology_stack,
});

/** Projects others in your department have chosen to share. Row security applies on top of these filters. */
export async function exploreProjectsAction(): Promise<ExploreProject[]> {
  if (isDemoMode) {
    return demo.projects.filter((p) => p.visibility !== "private" && p.status !== "draft" && p.status !== "archived").map(pick);
  }
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const membership = user && (await activeMembership(supabase, user.id));
  if (!membership) return [];
  const data = orThrow(await supabase
    .from("projects")
    .select("id, title, problem_statement, current_stage, technology_stack")
    .eq("department_id", membership.department_id)
    .in("visibility", ["institution_only", "public"])
    .in("status", ["submitted", "active"])
    .order("created_at", { ascending: false })
    .limit(200));
  return (data ?? []) as ExploreProject[];
}

/** A person's public, mentor-approved projects, for their public profile. */
export async function publicProjectsAction(slug: string): Promise<ExploreProject[]> {
  if (isDemoMode) {
    if (slug !== "aarav-sharma" || !adminDemo.institution.public_profiles_allowed) return [];
    return demo.projects.filter((p) => p.created_by === DEMO_USER && p.visibility === "public" && p.status === "active").map(pick);
  }
  const supabase = createClient();
  const profile = orThrow(await supabase.from("profiles").select("id").eq("slug", slug).eq("visibility", "public").maybeSingle());
  if (!profile) return [];
  const data = orThrow(await supabase
    .from("projects")
    .select("id, title, problem_statement, current_stage, technology_stack")
    .eq("created_by", profile.id)
    .eq("visibility", "public")
    .eq("status", "active")
    .limit(20));
  return (data ?? []) as ExploreProject[];
}
