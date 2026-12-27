import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/site", async (load) => ({ ...(await load<typeof import("@/lib/site")>()), isDemoMode: true }));

import {
  applyForOpportunityAction,
  cancelInvitationAction,
  inviteCollaboratorAction,
  publishOpportunityAction,
  closeOpportunityAction,
  respondToApplicationAction,
  respondToInvitationAction,
} from "@/lib/collaboration/actions";
import { reassignMentorAction } from "@/lib/department/actions";
import { setProjectArchivedAction } from "@/lib/project/lifecycle";
import { addMilestoneAction } from "@/lib/project/milestones";
import { requestStageTransitionAction } from "@/lib/project/actions";
import { achievementSubmissionSchema } from "@/lib/validation/profile";
import { projectCreationSchema } from "@/lib/validation/project";

const PROJECT = "mock-project-aeromesh";
const achievement = { title: "Robotics finals", achievementType: "hackathon", description: "Reached the national final.", visibility: "private" };

describe("dates and required text", () => {
  it.each(["2026-02-30", "2026-13-01", "01-01-2026"])("refuses the achievement date %s", (achievedOn) => {
    expect(achievementSubmissionSchema.safeParse({ ...achievement, achievedOn }).success).toBe(false);
  });

  it("uses the India calendar day as the latest achievement date", () => {
    vi.useFakeTimers({ now: new Date("2026-03-01T20:00:00Z") }); // 2 March in India
    expect(achievementSubmissionSchema.safeParse({ ...achievement, achievedOn: "2026-03-02" }).success).toBe(true);
    expect(achievementSubmissionSchema.safeParse({ ...achievement, achievedOn: "2026-03-03" }).success).toBe(false);
    vi.useRealTimers();
  });

  it("refuses an impossible milestone date", async () => {
    const result = await addMilestoneAction({ projectId: PROJECT, title: "Field test", dueOn: "2026-02-31" });
    expect(result).toEqual({ success: false, error: "Enter a real date as YYYY-MM-DD" });
  });

  it("refuses a title made of spaces", () => {
    expect(projectCreationSchema.shape.title.safeParse("     ").success).toBe(false);
    expect(projectCreationSchema.shape.title.parse("  Drone mesh ")).toBe("Drone mesh");
  });
});

describe("demo mode follows the same rules as the database", () => {
  it("does not accept a cancelled or unknown invitation", async () => {
    const sent = await inviteCollaboratorAction({ projectId: PROJECT, inviteeId: "stu-103", contributionRole: "Data lead" });
    await cancelInvitationAction(sent.invitationId!);
    expect((await respondToInvitationAction({ invitationId: sent.invitationId!, decision: "accepted" })).success).toBe(false);
    expect((await respondToInvitationAction({ invitationId: "inv-none", decision: "accepted" })).success).toBe(false);
  });

  it("refuses a second application and an application to a closed opportunity", async () => {
    const posted = await publishOpportunityAction({
      projectId: PROJECT,
      title: "Ground station engineer",
      description: "Design and calibrate the ground station antenna.",
      requiredSkills: ["RF"],
      spotsAvailable: 1,
      expectedContribution: "Six hours each week.",
    });
    const apply = () => applyForOpportunityAction({ opportunityId: posted.opportunityId!, statement: "I have built LoRa antennas before." });
    const first = await apply();
    expect(first.success).toBe(true);
    expect((await apply()).error).toBe("You have already applied.");
    expect((await respondToApplicationAction({ applicationId: first.applicationId!, decision: "rejected" })).success).toBe(true);
    expect((await respondToApplicationAction({ applicationId: first.applicationId!, decision: "accepted" })).success).toBe(false);
    await closeOpportunityAction(posted.opportunityId!);
    expect((await apply()).error).toBe("You cannot apply to this opportunity.");
    expect((await respondToApplicationAction({ applicationId: "app-none", decision: "accepted" })).success).toBe(false);
  });

  it("refuses a stage request on an archived project", async () => {
    await setProjectArchivedAction({ projectId: PROJECT, archived: true });
    const result = await requestStageTransitionAction({
      projectId: PROJECT,
      fromStage: "prototype",
      toStage: "validation",
      progressDescription: "Completed twenty field flights with logs.",
      evidenceFileName: "log.pdf",
      evidenceMimeType: "application/pdf",
      evidenceFileSize: 10,
      evidenceStoragePath: "evidence/log.pdf",
    });
    expect(result.error).toBe("Restore the project before requesting a stage.");
    await setProjectArchivedAction({ projectId: PROJECT, archived: false });
  });

  it("reports a reassignment of a project that does not exist", async () => {
    expect((await reassignMentorAction({ projectId: "mock-project-none", mentorId: "mock-mentor-two" })).success).toBe(false);
  });
});
