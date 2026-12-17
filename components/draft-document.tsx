import Link from "next/link";

/** Shared layout for legal text that the institution has not approved yet. */
export function DraftDocument({ title, warning, sections }: { title: string; warning: string; sections: [string, string][] }) {
  return (
    <main id="main" className="mx-auto max-w-2xl space-y-6 px-4 py-10 text-ink">
      <h1 className="font-display text-2xl">{title}</h1>
      <p role="note" className="rounded-xl border border-warning-line bg-warning-soft p-4 text-sm">{warning} Draft text of 16 December 2026.</p>
      {sections.map(([heading, body]) => (
        <section key={heading} className="space-y-1">
          <h2 className="font-semibold">{heading}</h2>
          <p className="text-sm text-ink-2">{body}</p>
        </section>
      ))}
      <p><Link href="/" className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4">Back to Campus Innovation OS</Link></p>
    </main>
  );
}
