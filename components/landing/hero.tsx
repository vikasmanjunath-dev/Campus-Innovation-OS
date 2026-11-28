"use client";

import * as React from "react";
import { AUDIENCES, AUDIENCE_META, type Audience } from "@/lib/scene/score";
import { NODES } from "@/lib/scene/nodes";
import { CONSTELLATION } from "@/lib/scene/score";
import { counts } from "@/lib/landing/class-sample";
import { HERO_NOTE, AUDIENCE_CARDS } from "@/lib/landing-content";
import { setAudience, setMode } from "@/lib/scene/store";
import { cn } from "@/lib/utils";
import { useAudience } from "./landing-root";
import { SampleBadge } from "./gate-section";

/** Real links (?for=) so the switch works with JS off. With JS it is instant and rewrites the URL in place. */
export function switchTo(a: Audience, e?: React.MouseEvent) {
  e?.preventDefault();
  setAudience(a);
  const u = new URL(window.location.href);
  u.searchParams.set("for", a);
  window.history.replaceState(null, "", u);
}

function AudienceSwitch() {
  const aud = useAudience();
  return (
    <nav aria-label="Choose your view" className="inline-flex rounded-full border border-[var(--lp-line)] bg-black/40 p-1 backdrop-blur-md">
      {AUDIENCES.map((a) => (
        <a
          key={a}
          href={`?for=${a}`}
          onClick={(e) => switchTo(a, e)}
          aria-current={aud === a ? "true" : undefined}
          className={cn("flex min-h-11 min-w-[88px] items-center justify-center rounded-full px-4 text-sm font-medium transition-colors duration-150", aud === a ? "aud-bg font-semibold" : "text-[var(--lp-text-2)] hover:text-white")}
        >
          {AUDIENCE_META[a].label}
        </a>
      ))}
    </nav>
  );
}

function PreviewCard({ aud }: { aud: Audience }) {
  const c = counts();
  const pool = NODES.filter((n) => n.i !== CONSTELLATION.igniteIndex);
  const v = pool.filter((n) => n.evidence === "verified").length;
  const m = pool.filter((n) => n.evidence === "mentor").length;
  const rows: Record<Audience, [string, string][]> = {
    student: [["Repo linked", "missing"], ["Problem stated", "missing"], ["Tests mentioned", "missing"], ["Demo available", "missing"]],
    teacher: [["On track", String(c["on-track"])], ["At risk", String(c["at-risk"])], ["Done", String(c.done)]],
    recruiter: [["Verified", String(v)], ["Mentor-reviewed", String(m)], ["Self-reported", String(pool.length - v - m)]],
  };
  const title = { student: "Evidence checklist", teacher: "Your sample class", recruiter: "Sample builders" }[aud];
  return (
    <div key={aud} className="lp-panel lp-swap w-full max-w-sm p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        <SampleBadge>Sample data</SampleBadge>
      </div>
      <dl className="mt-4 divide-y divide-[var(--lp-line)]">
        {rows[aud].map(([k, val]) => (
          <div key={k} className="flex items-center justify-between py-2.5 text-sm">
            <dt className="text-[var(--lp-text-2)]">{k}</dt>
            <dd className="font-mono font-semibold">{val}</dd>
          </div>
        ))}
      </dl>
      <a href={`#gate-${AUDIENCE_META[aud].demoGate}`} className="mt-4 flex min-h-11 items-center text-sm font-medium aud-text underline-offset-4 hover:underline">
        {AUDIENCE_META[aud].demoLabel}
      </a>
    </div>
  );
}

export function Hero() {
  const aud = useAudience();
  const m = AUDIENCE_META[aud];
  return (
    <section id="intro-hero" aria-labelledby="hero-title" className="relative flex min-h-[calc(100svh-52px)] items-center">
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#04060b]/85 via-[#04060b]/45 to-transparent" aria-hidden />
      <div className="mx-auto grid w-full max-w-[1240px] items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <AudienceSwitch />
            <a href="#gate-1" onClick={() => setMode("calm", "user", true)} className="flex min-h-11 items-center text-sm text-[var(--lp-text-2)] underline underline-offset-4 hover:text-white">
              Skip the 3D
            </a>
          </div>
          <p className="lp-tag mt-8 text-[var(--lp-text-2)]">{HERO_NOTE}</p>
          <h1 key={`h-${aud}`} id="hero-title" className="lp-swap mt-4 max-w-3xl text-balance font-display text-[clamp(40px,6.4vw,84px)] font-bold leading-[1.02] tracking-[-0.03em]">
            {m.h1}
          </h1>
          <p key={`s-${aud}`} className="lp-swap mt-5 max-w-xl text-lg text-[var(--lp-text-2)] sm:text-xl">
            {m.sub}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a key={`c-${aud}`} href={m.cta.href} className="aud-bg lp-swap inline-flex min-h-12 items-center rounded-full px-7 text-base font-semibold transition-transform duration-150 hover:scale-[1.02]">
              {m.cta.label}
            </a>
            <a href={`#gate-${m.demoGate}`} className="inline-flex min-h-12 items-center rounded-full border border-[var(--lp-line)] px-6 text-base font-medium hover:bg-white/5">
              {m.demoLabel}
            </a>
          </div>
        </div>
        <div className="flex lg:justify-end">
          <PreviewCard aud={aud} />
        </div>
      </div>
    </section>
  );
}

export function AudienceCards() {
  const aud = useAudience();
  return (
    <section id="audiences" aria-labelledby="aud-title" className="relative pb-24 pt-4">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <h2 id="aud-title" className="font-display text-[clamp(26px,3.4vw,40px)] font-bold tracking-[-0.02em]">One project, three views.</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {AUDIENCES.map((a) => (
            <li key={a} className={cn("lp-panel flex flex-col p-6 transition-colors duration-150", aud === a && "border-[var(--aud)]")}>
              <h3 className="font-display text-xl font-bold">{AUDIENCE_META[a].label}</h3>
              <p className="mt-2 text-[var(--lp-text-2)]">{AUDIENCE_CARDS[a].blurb}</p>
              <p className="mt-2 text-sm font-medium">{AUDIENCE_CARDS[a].promise}</p>
              <div className="mt-auto flex flex-wrap gap-x-4 pt-4">
                <a href={`?for=${a}`} onClick={(e) => switchTo(a, e)} aria-current={aud === a ? "true" : undefined} className="flex min-h-11 items-center text-sm font-medium aud-text underline-offset-4 hover:underline">
                  {aud === a ? "Showing this view" : `Show the ${AUDIENCE_META[a].label.toLowerCase()} view`}
                </a>
                <a href={`#gate-${AUDIENCE_META[a].demoGate}`} className="flex min-h-11 items-center text-sm text-[var(--lp-text-2)] underline-offset-4 hover:text-white hover:underline">Open the demo</a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
