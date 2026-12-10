"use server";

import { dbMessage } from "@/lib/db-error";
import { fetchAll, fetchAllByIds } from "@/lib/supabase/fetch-all";
import { isDemoMode } from "@/lib/site";
import { demo, demoId, demoProject, isPending, DEMO_MENTOR } from "@/lib/demo/store";
import { createClient } from "@/lib/supabase/server";
import {
  stageReviewDecisionSchema,
  achievementReviewDecisionSchema,
  type StageReviewDecisionInput,
  type AchievementReviewDecisionInput,
} from "@/lib/validation/mentor";
import { awardProjectPointsAction } from "@/lib/points/actions";
import { POINT_VALUES } from "@/lib/validation/points";
import { StageRequest, Project, EvidenceFile, LifecycleStage } from "@/types";
import { revalidatePath } from "next/cache";
import { orThrow } from "@/lib/supabase/or-throw";

export interface MentorActionResult {
  success: boolean;
  error?: string;
  decision?: string;
  newStage?: LifecycleStage;
}

export interface ReviewQueueItem extends StageRequest {
  project_title: string;
  department_name: string;
  student_name: string;
  team_size: number;
  project_current_stage: LifecycleStage;
  evidence_files: EvidenceFile[];
  /** False when the viewer may read the request but is not its assigned mentor. */
  can_decide?: boolean;
}

export interface MentorReviewHistoryItem {
  id: string;
  target_id: string;
  target_type: "stage_request" | "achievement";
  project_title?: string;
  decision: "approved" | "changes_requested" | "rejected";
  feedback: string;
  from_stage?: LifecycleStage;
  to_stage?: LifecycleStage;
  reviewed_at: string;
  student_name?: string;
}

/**
 * Retrieves all pending stage transition requests awaiting mentor decision.
 */
export async function getMentorQueueAction(): Promise<ReviewQueueItem[]> {
  if (isDemoMode) {
    return demo.requests
      .filter(isPending)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((r) => ({
        ...r,
        project_current_stage: demoProject(r.project_id)?.current_stage ?? r.from_stage,
      }));
  }

  // Live mode never substitutes sample data: an empty queue means an empty queue
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  // Fetch pending stage requests where user is assigned mentor or department admin
  const { data: requests, error } = await supabase
    .from("stage_requests")
    .select(`
      *,
      project:project_id(
        title,
        current_stage,
        mentor_id,
        departments:department_id(name),
        profiles:created_by(display_name),
        project_members(count)
      ),
      evidence_files(*)
    `)
    .in("status", ["submitted", "under_review"])
    // Longest waiting first, so old requests do not sink behind new ones.
    .order("created_at", { ascending: true });

  if (error) {
    console.error("getMentorQueue:", error.message);
    throw new Error("Could not load the review queue.");
  }
  if (!requests) return [];

  // Own submissions cannot be reviewed
  const reviewable = requests.filter((r: any) => r.requested_by !== user.id);

  // Short-lived links; storage policies decide who may sign each file
  const paths: string[] = reviewable.flatMap((r: any) => (r.evidence_files || []).map((f: any) => f.storage_path));
  const links = new Map<string, string>();
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage.from("evidence").createSignedUrls(paths, 900);
    signed?.forEach((s) => {
      if (s.path && s.signedUrl) links.set(s.path, s.signedUrl);
    });
  }

  return reviewable.map((r: any) => ({
    ...r,
    project_title: r.project?.title || "Project",
    department_name: r.project?.departments?.name || "Engineering",
    student_name: r.project?.profiles?.display_name || "Student Lead",
    // The creator counts even if no membership row exists.
    team_size: Math.max(1, r.project?.project_members?.[0]?.count ?? 0),
    can_decide: r.project?.mentor_id === user.id,
    project_current_stage: r.project?.current_stage || r.from_stage,
    evidence_files: (r.evidence_files || []).map((f: any) => ({ ...f, signed_url: links.get(f.storage_path) ?? null })),
  }));
}

/**
 * Retrieves assigned projects for mentor overview.
 */
export async function getMentorAssignedProjectsAction(): Promise<Project[]> {
  if (isDemoMode) return demo.projects.filter((p) => p.mentor_id === DEMO_MENTOR || p.id.startsWith("mock-"));

  const supabase = createClient();
  const user = (await supabase.auth.getUser()).data.user;

  const mentorId = user?.id;
  if (!mentorId) return [];
  const projects = orThrow(await supabase
    .from("projects")
    .select("*")
    .eq("mentor_id", mentorId)
    .order("created_at", { ascending: false }));

  if (!projects) return [];
  return projects as Project[];
}

/**
 * Retrieves the mentor's past review history.
 */
export async function getMentorHistoryAction(): Promise<MentorReviewHistoryItem[]> {
  if (isDemoMode) {
    return [...demo.reviews];
  }

  const supabase = createClient();
  const user = (await supabase.auth.getUser()).data.user;

  const mentorId = user?.id;
  if (!mentorId) return [];
  const reviews = await fetchAll<any>((from, to) =>
    supabase
      .from("reviews")
      .select("id, target_id, target_type, decision, feedback, created_at")
      .eq("reviewer_id", mentorId)
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to)
  );

  // Reviews hold only the target's id. Row security may hide a target, for example after a reassignment.
  const idsOf = (type: string) => reviews.filter((r: any) => r.target_type === type).map((r: any) => r.target_id as string);
  const [requests, achievements] = await Promise.all([
    fetchAllByIds<any>(idsOf("stage_request"), (ids, from, to) =>
      supabase
        .from("stage_requests")
        .select("id, from_stage, to_stage, project:project_id(title, profiles:created_by(display_name))")
        .in("id", ids)
        .order("id")
        .range(from, to)
    ),
    fetchAllByIds<any>(idsOf("achievement"), (ids, from, to) =>
      supabase.from("achievements").select("id, title, profiles:user_id(display_name)").in("id", ids).order("id").range(from, to)
    ),
  ]);
  const about = new Map<string, Partial<MentorReviewHistoryItem>>([
    ...requests.map((s: any): [string, Partial<MentorReviewHistoryItem>] => [
      s.id,
      { project_title: s.project?.title, student_name: s.project?.profiles?.display_name, from_stage: s.from_stage, to_stage: s.to_stage },
    ]),
    ...achievements.map((a: any): [string, Partial<MentorReviewHistoryItem>] => [
      a.id,
      { project_title: a.title, student_name: a.profiles?.display_name },
    ]),
  ]);

  return reviews.map((r: any) => ({
    ...about.get(r.target_id),
    id: r.id,
    target_id: r.target_id,
    target_type: r.target_type,
    decision: r.decision,
    feedback: r.feedback,
    reviewed_at: r.created_at,
  }));
}

function refresh() {
  try {
    revalidatePath("/dashboard/mentor", "layout");
    revalidatePath("/dashboard/student", "layout");
  } catch {
    // Outside a request (unit tests) there is nothing to revalidate
  }
}

/**
 * Submits an official mentor review decision (Approve, Request Changes, or Reject).
 * - Enforces server-side authorization check.
 * - Invokes atomic `decide_stage_transition` PostgreSQL RPC.
 * - Automatically awards +25 Project Points upon approval!
 * - Logs tamper-evident audit trail and notifies student team.
 */
export async function decideStageTransitionAction(
  input: StageReviewDecisionInput
): Promise<MentorActionResult> {
  const parseResult = stageReviewDecisionSchema.safeParse(input);
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.issues[0]?.message || "Invalid review decision submission",
    };
  }

  const { requestId, decision, feedback } = parseResult.data;

  if (isDemoMode) {
    const target = demo.requests.find((q) => q.id === requestId);
    if (!target) return { success: false, error: "Stage transition request not found" };
    if (!isPending(target)) return { success: false, error: "Stage request has already been resolved" };

    const now = new Date().toISOString();
    target.status = decision === "approved" ? "verified" : decision;
    target.reviewer_id = DEMO_MENTOR;
    target.reviewer_feedback = feedback;
    target.reviewed_at = now;

    if (decision === "approved") {
      const project = demoProject(target.project_id);
      if (project) {
        project.current_stage = target.to_stage;
        project.updated_at = now;
      }
      demo.history.push({ id: demoId("hist"), project_id: target.project_id, stage_request_id: requestId, from_stage: target.from_stage, to_stage: target.to_stage, approved_by: "Dr. Radhika Nair", evidence_summary: target.progress_description || target.student_notes, created_at: now });
      await awardProjectPointsAction({
        projectId: target.project_id,
        userId: target.requested_by,
        points: POINT_VALUES.stage_transition_approved,
        reason: `Stage Promotion Approved (${target.from_stage.toUpperCase()} → ${target.to_stage.toUpperCase()}) by Faculty Mentor`,
        sourceType: "stage_transition_approved",
        sourceId: requestId,
      });
    }

    demo.reviews.unshift({ id: demoId("rev"), target_id: requestId, target_type: "stage_request", project_title: target.project_title, decision, feedback, from_stage: target.from_stage, to_stage: target.to_stage, reviewed_at: now, student_name: target.student_name });
    refresh();
    return { success: true, decision, newStage: decision === "approved" ? target.to_stage : target.from_stage };
  }

  const supabase = createClient();
  const { data: rpcResult, error: rpcError } = await supabase.rpc("decide_stage_transition", {
    p_request_id: requestId,
    p_decision: decision,
    p_feedback: feedback,
  });
  if (rpcError) return { success: false, error: dbMessage(rpcError) };

  refresh();
  return { success: true, decision, newStage: rpcResult?.new_stage };
}

/**
 * Securely generates an authorized private signed URL for evidence inspection.
 */
export async function getAuthorizedPrivateEvidenceAction(
  storagePath: string
): Promise<{ signedUrl: string | null; error?: string }> {
  // Demo mode stores no files, so it returns a placeholder link.
  if (isDemoMode) {
    return { signedUrl: `https://institution.storage.local/evidence/${encodeURIComponent(storagePath)}?token=mentor-verified-token` };
  }
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { signedUrl: null, error: "Unauthorized evidence access" };

    // Storage row security decides who may sign this path.
    const { data, error } = await supabase.storage.from("evidence").createSignedUrl(storagePath, 60);
    if (error || !data?.signedUrl) return { signedUrl: null, error: "You cannot open this file." };
    return { signedUrl: data.signedUrl };
  } catch {
    return { signedUrl: null, error: "Could not open the file. Try again." };
  }
}
