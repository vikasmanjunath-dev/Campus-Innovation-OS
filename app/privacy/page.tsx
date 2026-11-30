import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy notice (draft)" };

const SECTIONS: [string, string][] = [
  ["What is held", "Your name, email, profile details, projects, achievements, evidence files, mentor reviews, a record of important actions, and the email you give the waitlist. Server logs may also contain personal data."],
  ["Why", "To record and verify student innovation work and to report department totals."],
  ["Who can see it", "You; mentors and department administrators for work in their department; other people only what you set to public. Your institution can stop signed-out visitors seeing public items."],
  ["On your device", "A sign-in cookie, and your theme, finished tips and unsent project draft."],
  ["Where it is kept", "A database and file store planned for Mumbai. It is not sold or used to train models."],
  ["How long (proposed)", "While your account is active. After you ask for deletion, details that identify you are removed; verified records and their evidence would be kept for 3 years."],
  ["Your choices", "Choose who sees your work, download your records, and request or withdraw deletion in Settings."],
  ["Contact", "Your institution has not yet named a contact."],
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-10 text-ink">
      <h1 className="font-display text-2xl">Privacy notice</h1>
      <p role="note" className="rounded-xl border border-warning-line bg-warning-soft p-4 text-sm">
        Draft. Your institution and its legal advisers have not approved this notice yet.
      </p>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="space-y-1">
          <h2 className="font-semibold">{title}</h2>
          <p className="text-sm text-ink-2">{body}</p>
        </section>
      ))}
      <p><Link href="/signup" className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4">Back to sign up</Link></p>
    </main>
  );
}
