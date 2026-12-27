import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const actions = vi.hoisted(() => ({ decide: vi.fn(), publish: vi.fn() }));
vi.mock("@/lib/mentor/actions", () => ({ decideStageTransitionAction: actions.decide }));
vi.mock("@/lib/collaboration/actions", () => ({ publishOpportunityAction: actions.publish }));

import { ReviewDecisionModal } from "@/components/mentor/review-decision-modal";
import { PublishOpportunityModal } from "@/components/collaboration/publish-opportunity-modal";

const request = {
  id: "req-1", project_id: "p1", project_title: "AeroMesh", student_name: "Aarav",
  from_stage: "idea", to_stage: "prototype", evidence_files: [], can_decide: true,
} as never;

beforeEach(() => {
  actions.decide.mockReset();
  actions.publish.mockReset();
});

describe("review decision", () => {
  const open = () => {
    const onSuccess = vi.fn();
    render(<ReviewDecisionModal request={request} onCancel={vi.fn()} onSuccess={onSuccess} />);
    return { onSuccess, approve: screen.getByRole("button", { name: "Approve" }), box: screen.getByRole("textbox", { name: /Your feedback/ }) };
  };

  it("refuses to decide without at least 10 characters of feedback", () => {
    const { approve } = open();
    fireEvent.click(approve);
    expect(screen.getByText(/at least 10 characters/)).toBeInTheDocument();
    expect(actions.decide).not.toHaveBeenCalled();
  });

  it("records the decision with trimmed feedback", async () => {
    actions.decide.mockResolvedValue({ success: true });
    const { approve, box, onSuccess } = open();
    fireEvent.change(box, { target: { value: "  Evidence checks out.  " } });
    fireEvent.click(approve);
    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(actions.decide).toHaveBeenCalledWith(expect.objectContaining({ requestId: "req-1", feedback: "Evidence checks out." }));
  });

  it.each([
    ["a refusal", () => actions.decide.mockResolvedValue({ success: false, error: "Not your project." }), "Not your project."],
    ["a crash", () => actions.decide.mockRejectedValue(new Error("x")), "Something went wrong on our side"],
  ])("shows %s and keeps the dialog open", async (_n, arrange, message) => {
    arrange();
    const { approve, box, onSuccess } = open();
    fireEvent.change(box, { target: { value: "Evidence checks out." } });
    fireEvent.click(approve);
    expect(await screen.findByText(new RegExp(message))).toBeInTheDocument();
    expect(onSuccess).not.toHaveBeenCalled();
  });
});

describe("publish opportunity", () => {
  const fill = (projectOptions: { id: string; title: string }[]) => {
    const onSuccess = vi.fn();
    const { container } = render(<PublishOpportunityModal onCancel={vi.fn()} onSuccess={onSuccess} projectOptions={projectOptions} />);
    return { onSuccess, submit: () => fireEvent.submit(container.querySelector("form")!) };
  };

  it("needs a project first", async () => {
    const { submit } = fill([]);
    submit();
    expect(await screen.findByText(/Create a project first/)).toBeInTheDocument();
    expect(actions.publish).not.toHaveBeenCalled();
  });

  it("needs at least one skill", async () => {
    const { submit } = fill([{ id: "p1", title: "AeroMesh" }]);
    for (const skill of ["Next.js", "TypeScript"]) fireEvent.click(screen.getByRole("button", { name: `Remove ${skill}` }));
    submit();
    expect(await screen.findByText(/at least one required skill/)).toBeInTheDocument();
    expect(actions.publish).not.toHaveBeenCalled();
  });

  it("shows why the server refused, and succeeds when it accepts", async () => {
    actions.publish.mockResolvedValueOnce({ success: false, error: "Spots are full." }).mockResolvedValueOnce({ success: true });
    const { submit, onSuccess } = fill([{ id: "p1", title: "AeroMesh" }]);
    submit();
    expect(await screen.findByText("Spots are full.")).toBeInTheDocument();
    submit();
    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
  });
});
