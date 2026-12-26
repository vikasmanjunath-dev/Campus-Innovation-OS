import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

const hook = vi.fn();
vi.mock("@/components/department/use-stage-projects", () => ({ useStageProjects: () => hook() }));

import { MentorLoadCard } from "@/components/department/mentor-load-card";

const project = { mentor_name: "Dr. A", current_stage: "idea", status: "active" };
beforeEach(() => hook.mockReset());

describe("MentorLoadCard", () => {
  it("shows a loading line and no table while projects load", () => {
    hook.mockReturnValue({ projects: [], loading: true });
    render(<MentorLoadCard />);
    expect(screen.getByText("Loading projects…")).toBeInTheDocument();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("shows the table once projects arrive", () => {
    hook.mockReturnValue({ projects: [project], loading: false });
    render(<MentorLoadCard />);
    expect(screen.getByText("Mentor load by stage")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("explains an empty department instead of an empty table", () => {
    hook.mockReturnValue({ projects: [], loading: false });
    render(<MentorLoadCard />);
    expect(screen.getByText(/No active projects yet/)).toBeInTheDocument();
  });
});
