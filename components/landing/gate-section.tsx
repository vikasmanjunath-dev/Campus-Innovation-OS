import * as React from "react";
import { GATE_COPY } from "@/lib/landing-content";

/** One gate: copy on the right, the 3D gate in the open left column. Demos drop their panels in as grid items. */
export function GateSection({ n, children }: { n: 1 | 2 | 3 | 4 | 5; children: React.ReactNode }) {
  const c = GATE_COPY[n - 1];
  return (
    <section id={`gate-${n}`} aria-labelledby={`gate-${n}-title`} tabIndex={-1} className="relative scroll-mt-14 outline-none">
      <div className="mx-auto grid min-h-svh max-w-[1240px] content-center gap-x-10 gap-y-6 px-5 py-20 sm:px-8 lg:grid-cols-[5fr_7fr] lg:py-24">
        <header className="order-1 lg:col-start-2 lg:row-start-1">
          <p className="lp-tag aud-text">{c!.eyebrow}</p>
          <h2 id={`gate-${n}-title`} className="mt-3 text-balance font-display text-[clamp(30px,4.2vw,52px)] font-bold leading-[1.06] tracking-[-0.02em]">
            {c!.title}
          </h2>
          <p className="mt-3 max-w-xl text-lg text-[var(--lp-text-2)]">{c!.text}</p>
          <p className="mt-3 max-w-xl rounded-lg bg-[var(--lp-fill,rgba(127,127,127,.12))] px-3 py-2 text-sm text-[var(--lp-text-2)]">
            <span className="font-semibold text-[var(--lp-text)]">Limit. </span>
            {c!.limit}
          </p>
        </header>
        {children}
      </div>
    </section>
  );
}

export function SampleBadge({ children = "Sample data" }: { children?: React.ReactNode }) {
  return <span className="lp-sample">{children}</span>;
}

export const FIELD =
  "min-h-11 w-full rounded-xl border border-[var(--lp-line)] bg-black/40 px-3.5 text-base text-[var(--lp-text)] placeholder:text-[#8791a5] focus-visible:border-[var(--aud)]";
