"use server";

import { isoDay } from "@/lib/format";
import { dbMessage } from "@/lib/db-error";
import { isDemoMode } from "@/lib/site";
import { demo, DEMO_MENTORS } from "@/lib/demo/store";
import { idSchema } from "@/lib/validation/id";
import { fetchAll, fetchAllByIds } from "@/lib/supabase/fetch-all";
import { createClient } from "@/lib/supabase/server";
import {
  departmentFilterSchema,
  DepartmentFilterInput,
  DATE_RANGE_LABELS,
} from "@/lib/validation/department";
import { LifecycleStage } from "@/types";
import { SAMPLE_ACHIEVEMENTS, SAMPLE_PROJECTS } from "./sample";
import { buildReport, reportCsv, type DepartmentReport, type ReportRows } from "./metrics";

export interface DepartmentMetrics {
  totalProjects: number;
  projectsCreated: number;
  projectsUpdated: number;
  activeBuilders: number;
  verifiedAchievements: number;
  unverifiedSubmissions: number;
  pendingReview: number;
  monthly: { month: string; created: number; advanced: number }[];
  stageAdvancements: number;
  medianTurnaroundDays: number;
  stageDistribution: {
    stage: LifecycleStage;
    name: string;
    count: number;
    conversionPct: string;
  }[];
  achievementCategories: {
    category: string;
    label: string;
    count: number;
  }[];
  mentorWorkloads: {
    mentorName: string;
    assignedCount: number;
    reviewsCompleted: number;
    approvalRate: number;
    avgTurnaroundDays: number;
  }[];
}

// Fallback analytics data for local development mode
const mockAnalyticsData: DepartmentMetrics = {
  totalProjects: 24,
  projectsCreated: 9,
  projectsUpdated: 17,
  activeBuilders: 42,
  verifiedAchievements: 18,
  unverifiedSubmissions: 11,
  pendingReview: 6,
  monthly: [
    { month: "2025-09", created: 5, advanced: 1 },
    { month: "2025-10", created: 4, advanced: 2 },
    { month: "2025-11", created: 6, advanced: 3 },
    { month: "2025-12", created: 3, advanced: 2 },
    { month: "2026-01", created: 4, advanced: 4 },
    { month: "2026-02", created: 2, advanced: 2 },
  ],
  stageAdvancements: 14,
  medianTurnaroundDays: 2.8,
  stageDistribution: [
    { stage: "idea", name: "1. Idea", count: 8, conversionPct: "100%" },
    { stage: "prototype", name: "2. Prototype", count: 7, conversionPct: "87.5%" },
    { stage: "validation", name: "3. Validation", count: 5, conversionPct: "62.5%" },
    { stage: "pilot", name: "4. Pilot", count: 3, conversionPct: "37.5%" },
    { stage: "launched", name: "5. Launched", count: 1, conversionPct: "12.5%" },
  ],
  achievementCategories: [
    { category: "hackathon", label: "Hackathons & Competitions", count: 8 },
    { category: "research_paper", label: "Peer-Reviewed Papers", count: 5 },
    { category: "patent", label: "Patent Applications", count: 2 },
    { category: "certification", label: "Professional Certifications", count: 3 },
  ],
  mentorWorkloads: [
    {
      mentorName: "Dr. Radhika Nair",
      assignedCount: 8,
      reviewsCompleted: 12,
      approvalRate: 91.6,
      avgTurnaroundDays: 2.4,
    },
    {
      mentorName: "Prof. K. Verma",
      assignedCount: 6,
      reviewsCompleted: 7,
      approvalRate: 85.7,
      avgTurnaroundDays: 3.1,
    },
    {
      mentorName: "Dr. Anand Joshi",
      assignedCount: 5,
      reviewsCompleted: 6,
      approvalRate: 100,
      avgTurnaroundDays: 2.9,
    },
    {
      mentorName: "Prof. Sunita Rao",
      assignedCount: 5,
      reviewsCompleted: 5,
      approvalRate: 80.0,
      avgTurnaroundDays: 3.8,
    },
  ],
};

/** Rows of the departments the caller administers, shaped into a report. Row security still applies. */
// `withActivity` also reads feedback and milestones, which only the pipeline's last-activity column needs.
async function loadLiveReport(range: DepartmentFilterInput["dateRange"], withActivity = false): Promise<DepartmentReport & { department: string }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: mine, error: mineError } = await supabase
    .from("memberships")
    .select("department_id, department:department_id(name)")
    .eq("user_id", user?.id ?? "00000000-0000-0000-0000-000000000000")
    .eq("role", "department_admin")
    .eq("status", "active");
  if (mineError) {
    console.error("department membership read failed:", mineError.message);
    throw new Error("Could not load your data.");
  }
  const depts = (mine ?? []).map((m: any) => m.department_id as string);
  const department = (mine ?? []).map((m: any) => m.department?.name).filter(Boolean).join(", ");

  const rows: ReportRows = { projects: [], members: [], milestones: [], feedback: [], requests: [], achievements: [], reviews: [], profiles: [], evidence: [] };
  if (depts.length) {
    [rows.projects, rows.achievements] = await Promise.all([
      fetchAll<ReportRows["projects"][number]>((from, to) =>
        supabase.from("projects").select("id, title, current_stage, status, technology_stack, created_by, mentor_id, created_at, updated_at").in("department_id", depts).neq("status", "draft").order("id").range(from, to)
      ),
      fetchAll<ReportRows["achievements"][number]>((from, to) =>
        supabase.from("achievements").select("id, user_id, title, achievement_type, description, achieved_on, verification_status").in("department_id", depts).order("id").range(from, to)
      ),
    ]);
    // Paged reads need id order; screens show newest first, so recent work is on the first page.
    rows.projects.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    rows.achievements.sort((a, b) => String(b.achieved_on).localeCompare(String(a.achieved_on)));
    const projectIds = rows.projects.map((p) => p.id);
    const achievementIds = rows.achievements.map((a) => a.id);
    const [feedback, milestones, members, requests, reviews, evidence] = await Promise.all([
      // Joined on the department, not batched by project id: one request per thousand rows.
      withActivity
        ? fetchAll<NonNullable<ReportRows["feedback"]>[number]>((from, to) =>
            supabase.from("project_feedback").select("project_id, created_at, project:project_id!inner(department_id)").in("project.department_id", depts).order("id").range(from, to)
          )
        : [],
      withActivity
        ? fetchAll<NonNullable<ReportRows["milestones"]>[number]>((from, to) =>
            supabase.from("project_milestones").select("project_id, created_at, done_at, project:project_id!inner(department_id)").in("project.department_id", depts).order("id").range(from, to)
          )
        : [],
      fetchAllByIds<ReportRows["members"][number]>(projectIds, (ids, from, to) =>
        supabase.from("project_members").select("project_id, user_id").in("project_id", ids).order("id").range(from, to)
      ),
      fetchAllByIds<ReportRows["requests"][number] & { id: string }>(projectIds, (ids, from, to) =>
        supabase.from("stage_requests").select("id, project_id, status, created_at, reviewed_at").in("project_id", ids).order("id").range(from, to)
      ),
      fetchAll<ReportRows["reviews"][number]>((from, to) =>
        supabase.from("reviews").select("reviewer_id, target_type, target_id, decision, created_at").order("id").range(from, to)
      ),
      fetchAllByIds<ReportRows["evidence"][number]>(achievementIds, (ids, from, to) =>
        supabase.from("evidence_files").select("achievement_id, file_name").in("achievement_id", ids).order("id").range(from, to)
      ),
    ]);
    rows.feedback = feedback;
    rows.milestones = milestones;
    rows.members = members;
    rows.requests = requests;
    const targets = new Set<string>([...achievementIds, ...requests.map((r) => r.id)]);
    rows.reviews = reviews.filter((r) => targets.has(r.target_id));
    rows.evidence = evidence;
    const ids = Array.from(
      new Set(
        [
          ...rows.projects.flatMap((p) => [p.created_by, p.mentor_id]),
          ...rows.achievements.map((a) => a.user_id),
          ...rows.reviews.map((r) => r.reviewer_id),
        ].filter((id): id is string => !!id)
      )
    );
    rows.profiles = await fetchAllByIds<ReportRows["profiles"][number]>(ids, (chunk, from, to) =>
      supabase.from("profiles").select("id, display_name, programme, study_year").in("id", chunk).order("id").range(from, to)
    );
  }
  return { ...buildReport(rows, range), department };
}

/** Pipeline and verified-achievement lists for the department pages (live mode). */
export async function getDepartmentListsAction(): Promise<Pick<DepartmentReport, "projects" | "achievements">> {
  if (isDemoMode) return { projects: [], achievements: [] };
  const { projects, achievements } = await loadLiveReport("all", true);
  return { projects, achievements };
}

/** Department figures. Demo mode returns sample figures; live mode counts real rows only. */
export async function getDepartmentAnalyticsAction(
  filterInput?: Partial<DepartmentFilterInput>
): Promise<DepartmentMetrics> {
  const parsed = departmentFilterSchema.safeParse(filterInput || {});
  const range = parsed.success ? parsed.data.dateRange : "academic_year";
  if (!isDemoMode) return (await loadLiveReport(range)).metrics;
  return range === "30d" ? { ...mockAnalyticsData, stageAdvancements: 4, medianTurnaroundDays: 2.1 } : mockAnalyticsData;
}

/**
 * Generates an RFC-4180 compliant CSV export containing:
 * 1. Verified Department Projects Pipeline
 * 2. Verified Student Credentials (unverified strictly excluded)
 * 3. Faculty Review Performance & Turnaround
 */
export async function exportDepartmentPulseCSVAction(
  filterInput?: Partial<DepartmentFilterInput>
): Promise<{ filename: string; csvContent: string }> {
  const parsed = departmentFilterSchema.safeParse(filterInput || {});
  const range = parsed.success ? parsed.data.dateRange : "academic_year";
  const label = DATE_RANGE_LABELS[range];

  const timestamp = isoDay(Date.now());
  const filename = `department_pulse_cse_${range}_${timestamp}.csv`;

  if (!isDemoMode) {
    const report = await loadLiveReport(range);
    return {
      filename: `department_pulse_${range}_${timestamp}.csv`,
      csvContent: reportCsv(report, { department: report.department, period: label, exportedAt: new Date().toISOString() }),
    };
  }

  const report = { metrics: await getDepartmentAnalyticsAction({ dateRange: range }), projects: SAMPLE_PROJECTS, achievements: SAMPLE_ACHIEVEMENTS };
  return {
    filename,
    csvContent: reportCsv(report, { department: "Computer Science & Engineering", period: label, exportedAt: new Date().toISOString() }),
  };
}

/** Mentors an administrator may assign. */
export async function getAssignableMentorsAction(): Promise<{ id: string; display_name: string }[]> {
  if (isDemoMode) return DEMO_MENTORS;
  const supabase = createClient();
  const rows = await fetchAll<{ user_id: string; display_name: string; role: string; status: string }>((from, to) =>
    supabase.rpc("list_memberships").order("id").range(from, to)
  );
  return rows
    .filter((m) => m.role === "mentor" && m.status === "active")
    .map((m) => ({ id: m.user_id, display_name: m.display_name }))
    .sort((a, b) => a.display_name.localeCompare(b.display_name));
}

export async function reassignMentorAction(input: { projectId: string; mentorId: string }): Promise<{ success: boolean; error?: string }> {
  if (!input || typeof input !== "object") return { success: false, error: "Choose a mentor." };
  const { projectId, mentorId } = input;
  if (!idSchema().safeParse(projectId).success || !idSchema().safeParse(mentorId).success) {
    return { success: false, error: "Choose a mentor." };
  }
  if (isDemoMode) {
    const project = demo.projects.find((p) => p.id === projectId);
    if (!project) return { success: false, error: "Project not found" };
    project.mentor_id = mentorId;
    return { success: true };
  }
  const { error } = await createClient().rpc("reassign_mentor", { p_project_id: projectId, p_mentor_id: mentorId });
  return error ? { success: false, error: dbMessage(error) } : { success: true };
}
