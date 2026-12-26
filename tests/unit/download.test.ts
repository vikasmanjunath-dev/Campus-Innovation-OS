import { describe, it, expect, vi, afterEach } from "vitest";
import { downloadText } from "@/lib/download";

afterEach(() => vi.restoreAllMocks());

describe("downloadText", () => {
  it("saves the text under the given name and releases the object URL", () => {
    const create = vi.fn(() => "blob:test");
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe("report.csv");
      expect(this.href).toContain("blob:test");
    });
    downloadText("report.csv", "a,b", "text/csv");
    expect(create).toHaveBeenCalledTimes(1);
    const blob = (create.mock.calls[0] as unknown as [Blob])[0];
    expect(blob.type).toBe("text/csv");
    expect(click).toHaveBeenCalledTimes(1);
    expect(revoke).toHaveBeenCalledWith("blob:test");
  });
});
