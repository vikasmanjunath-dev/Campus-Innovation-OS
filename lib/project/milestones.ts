"use server";

import { orThrow } from "@/lib/supabase/or-throw";
import { revalidatePath } from "next/cache";
import "@/lib/validation/zod-config";
import { z } from "zod";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validation/id";
import { demo } from "@/lib/demo/store";

export interface Milestone {
  id: string;
  title: string;
  due_on: string | null;
  done_at: string | null;
}

type Result = { success: boolean; error?: string };

const g = globalThis as unknown as { __ciosMilestones?: Record<string, Milestone[]> };
const demoList = (projectId: string) => ((g.__ciosMilestones ??= {})[projectId] ??= []);

const addSchema = z.object({
  projectId: idSchema("Invalid project ID"),
  title: z.string().trim().min(3, "Milestone needs at least 3 characters").max(120),
  dueOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD").or(z.literal("")).optional(),
});

export async function getMilestonesAction(projectId: string): Promise<Milestone[]> {
  if (isDemoMode) return demoList(projectId);
  const data = orThrow(await createClient()
    .from("project_milestones")
    .select("id, title, due_on, done_at")
    .eq("project_id", projectId)
    .order("created_at"));
  return (data ?? []) as Milestone[];
}

/** Team members add milestones; row security rejects everyone else. */
export async function addMilestoneAction(input: { projectId: string; title: string; dueOn?: string }): Promise<Result> {
  const parsed = addSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const { projectId, title, dueOn } = parsed.data;
  if (isDemoMode) {
    demoList(projectId).push({ id: `ms-${Date.now()}`, title, due_on: dueOn || null, done_at: null });
  } else {
    const { error } = await createClient().from("project_milestones").insert({ project_id: projectId, title, due_on: dueOn || null });
    if (error) return { success: false, error: "Only the project team can add milestones." };
  }
  revalidatePath(`/dashboard/student/projects/${projectId}`);
  return { success: true };
}

export async function setMilestoneDoneAction(input: { projectId: string; milestoneId: string; done: boolean }): Promise<Result> {
  if (!input || typeof input !== "object") return { success: false, error: "Invalid ID" };
  if (!idSchema().safeParse(input.milestoneId).success) return { success: false, error: "Invalid ID" };
  const done_at = input.done ? new Date().toISOString() : null;
  if (isDemoMode) {
    const item = demoList(input.projectId).find((m) => m.id === input.milestoneId);
    if (!item) return { success: false, error: "Milestone not found" };
    item.done_at = done_at;
  } else {
    const { data, error } = await createClient().from("project_milestones").update({ done_at }).eq("id", input.milestoneId).select("id");
    if (error || !data?.length) return { success: false, error: "Only the project team can update milestones." };
  }
  revalidatePath(`/dashboard/student/projects/${input.projectId}`);
  return { success: true };
}

export interface DueMilestone {
  id: string;
  title: string;
  due_on: string;
  project_id: string;
  project_title: string;
}

const DUE_SHOWN = 5;

/** Open, dated milestones of the caller's own live projects, soonest first, with the number not shown. */
export async function getDueMilestonesAction(): Promise<{ items: DueMilestone[]; more: number }> {
  if (isDemoMode) {
    const all = Object.entries(g.__ciosMilestones ?? {})
      .flatMap(([projectId, list]) => {
        const project = demo.projects.find((p) => p.id === projectId);
        if (project?.status === "archived") return [];
        return list
          .filter((m) => m.due_on && !m.done_at)
          .map((m) => ({ id: m.id, title: m.title, due_on: m.due_on!, project_id: projectId, project_title: project?.title ?? "Project" }));
      })
      .sort((a, b) => a.due_on.localeCompare(b.due_on));
    return { items: all.slice(0, DUE_SHOWN), more: Math.max(0, all.length - DUE_SHOWN) };
  }
  const supabase = createClient();
  const user = (await supabase.auth.getUser()).data.user;
  if (!user) return { items: [], more: 0 };
  // Row security also lets mentors and admins read other teams' milestones, so scope to membership here.
  const mine = orThrow(await supabase.from("project_members").select("project_id").eq("user_id", user.id)) ?? [];
  if (mine.length === 0) return { items: [], more: 0 };
  const { data, count, error } = await supabase
    .from("project_milestones")
    .select("id, title, due_on, project_id, project:project_id!inner(title, status)", { count: "exact" })
    .in("project_id", mine.map((m: any) => m.project_id))
    .neq("project.status", "archived")
    .is("done_at", null)
    .not("due_on", "is", null)
    .order("due_on")
    .order("id")
    .limit(DUE_SHOWN);
  orThrow({ data, error });
  const items = (data ?? []).map((m: any) => ({ id: m.id, title: m.title, due_on: m.due_on, project_id: m.project_id, project_title: m.project?.title ?? "Project" }));
  return { items, more: Math.max(0, (count ?? items.length) - items.length) };
}
