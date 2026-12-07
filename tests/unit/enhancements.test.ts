import { describe, it, expect } from "vitest";
import {
  awardPointsSchema,
  calculateTotalPoints,
  POINT_VALUES,
} from "@/lib/validation/points";
import {
  getTipsForStage,
  STAGE_TIPS_DATA,
} from "@/lib/project/tips";
import {
  inviteCollaboratorSchema,
  respondInvitationSchema,
  publishOpportunitySchema,
  applyOpportunitySchema,
} from "@/lib/validation/collaboration";
import { ProjectPoint, LifecycleStage } from "@/types";

describe("Enhancement 1: Project Points (Gamification)", () => {
  it("validates successful point awarding payload", () => {
    const valid = {
      projectId: "a0000000-0000-0000-0000-000000000001",
      userId: "b0000000-0000-0000-0000-000000000001",
      points: POINT_VALUES.project_created,
      reason: "Project Initiated",
      sourceType: "project_created",
      sourceId: "a0000000-0000-0000-0000-000000000001",
    };

    const res = awardPointsSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });

  it("rejects non-positive points and unknown source types", () => {
    const invalidZero = {
      projectId: "a0000000-0000-0000-0000-000000000001",
      userId: "u0000000-0000-0000-0000-000000000001",
      points: 0,
      reason: "Invalid zero points",
      sourceType: "project_created",
    };
    expect(awardPointsSchema.safeParse(invalidZero).success).toBe(false);

    const invalidType = {
      projectId: "a0000000-0000-0000-0000-000000000001",
      userId: "u0000000-0000-0000-0000-000000000001",
      points: 10,
      reason: "Invalid source",
      sourceType: "unauthorized_hack",
    };
    expect(awardPointsSchema.safeParse(invalidType).success).toBe(false);
  });

  it("correctly calculates total cumulative points from ledger", () => {
    const sampleLedger: ProjectPoint[] = [
      {
        id: "1",
        project_id: "p-1",
        user_id: "u-1",
        points: 10,
        reason: "Creation",
        source_type: "project_created",
        created_at: new Date().toISOString(),
      },
      {
        id: "2",
        project_id: "p-1",
        user_id: "u-1",
        points: 25,
        reason: "Stage 2 Approved",
        source_type: "stage_transition_approved",
        created_at: new Date().toISOString(),
      },
      {
        id: "3",
        project_id: "p-1",
        user_id: "u-1",
        points: 5,
        reason: "Teammate joined",
        source_type: "contributor_added",
        created_at: new Date().toISOString(),
      },
    ];

    expect(calculateTotalPoints(sampleLedger)).toBe(40);
  });
});

describe("Enhancement 2: Project Tips & Guidance", () => {
  const stages: LifecycleStage[] = ["idea", "prototype", "validation", "pilot", "launched"];

  it("provides comprehensive guidance across all 5 lifecycle stages", () => {
    stages.forEach((st) => {
      const guidance = getTipsForStage(st);
      expect(guidance.stage).toBe(st);
      expect(guidance.stageName).toBeDefined();
      expect(guidance.headline.length).toBeGreaterThan(10);
      expect(guidance.tips.length).toBeGreaterThanOrEqual(4);

      // Verify categories presence
      const categories = guidance.tips.map((t) => t.category);
      expect(categories).toContain("recommended_action");
      expect(categories).toContain("common_mistake");
      expect(categories).toContain("improvement_suggestion");
    });
  });

  it("falls back gracefully to idea stage for unknown stages", () => {
    // @ts-expect-error testing fallback for invalid stage
    const fallback = getTipsForStage("unknown_stage");
    expect(fallback.stage).toBe("idea");
  });
});

describe("Enhancement 3: Project Collaborators", () => {
  it("validates collaborator invitation schema", () => {
    const valid = {
      projectId: "a0000000-0000-0000-0000-000000000001",
      inviteeId: "b0000000-0000-0000-0000-000000000002",
      contributionRole: "Hardware RF Engineer",
      message: "Please join our telemetry team.",
    };
    expect(inviteCollaboratorSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects invalid collaborator invitations with missing role", () => {
    const invalid = {
      projectId: "a0000000-0000-0000-0000-000000000001",
      inviteeId: "b0000000-0000-0000-0000-000000000002",
      contributionRole: "",
    };
    expect(inviteCollaboratorSchema.safeParse(invalid).success).toBe(false);
  });

  it("validates invitation decision responses", () => {
    const accept = {
      invitationId: "a0000000-0000-0000-0000-000000000001",
      decision: "accepted",
    };
    expect(respondInvitationSchema.safeParse(accept).success).toBe(true);

    const decline = {
      invitationId: "a0000000-0000-0000-0000-000000000001",
      decision: "declined",
    };
    expect(respondInvitationSchema.safeParse(decline).success).toBe(true);

    const invalid = {
      invitationId: "a0000000-0000-0000-0000-000000000001",
      decision: "maybe",
    };
    expect(respondInvitationSchema.safeParse(invalid).success).toBe(false);
  });
});

describe("Enhancement 4: Open Collaboration Hub", () => {
  it("validates publishing collaboration opportunity", () => {
    const valid = {
      projectId: "a0000000-0000-0000-0000-000000000001",
      title: "Embedded C++ Transceiver Developer",
      description: "Building peer-to-peer LoRa network telemetry driver for quadcopter payloads.",
      requiredSkills: ["Embedded C++", "LoRaWAN"],
      spotsAvailable: 2,
      expectedContribution: "5 hours per week during flight tests",
    };
    expect(publishOpportunitySchema.safeParse(valid).success).toBe(true);
  });

  it("rejects opportunities with zero spots or empty skills", () => {
    const invalidSpots = {
      projectId: "a0000000-0000-0000-0000-000000000001",
      title: "Embedded C++ Transceiver Developer",
      description: "Building peer-to-peer LoRa network telemetry driver for quadcopter payloads.",
      requiredSkills: ["Embedded C++"],
      spotsAvailable: 0,
      expectedContribution: "5 hours per week",
    };
    expect(publishOpportunitySchema.safeParse(invalidSpots).success).toBe(false);

    const emptySkills = {
      projectId: "a0000000-0000-0000-0000-000000000001",
      title: "Embedded C++ Transceiver Developer",
      description: "Building peer-to-peer LoRa network telemetry driver for quadcopter payloads.",
      requiredSkills: [],
      spotsAvailable: 1,
      expectedContribution: "5 hours per week",
    };
    expect(publishOpportunitySchema.safeParse(emptySkills).success).toBe(false);
  });

  it("enforces minimum statement length on student applications", () => {
    const validApp = {
      opportunityId: "a0000000-0000-0000-0000-000000000001",
      statement: "I have experience with LoRa transceivers and would love to work on the antenna flight test payload.",
    };
    expect(applyOpportunitySchema.safeParse(validApp).success).toBe(true);

    const tooShortApp = {
      opportunityId: "a0000000-0000-0000-0000-000000000001",
      statement: "I want to join",
    };
    expect(applyOpportunitySchema.safeParse(tooShortApp).success).toBe(false);
  });
});
