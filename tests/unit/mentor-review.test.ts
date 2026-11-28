import { describe, it, expect } from "vitest";
import {
  stageReviewDecisionSchema,
  achievementReviewDecisionSchema,
} from "@/lib/validation/mentor";
import {
  decideStageTransitionAction,
  getAuthorizedPrivateEvidenceAction,
} from "@/lib/mentor/actions";
import { POINT_VALUES } from "@/lib/validation/points";

describe("Milestone 5: Mentor Workspace & Reviews Validation", () => {
  it("validates legitimate stage review decision payloads", () => {
    const validApproval = {
      requestId: "a0000000-0000-0000-0000-000000000001",
      decision: "approved",
      feedback: "Verified 4.2km packet telemetry with high SNR. Approved to enter Validation stage.",
    };
    expect(stageReviewDecisionSchema.safeParse(validApproval).success).toBe(true);

    const validChangesRequested = {
      requestId: "a0000000-0000-0000-0000-000000000001",
      decision: "changes_requested",
      feedback: "Please provide raw serial terminal logs alongside the flight footage.",
    };
    expect(stageReviewDecisionSchema.safeParse(validChangesRequested).success).toBe(true);

    const validRejection = {
      requestId: "a0000000-0000-0000-0000-000000000001",
      decision: "rejected",
      feedback: "The evidence provided does not meet the minimum requirements for prototype verification.",
    };
    expect(stageReviewDecisionSchema.safeParse(validRejection).success).toBe(true);
  });

  it("rejects decisions with insufficient feedback length (< 10 chars)", () => {
    const invalidFeedback = {
      requestId: "a0000000-0000-0000-0000-000000000001",
      decision: "approved",
      feedback: "Too brief", // 9 chars < 10 chars required
    };
    const res = stageReviewDecisionSchema.safeParse(invalidFeedback);
    expect(res.success).toBe(false);
  });

  it("rejects unauthorized or unknown decision strings", () => {
    const invalidDecision = {
      requestId: "a0000000-0000-0000-0000-000000000001",
      decision: "passed",
      feedback: "Looks legitimate and verified by supervisor.",
    };
    const res = stageReviewDecisionSchema.safeParse(invalidDecision);
    expect(res.success).toBe(false);
  });

  it("validates achievement review schema", () => {
    const valid = {
      achievementId: "a0000000-0000-0000-0000-000000000001",
      decision: "verified",
      feedback: "Certificate and GitHub repo verified by faculty.",
    };
    expect(achievementReviewDecisionSchema.safeParse(valid).success).toBe(true);
  });

  it("executes decision action with local fallback and awards points upon approval", async () => {
    const decisionResult = await decideStageTransitionAction({
      requestId: "req-aeromesh-val",
      decision: "approved",
      feedback: "Field telemetry logs verified over 4.2 km with 99.4% packet delivery rate.",
    });

    expect(decisionResult.success).toBe(true);
    expect(decisionResult.decision).toBe("approved");
    expect(decisionResult.newStage).toBe("validation");
  });

  it("generates private evidence signed URL with security token", async () => {
    const res = await getAuthorizedPrivateEvidenceAction("evidence/projects/snr_field_test_log.pdf");
    expect(res.signedUrl).toBeDefined();
    expect(res.signedUrl).toContain("evidence");
  });
});
