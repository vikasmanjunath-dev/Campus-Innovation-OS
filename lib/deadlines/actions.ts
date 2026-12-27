"use server";

import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { orThrow } from "@/lib/supabase/or-throw";
import { demo } from "@/lib/demo/store";
import type { Deadline } from "./types";

const LIMIT = 500;
type Row = { id: string; title: string; due_on: string; project_id: string; project: { title: string } | null };

/** Every open, dated milestone on the caller's own live projects, soonest first. */
export async function getDeadlinesAction(): Promise<Deadline[]> {
  if (isDemoMode) {
    const store = (globalThis as unknown as { __ciosMilestones?: Record<string, { id: string; title: string; due_on: string | null; done_at: string | null }[]> }).__ciosMilestones;
    return Object.entries(store ?? {}).flatMap(([projectId, list]) => {
      const project = demo.projects.find((p) => p.id === projectId);
      if (project?.status === "archived") return [];
      return list
        .filter((m) => m.due_on && !m.done_at)
        .map((m) => ({ id: m.id, title: m.title, due_on: m.due_on!, project_id: projectId, project_title: project?.title ?? "Project" }));
    });
  }
  const supabase = createClient();
  const user = (await supabase.auth.getUser()).data.user;
  if (!user) return [];
  // Row security lets mentors and admins read other teams' rows, so scope to membership here.
  const mine = orThrow(await supabase.from("project_members").select("project_id").eq("user_id", user.id)) ?? [];
  if (mine.length === 0) return [];
  const rows = orThrow(await supabase
    .from("project_milestones")
    .select("id, title, due_on, project_id, project:project_id!inner(title, status)")
    .in("project_id", mine.map((m: { project_id: string }) => m.project_id))
    .neq("project.status", "archived")
    .is("done_at", null)
    .not("due_on", "is", null)
    .order("due_on")
    .order("id")
    .limit(LIMIT));
  return ((rows ?? []) as unknown as Row[]).map((r) => ({
    id: r.id, title: r.title, due_on: r.due_on, project_id: r.project_id, project_title: r.project?.title ?? "Project",
  }));
}
