import { describe, it, expect } from "vitest";
import {
  projectCreationSchema,
  stageTransitionRequestSchema,
  getNextStage,
  isValidStageProgression,
  STAGES_ORDER,
} from "@/lib/validation/project";
import { LifecycleStage } from "@/types";

describe("Milestone 4: Idea-to-Impact Lifecycle Tracker", () => {
  describe("Project Creation Schema Validation", () => {
    it("validates compliant project creation input", () => {
      const validProject = {
        title: "AeroMesh Drone Telemetry",
        problemStatement:
          "Aerial sensor meshes lack decentralized communication in remote and disaster areas.",
        solutionDescription:
          "A decentralized LoRa mesh networking protocol transmitting packets over sub-GHz ISM bands.",
        expectedOutcome: "Working prototype sustaining 4km hops with under 350ms latency.",
        technologyStack: ["Embedded C++", "LoRaWAN", "Next.js"],
        visibility: "institution_only" as const,
        status: "submitted" as const,
        mentorId: "a0000000-0000-0000-0000-000000000001",
        departmentId: "b0000000-0000-0000-0000-000000000001",
        institutionId: "a0000000-0000-0000-0000-000000000001",
      };

      const result = projectCreationSchema.safeParse(validProject);
      expect(result.success).toBe(true);
    });

    it("rejects project creation when problem statement is too brief (< 20 chars)", () => {
      const invalidProject = {
        title: "Short Problem",
        problemStatement: "Drone issue.",
        solutionDescription: "Using a mesh network with long range nodes.",
        technologyStack: ["C++"],
        visibility: "private" as const,
        status: "draft" as const,
        departmentId: "b0000000-0000-0000-0000-000000000001",
        institutionId: "a0000000-0000-0000-0000-000000000001",
      };

      const result = projectCreationSchema.safeParse(invalidProject);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].message).toContain("minimum 20 characters");
      }
    });

    it("rejects project creation with empty technology stack", () => {
      const invalidProject = {
        title: "No Tech Specified",
        problemStatement: "Legitimate problem statement describing the challenge.",
        solutionDescription: "Detailed engineering solution describing the approach.",
        technologyStack: [],
        visibility: "private" as const,
        status: "draft" as const,
        departmentId: "b0000000-0000-0000-0000-000000000001",
        institutionId: "a0000000-0000-0000-0000-000000000001",
      };

      const result = projectCreationSchema.safeParse(invalidProject);
      expect(result.success).toBe(false);
    });
  });

  describe("5-Stage Lifecycle State Machine", () => {
    it("correctly resolves next sequential stage for each step", () => {
      expect(getNextStage("idea")).toBe("prototype");
      expect(getNextStage("prototype")).toBe("validation");
      expect(getNextStage("validation")).toBe("pilot");
      expect(getNextStage("pilot")).toBe("launched");
      expect(getNextStage("launched")).toBeNull();
    });

    it("validates strict sequential stage progression", () => {
      expect(isValidStageProgression("idea", "prototype")).toBe(true);
      expect(isValidStageProgression("prototype", "validation")).toBe(true);
      expect(isValidStageProgression("validation", "pilot")).toBe(true);
      expect(isValidStageProgression("pilot", "launched")).toBe(true);
    });

    it("strictly rejects non-sequential jumps or backwards stage transitions", () => {
      expect(isValidStageProgression("idea", "validation")).toBe(false);
      expect(isValidStageProgression("idea", "pilot")).toBe(false);
      expect(isValidStageProgression("idea", "launched")).toBe(false);
      expect(isValidStageProgression("prototype", "launched")).toBe(false);
      expect(isValidStageProgression("validation", "prototype")).toBe(false);
      expect(isValidStageProgression("launched", "idea")).toBe(false);
    });
  });

  describe("Evidence-Backed Stage Transition Request Validation", () => {
    it("validates stage transition request with attached evidence metadata", () => {
      const validTransition = {
        projectId: "a0000000-0000-0000-0000-000000000001",
        fromStage: "prototype" as const,
        toStage: "validation" as const,
        progressDescription:
          "Completed field testing transmitting telemetry packets over 4.2 km with 98.4% packet delivery.",
        studentNotes: "Attached SNR field test logs and telemetry recording.",
        evidenceFileName: "snr_field_test_log.pdf",
        evidenceMimeType: "application/pdf" as const,
        evidenceFileSize: 2450000,
        evidenceStoragePath: "evidence/projects/snr_field_test_log.pdf",
      };

      const result = stageTransitionRequestSchema.safeParse(validTransition);
      expect(result.success).toBe(true);
    });

    it("requires evidence attachment for stage transition requests", () => {
      const missingEvidence = {
        projectId: "a0000000-0000-0000-0000-000000000001",
        fromStage: "prototype" as const,
        toStage: "validation" as const,
        progressDescription:
          "Field testing was conducted but no evidence was attached to prove findings.",
        evidenceFileName: "",
        evidenceMimeType: "application/pdf" as const,
        evidenceFileSize: 0,
        evidenceStoragePath: "",
      };

      const result = stageTransitionRequestSchema.safeParse(missingEvidence);
      expect(result.success).toBe(false);
    });
  });

  describe("Stage Transition Decision & Security Simulation", () => {
    interface ProjectState {
      current_stage: LifecycleStage;
      mentor_id: string;
      department_id: string;
    }

    interface DecisionResult {
      success: boolean;
      new_stage: LifecycleStage;
      historyAppended: boolean;
    }

    function simulateDecision(
      project: ProjectState,
      reviewerId: string,
      reviewerRole: string,
      fromStage: LifecycleStage,
      toStage: LifecycleStage,
      decision: "approved" | "changes_requested" | "rejected"
    ): DecisionResult {
      // 1. Authorize reviewer
      const isAssigned = project.mentor_id === reviewerId && reviewerRole === "mentor";
      const isHOD = reviewerRole === "department_admin";
      if (!isAssigned && !isHOD) {
        throw new Error("Unauthorized: Only assigned mentor or HOD may decide transitions.");
      }

      // 2. Validate stage sequence
      if (!isValidStageProgression(fromStage, toStage)) {
        throw new Error("Invalid stage progression.");
      }

      // 3. Apply decision
      if (decision === "approved") {
        project.current_stage = toStage;
        return { success: true, new_stage: toStage, historyAppended: true };
      } else {
        // Project current_stage remains unchanged on rejection or changes_requested
        return { success: true, new_stage: project.current_stage, historyAppended: false };
      }
    }

    it("advances stage and appends history atomically on mentor approval", () => {
      const project: ProjectState = {
        current_stage: "prototype",
        mentor_id: "mentor-dr-nair",
        department_id: "dept-cse",
      };

      const result = simulateDecision(
        project,
        "mentor-dr-nair",
        "mentor",
        "prototype",
        "validation",
        "approved"
      );

      expect(result.success).toBe(true);
      expect(result.new_stage).toBe("validation");
      expect(result.historyAppended).toBe(true);
      expect(project.current_stage).toBe("validation");
    });

    it("strictly preserves existing stage when mentor rejects transition request", () => {
      const project: ProjectState = {
        current_stage: "prototype",
        mentor_id: "mentor-dr-nair",
        department_id: "dept-cse",
      };

      const result = simulateDecision(
        project,
        "mentor-dr-nair",
        "mentor",
        "prototype",
        "validation",
        "rejected"
      );

      expect(result.success).toBe(true);
      expect(result.new_stage).toBe("prototype");
      expect(result.historyAppended).toBe(false);
      expect(project.current_stage).toBe("prototype"); // MUST NOT ADVANCE
    });

    it("prevents unassigned faculty mentors from deciding transitions", () => {
      const project: ProjectState = {
        current_stage: "prototype",
        mentor_id: "mentor-dr-nair",
        department_id: "dept-cse",
      };

      expect(() =>
        simulateDecision(
          project,
          "unassigned-mentor-id",
          "mentor",
          "prototype",
          "validation",
          "approved"
        )
      ).toThrow("Unauthorized");
    });
  });
});
