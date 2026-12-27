import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CreateProjectModal } from "@/components/projects/create-project-modal";
import { ToastProvider } from "@/components/ui/toast";
import { clearDrafts, readDraft, writeDraft } from "@/lib/project/draft";

const api = vi.hoisted(() => ({ create: vi.fn(), me: vi.fn() }));
vi.mock("@/lib/project/actions", () => ({
  createProjectAction: api.create,
  getMyDepartmentIdAction: vi.fn(async () => null),
  getDepartmentMentorsAction: vi.fn(async () => []),
}));
vi.mock("@/lib/project/team", () => ({ getMyUserIdAction: api.me }));

const onSuccess = vi.fn();
const open = async () => {
  const view = render(
    <ToastProvider>
      <CreateProjectModal onSuccess={onSuccess} />
    </ToastProvider>
  );
  await act(async () => {});
  return view;
};
const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = async (name: RegExp | string) => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
};
const toLastStep = async () => {
  type(/project title/i, "Smart irrigation controller");
  type(/problem you are solving/i, "Small farms waste water because pumps run on a timer.");
  await click("Continue");
  type(/your solution/i, "A soil moisture sensor that switches the pump only when needed.");
  await click("Continue");
};

beforeEach(() => {
  localStorage.clear();
  api.create.mockReset();
  api.me.mockReset().mockResolvedValue("user-a");
  onSuccess.mockClear();
});
afterEach(() => vi.useRealTimers());

describe("new project form", () => {
  it("never shows one account's unsent project to another", async () => {
    writeDraft("user-a", { title: "A's secret idea" });
    api.me.mockResolvedValue("user-b");
    await open();
    expect((screen.getByLabelText(/project title/i) as HTMLInputElement).value).toBe("");
  });

  it("restores the same account's draft", async () => {
    writeDraft("user-a", { title: "Half written" });
    await open();
    expect((screen.getByLabelText(/project title/i) as HTMLInputElement).value).toBe("Half written");
  });

  it("saves as the person types, under their account only", async () => {
    await open();
    vi.useFakeTimers();
    type(/project title/i, "Typed now");
    act(() => vi.advanceTimersByTime(700));
    expect(readDraft("user-a")?.title).toBe("Typed now");
    expect(readDraft("user-b")).toBeNull();
    expect(screen.getByText(/draft saved on this device/i)).toBeTruthy();
  });

  it("signing out removes every draft, including the old shared one", () => {
    localStorage.setItem("campus_project_draft_v1", "{}");
    writeDraft("user-a", { title: "x" });
    localStorage.setItem("unrelated", "1");
    clearDrafts();
    expect(Object.keys(localStorage)).toEqual(["unrelated"]);
  });

  it("does not advance past an incomplete step", async () => {
    await open();
    await click("Continue");
    expect(screen.getByLabelText(/project title/i)).toBeTruthy();
    expect(screen.getByText(/step 1 of 3/i)).toBeTruthy();
  });

  it("creates the project, then forgets the draft", async () => {
    api.create.mockResolvedValue({ success: true, projectId: "p1" });
    await open();
    await toLastStep();
    writeDraft("user-a", { title: "stale" });
    await click("Create project");
    expect(api.create).toHaveBeenCalledOnce();
    expect(onSuccess).toHaveBeenCalledWith("p1");
    expect(readDraft("user-a")).toBeNull();
  });

  it("keeps everything and says why when the server refuses or cannot be reached", async () => {
    api.create.mockResolvedValueOnce({ success: false, error: "You need an approved membership." });
    await open();
    await toLastStep();
    await click("Create project");
    expect(screen.getByText("You need an approved membership.")).toBeTruthy();
    api.create.mockRejectedValueOnce(new Error("offline"));
    await click("Create project");
    expect(screen.getByText(/something went wrong on our side/i)).toBeTruthy();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("can be kept as a draft project", async () => {
    api.create.mockResolvedValue({ success: true, projectId: "p2" });
    await open();
    await toLastStep();
    await click("Save as draft");
    expect(api.create.mock.calls[0]![0]).toMatchObject({ status: "draft" });
  });
});
