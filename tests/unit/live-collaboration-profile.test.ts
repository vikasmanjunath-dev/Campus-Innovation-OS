import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyForOpportunityAction, closeOpportunityAction, getApplicationsToReviewAction, getMyAppliedIdsAction,
  getOpportunitiesAction, inviteCollaboratorAction, publishOpportunityAction, respondToApplicationAction, respondToInvitationAction,
} from "@/lib/collaboration/actions";
import { getMyAchievementsAction, getPublicProfile, submitAchievementAction, updateProfileAction } from "@/lib/profile/actions";

type Reply = { data: unknown; error: { code?: string; message: string } | null };
const ID = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

let user: { id: string } | null;
let replies: Record<string, Reply[]>;
let calls: unknown[][];

const ok = (data: unknown): Reply => ({ data, error: null });
const refused = (code: string, message = "raw database text"): Reply => ({ data: null, error: { code, message } });

// Each builder method records itself; awaiting takes the table's next reply, repeating the last one.
function builder(name: string) {
  const next = () => {
    const queue = replies[name] ?? [ok(null)];
    return queue.length > 1 ? queue.shift()! : queue[0]!;
  };
  const query: any = new Proxy(
    {},
    {
      get: (_, method: string) =>
        method === "then"
          ? (done: (r: Reply) => unknown, fail: (e: unknown) => unknown) => Promise.resolve(next()).then(done, fail)
          : (...args: unknown[]) => (calls.push([name, method, ...args]), query),
    }
  );
  return query;
}

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user } }) },
    from: builder,
    rpc: (fn: string, args?: unknown) => (calls.push(["rpc", fn, args]), builder(fn)),
  }),
}));

const invite = { projectId: ID, inviteeId: OTHER, contributionRole: "Firmware" };
const opportunity = {
  projectId: ID, title: "Antenna engineer", description: "Design and field test a ground station antenna.",
  requiredSkills: ["RF"], spotsAvailable: 1, expectedContribution: "Six hours a week",
};
const application = { opportunityId: ID, statement: "I have built LoRa antennas before." };
const profile = {
  displayName: "Asha Rao", slug: "asha-rao", bio: "", programme: "", studyYear: 2,
  skills: ["C"], interests: [], visibility: "public" as const, githubUrl: "", linkedinUrl: "", websiteUrl: "",
};
const achievement = {
  title: "Hackathon finalist", achievementType: "hackathon" as const, achievedOn: "2025-10-15",
  description: "National round finalist.", visibility: "public" as const,
  evidenceFileName: "certificate.pdf", evidenceMimeType: "application/pdf" as const, evidenceFileSize: 10, evidenceStoragePath: "me/certificate.pdf",
};

beforeEach(() => {
  user = { id: "me" };
  replies = {};
  calls = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("invitations and applications, live", () => {
  it("sends an invitation in the caller's name", async () => {
    replies.collaboration_invitations = [ok({ id: "inv" })];
    expect(await inviteCollaboratorAction(invite)).toEqual({ success: true, invitationId: "inv" });
    expect(calls[0]).toEqual(["collaboration_invitations", "insert", expect.objectContaining({ inviter_id: "me", invitee_id: OTHER, status: "pending" })]);
  });

  it.each([
    ["23505", "raw", "This student already has a pending invitation."],
    ["P0001", "That student is already on the team", "That student is already on the team"],
    ["XX000", "raw", "Could not send the invitation."],
  ])("explains a refused invitation (%s)", async (code, message, shown) => {
    replies.collaboration_invitations = [refused(code, message)];
    expect(await inviteCollaboratorAction(invite)).toEqual({ success: false, error: shown });
  });

  it.each([
    ["inviting", () => inviteCollaboratorAction(invite)],
    ["publishing", () => publishOpportunityAction(opportunity)],
    ["applying", () => applyForOpportunityAction(application)],
  ])("asks for a sign-in before %s", async (_, act) => {
    user = null;
    expect(await act()).toEqual({ success: false, error: "Please sign in again." });
    expect(calls).toEqual([]);
  });

  it("publishes as the caller and applies once", async () => {
    replies.collaboration_opportunities = [ok({ id: "opp" })];
    expect(await publishOpportunityAction(opportunity)).toEqual({ success: true, opportunityId: "opp" });
    expect(calls[0]).toEqual(["collaboration_opportunities", "insert", expect.objectContaining({ owner_id: "me", status: "open" })]);
    replies.collaboration_applications = [refused("23505")];
    expect((await applyForOpportunityAction(application)).error).toBe("You have already applied.");
  });

  it("leaves every decision to the database functions", async () => {
    await respondToInvitationAction({ invitationId: ID, decision: "accepted" });
    await respondToApplicationAction({ applicationId: ID, decision: "rejected" });
    expect(calls).toContainEqual(["rpc", "respond_invitation", { p_invitation_id: ID, p_decision: "accepted" }]);
    expect(calls).toContainEqual(["rpc", "respond_application", { p_application_id: ID, p_decision: "rejected" }]);
    replies.respond_application = [refused("P0001", "No spots are left")];
    expect((await respondToApplicationAction({ applicationId: ID, decision: "accepted" })).error).toBe("No spots are left");
  });

  it("does not claim to close an opportunity it could not change", async () => {
    replies.collaboration_opportunities = [ok([])];
    expect((await closeOpportunityAction(ID)).error).toBe("Only the owner can close this opportunity.");
  });

  it("lists only the caller's own applications and reviews", async () => {
    replies.collaboration_applications = [ok([{ opportunity_id: "opp" }])];
    expect(await getMyAppliedIdsAction()).toEqual(["opp"]);
    await getApplicationsToReviewAction();
    expect(calls).toContainEqual(["collaboration_applications", "eq", "applicant_id", "me"]);
    expect(calls).toContainEqual(["collaboration_applications", "eq", "opportunity.owner_id", "me"]);
  });

  it("filters open opportunities by stage, text and skill", async () => {
    const row = (title: string, stage: string, skill: string) => ({ title, description: "", status: "open", required_skills: [skill], project: { title: "P", current_stage: stage } });
    replies.collaboration_opportunities = [ok([row("Antenna", "idea", "RF"), row("Firmware", "prototype", "C")])];
    const titles = async (filters: object) => (await getOpportunitiesAction(filters)).map((o) => o.title);
    expect(await titles({ stage: "idea" })).toEqual(["Antenna"]);
    expect(await titles({ query: "firm" })).toEqual(["Firmware"]);
    expect(await titles({ skills: ["RF"] })).toEqual(["Antenna"]);
  });
});

describe("profile and achievements, live", () => {
  it("refuses a handle someone else holds", async () => {
    replies.profiles = [ok({ id: "other" })];
    expect((await updateProfileAction(profile)).error).toMatch(/already taken/);
    expect(calls.some(([, method]) => method === "update")).toBe(false);
  });

  it("saves only the caller's row, with blanks stored as empty", async () => {
    replies.profiles = [ok(null)];
    expect(await updateProfileAction(profile)).toEqual({ success: true });
    expect(calls).toContainEqual(["profiles", "update", expect.objectContaining({ bio: null, github_url: null, study_year: 2 })]);
    expect(calls).toContainEqual(["profiles", "eq", "id", "me"]);
  });

  it("shows nothing of a profile that is not public", async () => {
    replies.profiles = [ok({ id: "owner", visibility: "institution_only", bio: "private" })];
    expect(await getPublicProfile("someone")).toEqual({ profile: null, achievements: [], isPrivate: true });
    expect(calls.some(([table]) => table === "achievements")).toBe(false);
  });

  it("shows only public, verified achievements", async () => {
    replies.profiles = [ok({ id: "owner", visibility: "public" })];
    replies.achievements = [ok([{ id: ID }])];
    expect((await getPublicProfile("someone")).achievements).toEqual([{ id: ID }]);
    expect(calls).toContainEqual(["achievements", "eq", "verification_status", "verified"]);
    expect(calls).toContainEqual(["achievements", "eq", "visibility", "public"]);
  });

  it("files an achievement under the caller's department with its evidence", async () => {
    replies.memberships = [ok({ institution_id: "i", department_id: "d" })];
    replies.achievements = [ok({ id: "ach" })];
    expect(await submitAchievementAction(achievement)).toEqual({ success: true });
    expect(calls).toContainEqual(["achievements", "insert", expect.objectContaining({ user_id: "me", department_id: "d", verification_status: "submitted" })]);
    expect(calls).toContainEqual(["evidence_files", "insert", [expect.objectContaining({ achievement_id: "ach", owner_user_id: "me", storage_path: "me/certificate.pdf" })]]);
  });

  it("says when the files were not attached", async () => {
    replies.memberships = [ok({ institution_id: "i", department_id: "d" })];
    replies.achievements = [ok({ id: "ach" })];
    replies.evidence_files = [refused("42501")];
    expect((await submitAchievementAction(achievement)).error).toMatch(/files were not attached/);
  });

  it("lists every file of the caller's achievements", async () => {
    replies.achievements = [ok([{ id: "ach", evidence_files: [{ id: "f1", file_name: "a.pdf" }, { id: "f2", file_name: "b.png" }] }])];
    const { items } = await getMyAchievementsAction();
    expect(items[0]?.files).toEqual([{ id: "f1", name: "a.pdf" }, { id: "f2", name: "b.png" }]);
    expect(calls).toContainEqual(["achievements", "eq", "user_id", "me"]);
  });
});
