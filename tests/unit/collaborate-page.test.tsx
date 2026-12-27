import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Page from "@/app/dashboard/student/collaborate/page";

const api = vi.hoisted(() => ({ respond: vi.fn(), invites: vi.fn() }));
vi.mock("@/lib/collaboration/actions", () => ({
  getOpportunitiesAction: vi.fn(async () => []),
  getMyPendingInvitationsAction: api.invites,
  getApplicationsToReviewAction: vi.fn(async () => []),
  getMyAppliedIdsAction: vi.fn(async () => []),
  getMyOpportunitiesAction: vi.fn(async () => []),
  respondToInvitationAction: api.respond,
  respondToApplicationAction: vi.fn(),
  closeOpportunityAction: vi.fn(),
}));
vi.mock("@/lib/project/actions", () => ({ getMyProjectsAction: vi.fn(async () => []) }));

const invite = { id: "i1", contribution_role: "Firmware", status: "pending", project: { title: "Pump", current_stage: "idea" } };

describe("collaboration hub", () => {
  it("takes one answer to an invitation and reports it", async () => {
    let finish: (v: unknown) => void = () => {};
    api.invites.mockResolvedValueOnce([invite]).mockResolvedValue([]);
    api.respond.mockReturnValue(new Promise((r) => (finish = r)));
    render(<Page />);
    await act(async () => {});
    const accept = screen.getByRole("button", { name: /accept & join/i }) as HTMLButtonElement;
    const decline = screen.getByRole("button", { name: /decline/i }) as HTMLButtonElement;
    fireEvent.click(accept);
    fireEvent.click(decline);
    expect(api.respond).toHaveBeenCalledOnce();
    expect(decline.disabled).toBe(true);
    await act(async () => finish({ success: true }));
    expect(screen.getByText(/you have joined the project team/i)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /accept & join/i })).toBeNull();
  });

  it("keeps the invitation answerable when the answer is refused", async () => {
    api.invites.mockReset().mockResolvedValue([invite]);
    api.respond.mockReset().mockResolvedValue({ success: false, error: "This invitation was withdrawn." });
    render(<Page />);
    await act(async () => {});
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /accept & join/i })));
    expect(screen.getByText("This invitation was withdrawn.")).toBeTruthy();
    expect((screen.getByRole("button", { name: /decline/i }) as HTMLButtonElement).disabled).toBe(false);
  });
});
