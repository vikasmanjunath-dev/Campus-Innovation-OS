import { describe, it, expect } from "vitest";
import { bucketOf, sortDeadlines, groupByBucket, relativeLabel, projectsIn, filterDeadlines, byDay } from "@/lib/deadlines/group";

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

describe("groupByBucket", () => {
  it("fills all four keys, sorted inside each", () => {
    const g = groupByBucket([at("2027-03-01"), at("2026-12-01"), at("2027-02-01")], "2026-12-28");
    expect(g.overdue).toHaveLength(1);
    expect(g.today).toEqual([]);
    expect(g.later.map((i) => i.id)).toEqual(["2027-02-01", "2027-03-01"]);
  });
});

describe("relativeLabel", () => {
  it("handles past, today, tomorrow and further out", () => {
    const today = "2026-12-28";
    expect(["2026-12-27", "2026-12-25", today, "2026-12-29", "2027-01-02"].map((d) => relativeLabel(d, today)))
      .toEqual(["1 day overdue", "3 days overdue", "Today", "Tomorrow", "In 5 days"]);
  });
});

describe("projectsIn", () => {
  it("lists each project once, by name", () => {
    expect(projectsIn([at("2027-01-01", "a", "p2"), at("2027-01-02"), at("2027-01-03", "c", "p2")]))
      .toEqual([{ id: "p1", title: "AeroMesh" }, { id: "p2", title: "SoilSense" }]);
  });
});

describe("filterDeadlines", () => {
  const items = [at("2027-01-01", "a"), at("2027-01-02", "b", "p2")];
  it("returns everything with no filter", () => expect(filterDeadlines(items, "", "  ")).toHaveLength(2));
  it("combines project and text, ignoring case", () => {
    expect(filterDeadlines(items, "p2", "SOIL").map((i) => i.id)).toEqual(["b"]);
    expect(filterDeadlines(items, "p1", "soil")).toEqual([]);
  });
});

describe("byDay", () => {
  it("collects same-day items together", () => {
    const map = byDay([at("2027-01-01", "a"), at("2027-01-01", "b"), at("2027-01-02")]);
    expect(map.get("2027-01-01")!.map((i) => i.id)).toEqual(["a", "b"]);
    expect(map.size).toBe(2);
  });
});
