import type { Metadata } from "next";
import { DraftDocument } from "@/components/draft-document";

export const metadata: Metadata = { title: "Terms of use (draft)", robots: { index: false, follow: true } };

// Draft wording: state only what the product does; mark rules that are proposals.
const SECTIONS: [string, string][] = [
  ["What this service is", "A record of student projects and achievements that mentors verify and departments report on."],
  ["Who can use it (proposed)", "Students, mentors and staff of a participating institution. Accounts are personal; do not share yours."],
  ["What you submit", "Submit only work and evidence that is yours, or that you have permission to share, and describe your part in it honestly. You keep your rights in your work."],
  ["Acceptable use (proposed)", "No unlawful, abusive or misleading content, and no attempt to reach other people's data or disrupt the service."],
  ["What verified means", "A mentor reviewed the evidence submitted. It is not a degree, certificate or guarantee by the institution."],
  ["Suspension and deletion (proposed)", "Access may be suspended for breaking these terms. You can ask for your account to be deleted in Settings; the privacy notice says what is kept."],
  ["Availability", "The service is in a pilot stage and may change or be unavailable. Download your records if you need your own copy."],
  ["Not yet decided", "The operator's legal name, a contact, governing law and limits of liability are to be supplied by the institution and its legal advisers."],
];

export default function TermsPage() {
  return <DraftDocument title="Terms of use" warning="Draft. Not approved by your institution or a lawyer, and not yet binding." sections={SECTIONS} />;
}
