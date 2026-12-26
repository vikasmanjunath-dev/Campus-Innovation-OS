// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFlash } from "@/lib/hooks";

describe("useFlash", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("clears the message after its time", () => {
    const { result } = renderHook(() => useFlash(1000));
    act(() => result.current[1]("Saved."));
    act(() => vi.advanceTimersByTime(999));
    expect(result.current[0]).toBe("Saved.");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current[0]).toBeNull();
  });

  it("an earlier timer does not clear a newer message", () => {
    const { result } = renderHook(() => useFlash(1000));
    act(() => result.current[1]("First."));
    act(() => vi.advanceTimersByTime(800));
    act(() => result.current[1]("Second."));
    act(() => vi.advanceTimersByTime(800));
    expect(result.current[0]).toBe("Second.");
  });

  it("keeps a sticky error, even with an older timer pending", () => {
    const { result } = renderHook(() => useFlash(1000));
    act(() => result.current[1]("Saved."));
    act(() => result.current[1]("Could not save.", { sticky: true }));
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current[0]).toBe("Could not save.");
  });
});
