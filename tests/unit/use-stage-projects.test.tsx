import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

let demo = false;
vi.mock("@/lib/site", () => ({ get isDemoMode() { return demo; } }));
const lists = vi.fn();
vi.mock("@/lib/department/actions", () => ({ getDepartmentListsAction: () => lists() }));

import { useStageProjects } from "@/components/department/use-stage-projects";
import { SAMPLE_PROJECTS } from "@/lib/department/sample";

beforeEach(() => {
  demo = false;
  lists.mockReset();
});

describe("useStageProjects", () => {
  it("returns the sample set at once in demo mode, without calling the server", () => {
    demo = true;
    const { result } = renderHook(() => useStageProjects());
    expect(result.current.loading).toBe(false);
    expect(result.current.projects).toBe(SAMPLE_PROJECTS);
    expect(lists).not.toHaveBeenCalled();
  });

  it("stays loading with no projects until the first answer, then returns them", async () => {
    let release: (v: { projects: unknown[] }) => void = () => {};
    lists.mockReturnValue(new Promise((r) => (release = r)));
    const { result } = renderHook(() => useStageProjects());
    expect(result.current).toEqual({ loading: true, projects: [] });
    release({ projects: [{ id: "p1" }] });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.projects).toEqual([{ id: "p1" }]);
  });

  it("treats a loaded empty department as loaded, not loading", async () => {
    lists.mockResolvedValue({ projects: [] });
    const { result } = renderHook(() => useStageProjects());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.projects).toEqual([]);
  });
});
