"use client";

import * as React from "react";
import { Check, Send, TriangleAlert, CircleDot } from "lucide-react";
import { CLASS, MILESTONES, STATUS_LABEL, counts, nudgeText, statusOf, teamName, type ProjectStatus } from "@/lib/landing/class-sample";
import { audienceMask } from "@/lib/scene/nodes";
import { CONSTELLATION } from "@/lib/scene/score";
import { focusNode, setMask, useScene } from "@/lib/scene/store";
import { cn } from "@/lib/utils";
import { useAudience } from "./landing-root";
import { SampleBadge } from "./gate-section";

type Filter = "all" | ProjectStatus;
const TONE: Record<ProjectStatus, string> = { "on-track": "text-success-ink", "at-risk": "text-warning-ink", done: "text-link" };
const ICON = { "on-track": CircleDot, "at-risk": TriangleAlert, done: Check } as const;

/** Gate 3. Sample class of 12. Filter, open a timeline, preview a nudge. Nothing is sent. */
export function TeacherDemo() {
  const audience = useAudience();
  const active = useScene((s) => s.gate === 3);
  const [filter, setFilter] = React.useState<Filter>("all");
  const [sel, setSel] = React.useState(1);
  const [nudge, setNudge] = React.useState(false);
  const c = counts();
  const p = CLASS[sel];
  const st = statusOf(p!);
  const shown = CLASS.filter((x) => filter === "all" || statusOf(x) === filter).length;

  // While this gate is in view the 3D class nodes follow the filter; otherwise the audience default returns.
  React.useEffect(() => {
    if (!active) return setMask(audienceMask(audience));
    const m = new Float32Array(CONSTELLATION.count).fill(0.06);
    CLASS.forEach((x) => {
      const s = statusOf(x);
      m[x.id] = filter !== "all" && s !== filter ? 0.05 : s === "at-risk" ? 1 : s === "done" ? 0.45 : 0.7;
    });
    setMask(m);
  }, [active, filter, audience]);

  const filters: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "All", n: CLASS.length },
    { id: "on-track", label: "On track", n: c["on-track"] },
    { id: "at-risk", label: "At risk", n: c["at-risk"] },
    { id: "done", label: "Done", n: c.done },
  ];
  const R = 26;
  const circ = 2 * Math.PI * R;

  return (
    <div className="lp-panel order-2 space-y-5 p-5 sm:p-7 lg:col-start-2 lg:row-start-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SampleBadge>Sample data · 12 projects</SampleBadge>
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={cn("lp-tag min-h-11 rounded-full border px-3.5 transition-colors duration-150", filter === f.id ? "aud-bg border-transparent font-semibold" : "border-[var(--lp-line)] text-[var(--lp-text-2)] hover:text-white")}>
              {f.label} {f.n}
            </button>
          ))}
        </div>
      </div>
      <p role="status" aria-live="polite" className="text-sm text-[var(--lp-text-2)]">
        {shown} of {CLASS.length} projects shown{filter !== "all" ? `: ${STATUS_LABEL[filter].toLowerCase()}` : ""}.
      </p>

      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6" aria-label="Projects">
        {CLASS.map((x) => {
          const s = statusOf(x);
          const Icon = ICON[s];
          const dim = filter !== "all" && s !== filter;
          return (
            <li key={x.id}>
              <button
                type="button"
                aria-pressed={sel === x.id}
                aria-label={`${teamName(x)}, ${x.title}, ${STATUS_LABEL[s]}`}
                onClick={() => { setSel(x.id); setNudge(false); focusNode(x.id); }}
                className={cn("flex min-h-[56px] w-full flex-col items-center justify-center gap-1 rounded-xl border transition-all duration-150", sel === x.id ? "border-[var(--aud)] bg-white/10" : "border-[var(--lp-line)] hover:bg-white/5", dim && "opacity-35")}
              >
                <Icon aria-hidden className={cn("h-4 w-4", TONE[s])} />
                <span className="lp-tag">{String(x.id + 1).padStart(2, "0")}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="rounded-xl border border-[var(--lp-line)] bg-black/30 p-4 sm:p-5">
        <div className="flex items-center gap-4">
          <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label={`${p!.done} of ${MILESTONES.length} milestones signed off`} className="shrink-0">
            <circle cx="32" cy="32" r={R} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="6" />
            <circle cx="32" cy="32" r={R} fill="none" stroke="var(--aud)" strokeWidth="6" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - p!.done / MILESTONES.length)} transform="rotate(-90 32 32)" style={{ transition: "stroke-dashoffset .4s ease-out" }} />
            <text x="32" y="37" textAnchor="middle" fontSize="15" fontWeight="700" fill="currentColor">{p!.done}/{MILESTONES.length}</text>
          </svg>
          <div className="min-w-0">
            <h3 className="break-words font-display text-xl font-bold">{p!.title}</h3>
            <p className="text-sm text-[var(--lp-text-2)]">
              {teamName(p!)} · <span className={cn("font-medium", TONE[st])}>{STATUS_LABEL[st]}</span> · last commit {p!.lastCommitDays} {p!.lastCommitDays === 1 ? "day" : "days"} ago
            </p>
          </div>
        </div>
        <ol className="mt-4 grid grid-cols-5 gap-1.5" aria-label="Milestones">
          {MILESTONES.map((m, i) => {
            const state = i < p!.done ? "Signed off" : i === p!.done ? "Next" : "Not started";
            return (
              <li key={m} className={cn("rounded-xl border px-2 py-2 text-center", i < p!.done ? "border-transparent bg-white/10" : i === p!.done ? "border-[var(--aud)]" : "border-[var(--lp-line)]")}>
                <span className="block text-xs font-medium sm:text-sm">{m}</span>
                <span className="lp-tag mt-1 block text-[10px] text-[var(--lp-text-2)]">{state}</span>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-sm"><span className="font-medium">Blocker: </span><span className="text-[var(--lp-text-2)]">{p!.blocker ?? "None reported."}</span></p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setNudge((n) => !n)} aria-expanded={nudge} aria-controls="nudge-preview" className="aud-bg inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold">
            <Send aria-hidden className="h-4 w-4" /> {nudge ? "Hide nudge" : "Preview nudge"}
          </button>
          <span className="text-xs text-[var(--lp-text-2)]">Preview only. Nothing is sent.</span>
        </div>
        <div id="nudge-preview" hidden={!nudge} className="mt-3 rounded-xl border border-dashed border-[var(--lp-line)] p-3 text-sm text-[var(--lp-text-2)]">
          <p className="lp-tag mb-1.5">Message that would be sent</p>
          {nudgeText(p!)}
        </div>
      </div>
    </div>
  );
}
