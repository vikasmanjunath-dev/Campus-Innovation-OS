import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider, useTheme } from "@/components/theme/theme-provider";

function Probe() {
  const { theme, resolved, setTheme } = useTheme();
  return <button onClick={() => setTheme("dark")}>{`${theme}/${resolved}`}</button>;
}

const mount = () => render(<ThemeProvider><Probe /></ThemeProvider>);

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("theme provider", () => {
  it("applies and remembers a chosen theme", () => {
    mount();
    act(() => screen.getByRole("button").click());
    expect(screen.getByRole("button")).toHaveTextContent("dark/dark");
    expect(document.documentElement).toHaveClass("dark");
    expect(Object.values({ ...localStorage })).toContain("dark");
  });

  it("still switches when the browser blocks storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    mount();
    act(() => screen.getByRole("button").click());
    expect(document.documentElement).toHaveClass("dark");
  });
});
