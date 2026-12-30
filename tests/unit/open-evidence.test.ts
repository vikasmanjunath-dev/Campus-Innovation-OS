// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { openEvidence } from "@/lib/open-evidence";

const sign = vi.hoisted(() => vi.fn());
vi.mock("@/lib/profile/actions", () => ({ getAuthorizedEvidenceSignedUrl: sign }));

const tab = { location: { href: "" }, close: vi.fn(), opener: {} as unknown };

beforeEach(() => {
  tab.location.href = "";
  tab.close.mockReset();
  vi.spyOn(window, "open").mockReturnValue(tab as never);
});

describe("opening an evidence file", () => {
  it("opens the tab before asking for the link, then points it at the file", async () => {
    sign.mockImplementation(async () => {
      expect(window.open).toHaveBeenCalled();
      return { signedUrl: "https://files.example/a.pdf" };
    });
    expect(await openEvidence("f1")).toBeNull();
    expect(tab.location.href).toBe("https://files.example/a.pdf");
    expect(tab.opener).toBeNull();
  });

  it("closes the blank tab and says why when the file cannot be opened", async () => {
    sign.mockResolvedValueOnce({ error: "You do not have access." }).mockRejectedValueOnce(new Error("offline"));
    expect(await openEvidence("f1")).toBe("You do not have access.");
    expect(await openEvidence("f1")).toBe("Could not open the file.");
    expect(tab.close).toHaveBeenCalledTimes(2);
  });
});
