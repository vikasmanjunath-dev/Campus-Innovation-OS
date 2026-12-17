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

  it("says all stages are complete when launched", () => {
    render(<StageJourney stage="launched" />);
    expect(screen.getByText("All stages complete.")).toBeInTheDocument();
  });
});
