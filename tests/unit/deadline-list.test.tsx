import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DeadlineList } from "@/components/deadlines/list";
const item = { id: "m1", title: "Field test", due_on: "2026-12-30", project_id: "p1", project_title: "AeroMesh" };

describe("DeadlineList", () => {
  it("shows only headings that have items, with wording and date", () => {
    render(<DeadlineList items={[item]} today="2026-12-28" />);
    expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual(["Next 7 days"]);
    expect(screen.getByText("In 2 days")).toBeInTheDocument();
    expect(screen.getByText("30 Dec 2026")).toHaveAttribute("datetime", "2026-12-30");
  });
});
