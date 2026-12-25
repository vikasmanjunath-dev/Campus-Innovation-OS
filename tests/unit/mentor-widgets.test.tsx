import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

let rows: unknown[] = [];
const assign = vi.fn();
const post = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("@/lib/department/overdue", () => ({ listOverdueReviewsAction: async () => rows }));
vi.mock("@/lib/profile/deletion", () => ({ listDeletionRequestsAction: async () => rows }));
vi.mock("@/lib/project/actions", () => ({ getDepartmentMentorsAction: async () => rows, assignMentorAction: (v: unknown) => assign(v) }));
vi.mock("@/lib/project/lifecycle", () => ({ getProjectFeedbackAction: async () => rows, addProjectFeedbackAction: (v: unknown) => post(v) }));

import { OverdueReviews } from "@/components/department/overdue-reviews";
import { DeletionRequests } from "@/components/department/deletion-requests";
import { AssignMentor } from "@/components/projects/assign-mentor";
import { ProjectFeedback } from "@/components/projects/project-feedback";

beforeEach(() => {
  rows = [];
  assign.mockReset();
  post.mockReset();
});

const settle = () => new Promise((r) => setTimeout(r, 0));

describe("department lists", () => {
  it("are hidden when there is nothing to show", async () => {
    const a = render(<OverdueReviews />);
    const b = render(<DeletionRequests />);
    await settle();
    expect(a.container).toBeEmptyDOMElement();
    expect(b.container).toBeEmptyDOMElement();
  });

  it("list late reviews with their wait", async () => {
    rows = [{ id: "1", title: "AeroMesh", mentor: "Dr. A", days: 12 }];
    render(<OverdueReviews />);
    expect(await screen.findByText("12 days")).toBeInTheDocument();
  });

  it("list who asked for deletion and when", async () => {
    rows = [{ name: "Aarav", created_at: "2026-12-01" }];
    render(<DeletionRequests />);
    expect(await screen.findByText("Aarav")).toBeInTheDocument();
    expect(screen.getByText(/1 Dec 2026/)).toBeInTheDocument();
  });
});

describe("assign mentor", () => {
  it("says when there are no approved mentors", async () => {
    render(<AssignMentor projectId="p" departmentId="d" />);
    expect(await screen.findByText("No approved mentors yet.")).toBeInTheDocument();
  });

  it("assigns the chosen mentor and shows a refusal", async () => {
    rows = [{ id: "m1", display_name: "Dr. A" }];
    assign.mockResolvedValue({ success: false, error: "Already assigned." });
    render(<AssignMentor projectId="p" departmentId="d" />);
    await screen.findByRole("option", { name: "Dr. A" });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "m1" } });
    fireEvent.click(screen.getByRole("button", { name: "Assign" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Already assigned.");
    expect(assign).toHaveBeenCalledWith({ projectId: "p", mentorId: "m1" });
  });
});

describe("project feedback", () => {
  it("keeps the text after a refusal and clears it after posting", async () => {
    post.mockResolvedValueOnce({ success: false, error: "Not your project." }).mockResolvedValueOnce({ success: true });
    render(<ProjectFeedback projectId="p" canWrite />);
    const box = screen.getByRole("textbox");
    fireEvent.change(box, { target: { value: "Try a field test" } });
    fireEvent.click(screen.getByRole("button", { name: "Post feedback" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Not your project.");
    expect(box).toHaveValue("Try a field test");
    fireEvent.click(screen.getByRole("button", { name: "Post feedback" }));
    await waitFor(() => expect(box).toHaveValue(""));
  });
});
