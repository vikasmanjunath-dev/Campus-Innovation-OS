import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Milestones } from "@/components/projects/milestones";

vi.mock("@/lib/project/milestones", () => ({
  getMilestonesAction: vi.fn().mockRejectedValue(new Error("offline")),
  addMilestoneAction: vi.fn().mockRejectedValue(new Error("offline")),
  setMilestoneDoneAction: vi.fn(),
}));

describe("milestones that cannot reach the server", () => {
  it("says the list did not load and reports a failed save", async () => {
    render(<Milestones projectId="p1" />);
    expect(await screen.findByText(/could not load milestones/i)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("New milestone"), { target: { value: "Field test" } });
    fireEvent.submit(document.querySelector("form")!);
    expect(await screen.findByText(/could not reach the server/i)).toBeTruthy();
  });
});
