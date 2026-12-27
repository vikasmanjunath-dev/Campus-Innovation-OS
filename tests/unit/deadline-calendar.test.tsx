import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DeadlineCalendar } from "@/components/deadlines/calendar";
const item = { id: "m1", title: "Field test", due_on: "2026-12-30", project_id: "p1", project_title: "AeroMesh" };

describe("DeadlineCalendar", () => {
  it("opens on the current month, marks today and names what is due", () => {
    const { container } = render(<DeadlineCalendar items={[item]} today="2026-12-28" />);
    expect(screen.getByRole("heading")).toHaveTextContent("December 2026");
    expect(container.querySelector('[aria-current="date"]')).toHaveTextContent("28");
    expect(screen.getByText("1 due on 30 Dec 2026: Field test")).toBeInTheDocument();
  });
  it("moves between months", () => {
    render(<DeadlineCalendar items={[item]} today="2026-12-28" />);
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("heading")).toHaveTextContent("January 2027");
    expect(screen.queryByText(/Field test/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("heading")).toHaveTextContent("December 2026");
  });
});
