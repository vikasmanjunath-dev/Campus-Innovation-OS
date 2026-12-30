import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Page from "@/app/dashboard/mentor/page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/dashboard/mentor" }));
vi.mock("@/lib/mentor/actions", () => ({
  getMentorQueueAction: vi.fn(async () => { throw new Error("offline"); }),
  getMentorAssignedProjectsAction: vi.fn(async () => []),
  getMentorHistoryAction: vi.fn(async () => []),
}));
vi.mock("@/components/mentor/achievement-review-list", () => ({ AchievementReviewList: () => null }));

describe("mentor overview", () => {
  it("says the review queue could not be loaded rather than calling it empty", async () => {
    render(<Page />);
    await act(async () => {});
    expect(screen.getByText(/could not load the review queue/i)).toBeTruthy();
  });
});
