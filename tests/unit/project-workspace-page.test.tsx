import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Page from "@/app/dashboard/student/projects/[id]/page";

const api = vi.hoisted(() => ({ details: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }), useParams: () => ({ id: "p1" }) }));
vi.mock("@/lib/project/actions", () => ({ getProjectWorkspaceDetails: api.details }));
vi.mock("@/lib/points/actions", () => ({ getProjectPointsAction: vi.fn(async () => ({ total: 0, points: [] })) }));
vi.mock("@/components/projects/draft-banner", () => ({ DraftBanner: ({ onSubmitted }: { onSubmitted: () => void }) => <button onClick={onSubmitted}>reload</button> }));
vi.mock("@/components/projects/team-collaborators", () => ({ TeamCollaborators: () => null }));
vi.mock("@/components/projects/milestones", () => ({ Milestones: () => null }));
vi.mock("@/components/projects/project-feedback", () => ({ ProjectFeedback: () => null }));
vi.mock("@/components/projects/project-tips", () => ({ ProjectTips: () => null }));
vi.mock("@/components/projects/stage-progress-tracker", () => ({ StageProgressTracker: () => null }));
vi.mock("@/components/projects/project-history-timeline", () => ({ ProjectHistoryTimeline: () => null }));
vi.mock("@/components/projects/edit-details", () => ({ EditDetails: () => null }));
vi.mock("@/components/projects/archive-button", () => ({ ArchiveButton: () => null }));

const details = (title: string) => ({
  project: { id: "p1", title, problem_statement: "x", solution_description: "y", current_stage: "idea", status: "draft", visibility: "private", technology_stack: [], department_id: "d", created_by: "u", mentor_id: "m" },
  members: [], history: [], activeRequest: null, evidenceFiles: [],
});

class Boundary extends React.Component<{ children: React.ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error ? <p>caught {this.state.error.message}</p> : this.props.children;
  }
}

describe("project workspace", () => {
  it("keeps the page on screen while reloading after a change", async () => {
    let finish: (v: unknown) => void = () => {};
    api.details.mockResolvedValueOnce(details("Before")).mockReturnValueOnce(new Promise((r) => (finish = r)));
    render(<Page />);
    await act(async () => {});
    fireEvent.click(screen.getByRole("button", { name: "reload" }));
    expect(screen.getByRole("heading", { level: 1, name: "Before" })).toBeTruthy();
    await act(async () => finish(details("After")));
    expect(screen.getByRole("heading", { level: 1, name: "After" })).toBeTruthy();
  });

  it("hands a failed load to the error screen instead of showing an empty project", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    api.details.mockReset().mockRejectedValue(new Error("offline"));
    await act(async () => {
      render(<Boundary><Page /></Boundary>);
    });
    expect(screen.getByText("caught offline")).toBeTruthy();
  });
});
