"use client";

import * as React from "react";
import { useMounted } from "@/lib/hooks";

export type Theme = "light" | "dark" | "system";
const STORAGE_KEY = "cios-theme";

interface ThemeContextValue {
  theme: Theme;
  resolved: "light" | "dark";
  setTheme: (t: Theme) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function systemPrefersDark() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function apply(resolved: "light" | "dark") {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
  document.querySelector('meta[name="theme-color"]:not([media])')?.setAttribute("content", resolved === "dark" ? "#000000" : "#FBFBFD");
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState<Theme>("system");
  const [resolved, setResolved] = React.useState<"light" | "dark">("light");

  // Hydrate from storage (the inline no-flash script already set the class).
  const mounted = useMounted();
  const [hydrated, setHydrated] = React.useState(false);
  if (mounted && !hydrated) {
    setHydrated(true);
    let stored: Theme = "system";
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v === "light" || v === "dark" || v === "system") stored = v;
    } catch {
      /* storage blocked */
    }
    setThemeState(stored);
    setResolved(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }

  // Follow OS changes while in "system".
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (theme !== "system") return;
      const next = mq.matches ? "dark" : "light";
      apply(next);
      setResolved(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  // Pause the mesh drift when the tab is hidden.
  React.useEffect(() => {
    const onVis = () => document.documentElement.setAttribute("data-hidden", String(document.hidden));
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const setTheme = React.useCallback((t: Theme) => {
    setThemeState(t);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {
      /* storage blocked */
    }
    const next = t === "system" ? (systemPrefersDark() ? "dark" : "light") : t;
    apply(next);
    setResolved(next);
  }, []);

  const value = React.useMemo(() => ({ theme, resolved, setTheme }), [theme, resolved, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

/** Runs before first paint so there is never a flash of the wrong theme. */
export const themeInitScript = `(function(){try{var k='${STORAGE_KEY}',t=localStorage.getItem(k)||'system',d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches),r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;
