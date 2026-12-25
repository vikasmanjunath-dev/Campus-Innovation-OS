"use client";

import * as React from "react";
import { Check, Circle, Lock } from "lucide-react";
import { CHECKS, EMPTY_INPUT, STACK_CHIPS, evidenceOf, summary, urlError, type StudentInput } from "@/lib/landing/student-evidence";
import { setIgnite } from "@/lib/scene/store";
import { cn } from "@/lib/utils";
import { FIELD, SampleBadge } from "./gate-section";

/** Gate 1. Client-only, instant. Typing builds the card, ignites a node, and updates the checklist. */
export function StudentDemo() {
  const [v, setV] = React.useState<StudentInput>(EMPTY_INPUT);
  const [touched, setTouched] = React.useState<{ repo: boolean; demo: boolean }>({ repo: false, demo: false });
  const [announce, setAnnounce] = React.useState("");
  const set = <K extends keyof StudentInput>(k: K, val: StudentInput[K]) => setV((p) => ({ ...p, [k]: val }));
  const ev = evidenceOf(v);

  React.useEffect(() => {
    setIgnite(v.title.trim().length >= 3);
  }, [v.title]);
  React.useEffect(() => () => setIgnite(false), []);
  // Debounced so a screen reader hears the result once, not on every keystroke.
  React.useEffect(() => {
    const t = setTimeout(() => setAnnounce(v === EMPTY_INPUT ? "" : summary(v)), 700);
    return () => clearTimeout(t);
  }, [v]);

  const repoErr = touched.repo ? urlError("repo", v.repo) : null;
  const demoErr = touched.demo ? urlError("demo", v.demo) : null;
  const toggle = (s: string) => set("stacks", v.stacks.includes(s) ? v.stacks.filter((x) => x !== s) : [...v.stacks, s]);

  return (
    <div className="contents">
      <aside aria-label="Live project card" className="order-3 lg:order-none lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-end">
        <div className="lp-panel p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <SampleBadge>Sample data</SampleBadge>
            <span className="lp-tag rounded-full border border-[var(--lp-line)] px-2.5 py-1.5 text-[var(--lp-text-2)]">Self-reported</span>
          </div>
          <h3 className="mt-4 break-words font-display text-2xl font-bold leading-tight">{v.title.trim() || <span className="text-[var(--lp-text-2)]">Your project title</span>}</h3>
          <p className="mt-2 min-h-[3rem] break-words text-[var(--lp-text-2)]">{v.problem.trim() || "One sentence on the problem you solve."}</p>
          {v.stacks.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Stack">
              {v.stacks.map((s) => (
                <li key={s} className="lp-tag rounded-full bg-white/10 px-2.5 py-1.5">
                  {s}
                </li>
              ))}
            </ul>
          )}
          <ul className="mt-5 space-y-2" aria-label="Evidence checklist">
            {CHECKS.map((c) => (
              <li key={c.id} className="flex items-start gap-2.5 text-sm">
                {ev[c.id] ? <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-success-ink" /> : <Circle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lp-text-2)]" />}
                <span>
                  <span className={cn("font-medium", !ev[c.id] && "text-[var(--lp-text-2)]")}>{c.label}</span>
                  <span className="text-[var(--lp-text-2)]"> · {ev[c.id] ? "present" : `missing. ${c.missing}`}</span>
                </span>
              </li>
            ))}
          </ul>
          <ul className="mt-5 space-y-1.5 border-t border-[var(--lp-line)] pt-4 text-xs text-[var(--lp-text-2)]" aria-label="Locked evidence levels">
            <li className="flex items-center gap-2"><Lock aria-hidden className="h-3.5 w-3.5" /> Mentor-reviewed needs a faculty sign-off.</li>
            <li className="flex items-center gap-2"><Lock aria-hidden className="h-3.5 w-3.5" /> Verified needs a repo and CI check. Not built yet.</li>
          </ul>
        </div>
      </aside>

      <form
        className="lp-panel order-2 space-y-4 p-5 sm:p-7 lg:order-none lg:col-start-2 lg:row-start-2"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Tell us about your project"
        noValidate
      >
        <div>
          <label htmlFor="sd-title" className="text-sm font-medium">Project title</label>
          <input id="sd-title" className={cn(FIELD, "mt-1.5")} maxLength={60} autoComplete="off" placeholder="Smart attendance by QR" value={v.title} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div>
          <label htmlFor="sd-problem" className="text-sm font-medium">The problem, in one sentence</label>
          <textarea id="sd-problem" rows={2} maxLength={160} className={cn(FIELD, "mt-1.5 py-2.5")} aria-describedby="sd-problem-hint" placeholder="Roll calls waste ten minutes of every lecture." value={v.problem} onChange={(e) => set("problem", e.target.value)} />
          <p id="sd-problem-hint" className="mt-1 text-xs text-[var(--lp-text-2)]">{v.problem.length}/160. Mention your tests here if you have them.</p>
        </div>
        <fieldset>
          <legend className="text-sm font-medium">Stack</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {STACK_CHIPS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={v.stacks.includes(s)}
                onClick={() => toggle(s)}
                className={cn("lp-tag min-h-11 rounded-full border px-3.5 transition-colors duration-150", v.stacks.includes(s) ? "aud-bg border-transparent font-semibold" : "border-[var(--lp-line)] text-[var(--lp-text-2)] hover:text-white")}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sd-repo" className="text-sm font-medium">Repo URL</label>
            <input maxLength={200} id="sd-repo" inputMode="url" autoComplete="off" spellCheck={false} className={cn(FIELD, "mt-1.5", repoErr && "border-danger-ink")} aria-invalid={!!repoErr} aria-describedby={repoErr ? "sd-repo-err" : undefined} placeholder="https://github.com/you/project" value={v.repo} onChange={(e) => set("repo", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, repo: true }))} />
            {repoErr && <p id="sd-repo-err" className="mt-1 text-xs text-danger-ink">{repoErr}</p>}
          </div>
          <div>
            <label htmlFor="sd-demo" className="text-sm font-medium">Demo URL</label>
            <input maxLength={200} id="sd-demo" inputMode="url" autoComplete="off" spellCheck={false} className={cn(FIELD, "mt-1.5", demoErr && "border-danger-ink")} aria-invalid={!!demoErr} aria-describedby={demoErr ? "sd-demo-err" : undefined} placeholder="https://your-demo.example.com" value={v.demo} onChange={(e) => set("demo", e.target.value)} onBlur={() => setTouched((t) => ({ ...t, demo: true }))} />
            {demoErr && <p id="sd-demo-err" className="mt-1 text-xs text-danger-ink">{demoErr}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--lp-text-2)]">Nothing leaves this page. A new node lights up in the 3D view as you type a title.</p>
          <button type="button" onClick={() => { setV(EMPTY_INPUT); setTouched({ repo: false, demo: false }); }} className="min-h-11 rounded-full px-4 text-sm text-[var(--lp-text-2)] underline-offset-4 hover:text-white hover:underline">
            Clear
          </button>
        </div>
        <p role="status" aria-live="polite" className="sr-only">{announce}</p>
      </form>
    </div>
  );
}
