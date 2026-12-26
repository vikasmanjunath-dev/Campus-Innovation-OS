import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StageTransitionModal } from "@/components/projects/stage-transition-modal";
import { ToastProvider } from "@/components/ui/toast";
import { validateEvidence } from "@/components/ui/file-drop";

const api = vi.hoisted(() => ({ request: vi.fn(), upload: vi.fn(), remove: vi.fn() }));
vi.mock("@/lib/project/actions", () => ({
  requestStageTransitionAction: api.request,
  getStageRequirementsAction: vi.fn(async () => ({})),
}));
vi.mock("@/lib/department/requirements", () => ({ getStageRequirementsAction: vi.fn(async () => ({})) }));
vi.mock("@/lib/evidence-upload", () => ({
  uploadEvidence: api.upload,
  removeEvidence: api.remove,
  evidencePath: (folder: string, name: string) => `evidence/${folder}/${name}`,
}));

const onSuccess = vi.fn();
const pdf = (name = "report.pdf", body = "%PDF-1.7") => new File([body], name, { type: "application/pdf" });

const open = async (stage: "idea" | "launched" = "idea") => {
  const view = render(
    <ToastProvider>
      <StageTransitionModal projectId="11111111-1111-4111-8111-111111111111" currentStage={stage} onSuccess={onSuccess} />
    </ToastProvider>
  );
  await act(async () => {});
  return view;
};
const pick = (file: File) =>
  act(async () => {
    fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [file] } });
  });
const submit = () =>
  act(async () => {
    fireEvent.submit(document.querySelector("form")!);
  });
const describeWork = () =>
  fireEvent.change(screen.getByLabelText(/what you achieved/i), { target: { value: "Built a working prototype and tested it on two pumps." } });

beforeEach(() => {
  api.request.mockReset();
  api.upload.mockReset().mockResolvedValue("user/projects/p/report.pdf");
  api.remove.mockReset().mockResolvedValue(undefined);
  onSuccess.mockClear();
});

describe("evidence files", () => {
  it("refuses empty, oversized and unsupported files", () => {
    expect(validateEvidence(pdf("empty.pdf", ""))).toMatch(/empty/i);
    expect(validateEvidence(new File([new Uint8Array(10 * 1024 * 1024 + 1)], "big.pdf", { type: "application/pdf" }))).toMatch(/10 MB/);
    expect(validateEvidence(new File(["x"], "a.exe", { type: "application/octet-stream" }))).toMatch(/unsupported/i);
    expect(validateEvidence(pdf())).toBeNull();
  });
});

describe("stage change request", () => {
  it("says there is nothing to request at the final stage", async () => {
    await open("launched");
    expect(screen.getByText("Final stage reached")).toBeTruthy();
  });

  it("does not send without evidence", async () => {
    await open();
    describeWork();
    await submit();
    expect(api.request).not.toHaveBeenCalled();
    expect(screen.getByText("Attach a file that shows your work")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/invalid input|undefined/i);
  });

  it("uploads the file and sends the stored path", async () => {
    api.request.mockResolvedValue({ success: true });
    await open();
    describeWork();
    await pick(pdf());
    await submit();
    expect(api.request.mock.calls[0]![0]).toMatchObject({ evidenceStoragePath: "user/projects/p/report.pdf", toStage: "prototype" });
    expect(api.remove).not.toHaveBeenCalled();
    expect(onSuccess).toHaveBeenCalledOnce();
  });

  it("removes the uploaded file and keeps the text when the request is refused", async () => {
    api.request.mockResolvedValue({ success: false, error: "A request is already waiting." });
    await open();
    describeWork();
    await pick(pdf());
    await submit();
    expect(api.remove).toHaveBeenCalledWith(["user/projects/p/report.pdf"]);
    expect(screen.getByText("A request is already waiting.")).toBeTruthy();
    expect((screen.getByLabelText(/what you achieved/i) as HTMLTextAreaElement).value).toContain("working prototype");
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("sends nothing when the upload fails", async () => {
    api.upload.mockRejectedValue(new Error("Upload failed: network"));
    await open();
    describeWork();
    await pick(pdf());
    await submit();
    expect(api.request).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
