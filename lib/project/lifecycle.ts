"use server";

import { dbMessage } from "@/lib/db-error";
import { orThrow } from "@/lib/supabase/or-throw";
import { revalidatePath } from "next/cache";
import "@/lib/validation/zod-config";
import { z } from "zod";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { demo, demoId } from "@/lib/demo/store";
import { idSchema } from "@/lib/validation/id";
import { projectCreationSchema } from "@/lib/validation/project";

export interface FeedbackItem {
  id: string;
  author_name: string;
  body: string;
  created_at: string;
}

type Result = { success: boolean; error?: string };

const g = globalThis as unknown as { __ciosFeedback?: Record<string, FeedbackItem[]> };
const demoFeedback = () => (g.__ciosFeedback ??= {});

const feedbackSchema = z.object({
  projectId: idSchema("Invalid project ID"),
  body: z.string().trim().min(10, "Feedback needs at least 10 characters").max(2000, "Feedback cannot exceed 2000 characters"),
});

const refresh = (projectId: string) => {
  revalidatePath(`/dashboard/student/projects/${projectId}`);
  revalidatePath("/dashboard/student/projects");
  revalidatePath("/dashboard/mentor/projects");
};

/** Archives or restores a project. History is kept; a database trigger limits who may do it. */
export async function setProjectArchivedAction(input: { projectId: string; archived: boolean }): Promise<Result> {
  if (!idSchema().safeParse(input.projectId).success) return { success: false, error: "Invalid project ID" };
  const status = input.archived ? "archived" : "active";
  if (isDemoMode) {
    const project = demo.projects.find((p) => p.id === input.projectId);
    if (!project) return { success: false, error: "Project not found" };
    project.status = status;
  } else {
    const { data, error } = await createClient().from("projects").update({ status }).eq("id", input.projectId).select("id");
    if (error) return { success: false, error: dbMessage(error) };
    if (!data?.length) return { success: false, error: "You cannot change this project." };
  }
  refresh(input.projectId);
  return { success: true };
}

/** General feedback on a project, newest first. */
export async function getProjectFeedbackAction(projectId: string): Promise<FeedbackItem[]> {
  if (isDemoMode) return demoFeedback()[projectId] ?? [];
  const data = orThrow(await createClient()
    .from("project_feedback")
    .select("id, body, created_at, author:author_id(display_name)")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false }));
  return (data ?? []).map((f: any) => ({ id: f.id, body: f.body, created_at: f.created_at, author_name: f.author?.display_name ?? "Faculty" }));
}

/** The assigned mentor or department admin leaves feedback; row security rejects anyone else. */
export async function addProjectFeedbackAction(input: { projectId: string; body: string }): Promise<Result> {
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const { projectId, body } = parsed.data;
  if (isDemoMode) {
    (demoFeedback()[projectId] ??= []).unshift({ id: demoId("fb"), author_name: "Dr. Radhika Nair", body, created_at: new Date().toISOString() });
  } else {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { success: false, error: "Please sign in again." };
    const { error } = await supabase.from("project_feedback").insert({ project_id: projectId, author_id: user.id, body });
    if (error) return { success: false, error: "Only the assigned mentor or department admin can leave feedback." };
  }
  refresh(projectId);
  return { success: true };
}

const detailsSchema = projectCreationSchema
  .pick({ title: true, problemStatement: true, solutionDescription: true })
  .extend({ projectId: idSchema("Invalid project ID") });

/** Edits the descriptive fields. Stage, owner and mentor have their own guarded paths. */
export async function updateProjectDetailsAction(input: z.input<typeof detailsSchema>): Promise<Result> {
  const parsed = detailsSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const { projectId, title, problemStatement, solutionDescription } = parsed.data;
  const fields = { title, problem_statement: problemStatement, solution_description: solutionDescription };
  if (isDemoMode) {
    const project = demo.projects.find((p) => p.id === projectId);
    if (!project) return { success: false, error: "Project not found" };
    Object.assign(project, fields, { updated_at: new Date().toISOString() });
  } else {
    const { data, error } = await createClient().from("projects").update(fields).eq("id", projectId).select("id");
    if (error || !data?.length) return { success: false, error: "Only the project team can edit these details." };
  }
  refresh(projectId);
  return { success: true };
}

/** Moves a draft to submitted so it can request stages. */
export async function submitDraftAction(projectId: string): Promise<Result> {
  if (!idSchema().safeParse(projectId).success) return { success: false, error: "Invalid project ID" };
  if (isDemoMode) {
    const project = demo.projects.find((p) => p.id === projectId && p.status === "draft");
    if (!project) return { success: false, error: "This project is not a draft." };
    project.status = "submitted";
  } else {
    const { data, error } = await createClient().from("projects").update({ status: "submitted" }).eq("id", projectId).eq("status", "draft").select("id");
    if (error || !data?.length) return { success: false, error: "Only the project team can submit this draft." };
  }
  refresh(projectId);
  return { success: true };
}

/** Deletes a draft that never requested a stage. Everything else is archived instead. */
export async function deleteDraftAction(projectId: string): Promise<Result> {
  if (!idSchema().safeParse(projectId).success) return { success: false, error: "Invalid project ID" };
  if (isDemoMode) {
    const i = demo.projects.findIndex((p) => p.id === projectId && p.status === "draft");
    if (i < 0) return { success: false, error: "Only an unused draft can be deleted" };
    demo.projects.splice(i, 1);
  } else {
    const { error } = await createClient().rpc("delete_draft_project", { p_project_id: projectId });
    if (error) return { success: false, error: dbMessage(error) };
  }
  revalidatePath("/dashboard/student/projects");
  return { success: true };
}
