/** Pure department reporting: raw rows in, figures and CSV out. No I/O, so it is unit tested. */
import type { LifecycleStage } from "@/types";
import type { DepartmentMetrics } from "./actions";
import { isoDay } from "@/lib/format";
import type { DepartmentFilterInput } from "@/lib/validation/department";

export interface ReportRows {
  projects: { id: string; title: string; current_stage: LifecycleStage; status: string; technology_stack: string[]; created_by: string; mentor_id: string | null; created_at?: string; updated_at?: string }[];
  members: { project_id: string; user_id: string }[];
  milestones?: { project_id: string; created_at: string; done_at: string | null }[];
  feedback?: { project_id: string; created_at: string }[];
  requests: { project_id: string; status: string; created_at: string; reviewed_at: string | null }[];
  achievements: { id: string; user_id: string; title: string; achievement_type: string; description: string; achieved_on: string; verification_status: string }[];
  reviews: { reviewer_id: string; target_type: string; target_id: string; decision: string; created_at: string }[];
  profiles: { id: string; display_name: string; programme: string | null; study_year: number | null }[];
  evidence: { achievement_id: string | null; file_name: string }[];
}

export interface PipelineProject {
  id: string;
  title: string;
  current_stage: LifecycleStage;
  mentor_name: string;
  student_lead: string;
  team_size: number;
  status: string;
  technology_stack: string[];
  /** Newest of: project edit, stage request or decision, milestone, mentor feedback. */
  last_activity?: string;
}

export interface VerifiedAchievementItem {
  id: string;
  student_name: string;
  programme: string;
  study_year: number;
  title: string;
  achievement_type: string;
  description: string;
  achieved_on: string;
  verified_by: string;
  verified_on?: string;
  evidence_file: string;
}

export interface DepartmentReport {
  metrics: DepartmentMetrics;
  projects: PipelineProject[];
  achievements: VerifiedAchievementItem[];
}

const STAGES: [LifecycleStage, string, string][] = [
  ["idea", "1. Idea", "#64748b"],
  ["prototype", "2. Prototype", "#4338ca"],
  ["validation", "3. Validation", "#d97706"],
  ["pilot", "4. Pilot", "#059669"],
  ["launched", "5. Launched", "#ea580c"],
];
const stageIndex = (stage: LifecycleStage) => STAGES.findIndex(([s]) => s === stage);
const CATEGORY_COLORS = ["#4338ca", "#059669", "#d97706", "#7c3aed", "#0891b2", "#be185d"];
const DAY = 86_400_000;

/** Start of the reporting window; the academic year begins on 1 July. */
export function rangeStart(range: DepartmentFilterInput["dateRange"], now = new Date()): number {
  if (range === "all") return 0;
  if (range === "30d") return now.getTime() - 30 * DAY;
  if (range === "semester") return now.getTime() - 182 * DAY;
  const year = now.getUTCMonth() >= 6 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
  return Date.UTC(year, 6, 1);
}

const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
const round1 = (n: number) => Math.round(n * 10) / 10;
const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

export function buildReport(rows: ReportRows, range: DepartmentFilterInput["dateRange"], now = new Date()): DepartmentReport {
  const since = rangeStart(range, now);
  const inRange = (iso: string | null) => !!iso && new Date(iso).getTime() >= since;
  const person = new Map(rows.profiles.map((p) => [p.id, p]));
  const name = (id: string | null) => (id && person.get(id)?.display_name) || "Unnamed";
  const total = rows.projects.length;

  const decided = rows.requests.filter((r) => inRange(r.reviewed_at));
  const days = (r: { created_at: string; reviewed_at: string | null }) =>
    (new Date(r.reviewed_at!).getTime() - new Date(r.created_at).getTime()) / DAY;

  const verified = rows.achievements.filter((a) => a.verification_status === "verified");
  const types = Array.from(new Set(verified.map((a) => a.achievement_type)));

  const mentorIds = Array.from(new Set(rows.projects.map((p) => p.mentor_id).filter((id): id is string => !!id)));
  const mentorWorkloads = mentorIds.map((id) => {
    const mine = rows.reviews.filter((r) => r.reviewer_id === id && inRange(r.created_at));
    const projectIds = new Set(rows.projects.filter((p) => p.mentor_id === id).map((p) => p.id));
    return {
      mentorName: name(id),
      assignedCount: projectIds.size,
      reviewsCompleted: mine.length,
      approvalRate: round1(mine.length ? (mine.filter((r) => r.decision === "approved").length / mine.length) * 100 : 0),
      avgTurnaroundDays: round1(median(decided.filter((r) => projectIds.has(r.project_id)).map(days))),
    };
  });

  const metrics: DepartmentMetrics = {
    totalProjects: total,
    projectsCreated: rows.projects.filter((p) => inRange(p.created_at ?? null)).length,
    projectsUpdated: rows.projects.filter((p) => inRange(p.updated_at ?? null)).length,
    activeBuilders: new Set([...rows.members.map((m) => m.user_id), ...rows.projects.map((p) => p.created_by)]).size,
    verifiedAchievements: verified.length,
    unverifiedSubmissions: rows.achievements.filter((a) => a.verification_status === "draft").length,
    pendingReview: rows.achievements.filter((a) => ["submitted", "under_review"].includes(a.verification_status)).length,
    stageAdvancements: decided.filter((r) => r.status === "verified").length,
    medianTurnaroundDays: round1(median(decided.map(days))),
    stageDistribution: STAGES.map(([stage, label, color], i) => {
      const reached = rows.projects.filter((p) => stageIndex(p.current_stage) >= i).length;
      return {
        stage,
        name: label,
        color,
        count: rows.projects.filter((p) => p.current_stage === stage).length,
        conversionPct: `${pct(reached, total)}%`,
      };
    }),
    achievementCategories: types.map((t, i) => ({
      category: t,
      label: t.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()),
      count: verified.filter((a) => a.achievement_type === t).length,
      color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
    })),
    mentorWorkloads,
    monthly: monthlyTrend(rows, now),
  };

  // Newest dated event per project, found in one pass over each table.
  const activity = new Map<string, string | undefined>();
  const seen = (id: string, ...dates: (string | null)[]) => activity.set(id, latest(activity.get(id), ...dates));
  for (const r of rows.requests) seen(r.project_id, r.created_at, r.reviewed_at);
  for (const x of rows.milestones ?? []) seen(x.project_id, x.created_at, x.done_at);
  for (const f of rows.feedback ?? []) seen(f.project_id, f.created_at);

  const teams = new Map<string, number>();
  for (const m of rows.members) teams.set(m.project_id, (teams.get(m.project_id) ?? 0) + 1);

  const projects: PipelineProject[] = rows.projects.map((p) => ({
    id: p.id,
    title: p.title,
    current_stage: p.current_stage,
    mentor_name: p.mentor_id ? name(p.mentor_id) : "Not assigned",
    student_lead: name(p.created_by),
    team_size: Math.max(1, teams.get(p.id) ?? 0),
    status: p.status.replace(/^./, (c) => c.toUpperCase()),
    technology_stack: p.technology_stack,
    last_activity: latest(p.updated_at, activity.get(p.id)),
  }));

  const achievements: VerifiedAchievementItem[] = verified.map((a) => {
    const review = rows.reviews.find((r) => r.target_type === "achievement" && r.target_id === a.id && r.decision === "approved");
    return {
      id: a.id,
      student_name: name(a.user_id),
      programme: person.get(a.user_id)?.programme ?? "",
      study_year: person.get(a.user_id)?.study_year ?? 0,
      title: a.title,
      achievement_type: a.achievement_type.replace(/_/g, " "),
      description: a.description,
      achieved_on: a.achieved_on,
      verified_by: review ? name(review.reviewer_id) : "Faculty",
      verified_on: isoDay(review?.created_at),
      evidence_file: rows.evidence.find((e) => e.achievement_id === a.id)?.file_name ?? "",
    };
  });

  return { metrics, projects, achievements };
}

/** The six calendar months (UTC) ending with the current one. Independent of the selected range. */
export function monthlyTrend(rows: Pick<ReportRows, "projects" | "requests">, now = new Date()) {
  return Array.from({ length: 6 }, (_, i) => {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1)).toISOString().slice(0, 7);
    return {
      month,
      created: rows.projects.filter((p) => p.created_at?.startsWith(month)).length,
      advanced: rows.requests.filter((r) => r.status === "verified" && r.reviewed_at?.startsWith(month)).length,
    };
  });
}

/** A table as CSV text, every cell escaped. */
export function toCsv(header: string[], rows: (string | number)[][]): string {
  return [header, ...rows].map((cells) => cells.map(csvCell).join(",")).join("\r\n");
}

export const STALE_DAYS = 30;

/** The most recent of some ISO dates; undefined when none is readable. */
export function latest(...dates: (string | null | undefined)[]): string | undefined {
  const times = dates.map((d) => Date.parse(d ?? "")).filter(Number.isFinite);
  return times.length ? new Date(Math.max(...times)).toISOString() : undefined;
}

/** True when nothing about the project has changed for STALE_DAYS. Unknown dates are not stale. */
export function isStale(lastActivity: string | undefined, now = Date.now()): boolean {
  const t = Date.parse(lastActivity ?? "");
  return Number.isFinite(t) && now - t > STALE_DAYS * 86_400_000;
}

/** A project that has gone quiet. Archived projects are finished, so they never count. */
export function isStalled(p: { status: string; last_activity?: string }, now = Date.now()): boolean {
  return p.status.toLowerCase() !== "archived" && isStale(p.last_activity, now);
}

/** Quotes a cell and neutralises spreadsheet formulas typed by users. */
export function csvCell(value: string | number): string {
  const s = String(value);
  return `"${(/^[=+\-@\t\r\n＝＋－＠]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
}

export function reportCsv(report: DepartmentReport, meta: { department: string; period: string; exportedAt: string }): string {
  const row = (...cells: (string | number)[]) => cells.map(csvCell).join(",");
  return [
    row("CAMPUS INNOVATION OS - OFFICIAL DEPARTMENT PULSE REPORT"),
    row("Department", meta.department),
    row("Reporting Period", meta.period),
    row("Export Timestamp", meta.exportedAt),
    row("Integrity Standard", "Strict separation enforced: unreviewed student drafts excluded"),
    row("Note", "Sections 1 and 2 list everything to date. The period applies to the three counts below and the review figures in section 3."),
    "",
    row("Projects created in period", report.metrics.projectsCreated),
    row("Projects updated in period", report.metrics.projectsUpdated),
    row("Stage advancements in period", report.metrics.stageAdvancements),
    "",
    row("SECTION 1: IDEA-TO-IMPACT PROJECT PIPELINE"),
    row("Project Title", "Current Stage", "Status", "Faculty Mentor", "Team Size", "Student Lead"),
    ...[...report.projects]
      .sort((a, b) => stageIndex(a.current_stage) - stageIndex(b.current_stage))
      .map((p) => row(p.title, p.current_stage, p.status, p.mentor_name, p.team_size, p.student_lead)),
    "",
    row("SECTION 2: VERIFIED STUDENT CREDENTIALS (AUDITED EVIDENCE)"),
    row("Student Name", "Achievement Category", "Title", "Achieved Date", "Reviewing Faculty", "Verified On"),
    ...report.achievements.map((a) => row(a.student_name, a.achievement_type, a.title, a.achieved_on, a.verified_by, a.verified_on ?? "")),
    "",
    row("SECTION 3: FACULTY MENTOR THROUGHPUT & WORKLOAD"),
    row("Faculty Mentor", "Supervised Projects", "Reviews Decided", "Approval Rate (%)", "Median Turnaround (Days)"),
    ...report.metrics.mentorWorkloads.map((m) => row(m.mentorName, m.assignedCount, m.reviewsCompleted, m.approvalRate, m.avgTurnaroundDays)),
  ].join("\r\n");
}
