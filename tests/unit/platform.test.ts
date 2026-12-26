import { describe, it, expect, vi } from "vitest";
import { buildReport, csvCell, rangeStart, reportCsv, type ReportRows } from "@/lib/department/metrics";
import { decideMembershipAction, listMembershipsAction, listAuditAction } from "@/lib/admin/actions";
import {
  applyForOpportunityAction,
  getApplicationsToReviewAction,
  inviteCollaboratorAction,
  respondToApplicationAction,
} from "@/lib/collaboration/actions";
import { assignMentorAction } from "@/lib/project/actions";

vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const now = new Date("2026-11-27T00:00:00Z");
const rows: ReportRows = {
  projects: [
    { id: "p1", title: '=HYPERLINK("x")', current_stage: "prototype", status: "active", technology_stack: [], created_by: "s", mentor_id: "m" },
    { id: "p2", title: "Two", current_stage: "idea", status: "active", technology_stack: [], created_by: "s", mentor_id: null },
  ],
  members: [{ project_id: "p1", user_id: "s" }, { project_id: "p1", user_id: "t" }],
  requests: [
    { project_id: "p1", status: "verified", created_at: "2026-11-20T00:00:00Z", reviewed_at: "2026-11-22T00:00:00Z" },
    { project_id: "p1", status: "rejected", created_at: "2025-01-01T00:00:00Z", reviewed_at: "2025-01-09T00:00:00Z" },
  ],
  achievements: [
    { id: "a1", user_id: "s", title: "Win", achievement_type: "hackathon", description: "d", achieved_on: "2026-10-01", verification_status: "verified" },
    { id: "a2", user_id: "s", title: "Draft", achievement_type: "patent", description: "d", achieved_on: "2026-10-01", verification_status: "draft" },
  ],
  reviews: [{ reviewer_id: "m", target_type: "achievement", target_id: "a1", decision: "approved", created_at: "2026-11-01T00:00:00Z" }],
  profiles: [{ id: "s", display_name: "Stu", programme: null, study_year: null }, { id: "m", display_name: "Mentor", programme: null, study_year: null }],
  evidence: [],
};

describe("department report", () => {
  const report = buildReport(rows, "academic_year", now);

  it("counts real rows and keeps drafts out of verified output", () => {
    expect(report.metrics).toMatchObject({
      totalProjects: 2,
      activeBuilders: 2,
      verifiedAchievements: 1,
      unverifiedSubmissions: 1,
      stageAdvancements: 1,
      medianTurnaroundDays: 2,
    });
    expect(report.achievements.map((a) => a.title)).toEqual(["Win"]);
    expect(report.metrics.stageDistribution.map((s) => s.conversionPct)).toEqual(["100%", "50%", "0%", "0%", "0%"]);
    expect(report.metrics.mentorWorkloads[0]).toMatchObject({ mentorName: "Mentor", assignedCount: 1, approvalRate: 100 });
  });

  it("buckets the last six months", () => {
    const months = report.metrics.monthly;
    expect(months.map((m) => m.month)).toEqual(["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"]);
    expect(months[5]).toMatchObject({ advanced: 1, created: 0 });
  });

  it("handles an empty department without dividing by zero", () => {
    const empty = buildReport({ projects: [], members: [], requests: [], achievements: [], reviews: [], profiles: [], evidence: [] }, "all", now);
    expect(empty.metrics.stageDistribution.every((s) => s.count === 0 && s.conversionPct === "0%")).toBe(true);
    expect(empty.metrics.medianTurnaroundDays).toBe(0);
  });

  it("starts the academic year on 1 July", () => {
    expect(new Date(rangeStart("academic_year", now)).toISOString()).toBe("2026-07-01T00:00:00.000Z");
    expect(new Date(rangeStart("academic_year", new Date("2026-03-01Z"))).toISOString()).toBe("2025-07-01T00:00:00.000Z");
  });

  it("neutralises spreadsheet formulas and escapes quotes", () => {
    expect(csvCell("=1+1")).toBe(`"'=1+1"`);
    expect(csvCell('a "b"')).toBe('"a ""b"""');
    const csv = reportCsv(report, { department: "CSE", period: "AY", exportedAt: "now" });
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csv).not.toContain('"Draft"');
    // Projects are grouped by stage, and the report says what the period does not limit.
    expect(csv.indexOf('"Two"')).toBeLessThan(csv.indexOf("HYPERLINK"));
    expect(csv).toContain("everything to date");
    expect(csv).toContain('"Win","2026-10-01","Mentor","2026-11-01"');
  });
});

describe("demo-mode platform actions", () => {
  it("approves a membership and records it", async () => {
    const pending = (await listMembershipsAction()).find((m) => m.status === "pending")!;
    expect((await decideMembershipAction({ membershipId: pending.id, decision: "active" })).success).toBe(true);
    expect((await listAuditAction())[0]!.action).toBe("MEMBERSHIP_ACTIVE");
  });

  it("rejects a duplicate pending invitation", async () => {
    const input = { projectId: "mock-project-biosync", inviteeId: "stu-103", contributionRole: "Data", message: "" };
    expect((await inviteCollaboratorAction(input)).success).toBe(true);
    expect((await inviteCollaboratorAction(input)).success).toBe(false);
  });

  it("removes an application from the inbox once decided", async () => {
    const [first] = await getApplicationsToReviewAction();
    expect(first).toBeDefined();
    await respondToApplicationAction({ applicationId: first!.id, decision: "rejected" });
    expect((await getApplicationsToReviewAction()).some((a) => a.id === first!.id)).toBe(false);
    expect((await applyForOpportunityAction({ opportunityId: "opp-2", statement: "short" })).success).toBe(false);
  });

  it("will not replace an assigned mentor", async () => {
    const result = await assignMentorAction({ projectId: "mock-project-aeromesh", mentorId: "mock-mentor-id" });
    expect(result.success).toBe(false);
  });
});
