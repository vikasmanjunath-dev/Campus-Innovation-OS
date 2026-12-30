// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { downloadText } from "@/lib/download";

async function saved(text: string, type: string) {
  let blob: Blob | undefined;
  URL.createObjectURL = vi.fn((b: Blob) => ((blob = b), "blob:x"));
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  downloadText("f", text, type);
  // jsdom's Blob has no arrayBuffer(); FileReader reads it.
  return new Promise<Uint8Array>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.readAsArrayBuffer(blob!);
  });
}
const BOM = [0xef, 0xbb, 0xbf];

describe("downloading a file", () => {
  it("marks every spreadsheet as UTF-8 exactly once", async () => {
    const plain = await saved("name\nAsha", "text/csv;charset=utf-8");
    expect([...plain.slice(0, 3)]).toEqual(BOM);
    const marked = await saved("\uFEFFname", "text/csv;charset=utf-8");
    expect(marked.length).toBe(7);
  });

  it("leaves other files as they are", async () => {
    expect([...(await saved("{}", "application/json"))]).toEqual([123, 125]);
  });
});
