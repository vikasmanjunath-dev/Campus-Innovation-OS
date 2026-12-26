import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StageProgressTracker } from "@/components/projects/stage-progress-tracker";

describe("StageProgressTracker", () => {
  it("names the approved stage and the next eligible transition", () => {
    render(<StageProgressTracker currentStage="idea" />);
    expect(screen.getByText("Next eligible transition: Prototype")).toBeInTheDocument();
  });

  it("says the project has reached the final milestone once launched", () => {
    render(<StageProgressTracker currentStage="launched" />);
    expect(screen.getByText(/reached final launch milestone/)).toBeInTheDocument();
    expect(screen.queryByText(/Next eligible transition/)).toBeNull();
  });

  it("shows a pending transition instead of the next eligible one", () => {
    render(<StageProgressTracker currentStage="prototype" pendingRequest={{ toStage: "validation", status: "submitted" }} />);
    expect(screen.getByText("Transition Pending Review: Prototype → Validation")).toBeInTheDocument();
    expect(screen.queryByText(/Next eligible transition/)).toBeNull();
  });
});
