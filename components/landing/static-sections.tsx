import * as React from "react";
import { CLAIMS, FAQ, NOT_PROVEN, PRIVACY, VERIFICATION, EVIDENCE_TAGS } from "@/lib/landing-content";
import { STATUS } from "@/lib/scene/score";
import { cn } from "@/lib/utils";

/** Static fallbacks below the dive. Server-rendered, readable with no JS, themed by the site's light/dark setting. */
function Block({ id, title, lead, children, tinted }: { id: string; title: string; lead?: string; children: React.ReactNode; tinted?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-14 py-[72px] lg:py-28", tinted ? "bg-fill" : "bg-canvas")}>
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8 xl:px-0">
        <h2 id={`${id}-title`} className="max-w-2xl text-balance font-display text-[clamp(30px,4.4vw,50px)] font-bold leading-[1.07] tracking-[-0.025em] text-ink">{title}</h2>
        {lead && <p className="mt-3 max-w-2xl text-lg text-ink-2">{lead}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

export function Verification() {
  return (
    <Block id="verification" title={VERIFICATION.title} lead={VERIFICATION.lead} tinted>
      <p className="max-w-2xl rounded-lg bg-fill px-4 py-3 text-lg font-medium text-ink">{VERIFICATION.limit}</p>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {EVIDENCE_TAGS.map((t) => (
          <li key={t.id} className="rounded-3xl bg-surface p-6 shadow-rest">
            <span className="inline-block rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink" style={{ borderColor: STATUS[t.id].hex }}>{t.label}</span>
            <p className="mt-3 text-ink">{t.means}</p>
            <p className="mt-2 text-sm text-ink-2">{t.status}</p>
          </li>
        ))}
      </ul>
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {VERIFICATION.steps.map((s) => (
          <li key={s.n} className="rounded-3xl p-6 shadow-[inset_0_0_0_1px_var(--hairline)]">
            <p className="font-mono text-sm text-ink-2">Step {s.n}</p>
            <h3 className="mt-1 font-display text-xl font-bold text-ink">{s.title}</h3>
            <p className="mt-2 text-ink-2">{s.text}</p>
          </li>
        ))}
      </ol>
      <dl className="mt-10 grid gap-6 sm:grid-cols-3" aria-label="Proof ledger">
        {CLAIMS.map((c) => (
          <div key={c.id} className="flex flex-col">
            <dd className="order-first font-display text-4xl font-bold tracking-tight text-ink">{c.value}</dd>
            <dt className="mt-1 text-sm text-ink-2">{c.label}</dt>
            <dd className="mt-1 text-xs text-ink-2"><span className="font-semibold text-ink">{c.tag}</span> · <code className="[overflow-wrap:anywhere]">{c.source}</code></dd>
          </div>
        ))}
      </dl>
    </Block>
  );
}

export function Privacy() {
  return (
    <Block id="privacy" title={PRIVACY.title} lead={PRIVACY.lead}>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PRIVACY.items.map((i) => (
          <li key={i.h} className="rounded-3xl bg-surface p-6 shadow-rest">
            <h3 className="font-display text-lg font-bold text-ink">{i.h}</h3>
            <p className="mt-2 text-ink-2">{i.t}</p>
          </li>
        ))}
      </ul>
    </Block>
  );
}

export function Faq() {
  return (
    <Block id="faq" title="Questions people ask first." tinted>
      <div className="max-w-3xl divide-y divide-hairline">
        {FAQ.map((f) => (
          <details key={f.q} className="group py-1">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-lg font-medium text-ink [&::-webkit-details-marker]:hidden">
              {f.q}
              <span aria-hidden className="text-2xl text-ink-2 transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <p className="pb-4 text-ink-2">{f.a}</p>
          </details>
        ))}
      </div>
    </Block>
  );
}

export function NotProven() {
  return (
    <Block id="not-proven" title={NOT_PROVEN.title} lead={NOT_PROVEN.lead}>
      <div className="overflow-x-auto rounded-3xl shadow-[inset_0_0_0_1px_var(--hairline)]">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <caption className="sr-only">Claims we cannot yet make, and what would close each gap</caption>
          <thead>
            <tr className="text-ink-2">
              <th scope="col" className="px-5 py-3 font-medium">Gap</th>
              <th scope="col" className="px-5 py-3 font-medium">Status today</th>
              <th scope="col" className="px-5 py-3 font-medium">What would close it</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {NOT_PROVEN.items.map((r) => (
              <tr key={r.gap}>
                <th scope="row" className="px-5 py-4 align-top font-semibold text-ink">{r.gap}</th>
                <td className="px-5 py-4 align-top text-ink-2">{r.status}</td>
                <td className="px-5 py-4 align-top text-ink-2">{r.closes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Block>
  );
}
