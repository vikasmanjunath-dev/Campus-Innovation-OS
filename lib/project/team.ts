"use server";

import { dbMessage } from "@/lib/db-error";
import { revalidatePath } from "next/cache";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { demo, DEMO_USER, isPending } from "@/lib/demo/store";
import { idSchema } from "@/lib/validation/id";

type Result = { success: boolean; error?: string };

const valid = (...ids: string[]) => ids.every((id) => idSchema().safeParse(id).success || (isDemoMode && /^[\w-]+$/.test(id)));
const refresh = (projectId: string) => revalidatePath(`/dashboard/student/projects/${projectId}`);

export async function getMyUserIdAction(): Promise<string | null> {
  if (isDemoMode) return DEMO_USER;
  const {
    data: { user },
  } = await createClient().auth.getUser();
  return user?.id ?? null;
}

/** The creator removes a collaborator, or a collaborator leaves. */
export async function removeMemberAction(input: { projectId: string; userId: string }): Promise<Result> {
  const { projectId, userId } = input;
  if (!valid(projectId, userId)) return { success: false, error: "Invalid request" };
  if (isDemoMode) {
    const project = demo.projects.find((p) => p.id === projectId);
    if (project?.created_by === userId) return { success: false, error: "The project creator cannot be removed" };
    const i = demo.members.findIndex((m) => m.project_id === projectId && m.user_id === userId);
    if (i < 0) return { success: false, error: "Not a member of this project" };
    demo.members.splice(i, 1);
  } else {
    const { error } = await createClient().rpc("remove_member", { p_project_id: projectId, p_user_id: userId });
    if (error) return { success: false, error: dbMessage(error) };
  }
  refresh(projectId);
  return { success: true };
}

/** Withdraws a stage request that has not been decided. */
export async function withdrawStageRequestAction(input: { projectId: string; requestId: string }): Promise<Result> {
  const { projectId, requestId } = input;
  if (!valid(projectId, requestId)) return { success: false, error: "Invalid request" };
  if (isDemoMode) {
    const i = demo.requests.findIndex((r) => r.id === requestId && r.project_id === projectId && isPending(r));
    if (i < 0) return { success: false, error: "Only your own undecided request can be withdrawn" };
    demo.requests.splice(i, 1);
  } else {
    const { error } = await createClient().rpc("withdraw_stage_request", { p_request_id: requestId });
    if (error) return { success: false, error: dbMessage(error) };
  }
  refresh(projectId);
  return { success: true };
}
