import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Milestones } from "@/components/projects/milestones";

vi.mock("@/lib/project/milestones", () => ({
  getMilestonesAction: vi.fn().mockResolvedValue([]),
  addMilestoneAction: vi.fn().mockRejectedValue(new Error("offline")),
  setMilestoneDoneAction: vi.fn(),
}));

describe("milestones that cannot reach the server", () => {
  it("reports the failure next to the form and allows another try", async () => {
    render(<Milestones projectId="p1" />);
    expect(await screen.findByText("No milestones yet.")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("New milestone"), { target: { value: "Field test" } });
    fireEvent.submit(document.querySelector("form")!);
    expect(await screen.findByText(/could not reach the server/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add" }).hasAttribute("disabled")).toBe(false);
  });
});
