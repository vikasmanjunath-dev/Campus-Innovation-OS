import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

vi.mock("@/lib/project/explore", () => ({
  exploreProjectsAction: async () => [
    { id: "1", title: "AeroMesh", problem_statement: "drone links", technology_stack: ["LoRa"], current_stage: "idea" },
    { id: "2", title: "SoilSense", problem_statement: "farm moisture", technology_stack: ["ESP32"], current_stage: "pilot" },
  ],
}));

import ExplorePage from "@/app/dashboard/student/explore/page";

describe("Explore page", () => {
  it("searches title, problem and technology without case, and says when nothing matches", async () => {
    render(<ExplorePage />);
    await screen.findByText("AeroMesh");
    const box = screen.getByRole("searchbox", { name: "Search projects" });
    for (const [q, hit, miss] of [["SOIL", "SoilSense", "AeroMesh"], ["lora", "AeroMesh", "SoilSense"], ["moisture", "SoilSense", "AeroMesh"]]) {
      fireEvent.change(box, { target: { value: q } });
      expect(screen.getByText(hit!)).toBeInTheDocument();
      expect(screen.queryByText(miss!)).toBeNull();
    }
    fireEvent.change(box, { target: { value: "zzz" } });
    expect(screen.getByText("No shared projects found.")).toBeInTheDocument();
  });
});
