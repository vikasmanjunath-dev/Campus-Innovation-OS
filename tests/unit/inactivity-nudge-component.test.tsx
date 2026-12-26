import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

let fail = false;
const getMilestones = vi.fn();
vi.mock("@/lib/project/milestones", () => ({ getMilestonesAction: (id: string) => (fail ? new Promise((_, no) => no(new Error("x"))) : getMilestones(id)) }));

import { InactivityNudge } from "@/components/projects/inactivity-nudge";

const now = Date.parse("2026-12-19T00:00:00Z");
const ago = (d: number) => new Date(now - d * 86_400_000).toISOString();

beforeEach(() => {
  fail = false;
  getMilestones.mockReset();
});

describe("InactivityNudge", () => {
  it("shows a status message for a project quiet for 45 days", async () => {
    getMilestones.mockResolvedValue([]);
    render(<InactivityNudge projectId="p" status="active" updatedAt={ago(45)} now={now} />);
    expect(await screen.findByRole("status")).toHaveTextContent("No activity for 45 days");
  });

  it("stays silent while milestones load, then speaks", async () => {
    let release: (v: unknown[]) => void = () => {};
    getMilestones.mockReturnValue(new Promise((r) => (release = r)));
    render(<InactivityNudge projectId="p" status="active" updatedAt={ago(45)} now={now} />);
    expect(screen.queryByRole("status")).toBeNull();
    release([]);
    expect(await screen.findByRole("status")).toBeInTheDocument();
  });

  it("is reset by a recently completed milestone", async () => {
    getMilestones.mockResolvedValue([{ id: "m", title: "t", due_on: null, done_at: ago(2) }]);
    render(<InactivityNudge projectId="p" status="active" updatedAt={ago(45)} now={now} />);
    await waitFor(() => expect(getMilestones).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("is reset by recent stage history", async () => {
    getMilestones.mockResolvedValue([]);
    render(<InactivityNudge projectId="p" status="active" updatedAt={ago(45)} activityDates={[ago(1)]} now={now} />);
    await waitFor(() => expect(getMilestones).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("still nudges if milestones fail to load", async () => {
    fail = true;
    render(<InactivityNudge projectId="p" status="active" updatedAt={ago(60)} now={now} />);
    expect(await screen.findByRole("status")).toHaveTextContent("60 days");
  });

  it("never nudges an archived project", async () => {
    getMilestones.mockResolvedValue([]);
    render(<InactivityNudge projectId="p" status="archived" updatedAt={ago(400)} now={now} />);
    await waitFor(() => expect(getMilestones).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByRole("status")).toBeNull();
  });
});
