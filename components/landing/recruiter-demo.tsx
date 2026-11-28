"use client";

import * as React from "react";
import { Check, ShieldCheck } from "lucide-react";
import { DEFAULT_FILTER, NODES, STACKS, YEARS, audienceMask, matches, shortlist, type RecruiterFilter } from "@/lib/scene/nodes";
import { CONSTELLATION, EVIDENCE_ORDER, STATUS, type EvidenceLevel } from "@/lib/scene/score";
import { setMask, useScene } from "@/lib/scene/store";
import { cn } from "@/lib/utils";
import { useAudience } from "./landing-root";
import { FIELD, SampleBadge } from "./gate-section";

const LEVELS: { id: EvidenceLevel; label: string }[] = [
  { id: "self", label: "Any evidence" },
  { id: "mentor", label: "Mentor-reviewed or better" },
  { id: "verified", label: "Verified only" },
];
const CLAIMS: Record<EvidenceLevel, string[]> = {
  verified: ["Repo and CI result checked", "Mentor signed off the milestones"],
  mentor: ["Mentor signed off the milestones", "Repo link not independently checked"],
  self: ["Self-reported. Nobody has checked this yet"],
};

/** Gate 5. Filter sample builders. Matching nodes light in 3D; the dot grid mirrors it for Calm mode. */
export function RecruiterDemo() {
  const audience = useAudience();
  const active = useScene((s) => s.gate === 5);
  const [f, setF] = React.useState<RecruiterFilter>(DEFAULT_FILTER);
  const [asked, setAsked] = React.useState<number | null>(null);
  const pool = React.useMemo(() => NODES.filter((n) => n.i !== CONSTELLATION.igniteIndex), []);
  const hits = pool.filter((n) => matches(n, f));
  const list = React.useMemo(() => shortlist(f, 5), [f]);

  React.useEffect(() => {
    if (!active) return setMask(audienceMask(audience));
    const m = new Float32Array(CONSTELLATION.count).fill(0.05);
    pool.forEach((n) => (m[n.i] = matches(n, f) ? 1 : 0.04));
    setMask(m);
  }, [active, f, audience, pool]);

  const set = <K extends keyof RecruiterFilter>(k: K, v: RecruiterFilter[K]) => { setF((p) => ({ ...p, [k]: v })); setAsked(null); };

  return (
    <div className="lp-panel order-2 space-y-5 p-5 sm:p-7 lg:col-start-2 lg:row-start-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SampleBadge>Sample data · {pool.length} builders</SampleBadge>
        <button type="button" onClick={() => { setF(DEFAULT_FILTER); setAsked(null); }} className="min-h-11 rounded-full px-4 text-sm text-[var(--lp-text-2)] underline-offset-4 hover:text-white hover:underline">Reset filters</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="rd-stack" className="text-sm font-medium">Stack</label>
          <select id="rd-stack" className={cn(FIELD, "mt-1.5")} value={f.stack} onChange={(e) => set("stack", e.target.value as RecruiterFilter["stack"])}>
            <option value="any">Any stack</option>
            {STACKS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="rd-year" className="text-sm font-medium">College year</label>
          <select id="rd-year" className={cn(FIELD, "mt-1.5")} value={String(f.year)} onChange={(e) => set("year", e.target.value === "any" ? "any" : (Number(e.target.value) as RecruiterFilter["year"]))}>
            <option value="any">Any year</option>
            {YEARS.map((y) => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </div>
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Evidence level</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <button key={l.id} type="button" aria-pressed={f.minEvidence === l.id} onClick={() => set("minEvidence", l.id)} className={cn("lp-tag min-h-11 rounded-full border px-3.5 transition-colors duration-150", f.minEvidence === l.id ? "aud-bg border-transparent font-semibold" : "border-[var(--lp-line)] text-[var(--lp-text-2)] hover:text-white")}>
              {l.label}
            </button>
          ))}
        </div>
      </fieldset>

      <p role="status" aria-live="polite" className="text-sm font-medium">
        {hits.length} of {pool.length} sample builders match.
      </p>
      <div aria-hidden className="grid gap-[3px]" style={{ gridTemplateColumns: "repeat(30, minmax(0, 1fr))" }}>
        {pool.map((n) => (
          <span key={n.i} className="aspect-square rounded-[2px] transition-colors duration-200" style={{ background: matches(n, f) ? STATUS[n.evidence].hex : "rgba(255,255,255,.08)" }} />
        ))}
      </div>

      <div>
        <h3 className="text-sm font-semibold">Shortlist · verified claims first</h3>
        {list.length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-[var(--lp-line)] p-4 text-sm text-[var(--lp-text-2)]">No sample builders match. Widen the year or the evidence level.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {list.map((n) => (
              <li key={n.i} className="rounded-2xl border border-[var(--lp-line)] bg-black/30 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">Builder {n.tag} <span className="font-normal text-[var(--lp-text-2)]">· Year {n.year} · {n.stacks.join(", ")}</span></p>
                  <span className="lp-tag inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5" style={{ borderColor: STATUS[n.evidence].hex, color: n.evidence === "self" ? "#A9B3C6" : STATUS[n.evidence].hex }}>
                    {n.evidence === "verified" ? <ShieldCheck aria-hidden className="h-3 w-3" /> : n.evidence === "mentor" ? <Check aria-hidden className="h-3 w-3" /> : null}
                    {STATUS[n.evidence].label}
                  </span>
                </div>
                <ul className="mt-1.5 text-sm text-[var(--lp-text-2)]">{CLAIMS[n.evidence].map((c) => <li key={c}>{c}</li>)}</ul>
                <button type="button" onClick={() => setAsked(asked === n.i ? null : n.i)} aria-expanded={asked === n.i} className="mt-2 min-h-11 rounded-full border border-[var(--lp-line)] px-4 text-sm hover:bg-white/5">
                  Ask to connect
                </button>
                {asked === n.i && <p className="mt-1.5 text-sm text-[var(--lp-text-2)]">Sample only. A real request goes to the student, who can say no.</p>}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-sm text-[var(--lp-text-2)]"><span className="font-semibold text-[var(--lp-text)]">Contact only after the student opts in.</span> Evidence order: {EVIDENCE_ORDER.slice().reverse().map((e) => STATUS[e].label).join(" > ")}.</p>
      </div>
    </div>
  );
}
