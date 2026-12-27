import { describe, it, expect } from "vitest";
import { bucketOf, sortDeadlines } from "@/lib/deadlines/group";

const at = (due_on: string, id = due_on, project_id = "p1") => ({ id, title: `Task ${id}`, due_on, project_id, project_title: project_id === "p1" ? "AeroMesh" : "SoilSense" });

describe("bucketOf", () => {
  it("puts each edge in the right bucket", () => {
    const today = "2026-12-28";
    expect(["2026-12-27", today, "2026-12-29", "2027-01-04", "2027-01-05"].map((d) => bucketOf(d, today)))
      .toEqual(["overdue", "today", "week", "week", "later"]);
  });
});

describe("sortDeadlines", () => {
  it("orders by date then project without mutating the input", () => {
    const items = [at("2027-01-02"), at("2027-01-01", "b", "p2"), at("2027-01-01", "a")];
    expect(sortDeadlines(items).map((i) => i.id)).toEqual(["a", "b", "2027-01-02"]);
    expect(items[0]!.id).toBe("2027-01-02");
  });
});
