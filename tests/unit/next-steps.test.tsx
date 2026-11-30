import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NextStepsCard } from "@/components/profiles/next-steps-card";
import { nextSteps } from "@/lib/profile/next-steps";

const load = vi.hoisted(() => vi.fn());
vi.mock("@/lib/profile/next-steps-actions", () => ({ getNextStepsAction: load }));

const full = { bio: "b", programme: "p", studyYear: 2, skills: ["x"], hasWork: true };

describe("student next steps", () => {
  it("matches the complete-profile measure", () => {
    expect(nextSteps(full).every((s) => s.done)).toBe(true);
    const empty = nextSteps({ bio: "  ", programme: "p", studyYear: null, skills: [], hasWork: false });
    expect(empty.map((s) => s.done)).toEqual([false, false, false, false]);
  });

  it("lists what is left and opens the profile editor", async () => {
    load.mockResolvedValue(nextSteps({ ...full, bio: "", hasWork: false }));
    const edit = vi.fn();
    render(<NextStepsCard onEditProfile={edit} />);
    fireEvent.click(await screen.findByRole("button", { name: "Write a short bio" }));
    expect(edit).toHaveBeenCalled();
    expect(screen.getByText("2 of 4 done")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Submit a project or evidence" })).toHaveAttribute("href", "/dashboard/student/projects");
  });

  it("shows nothing when finished or when the read fails", async () => {
    for (const result of [() => Promise.resolve(nextSteps(full)), () => Promise.reject(new Error("down"))]) {
      load.mockReset().mockImplementation(result);
      const { container, unmount } = render(<NextStepsCard onEditProfile={() => {}} />);
      await waitFor(() => expect(load).toHaveBeenCalled());
      expect(container).toBeEmptyDOMElement();
      unmount();
    }
  });
});
