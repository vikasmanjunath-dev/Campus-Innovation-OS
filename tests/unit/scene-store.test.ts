import { describe, it, expect, vi, beforeEach } from "vitest";
import { state, subscribe, setAudience, setMask, setMode, setProgress, setLive, setDegrade, setIgnite, focusNode } from "@/lib/scene/store";
import { CONSTELLATION, STORAGE } from "@/lib/scene/score";

let calls = 0;
let off = () => {};
beforeEach(() => {
  off();
  calls = 0;
  off = subscribe(() => calls++);
  localStorage.clear();
  setAudience("student");
  setMode("calm", "loading");
  calls = 0;
});

describe("scene store", () => {
  it("notifies subscribers and stops after unsubscribe", () => {
    setLive(true);
    expect(calls).toBe(1);
    off();
    setLive(false);
    expect(calls).toBe(1);
  });

  it("does not emit when a value is unchanged", () => {
    setAudience("student");
    setLive(false);
    setIgnite(false);
    expect(calls).toBe(0);
  });

  it("switches audience, rebuilds the mask, tags the document and remembers the choice", () => {
    const before = state.mask;
    setAudience("teacher");
    expect(state.audience).toBe("teacher");
    expect(state.mask).not.toBe(before);
    expect(document.documentElement.dataset.audience).toBe("teacher");
    expect(localStorage.getItem(STORAGE.audience)).toBe("teacher");
    expect(calls).toBe(1);
  });

  it("survives storage being unavailable", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("private mode"); });
    expect(() => setAudience("recruiter")).not.toThrow();
    expect(state.audience).toBe("recruiter");
    spy.mockRestore();
  });

  it("rejects a mask of the wrong length", () => {
    const keep = state.mask;
    setMask(new Float32Array(3));
    expect(state.mask).toBe(keep);
    const ok = new Float32Array(CONSTELLATION.count);
    setMask(ok);
    expect(state.mask).toBe(ok);
  });

  it("calm mode switches the scene off and full mode clears a degrade step", () => {
    setLive(true);
    setMode("calm", "user");
    expect(state.live).toBe(false);
    setDegrade({ id: "x" } as never);
    setMode("full", "user");
    expect(state.degrade).toBeNull();
  });

  it("emits on a gate change only, not on every scroll tick", () => {
    setProgress(0.2, 1);
    setProgress(0.3, 1);
    expect(calls).toBe(1);
    expect(state.p).toBe(0.3);
  });

  it("bumps the ignite sequence on each real change and the focus sequence on every call", () => {
    const seq = state.ignite.seq;
    setIgnite(true);
    setIgnite(true);
    expect(state.ignite.seq).toBe(seq + 1);
    const f = state.focus.seq;
    focusNode(4);
    focusNode(4);
    expect(state.focus).toEqual({ id: 4, seq: f + 2 });
  });
});
