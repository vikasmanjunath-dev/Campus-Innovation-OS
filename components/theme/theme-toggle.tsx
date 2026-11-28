"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Segmented } from "@/components/ui/segmented";
import { useTheme, type Theme } from "./theme-provider";

const OPTIONS = [
  { value: "light" as const, label: "Light", icon: Sun, ariaLabel: "Light theme" },
  { value: "system" as const, label: "System", icon: Monitor, ariaLabel: "System theme" },
  { value: "dark" as const, label: "Dark", icon: Moon, ariaLabel: "Dark theme" },
];

/** Full 3-way control (settings). */
export function ThemeSegmented({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  return <Segmented<Theme> label="Colour theme" value={theme} onChange={setTheme} options={OPTIONS} className={className} />;
}

/** Compact one-tap toggle for chrome (cycles light → dark). */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolved, setTheme } = useTheme();
  const next = resolved === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      className={
        "flex h-11 w-11 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-fill-2 hover:text-ink " + (className ?? "")
      }
    >
      {resolved === "dark" ? <Sun aria-hidden className="h-5 w-5" strokeWidth={1.75} /> : <Moon aria-hidden className="h-5 w-5" strokeWidth={1.75} />}
    </button>
  );
}
