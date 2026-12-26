import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StudentProjectsPage from "@/app/dashboard/student/projects/page";

const api = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/lib/project/actions", () => ({ getMyProjectsAction: api.list }));
vi.mock("@/components/projects/create-project-modal", () => ({ CreateProjectModal: () => null }));

const project = (over: object) => ({ id: "p1", title: "Flood sensor", problem_statement: "Early warning for low lying streets", current_stage: "idea", status: "submitted", technology_stack: [], team_size: 2, ...over });
const open = async () => {
  render(<StudentProjectsPage />);
  await act(async () => {});
};

beforeEach(() => api.list.mockReset());

describe("my projects", () => {
  it("says it is loading, not that there are none", async () => {
    let finish: (rows: unknown[]) => void = () => {};
    api.list.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    render(<StudentProjectsPage />);
    expect(screen.getByText("Loading your projects…")).toBeTruthy();
    expect(screen.queryByText(/no projects yet/i)).toBeNull();
    await act(async () => finish([]));
  });

  it("invites a first project when there are none", async () => {
    api.list.mockResolvedValue([]);
    await open();
    expect(screen.getByText(/you have no projects yet/i)).toBeTruthy();
  });

  it("filters by stage and search, and says when nothing matches", async () => {
    api.list.mockResolvedValue([project({}), project({ id: "p2", title: "Compost meter", current_stage: "prototype", approvals: 1, pending_review: true })]);
    await open();
    const prototype = screen.getByRole("button", { name: /^prototype$/i });
    fireEvent.click(prototype);
    expect(prototype.getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByText("Flood sensor")).toBeNull();
    expect(screen.getByText("Compost meter")).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "zzz" } });
    expect(screen.getByText("No projects match this search and stage.")).toBeTruthy();
  });
});
