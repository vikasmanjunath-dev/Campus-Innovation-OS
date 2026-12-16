import type { Metadata } from "next";
import { DraftDocument } from "@/components/draft-document";

export const metadata: Metadata = { title: "Privacy notice (draft)", robots: { index: false, follow: true } };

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
  return <DraftDocument title="Privacy notice" warning="Draft. Your institution and its legal advisers have not approved this notice yet." sections={SECTIONS} />;
}
