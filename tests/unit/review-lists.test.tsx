import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MembershipRoster } from "@/components/mentor/membership-roster";
import { AchievementReviewList } from "@/components/mentor/achievement-review-list";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  decide: vi.fn(),
  role: vi.fn(),
  queue: vi.fn(),
  verdict: vi.fn(),
}));
vi.mock("@/lib/admin/actions", () => ({ listMembershipsAction: api.list, decideMembershipAction: api.decide, setMemberRoleAction: api.role }));
vi.mock("@/lib/mentor/achievements", () => ({ getAchievementQueueAction: api.queue, decideAchievementAction: api.verdict }));

const member = (over: object) => ({ id: "m1", user_id: "u1", display_name: "Asha", role: "student", status: "pending", department: "Civil", created_at: "2026-01-01", ...over });
const item = { id: "a1", title: "Paper accepted", description: "Conference paper", achievement_type: "publication", achieved_on: "2026-01-01", student_name: "Asha", submitted_at: "2026-01-02T00:00:00Z", files: [] };

beforeEach(() => Object.values(api).forEach((f) => f.mockReset()));

describe("membership roster", () => {
  it("approves a pending member and reloads", async () => {
    api.list.mockResolvedValueOnce([member({})]).mockResolvedValue([member({ status: "active" })]);
    api.decide.mockResolvedValue({ success: true });
    render(<MembershipRoster />);
    fireEvent.click(await screen.findByRole("button", { name: "Approve" }));
    expect(await screen.findByLabelText("Role of Asha")).toBeTruthy();
    expect(api.decide).toHaveBeenCalledWith({ membershipId: "m1", decision: "active" });
  });

  it("shows why a decision failed", async () => {
    api.list.mockResolvedValue([member({})]);
    api.decide.mockResolvedValue({ success: false, error: "Not allowed." });
    render(<MembershipRoster />);
    fireEvent.click(await screen.findByRole("button", { name: "Reject" }));
    expect(await screen.findByText("Not allowed.")).toBeTruthy();
  });

  it("does not stay loading or claim there is nobody when the list fails", async () => {
    api.list.mockRejectedValue(new Error("offline"));
    render(<MembershipRoster />);
    expect(await screen.findByText(/could not load memberships/i)).toBeTruthy();
    expect(screen.queryByText("No memberships to manage.")).toBeNull();
  });
});

describe("achievement review list", () => {
  it("records a decision with the feedback and says what happened", async () => {
    api.queue.mockResolvedValueOnce([item]).mockResolvedValue([]);
    api.verdict.mockResolvedValue({ success: true });
    render(<AchievementReviewList />);
    fireEvent.change(await screen.findByRole("textbox"), { target: { value: "  Checked the DOI.  " } });
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(await screen.findByText("Nothing to verify.")).toBeTruthy();
    expect(screen.getByText("Paper accepted: verified.")).toBeTruthy();
    expect(api.verdict).toHaveBeenCalledWith({ achievementId: "a1", decision: "verified", feedback: "Checked the DOI." });
  });

  it("keeps the item and shows the refusal", async () => {
    api.queue.mockResolvedValue([item]);
    api.verdict.mockResolvedValue({ success: false, error: "Feedback is too short." });
    render(<AchievementReviewList />);
    fireEvent.click(await screen.findByRole("button", { name: "Reject" }));
    expect(await screen.findByText("Feedback is too short.")).toBeTruthy();
    expect(screen.getByText("Paper accepted")).toBeTruthy();
  });
});
