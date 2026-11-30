import * as React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useLoad, useMounted } from "@/lib/hooks";

describe("page hooks", () => {
  it("useMounted is true on the client", () => {
    expect(renderHook(() => useMounted()).result.current).toBe(true);
  });

  it("useLoad runs once per loader and again when it changes", async () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ load }) => useLoad(load), { initialProps: { load: first } });
    await waitFor(() => expect(first).toHaveBeenCalledTimes(1));
    rerender({ load: first });
    rerender({ load: second });
    await waitFor(() => expect(second).toHaveBeenCalledTimes(1));
    expect(first).toHaveBeenCalledTimes(1);
  });

  it("useLoad hands a rejected load to the error screen", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const load = () => Promise.reject(new Error("Could not load your data."));
    const seen = vi.fn();
    class Boundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
      state = { failed: false };
      static getDerivedStateFromError(error: Error) {
        seen(error.message);
        return { failed: true };
      }
      render() {
        return this.state.failed ? null : this.props.children;
      }
    }
    renderHook(() => useLoad(load), { wrapper: Boundary });
    await waitFor(() => expect(seen).toHaveBeenCalledWith("Could not load your data."));
  });
});
