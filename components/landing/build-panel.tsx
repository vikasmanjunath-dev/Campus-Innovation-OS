"use client";

import * as React from "react";
import { GitCommitHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { SampleBadge } from "./gate-section";
import { useInView } from "./use-in-view";

const CI = {
  passing: { label: "CI passing", effect: "Verified becomes possible once a checker reads this result. That checker is not built yet." },
  failing: { label: "CI failing", effect: "The project stays Self-reported or Mentor-reviewed. The student sees which check failed." },
  none: { label: "No CI set up", effect: "The project stays Self-reported. A mentor can still review it by hand." },
} as const;
type CiState = keyof typeof CI;

const COMMITS = [
  ["Add asset model", "3 days ago"],
  ["Scan barcode on mobile", "2 days ago"],
  ["Fix duplicate check-in", "1 day ago"],
  ["Add loan history page", "6 hours ago"],
];

/** Gate 2. Concept preview of repo + CI states. Sample data: the app does not read GitHub yet. */
export function BuildPanel() {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const [ci, setCi] = React.useState<CiState>("passing");
  return (
    <div ref={ref} className={cn("lp-panel order-2 space-y-5 p-5 sm:p-7 lg:col-start-2 lg:row-start-2", on && "is-in")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SampleBadge>Sample data · concept preview</SampleBadge>
        <p className="font-mono text-sm text-[var(--lp-text-2)]">sample-org/lab-asset-tracker</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-[1fr_1.1fr]">
        <svg viewBox="0 0 220 150" role="img" aria-label="A commit branch with three side branches" className="lp-branch w-full max-w-[260px] text-[var(--aud)]">
          <path pathLength={1} d="M10 130 C60 120 80 70 120 60 S190 20 210 14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path pathLength={1} d="M45 118 C60 130 80 132 100 126" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".7" />
          <path pathLength={1} d="M95 68 C110 40 130 40 150 46" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".7" />
          <path pathLength={1} d="M150 40 C165 56 185 58 205 50" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".7" />
        </svg>
        <ol className="space-y-2" aria-label="Recent commits">
          {COMMITS.map(([msg, when], i) => (
            <li key={msg} className="lp-in flex items-start gap-2.5 text-sm" style={{ ["--i" as string]: i + 1 }}>
              <GitCommitHorizontal aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--aud)]" />
              <span><span className="font-medium">{msg}</span> <span className="text-[var(--lp-text-2)]">· {when}</span></span>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <p id="ci-label" className="text-sm font-medium">Repo and CI state</p>
        <div role="group" aria-labelledby="ci-label" className="mt-1.5 flex flex-wrap gap-2">
          <span className="lp-tag inline-flex min-h-11 items-center rounded-full border border-[var(--lp-line)] px-3.5 text-[var(--lp-text-2)]">Repo linked</span>
          {(Object.keys(CI) as CiState[]).map((k) => (
            <button key={k} type="button" aria-pressed={ci === k} onClick={() => setCi(k)} className={cn("lp-tag min-h-11 rounded-full border px-3.5 transition-colors duration-150", ci === k ? "aud-bg border-transparent font-semibold" : "border-[var(--lp-line)] text-[var(--lp-text-2)] hover:text-white")}>
              {CI[k].label}
            </button>
          ))}
        </div>
        <p role="status" aria-live="polite" className="mt-3 text-sm text-[var(--lp-text-2)]">{CI[ci].effect}</p>
      </div>
    </div>
  );
}
