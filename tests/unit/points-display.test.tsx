import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PointsDisplay } from "@/components/projects/points-display";

describe("PointsDisplay", () => {
  it("shows the total and a level that rises every 25 points", () => {
    const { rerender } = render(<PointsDisplay totalPoints={0} pointsHistory={[]} />);
    expect(screen.getByText("Level 1")).toBeInTheDocument();
    rerender(<PointsDisplay totalPoints={24} pointsHistory={[]} />);
    expect(screen.getByText("Level 1")).toBeInTheDocument();
    rerender(<PointsDisplay totalPoints={25} pointsHistory={[]} />);
    expect(screen.getByText("Level 2")).toBeInTheDocument();
    rerender(<PointsDisplay totalPoints={130} pointsHistory={[]} />);
    expect(screen.getByText("Level 6")).toBeInTheDocument();
  });

  it("toggles the ledger button label", () => {
    render(<PointsDisplay totalPoints={10} pointsHistory={[]} />);
    fireEvent.click(screen.getByRole("button", { name: /Points Ledger/ }));
    expect(screen.getByRole("button", { name: /Hide History/ })).toBeInTheDocument();
  });
});
