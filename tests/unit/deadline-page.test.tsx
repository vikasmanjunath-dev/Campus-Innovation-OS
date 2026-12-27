import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

let items: unknown[] = [];
vi.mock("@/lib/deadlines/actions", () => ({ getDeadlinesAction: async () => items }));
import Page from "@/app/dashboard/student/deadlines/page";

const at = (id: string, title: string, project: string) => ({ id, title, due_on: "2099-01-05", project_id: project, project_title: project });

describe("Deadlines page", () => {
  it("explains an empty planner", async () => {
    items = [];
    render(<Page />);
    expect(await screen.findByText(/No open milestones/)).toBeInTheDocument();
  });
  it("filters by project and text and says when nothing matches", async () => {
    items = [at("1", "Field test", "AeroMesh"), at("2", "Sensor order", "SoilSense")];
    render(<Page />);
    await screen.findByRole("region", { name: "Later" });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "SoilSense" } });
    expect(screen.queryByText("Field test")).toBeNull();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    expect(screen.getByRole("status")).toHaveTextContent("Nothing matches");
    expect(screen.getByRole("button", { name: /calendar/i })).toBeDisabled();
  });
});
