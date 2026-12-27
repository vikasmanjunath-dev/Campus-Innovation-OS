import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TeamCollaborators } from "@/components/projects/team-collaborators";

const api = vi.hoisted(() => ({ invite: vi.fn(), search: vi.fn(), invites: vi.fn(), cancel: vi.fn(), me: vi.fn(), remove: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock("@/lib/collaboration/actions", () => ({
  inviteCollaboratorAction: api.invite,
  searchStudentsAction: api.search,
  getProjectInvitationsAction: api.invites,
  cancelInvitationAction: api.cancel,
}));
vi.mock("@/lib/project/team", () => ({ getMyUserIdAction: api.me, removeMemberAction: api.remove }));

const lead = { id: "m1", project_id: "p", user_id: "u-lead", user_name: "Lead", membership_role: "lead", contribution_role: "Founder", joined_at: "2026-01-01" } as never;
const asha = { id: "u-asha", display_name: "Asha", programme: "ECE", skills: [] };
const ravi = { id: "u-ravi", display_name: "Ravi", programme: "CSE", skills: [] };
const tick = (ms = 0) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const press = async (name: RegExp | string) => {
  await act(async () => { fireEvent.click(screen.getByRole("button", { name })); });
};
const openPanel = async () => {
  render(<TeamCollaborators projectId="p" initialMembers={[lead]} creatorId="u-lead" />);
  await tick();
  await press(/^invite/i);
  await tick(350);
};
const chooseAndFill = async () => {
  await act(async () => { fireEvent.click(screen.getByText("Asha")); });
  fireEvent.change(screen.getByLabelText(/contribution role/i), { target: { value: "Firmware" } });
};
const send = () => act(async () => { fireEvent.submit(screen.getByLabelText(/contribution role/i).closest("form")!); });

beforeEach(() => {
  vi.useFakeTimers();
  Object.values(api).forEach((f) => f.mockReset());
  api.me.mockResolvedValue("u-lead");
  api.search.mockResolvedValue([asha, ravi]);
  api.invites.mockResolvedValue([]);
  api.invite.mockResolvedValue({ success: true });
});
afterEach(() => vi.useRealTimers());

describe("inviting a teammate", () => {
  it("does not offer someone who already has a pending invitation", async () => {
    api.invites.mockResolvedValue([{ id: "i1", invitee_id: "u-ravi", status: "pending", contribution_role: "UI", invitee: { display_name: "Ravi K" } }]);
    await openPanel();
    expect(screen.getByText("Asha")).toBeTruthy();
    expect(screen.queryByText("Ravi")).toBeNull();
  });

  it("sends, says so and closes", async () => {
    await openPanel();
    await chooseAndFill();
    await send();
    expect(api.invite).toHaveBeenCalledWith({ projectId: "p", inviteeId: "u-asha", contributionRole: "Firmware", message: "" });
    expect(screen.getByText("Invitation sent to Asha!")).toBeTruthy();
    await tick(1600);
    expect(screen.queryByLabelText("Search students")).toBeNull();
  });

  it("still reports the send when refreshing the list fails", async () => {
    api.invites.mockResolvedValueOnce([]).mockRejectedValue(new Error("offline"));
    await openPanel();
    await chooseAndFill();
    await send();
    expect(screen.getByText("Invitation sent to Asha!")).toBeTruthy();
  });

  it("keeps the form and shows why when refused", async () => {
    api.invite.mockResolvedValue({ success: false, error: "Hourly invitation limit reached." });
    await openPanel();
    await chooseAndFill();
    await send();
    expect(screen.getByText("Hourly invitation limit reached.")).toBeTruthy();
    expect((screen.getByLabelText(/contribution role/i) as HTMLInputElement).value).toBe("Firmware");
  });

  it("does not close a panel that was reopened after a send", async () => {
    await openPanel();
    await chooseAndFill();
    await send();
    await press(/^(close|cancel)$/i);
    await press(/^invite/i);
    await tick(1600);
    expect(screen.getByLabelText("Search students")).toBeTruthy();
  });
});
