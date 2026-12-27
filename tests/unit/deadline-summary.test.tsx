import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DeadlineSummary } from "@/components/deadlines/summary";
const item = { id: "m1", title: "Field test", due_on: "2026-12-30", project_id: "p1", project_title: "AeroMesh" };

describe("DeadlineSummary", () => {
  it("shows all four counts, including zeros", () => {
    render(<DeadlineSummary groups={{ overdue: [item, item], today: [], week: [item], later: [] }} />);
    expect(screen.getAllByRole("definition").map((d) => d.textContent)).toEqual(["2", "0", "1", "0"]);
  });
});
