"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { STATUS } from "@/lib/scene/score";
import { cn } from "@/lib/utils";
import { SampleBadge } from "./gate-section";
import { useInView } from "./use-in-view";

const ROWS = [
  { what: "Demo link", detail: "A page anyone can open and try.", level: "self" as const, note: "Student stated it" },
  { what: "README", detail: "Setup steps, screenshots, the problem.", level: "mentor" as const, note: "Mentor read it" },
  { what: "Tests", detail: "42 passing in the last CI run (sample).", level: "verified" as const, note: "Checker read the CI result" },
];

/** Gate 4. Evidence tags light up one by one as the panel scrolls into view. */
export function ShipPanel() {
  const [ref, on, setOn] = useInView<HTMLDivElement>(0.35);
  return (
    <div ref={ref} className={cn("lp-panel order-2 space-y-5 p-5 sm:p-7 lg:col-start-2 lg:row-start-2", on && "is-in")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SampleBadge>Sample data</SampleBadge>
        <button type="button" onClick={() => { setOn(false); requestAnimationFrame(() => requestAnimationFrame(() => setOn(true))); }} className="min-h-11 rounded-full px-4 text-sm text-[var(--lp-text-2)] underline-offset-4 hover:text-white hover:underline">Replay</button>
      </div>
      <h3 className="font-display text-xl font-bold">Lab asset tracker · ready to ship</h3>
      <ul className="space-y-2.5">
        {ROWS.map((r, i) => (
          <li key={r.what} className="lp-in flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--lp-line)] bg-black/30 p-4" style={{ ["--i" as string]: i + 1 }}>
            <div>
              <p className="font-medium">{r.what}</p>
              <p className="text-sm text-[var(--lp-text-2)]">{r.detail}</p>
            </div>
            <div className="text-right">
              <span className="lp-tag inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5" style={{ borderColor: STATUS[r.level].hex, color: r.level === "self" ? "#A9B3C6" : STATUS[r.level].hex }}>
                {r.level !== "self" && <Check aria-hidden className="h-3 w-3" />} {STATUS[r.level].label}
              </span>
              <p className="mt-1 text-xs text-[var(--lp-text-2)]">{r.note}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-sm text-[var(--lp-text-2)]">Each tag says who checked what. A tag never says the code is good.</p>
    </div>
  );
}
