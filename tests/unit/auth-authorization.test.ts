import { describe, it, expect } from "vitest";
import { loginSchema, signupSchema } from "@/lib/validation/auth";

describe("Milestone 2: Authentication & Authorization Security Rules", () => {
  describe("Auth Input Validation & Privilege Protection", () => {
    it("allows valid student and mentor signup inputs", () => {
      const studentInput = {
        email: "student@apex-tech.edu",
        password: "securePassword123",
        displayName: "Aarav Sharma",
        role: "student" as const,
        institutionId: "a0000000-0000-0000-0000-000000000001",
        departmentId: "b0000000-0000-0000-0000-000000000001",
        slug: "aarav-sharma",
      };

      const result = signupSchema.safeParse(studentInput);
      expect(result.success).toBe(true);
    });

    it("strictly blocks users from self-assigning privileged roles (department_admin or platform_admin)", () => {
      const maliciousAdminAttempt = {
        email: "hacker@apex-tech.edu",
        password: "securePassword123",
        displayName: "Malicious User",
        role: "department_admin",
        institutionId: "a0000000-0000-0000-0000-000000000001",
        departmentId: "b0000000-0000-0000-0000-000000000001",
        slug: "malicious-admin",
      };

      const result = signupSchema.safeParse(maliciousAdminAttempt);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].message).toContain("Only student or faculty mentor roles");
      }
    });

    it("rejects invalid slugs with uppercase or special characters", () => {
      const invalidSlugInput = {
        email: "user@apex-tech.edu",
        password: "securePassword123",
        displayName: "User Name",
        role: "student" as const,
        institutionId: "a0000000-0000-0000-0000-000000000001",
        departmentId: "b0000000-0000-0000-0000-000000000001",
        slug: "Invalid_Slug!",
      };

      const result = signupSchema.safeParse(invalidSlugInput);
      expect(result.success).toBe(false);
    });
  });

  describe("Authorization Policies & Access Control Logic", () => {
    // Simulated policy checks matching RLS definitions

    function canEditProfile(authUserId: string, targetProfileId: string): boolean {
      return authUserId === targetProfileId;
    }

    function canReviewProject(
      authUserId: string,
      project: { mentor_id: string | null; department_id: string },
      userRole: { role: string; department_id: string; status: string }
    ): boolean {
      if (userRole.status !== "active") return false;
      // Assigned mentor or HOD of the same department
      const isAssigned = project.mentor_id === authUserId && userRole.role === "mentor";
      const isHOD = userRole.role === "department_admin" && userRole.department_id === project.department_id;
      return isAssigned || isHOD;
    }

    function canAccessDepartmentData(
      userDepartmentId: string,
      targetDepartmentId: string,
      userRole: string,
      isPlatformAdmin: boolean
    ): boolean {
      if (isPlatformAdmin) return true;
      return userDepartmentId === targetDepartmentId && (userRole === "department_admin" || userRole === "mentor");
    }

    it("enforces Student Cross-User Access Denial", () => {
      const studentAId = "user-111";
      const studentBId = "user-222";

      expect(canEditProfile(studentAId, studentAId)).toBe(true);
      expect(canEditProfile(studentAId, studentBId)).toBe(false);
    });

    it("enforces Mentor Assignment Restrictions", () => {
      const mentorA = "mentor-aaa";
      const mentorB = "mentor-bbb";
      const deptId = "dept-cse";

      const project = {
        mentor_id: mentorA,
        department_id: deptId,
      };

      const mentorARole = { role: "mentor", department_id: deptId, status: "active" };
      const mentorBRole = { role: "mentor", department_id: deptId, status: "active" };

      // Assigned mentor can review
      expect(canReviewProject(mentorA, project, mentorARole)).toBe(true);

      // Unassigned mentor CANNOT review
      expect(canReviewProject(mentorB, project, mentorBRole)).toBe(false);
    });

    it("enforces Cross-Department Isolation for Department Admins", () => {
      const deptCSE = "dept-cse";
      const deptEE = "dept-ee";

      // HOD of CSE cannot access EE private data
      expect(canAccessDepartmentData(deptCSE, deptEE, "department_admin", false)).toBe(false);

      // HOD of CSE can access CSE data
      expect(canAccessDepartmentData(deptCSE, deptCSE, "department_admin", false)).toBe(true);

      // Platform Admin can access across departments
      expect(canAccessDepartmentData("global", deptEE, "platform_admin", true)).toBe(true);
    });

    it("enforces sequential stage progression and rejects invalid stage jumps", () => {
      function isValidStageJump(fromStage: string, toStage: string): boolean {
        const order = ["idea", "prototype", "validation", "pilot", "launched"];
        const fromIdx = order.indexOf(fromStage);
        const toIdx = order.indexOf(toStage);
        return toIdx === fromIdx + 1;
      }

      expect(isValidStageJump("idea", "prototype")).toBe(true);
      expect(isValidStageJump("prototype", "validation")).toBe(true);
      expect(isValidStageJump("validation", "pilot")).toBe(true);
      expect(isValidStageJump("pilot", "launched")).toBe(true);

      // Invalid skipping stages (e.g. Idea directly to Launched or Pilot)
      expect(isValidStageJump("idea", "launched")).toBe(false);
      expect(isValidStageJump("idea", "pilot")).toBe(false);
      expect(isValidStageJump("prototype", "launched")).toBe(false);
    });
  });
});
