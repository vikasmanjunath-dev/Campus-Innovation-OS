import { describe, it, expect } from "vitest";
import { readCapped } from "@/lib/read-capped";

const post = (body: BodyInit | null, headers: Record<string, string> = {}) =>
  new Request("http://localhost/x", { method: "POST", body, headers });

describe("readCapped", () => {
  it("returns the whole body when it is within the limit", async () => {
    expect(await readCapped(post("hello"), 10)).toBe("hello");
  });

  it("accepts a body exactly at the limit", async () => {
    expect(await readCapped(post("12345"), 5)).toBe("12345");
  });

  it("returns null when the body is one byte over", async () => {
    expect(await readCapped(post("123456"), 5)).toBeNull();
  });

  it("refuses early from the declared content-length without reading", async () => {
    const req = post("tiny", { "content-length": "9999" });
    expect(await readCapped(req, 100)).toBeNull();
    expect(req.bodyUsed).toBe(false);
  });

  it("returns an empty string when there is no body", async () => {
    expect(await readCapped(new Request("http://localhost/x"), 10)).toBe("");
  });

  it("counts bytes, not characters, for multi-byte text", async () => {
    expect(await readCapped(post("ééé"), 5)).toBeNull();
    expect(await readCapped(post("ééé"), 6)).toBe("ééé");
  });
});
