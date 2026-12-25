import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AssignMentor } from "@/components/projects/assign-mentor";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/project/actions", () => ({
  assignMentorAction: vi.fn(),
  getDepartmentMentorsAction: vi.fn(() => Promise.reject(new Error("offline"))),
}));

describe("a failed background load is said, not hidden", () => {
  it("mentor list", async () => {
    render(<AssignMentor projectId="p" departmentId="d" />);
    expect(await screen.findByText(/could not load the mentor list/i)).toBeTruthy();
  });
});
