import { describe, it, expect, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

import { cancelInvitationAction, closeOpportunityAction } from "@/lib/collaboration/actions";
import { setMilestoneDoneAction } from "@/lib/project/milestones";
import { resubmitAchievementAction, withdrawAchievementAction } from "@/lib/profile/lifecycle";
import * as auth from "@/lib/auth/actions";

const bad = "1' OR '1'='1";

describe("server actions reject malformed IDs", () => {
  it.each([
    ["cancel invitation", () => cancelInvitationAction(bad)],
    ["close opportunity", () => closeOpportunityAction(bad)],
    ["tick milestone", () => setMilestoneDoneAction({ projectId: bad, milestoneId: bad, done: true })],
    ["withdraw achievement", () => withdrawAchievementAction(bad)],
    ["resubmit achievement", () => resubmitAchievementAction({ id: bad, description: "long enough text" })],
  ])("%s", async (_, run) => {
    expect(await run()).toMatchObject({ success: false, error: "Invalid ID" });
  });

  it("does not expose the role lookup as an action", () => {
    expect("getVerifiedUserRole" in auth).toBe(false);
  });
});
