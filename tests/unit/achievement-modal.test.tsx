import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AchievementModal } from "@/components/profiles/achievement-modal";
import { ToastProvider } from "@/components/ui/toast";
import { achievementSubmissionSchema } from "@/lib/validation/profile";
import { isoDay } from "@/lib/format";

const api = vi.hoisted(() => ({ submit: vi.fn(), upload: vi.fn(), remove: vi.fn() }));
vi.mock("@/lib/profile/actions", () => ({ submitAchievementAction: api.submit }));
vi.mock("@/lib/evidence-upload", () => ({
  uploadEvidence: api.upload,
  removeEvidence: api.remove,
  evidencePath: (folder: string, name: string) => `evidence/${folder}/${name}`,
}));

const onSuccess = vi.fn();
const pdf = (name: string) => new File(["%PDF"], name, { type: "application/pdf" });
const pick = (index: number, file: File) =>
  act(async () => {
    fireEvent.change(document.querySelectorAll('input[type="file"]')[index]!, { target: { files: [file] } });
  });
const fill = () => {
  render(
    <ToastProvider>
      <AchievementModal onSuccess={onSuccess} />
    </ToastProvider>
  );
  fireEvent.change(screen.getByLabelText(/title/i), { target: { value: "Hackathon finalist" } });
  fireEvent.change(screen.getByLabelText(/description/i), { target: { value: "Built the firmware for a flood sensor." } });
};
const submit = () => act(async () => { fireEvent.submit(document.querySelector("form")!); });

beforeEach(() => {
  Object.values(api).forEach((f) => f.mockReset());
  api.upload.mockImplementation(async (f: File) => `user/achievements/${f.name}`);
  api.remove.mockResolvedValue(undefined);
  api.submit.mockResolvedValue({ success: true });
  onSuccess.mockClear();
});

describe("achievement date", () => {
  const issues = (achievedOn: string) => {
    const r = achievementSubmissionSchema.safeParse({ title: "Title", achievementType: "other", achievedOn, description: "Long enough text" });
    return r.success ? [] : r.error.issues.map((i) => i.message);
  };
  it("must be a real day that has happened", () => {
    expect(issues("2026-02-30")).toContain("Enter a real date as YYYY-MM-DD");
    expect(issues("2999-01-01")).toContain("The achievement date cannot be in the future");
    expect(issues(isoDay(new Date()))).toEqual([]);
    expect(issues("2024-02-29")).toEqual([]);
  });
});

describe("submitting an achievement", () => {
  it("sends every file that was picked", async () => {
    fill();
    await pick(0, pdf("certificate.pdf"));
    await pick(1, pdf("photo.pdf"));
    await submit();
    expect(api.submit.mock.calls[0]![0]).toMatchObject({
      evidenceStoragePath: "user/achievements/certificate.pdf",
      extraEvidence: [{ name: "photo.pdf", path: "user/achievements/photo.pdf" }],
    });
    expect(onSuccess).toHaveBeenCalledOnce();
  });

  it("leaves no stored file behind when a later upload fails", async () => {
    api.upload.mockImplementation(async (f: File) => {
      if (f.name === "two.pdf") throw new Error("Upload failed: network");
      return `user/achievements/${f.name}`;
    });
    fill();
    await pick(0, pdf("main.pdf"));
    await pick(1, pdf("one.pdf"));
    await pick(1, pdf("two.pdf"));
    await pick(1, pdf("three.pdf"));
    await submit();
    expect(api.submit).not.toHaveBeenCalled();
    expect(api.upload.mock.calls.map((c) => c[0].name)).toEqual(["main.pdf", "one.pdf", "two.pdf"]);
    expect(api.remove).toHaveBeenCalledWith(["user/achievements/main.pdf", "user/achievements/one.pdf"]);
    expect(screen.getByText("Upload failed: network")).toBeTruthy();
  });

  it("removes the files when the submission is refused", async () => {
    api.submit.mockResolvedValue({ success: false, error: "Membership not approved." });
    fill();
    await pick(0, pdf("certificate.pdf"));
    await submit();
    expect(api.remove).toHaveBeenCalledWith(["user/achievements/certificate.pdf"]);
    expect(screen.getByText("Membership not approved.")).toBeTruthy();
  });
});
