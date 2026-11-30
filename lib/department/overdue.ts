"use server";

import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { orThrow } from "@/lib/supabase/or-throw";
import { demo, demoMentorName, demoProject, isPending } from "@/lib/demo/store";
import { daysWaiting, overdueCutoff } from "./overdue-rules";

export interface OverdueReview {
  id: string;
  title: string;
  /** Who is expected to act. */
  mentor: string;
  days: number;
}

/** Stage requests and achievements in the caller's department waiting longer than the target, oldest first. */
export async function listOverdueReviewsAction(): Promise<OverdueReview[]> {
  const longestFirst = (rows: OverdueReview[]) => rows.sort((a, b) => b.days - a.days).slice(0, 50);
  // Any mentor of the department may decide an achievement.
  const ANY_MENTOR = "Any department mentor";

  if (isDemoMode) {
    const cutoff = overdueCutoff();
    return longestFirst([
      ...demo.requests
        .filter((r) => isPending(r) && r.created_at < cutoff)
        .map((r) => {
          const project = demoProject(r.project_id);
          return {
            id: r.id,
            title: project?.title ?? "Project",
            mentor: demoMentorName(project?.mentor_id ?? null) ?? "Not assigned",
            days: daysWaiting(r.created_at),
          };
        }),
      ...demo.achievements
        .filter((a) => a.verification_status === "submitted" && a.submitted_at && a.submitted_at < cutoff)
        .map((a) => ({ id: a.id!, title: `Achievement: ${a.title}`, mentor: ANY_MENTOR, days: daysWaiting(a.submitted_at!) })),
    ]);
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const mine = orThrow(await supabase
    .from("memberships")
    .select("department_id")
    .eq("user_id", user.id)
    .eq("role", "department_admin")
    .eq("status", "active"));
  const departments = (mine ?? []).map((m: { department_id: string }) => m.department_id);
  if (!departments.length) return [];
  const rows = orThrow(await supabase
    .from("stage_requests")
    .select("id, created_at, project:project_id!inner(title, department_id, mentor:mentor_id(display_name))")
    .in("status", ["submitted", "under_review"])
    .lt("created_at", overdueCutoff())
    .in("project.department_id", departments)
    .order("created_at")
    .limit(50));
  const achievements = orThrow(await supabase
    .from("achievements")
    .select("id, title, submitted_at")
    .in("department_id", departments)
    .in("verification_status", ["submitted", "under_review"])
    .lt("submitted_at", overdueCutoff())
    .order("submitted_at")
    .limit(50));
  return longestFirst([
    ...((rows ?? []) as any[]).map((r) => ({
      id: r.id,
      title: r.project?.title ?? "Project",
      mentor: r.project?.mentor?.display_name ?? "Not assigned",
      days: daysWaiting(r.created_at),
    })),
    ...((achievements ?? []) as any[]).map((a) => ({
      id: a.id,
      title: `Achievement: ${a.title}`,
      mentor: ANY_MENTOR,
      days: daysWaiting(a.submitted_at),
    })),
  ]);
}
