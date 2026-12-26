"use client";

import * as React from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";

export interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
  icon?: LucideIcon;
  /** Accessible name when the label is hidden at small sizes. */
  ariaLabel?: string;
}

interface SegmentedProps<T extends string> {
  value: T;
  onChange: (v: T) => void;
  options: SegmentedOption<T>[];
  /** Describes the group for screen readers. */
  label: string;
  className?: string;
  /** Collapse labels to icons below this breakpoint (keeps aria-label). */
  hideLabelsBelow?: "sm" | "md" | "lg" | "xl";
}

const HIDE = { sm: "hidden sm:inline", md: "hidden md:inline", lg: "hidden lg:inline", xl: "hidden xl:inline" };

/**
 * Segmented control with a sliding thumb. A radiogroup: arrow keys move the selection,
 * only the selected segment is in the tab order.
 */
export function Segmented<T extends string>({ value, onChange, options, label, className, hideLabelsBelow }: SegmentedProps<T>) {
  const uid = React.useId();
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const n = options.length;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(options[next]!.value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("relative inline-flex max-w-full overflow-x-auto rounded-full bg-fill-2 p-1", className)}
    >
      {options.map((o, i) => {
        const active = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={o.ariaLabel}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "relative z-10 flex whitespace-nowrap min-h-[36px] min-w-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors",
              active ? "text-ink" : "text-ink/75 hover:text-ink"
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${uid}`}
                transition={spring.snappy}
                className="seg-thumb absolute inset-0 -z-10 rounded-full bg-surface shadow-[0_1px_3px_rgba(0,0,0,.12),0_0_0_.5px_var(--hairline)]"
              />
            )}
            {Icon && <Icon aria-hidden className="h-4 w-4" strokeWidth={1.75} />}
            <span className={hideLabelsBelow ? HIDE[hideLabelsBelow] : undefined}>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
