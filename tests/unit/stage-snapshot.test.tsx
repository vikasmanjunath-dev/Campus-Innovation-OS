import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { StageSnapshot } from "@/components/department/stage-snapshot";

const now = Date.parse("2026-12-18T00:00:00Z");
const old = new Date(now - 60 * 86_400_000).toISOString();
const projects = [
  { current_stage: "idea" as const, status: "active", last_activity: old },
  { current_stage: "idea" as const, status: "active", last_activity: new Date(now).toISOString() },
  { current_stage: "pilot" as const, status: "active" },
];

describe("StageSnapshot", () => {
  it("renders a captioned table with one row per stage", () => {
    render(<StageSnapshot projects={projects} now={now} />);
    expect(screen.getByRole("table", { name: /Projects, share and stalled/ })).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(6);
  });

  it("shows count, share and stalled for a stage", () => {
    render(<StageSnapshot projects={projects} now={now} />);
    const idea = screen.getByRole("row", { name: /Idea/ });
    expect(within(idea).getAllByRole("cell").map((c) => c.textContent)).toEqual(["2", "67%", "1"]);
  });

  it("offers a CSV export and keeps all five stage rows for an empty list", () => {
    const { unmount } = render(<StageSnapshot projects={projects} now={now} />);
    expect(screen.getByRole("button", { name: /Export CSV/ })).toBeEnabled();
    unmount();
    render(<StageSnapshot projects={[]} now={now} />);
    expect(screen.getAllByRole("row")).toHaveLength(6);
  });
});
