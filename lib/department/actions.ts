"use server";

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
    color: string;
    conversionPct: string;
  }[];
  achievementCategories: {
    category: string;
    label: string;
    count: number;
    color: string;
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
    { stage: "idea", name: "1. Idea", count: 8, color: "#64748b", conversionPct: "100%" },
    { stage: "prototype", name: "2. Prototype", count: 7, color: "#4338ca", conversionPct: "87.5%" },
    { stage: "validation", name: "3. Validation", count: 5, color: "#d97706", conversionPct: "62.5%" },
    { stage: "pilot", name: "4. Pilot", count: 3, color: "#059669", conversionPct: "37.5%" },
    { stage: "launched", name: "5. Launched", count: 1, color: "#ea580c", conversionPct: "12.5%" },
  ],
  achievementCategories: [
    { category: "hackathon", label: "Hackathons & Competitions", count: 8, color: "#4338ca" },
    { category: "research_paper", label: "Peer-Reviewed Papers", count: 5, color: "#059669" },
    { category: "patent", label: "Patent Applications", count: 2, color: "#d97706" },
    { category: "certification", label: "Professional Certifications", count: 3, color: "#7c3aed" },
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
async function loadLiveReport(range: DepartmentFilterInput["dateRange"]): Promise<DepartmentReport & { department: string }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: mine } = await supabase
    .from("memberships")
    .select("department_id, department:department_id(name)")
    .eq("user_id", user?.id ?? "00000000-0000-0000-0000-000000000000")
    .eq("role", "department_admin")
    .eq("status", "active");
  const depts = (mine ?? []).map((m: any) => m.department_id as string);
  const department = (mine ?? []).map((m: any) => m.department?.name).filter(Boolean).join(", ");

  const rows: ReportRows = { projects: [], members: [], requests: [], achievements: [], reviews: [], profiles: [], evidence: [] };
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
    const [members, requests, reviews, evidence] = await Promise.all([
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
  const { projects, achievements } = await loadLiveReport("all");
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

  const timestamp = new Date().toISOString().split("T")[0];
  const filename = `department_pulse_cse_${range}_${timestamp}.csv`;

  if (!isDemoMode) {
    const report = await loadLiveReport(range);
    return {
      filename: `department_pulse_${range}_${timestamp}.csv`,
      csvContent: reportCsv(report, { department: report.department, period: label, exportedAt: new Date().toISOString() }),
    };
  }

  const rows: string[] = [];

  // Header Metadata
  rows.push(`"CAMPUS INNOVATION OS - OFFICIAL DEPARTMENT PULSE REPORT"`);
  rows.push(`"Department","Computer Science & Engineering"`);
  rows.push(`"Institution","Apex Institute of Technology"`);
  rows.push(`"Reporting Period","${label}"`);
  rows.push(`"Export Timestamp","${new Date().toISOString()}"`);
  rows.push(`"Integrity Standard","Strict separation enforced: unreviewed student drafts excluded"`);
  rows.push("");

  // Section 1: Project Pipeline
  rows.push(`"SECTION 1: IDEA-TO-IMPACT PROJECT PIPELINE"`);
  rows.push(`"Project Title","Current Stage","Status","Faculty Mentor","Team Size","Last Transition Approved"`);
  rows.push(`"AeroMesh: Decentralized Drone Telemetry Network","Prototype","Active","Dr. Radhika Nair","3","2025-11-20"`);
  rows.push(`"BioSync: Optical Muscle Activation Sensor","Idea","Active","Prof. K. Verma","1","2026-01-05"`);
  rows.push(`"Campus Food Waste Intelligence","Pilot","Active","Dr. Anand Joshi","4","2026-02-01"`);
  rows.push(`"Autonomous Solar Micro-Inverter","Launched","Operational","Prof. Sunita Rao","2","2025-12-18"`);
  rows.push(`"Smart Library Occupancy Predictor","Validation","Active","Dr. Radhika Nair","2","2026-01-22"`);
  rows.push("");

  // Section 2: Verified Student Achievements
  rows.push(`"SECTION 2: VERIFIED STUDENT CREDENTIALS (AUDITED EVIDENCE)"`);
  rows.push(`"Student Name","Achievement Category","Title","Achieved Date","Verification Status","Reviewing Faculty"`);
  rows.push(`"Aarav Sharma","Hackathon","Smart India Hackathon Finalist","2025-10-15","Verified","Dr. Radhika Nair"`);
  rows.push(`"Sneha Patel","Research Paper","IEEE Drone Telemetry Mesh Resilience","2025-12-04","Verified","Prof. K. Verma"`);
  rows.push(`"Vikram Rathi","Patent","Low-Power RF Dynamic Antenna Mesh","2026-01-14","Verified","Dr. Anand Joshi"`);
  rows.push(`"Priya Mehra","Competition","State Innovation Summit First Prize","2025-11-28","Verified","Dr. Radhika Nair"`);
  rows.push("");

  // Section 3: Faculty Mentor Workload & Turnaround
  rows.push(`"SECTION 3: FACULTY MENTOR THROUGHPUT & WORKLOAD"`);
  rows.push(`"Faculty Mentor","Supervised Projects","Reviews Decided","Approval Rate (%)","Median Turnaround (Days)"`);
  rows.push(`"Dr. Radhika Nair","8","12","91.6%","2.4"`);
  rows.push(`"Prof. K. Verma","6","7","85.7%","3.1"`);
  rows.push(`"Dr. Anand Joshi","5","6","100.0%","2.9"`);
  rows.push(`"Prof. Sunita Rao","5","5","80.0%","3.8"`);

  return {
    filename,
    csvContent: rows.join("\r\n"),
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
  const { projectId, mentorId } = input;
  if (!idSchema().safeParse(projectId).success || !idSchema().safeParse(mentorId).success) {
    return { success: false, error: "Choose a mentor." };
  }
  if (isDemoMode) {
    const project = demo.projects.find((p) => p.id === projectId);
    if (project) project.mentor_id = mentorId;
    return { success: true };
  }
  const { error } = await createClient().rpc("reassign_mentor", { p_project_id: projectId, p_mentor_id: mentorId });
  return error ? { success: false, error: error.message } : { success: true };
}
