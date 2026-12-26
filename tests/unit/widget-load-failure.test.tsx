import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const boom = vi.hoisted(() => () => Promise.reject(new Error("read refused")));
vi.mock("@/lib/profile/deletion", () => ({ listDeletionRequestsAction: boom, getMyDeletionRequestAction: boom, setDeletionRequestAction: boom }));
vi.mock("@/lib/department/overdue", () => ({ listOverdueReviewsAction: boom }));
vi.mock("@/lib/project/milestones", () => ({ getMilestonesAction: boom }));

class Boundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p role="alert">failed</p> : this.props.children;
  }
}

describe("a widget whose load fails says so", () => {
  it.each([
    ["deletion requests", async () => React.createElement((await import("@/components/department/deletion-requests")).DeletionRequests)],
    ["overdue reviews", async () => React.createElement((await import("@/components/department/overdue-reviews")).OverdueReviews)],
    ["milestones", async () => React.createElement((await import("@/components/projects/milestones")).Milestones, { projectId: "p1" } as never)],
    ["my deletion request", async () => React.createElement((await import("@/components/profiles/deletion-request")).DeletionRequest)],
  ])("%s reaches the error screen", async (_name, make) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Boundary>{await make()}</Boundary>);
    expect(await screen.findByRole("alert")).toHaveTextContent("failed");
  });
});
