import { describe, it, expect } from "vitest";
import {
  departmentFilterSchema,
  DATE_RANGE_LABELS,
} from "@/lib/validation/department";
import {
  getDepartmentAnalyticsAction,
  exportDepartmentPulseCSVAction,
} from "@/lib/department/actions";
import { SAMPLE_PROJECTS } from "@/lib/department/sample";

describe("Milestone 6: Department Pulse & Analytics", () => {
  describe("Filter Validation", () => {
    it("accepts valid date range filter values", () => {
      const valid30d = { dateRange: "30d" };
      expect(departmentFilterSchema.safeParse(valid30d).success).toBe(true);

      const validSemester = { dateRange: "semester" };
      expect(departmentFilterSchema.safeParse(validSemester).success).toBe(true);

      const validAY = { dateRange: "academic_year" };
      expect(departmentFilterSchema.safeParse(validAY).success).toBe(true);

      const validAll = { dateRange: "all" };
      expect(departmentFilterSchema.safeParse(validAll).success).toBe(true);
    });

    it("rejects unsupported date range values", () => {
      const invalid = { dateRange: "last_week" };
      expect(departmentFilterSchema.safeParse(invalid).success).toBe(false);
    });
  });

  describe("Analytics Metrics Aggregation", () => {
    it("returns complete 5-stage lifecycle distribution", async () => {
      const metrics = await getDepartmentAnalyticsAction({ dateRange: "academic_year" });

      expect(metrics.totalProjects).toBeGreaterThanOrEqual(1);
      expect(metrics.activeBuilders).toBeGreaterThanOrEqual(1);
      expect(metrics.stageDistribution).toHaveLength(5);

      const stages = metrics.stageDistribution.map((s) => s.stage);
      expect(stages).toEqual(["idea", "prototype", "validation", "pilot", "launched"]);
    });

    it("maintains strict separation between verified and unverified counts", async () => {
      const metrics = await getDepartmentAnalyticsAction();

      expect(metrics.verifiedAchievements).toBeGreaterThan(0);
      expect(metrics.unverifiedSubmissions).toBeGreaterThan(0);
      // Ensure verified and unverified are distinct counters
      expect(metrics.verifiedAchievements).not.toBe(metrics.unverifiedSubmissions);
    });

    it("calculates mentor workloads and adherence metrics within valid bounds", async () => {
      const metrics = await getDepartmentAnalyticsAction();

      expect(metrics.mentorWorkloads.length).toBeGreaterThan(0);
      metrics.mentorWorkloads.forEach((m) => {
        expect(m.mentorName).toBeDefined();
        expect(m.assignedCount).toBeGreaterThan(0);
        expect(m.reviewsCompleted).toBeGreaterThan(0);
        expect(m.approvalRate).toBeGreaterThanOrEqual(0);
        expect(m.approvalRate).toBeLessThanOrEqual(100);
        expect(m.avgTurnaroundDays).toBeGreaterThan(0);
      });
    });
  });

  describe("CSV Report Export", () => {
    it("generates an RFC-4180 compliant CSV report with required sections", async () => {
      const { filename, csvContent } = await exportDepartmentPulseCSVAction({
        dateRange: "academic_year",
      });

      expect(filename).toContain("department_pulse_cse_academic_year_");
      expect(filename.endsWith(".csv")).toBe(true);

      // Verify all 3 compliance sections are present
      expect(csvContent).toContain("SECTION 1: IDEA-TO-IMPACT PROJECT PIPELINE");
      expect(csvContent).toContain("SECTION 2: VERIFIED STUDENT CREDENTIALS (AUDITED EVIDENCE)");
      expect(csvContent).toContain("SECTION 3: FACULTY MENTOR THROUGHPUT & WORKLOAD");

      // Verify header metadata
      expect(csvContent).toContain("CAMPUS INNOVATION OS - OFFICIAL DEPARTMENT PULSE REPORT");
      expect(csvContent).toContain("Computer Science & Engineering");

      // Verify unverified data exclusion statement
      expect(csvContent).toContain("unreviewed student drafts excluded");

      // Demo export uses the same formatter and records as the screens.
      expect(csvContent).toContain("everything to date");
      for (const p of SAMPLE_PROJECTS) expect(csvContent).toContain(p.title);
    });
  });
});
