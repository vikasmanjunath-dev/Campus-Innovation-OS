"use server";

import { dbMessage } from "@/lib/db-error";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/site";
import { demo } from "@/lib/demo/store";
import { achievementReviewDecisionSchema, type AchievementReviewDecisionInput } from "@/lib/validation/mentor";

export interface PendingAchievement {
  id: string;
  title: string;
  description: string;
  achievement_type: string;
  achieved_on: string;
  student_name: string;
  submitted_at?: string | null;
  files: { name: string; url: string | null }[];
}

/** Submissions awaiting a decision, scoped to the reviewer's department by RLS. */
export async function getAchievementQueueAction(): Promise<PendingAchievement[]> {
  if (isDemoMode) {
    return demo.achievements
      .filter((a) => a.verification_status === "submitted")
      .map((a) => ({
        id: a.id!,
        title: a.title!,
        description: a.description!,
        achievement_type: a.achievement_type!,
        achieved_on: a.achieved_on!,
        student_name: "Aarav Sharma",
        submitted_at: a.submitted_at ?? a.created_at,
        files: (a.files ?? []).map((f) => ({ name: f.name, url: null })),
      }));
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: roles, error: rolesError } = await supabase
    .from("memberships")
    .select("department_id")
    .eq("user_id", user.id)
    .eq("status", "active")
    .in("role", ["mentor", "department_admin", "platform_admin"]);
  if (rolesError) {
    console.error("getAchievementQueue roles:", rolesError.message);
    throw new Error("Could not load achievements.");
  }
  if (!roles?.length) return [];

  const { data, error } = await supabase
    .from("achievements")
    .select("*, student:profiles!achievements_user_id_fkey(display_name), evidence_files(file_name, storage_path)")
    .in("department_id", roles.map((r) => r.department_id))
    .in("verification_status", ["submitted", "under_review"])
    .neq("user_id", user.id)
    .order("submitted_at", { ascending: true });
  if (error) {
    console.error("getAchievementQueue:", error.message);
    throw new Error("Could not load achievements.");
  }

  return Promise.all(
    (data ?? []).map(async (a: any) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      achievement_type: a.achievement_type,
      achieved_on: a.achieved_on,
      student_name: a.student?.display_name ?? "Student",
      submitted_at: a.submitted_at,
      files: await Promise.all(
        (a.evidence_files ?? []).map(async (f: any) => ({
          name: f.file_name,
          url: (await supabase.storage.from("evidence").createSignedUrl(f.storage_path, 900)).data?.signedUrl ?? null,
        }))
      ),
    }))
  );
}

export async function decideAchievementAction(input: AchievementReviewDecisionInput): Promise<{ success: boolean; error?: string }> {
  const parsed = achievementReviewDecisionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const { achievementId, decision, feedback } = parsed.data;

  if (isDemoMode) {
    const target = demo.achievements.find((a) => a.id === achievementId);
    if (!target || target.verification_status !== "submitted") return { success: false, error: "Achievement is not awaiting review" };
    target.verification_status = decision;
    target.reviewer_feedback = feedback;
    target.reviewed_at = new Date().toISOString();
  } else {
    const { error } = await createClient().rpc("decide_achievement", {
      p_achievement_id: achievementId,
      p_decision: decision,
      p_feedback: feedback,
    });
    if (error) return { success: false, error: dbMessage(error) };
  }

  try {
    revalidatePath("/dashboard", "layout");
  } catch {
    // Outside a request (unit tests)
  }
  return { success: true };
}
