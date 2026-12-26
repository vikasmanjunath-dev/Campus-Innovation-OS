import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StageJourney } from "@/components/ui/stage-journey";

describe("StageJourney component", () => {
  it("marks the current stage and shows the next evidence", () => {
    render(<StageJourney stage="prototype" />);
    expect(screen.getByText("Step 2 of 5 · 25% of the lifecycle complete")).toBeInTheDocument();
    expect(screen.getByText("Prototype").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText(/^Next:/)).toBeInTheDocument();
  });

  it("exposes completion as a progress bar with its value", () => {
    render(<StageJourney stage="pilot" />);
    const bar = screen.getByRole("progressbar", { name: "Lifecycle completion" });
    expect(bar).toHaveAttribute("aria-valuenow", "75");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });

  it("tags each stage with its state for styling and tests", () => {
    render(<StageJourney stage="validation" />);
    const states = screen.getAllByRole("listitem").map((li) => li.getAttribute("data-state"));
    expect(states).toEqual(["done", "done", "current", "upcoming", "upcoming"]);
  });

  it("passes a className through to the region", () => {
    render(<StageJourney stage="idea" className="mt-4" />);
    expect(screen.getByRole("region", { name: "Stage progress" })).toHaveClass("mt-4");
  });

  it("says all stages are complete when launched", () => {
    render(<StageJourney stage="launched" />);
    expect(screen.getByText("All stages complete.")).toBeInTheDocument();
  });
});
