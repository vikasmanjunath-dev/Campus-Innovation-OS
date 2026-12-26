import { describe, expect, it } from "vitest";
import { daysWaiting, overdueCutoff } from "@/lib/department/overdue-rules";
import { listOverdueReviewsAction } from "@/lib/department/overdue";
import { demo } from "@/lib/demo/store";

describe("overdue reviews", () => {
  const now = new Date("2027-01-20T00:00:00Z");

  it("counts whole days and cuts off at seven", () => {
    expect(daysWaiting("2027-01-12T01:00:00Z", now)).toBe(7);
    expect(overdueCutoff(now)).toBe("2027-01-13T00:00:00.000Z");
  });

  it("lists only late pending requests, oldest first", async () => {
    const first = demo.requests[0]!;
    demo.requests.push(
      { ...first, id: "new", status: "submitted", created_at: new Date().toISOString() },
      { ...first, id: "old", status: "submitted", created_at: "2000-01-01T00:00:00Z" },
      { ...first, id: "done", status: "verified", created_at: "2000-01-01T00:00:00Z" }
    );
    demo.achievements.push(
      { id: "late-ach", title: "Old win", verification_status: "submitted", submitted_at: "2010-01-01T00:00:00Z" },
      { id: "fresh-ach", title: "New win", verification_status: "submitted", submitted_at: new Date().toISOString() }
    );
    const ids = (await listOverdueReviewsAction()).map((r) => r.id);
    expect(ids).toContain("late-ach");
    expect(ids).not.toContain("fresh-ach");
    expect(ids[0]).toBe("old");
    expect(ids).not.toContain("new");
    expect(ids).not.toContain("done");
  });
});
