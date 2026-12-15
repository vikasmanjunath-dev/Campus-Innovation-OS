import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Pipeline from "@/app/dashboard/department/pipeline/page";
import Credentials from "@/app/dashboard/department/achievements/page";
import Mine from "@/app/dashboard/student/achievements/page";

// A real backend that has not answered yet.
const never = () => new Promise<never>(() => {});
vi.mock("@/lib/site", async (original) => ({ ...(await original<object>()), isDemoMode: false }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock("@/lib/department/actions", () => ({
  getDepartmentListsAction: () => never(),
  getAssignableMentorsAction: () => never(),
  reassignMentorAction: vi.fn(),
}));
vi.mock("@/lib/profile/actions", () => ({ getMyAchievementsAction: () => never() }));

describe("a list still loading", () => {
  it.each([
    ["project pipeline", Pipeline, /loading projects/i, /no projects match/i],
    ["department credentials", Credentials, /loading achievements/i, /no achievements to show/i],
    ["student achievements", Mine, /loading your achievements/i, /no achievements yet/i],
  ])("%s does not claim to be empty", (_name, Page, loading, empty) => {
    render(<Page />);
    expect(screen.getByText(loading)).toBeTruthy();
    expect(screen.queryByText(empty)).toBeNull();
  });
});
