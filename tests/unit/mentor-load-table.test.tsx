import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MentorLoadTable } from "@/components/department/mentor-load-table";

const now = Date.parse("2026-12-18T00:00:00Z");
const fresh = new Date(now - 86_400_000).toISOString();
const old = new Date(now - 60 * 86_400_000).toISOString();
const projects = [
  { mentor_name: "Dr. A", current_stage: "idea" as const, status: "active", last_activity: old },
  { mentor_name: "Dr. A", current_stage: "pilot" as const, status: "active", last_activity: fresh },
  { mentor_name: "Dr. B", current_stage: "idea" as const, status: "active", last_activity: fresh },
];

describe("MentorLoadTable", () => {
  it("renders a captioned grid with a column per stage plus total and stalled", () => {
    render(<MentorLoadTable projects={projects} now={now} />);
    expect(screen.getByRole("table", { name: /Active projects per mentor/ })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
      "Mentor", "Idea", "Prototype", "Validation", "Pilot", "Launched", "Total", "Stalled",
    ]);
  });

  it("shows each mentor's counts, busiest first", () => {
    render(<MentorLoadTable projects={projects} now={now} />);
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(within(rows[0]!).getByRole("rowheader")).toHaveTextContent("Dr. A");
    expect(within(rows[0]!).getAllByRole("cell").map((c) => c.textContent)).toEqual(["1", "0", "0", "1", "0", "2", "1"]);
  });

  it("offers a CSV export when there are rows", () => {
    render(<MentorLoadTable projects={projects} now={now} />);
    expect(screen.getByRole("button", { name: /Export CSV/ })).toBeEnabled();
  });

  it("explains an empty result instead of drawing an empty table", () => {
    render(<MentorLoadTable projects={[]} now={now} />);
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.getByText(/No active projects yet/)).toBeInTheDocument();
  });
});

describe("MentorLoadTable export safety", () => {
  it("neutralises a formula typed as a mentor name in the CSV text", async () => {
    const { toCsv } = await import("@/lib/department/metrics");
    expect(toCsv(["Mentor"], [["=HYPERLINK(\"http://x\")"]])).toContain("\"'=HYPERLINK");
  });
});
