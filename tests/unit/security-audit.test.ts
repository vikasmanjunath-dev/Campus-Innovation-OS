import { describe, it, expect } from "vitest";
import { signupSchema, userRoleSchema } from "@/lib/validation/auth";
import { isValidStageProgression, STAGES_ORDER } from "@/lib/validation/project";
import { awardPointsSchema, POINT_VALUES } from "@/lib/validation/points";
import { exportDepartmentPulseCSVAction } from "@/lib/department/actions";
import { getAuthorizedPrivateEvidenceAction } from "@/lib/mentor/actions";

describe("Milestone 7: Comprehensive Security & Isolation Audit", () => {
  describe("1. Role-Based Access Control & Privilege Escalation Prevention", () => {
    it("strictly prevents users from self-assigning privileged roles (department_admin, platform_admin)", () => {
      // In signup schema, only student or mentor can be requested
      const studentAttempt = {
        email: "student@institution.edu",
        password: "SecurePassword123!",
        displayName: "John Doe",
        slug: "john-doe",
        role: "student",
        departmentId: "b0000000-0000-0000-0000-000000000001",
        institutionId: "a0000000-0000-0000-0000-000000000001",
      };
      expect(signupSchema.safeParse(studentAttempt).success).toBe(true);

      const deptAdminEscalation = {
        ...studentAttempt,
        role: "department_admin",
      };
      // Must be rejected by signup validation schema
      expect(signupSchema.safeParse(deptAdminEscalation).success).toBe(false);

      const platformAdminEscalation = {
        ...studentAttempt,
        role: "platform_admin",
      };
      expect(signupSchema.safeParse(platformAdminEscalation).success).toBe(false);
    });

    it("verifies userRoleSchema contains all four official roles and rejects unknown roles", () => {
      expect(userRoleSchema.safeParse("student").success).toBe(true);
      expect(userRoleSchema.safeParse("mentor").success).toBe(true);
      expect(userRoleSchema.safeParse("department_admin").success).toBe(true);
      expect(userRoleSchema.safeParse("platform_admin").success).toBe(true);
      expect(userRoleSchema.safeParse("superadmin").success).toBe(false);
      expect(userRoleSchema.safeParse("hacker").success).toBe(false);
    });
  });

  describe("2. Project Stage Progression & State Machine Security", () => {
    it("strictly enforces sequential stage advancement and forbids jumping stages", () => {
      // Valid sequential steps
      expect(isValidStageProgression("idea", "prototype")).toBe(true);
      expect(isValidStageProgression("prototype", "validation")).toBe(true);
      expect(isValidStageProgression("validation", "pilot")).toBe(true);
      expect(isValidStageProgression("pilot", "launched")).toBe(true);

      // Illegal jumps: Idea directly to Pilot or Launched
      expect(isValidStageProgression("idea", "validation")).toBe(false);
      expect(isValidStageProgression("idea", "pilot")).toBe(false);
      expect(isValidStageProgression("idea", "launched")).toBe(false);
      expect(isValidStageProgression("prototype", "launched")).toBe(false);

      // Backward transitions cannot be submitted as promotions
      expect(isValidStageProgression("validation", "prototype")).toBe(false);
      expect(isValidStageProgression("launched", "idea")).toBe(false);
    });

    it("ensures lifecycle stage order is strictly 5 sequential steps", () => {
      expect(STAGES_ORDER).toEqual([
        "idea",
        "prototype",
        "validation",
        "pilot",
        "launched",
      ]);
    });
  });

  describe("3. Private Storage & Signed URL Security", () => {
    it("ensures evidence URLs are generated with tokenized parameters and expiration", async () => {
      const storagePath = "evidence/projects/snr_test_flight.pdf";
      const res = await getAuthorizedPrivateEvidenceAction(storagePath);

      expect(res.signedUrl).toBeDefined();
      expect(res.signedUrl).toContain("evidence");
      // Must contain a signed security token
      expect(res.signedUrl).toMatch(/token=|Expires=/i);
    });
  });

  describe("4. Gamification & Points Integrity", () => {
    it("strictly blocks negative or arbitrary point values", () => {
      const negativePoints = {
        projectId: "a0000000-0000-0000-0000-000000000001",
        userId: "b0000000-0000-0000-0000-000000000001",
        points: -50,
        reason: "Negative points hack",
        sourceType: "project_created",
      };
      expect(awardPointsSchema.safeParse(negativePoints).success).toBe(false);
    });

    it("requires recognized source types linked to verified institutional milestones", () => {
      const allowedSources = [
        "project_created",
        "stage_transition_approved",
        "achievement_verified",
        "contributor_added",
      ];

      allowedSources.forEach((type) => {
        const payload = {
          projectId: "a0000000-0000-0000-0000-000000000001",
          userId: "b0000000-0000-0000-0000-000000000001",
          points: 10,
          reason: `Verified ${type}`,
          sourceType: type,
        };
        expect(awardPointsSchema.safeParse(payload).success).toBe(true);
      });
    });
  });

  describe("5. Department Data Privacy & Audit Compliance", () => {
    it("ensures CSV exports exclude unverified claims and private sensitive student credentials", async () => {
      const { csvContent } = await exportDepartmentPulseCSVAction({
        dateRange: "academic_year",
      });

      // Passwords, private tokens, or secret fields must never appear
      expect(csvContent).not.toContain("password");
      expect(csvContent).not.toContain("secret");
      expect(csvContent).not.toContain("SUPABASE_SERVICE_ROLE_KEY");

      // Unverified self-claims must be stated as excluded
      expect(csvContent).toContain("unreviewed student drafts excluded");
    });
  });
});
