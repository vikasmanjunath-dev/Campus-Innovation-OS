/**
 * All landing-page copy lives here. Edit text here, not in JSX.
 * Rules: specific beats clever, active voice, 18 words or fewer per sentence, state limits on the page.
 * Every number shown as a fact must have an entry in CLAIMS; `npm run test:claims` re-checks them.
 */
import type { Audience } from "./scene/score";

export const HERO_NOTE = "Demo build. Sample data. No pilot has run yet.";

export const NAV_LINKS = [
  { label: "The dive", href: "#gate-1" },
  { label: "Verification", href: "#verification" },
  { label: "Privacy", href: "#privacy" },
  { label: "FAQ", href: "#faq" },
  { label: "Waitlist", href: "#waitlist" },
] as const;

export const AUDIENCE_CARDS: Record<Audience, { blurb: string; promise: string }> = {
  student: {
    blurb: "Add a project, link the repo, and see which evidence you still lack.",
    promise: "You decide who can find your work.",
  },
  teacher: {
    blurb: "Watch milestones, last commits and blockers for the whole class in one list.",
    promise: "You see only your own classes.",
  },
  recruiter: {
    blurb: "Filter builders by stack, year and evidence level. Verified claims come first.",
    promise: "You contact students only after they opt in.",
  },
};

export type GateCopy = {
  eyebrow: string;
  title: string;
  text: string;
  /** The limit, stated on the page. */
  limit: string;
};

export const GATE_COPY: readonly GateCopy[] = [
  {
    eyebrow: "Gate 1 · Idea",
    title: "Tell us about your project.",
    text: "Fill four fields. A project card and an evidence checklist build as you type.",
    limit: "This demo scores nothing. It shows which evidence is present and what is missing.",
  },
  {
    eyebrow: "Gate 2 · Build",
    title: "Commits become visible progress.",
    text: "Each commit joins a growing branch. Your mentor sees the same history you do.",
    limit: "Concept preview. The app does not read GitHub or CI yet.",
  },
  {
    eyebrow: "Gate 3 · Review",
    title: "Teachers see every team's milestone.",
    text: "Five milestones per project. Filter by status, open a timeline, preview a nudge.",
    limit: "Sample class of 12 projects. Nudges are previews. Nothing is sent.",
  },
  {
    eyebrow: "Gate 4 · Ship",
    title: "Evidence tags show what was checked.",
    text: "A demo link, a README and tests light up as each one is confirmed.",
    limit: "Tags describe what was checked. They do not rate code quality.",
  },
  {
    eyebrow: "Gate 5 · Hired",
    title: "Recruiters filter by evidence, not buzzwords.",
    text: "Verified claims come first. Contact opens only after the student opts in.",
    limit: "Sample builders only. No real students, colleges or companies appear here.",
  },
];

export const EVIDENCE_TAGS = [
  { id: "verified", label: "Verified", means: "A checker confirmed the repo and CI result.", status: "Designed. Not built yet." },
  { id: "mentor", label: "Mentor-reviewed", means: "A named faculty mentor signed off a milestone.", status: "Built in the app." },
  { id: "self", label: "Self-reported", means: "The student stated it. Nobody has checked.", status: "Built in the app." },
] as const;

export const VERIFICATION = {
  title: "How verification works",
  lead: "Three evidence levels. The page always says which one you are looking at.",
  limit: "Verification covers repo + CI + mentor sign-off, not code quality.",
  steps: [
    { n: "1", title: "Student adds evidence", text: "A repo link, a demo, a file. It starts as Self-reported." },
    { n: "2", title: "A mentor reviews it", text: "Faculty approve, reject or request changes. The decision and feedback are recorded." },
    { n: "3", title: "A checker confirms the build", text: "Planned: read the repo and CI result. Until then, no project can claim Verified." },
  ],
} as const;

export const PRIVACY = {
  title: "Privacy and consent",
  lead: "Built with India's DPDP Act in mind. Not legally reviewed yet.",
  items: [
    { h: "Students opt in", t: "Nobody is discoverable until they choose. They can switch it off at any time." },
    { h: "Teachers see their own classes", t: "A teacher sees only the students enrolled in classes they teach." },
    { h: "Recruiters see what students publish", t: "Drafts stay private. Contact needs the student's yes first." },
    { h: "Purpose-limited data", t: "We collect what sign-up and review need. No third-party trackers run on this page." },
    { h: "Deletion on request", t: "Students can ask for their data to be deleted. The request channel is not live yet." },
    { h: "Where data lives", t: "No hosting region is chosen. We will name it here before any pilot starts." },
  ],
} as const;

export const FAQ = [
  {
    q: "Will recruiters see my unfinished work?",
    a: "No. Drafts stay visible only to you and your mentor. Recruiters see projects you publish and choose to make discoverable.",
  },
  {
    q: "Can a teacher grade by this?",
    a: "No. Milestone status shows progress, not marks. Nothing here computes a score. Grading stays your decision.",
  },
  {
    q: "Does Verified mean the code is good?",
    a: "No. Verification covers repo + CI + mentor sign-off, not code quality. Today only mentor sign-off is built.",
  },
  {
    q: "Who can see my data?",
    a: "You, your mentor, and your department's aggregate numbers. Recruiters see only what you publish after you opt in.",
  },
  {
    q: "Is this live?",
    a: "No. It is a demo build with sample data. No pilot has run, and no real students use it yet.",
  },
  {
    q: "Will the 3D view slow my phone?",
    a: "It is optional. It starts in Calm mode on reduced motion, Data Saver, low memory or a weak graphics chip. It also pauses itself if frames slow down.",
  },
] as const;

export type ClaimTag = "Documented" | "Checkable" | "Self-reported";

/** Proof ledger. `source` is where a reader (or the claims check) can re-verify the number. */
export const CLAIMS = [
  { id: "stages", value: "5", label: "lifecycle stages, each with an evidence requirement", tag: "Documented", source: "lib/stages.ts" },
  { id: "contrast", value: "121/121", label: "colour pairs pass WCAG AA, light and dark", tag: "Checkable", source: "npm run test:contrast" },
  { id: "users", value: "0", label: "real users so far. This is a demo build.", tag: "Self-reported", source: "No pilot has run" },
] as const satisfies readonly { id: string; value: string; label: string; tag: ClaimTag; source: string }[];

export const NOT_PROVEN = {
  title: "What we have not proven yet",
  lead: "Each gap lists what would close it.",
  items: [
    { gap: "Pilot results", status: "None. No pilot has run.", closes: "Run one class for a term. Publish the raw counts." },
    { gap: "Hiring outcomes", status: "None. No recruiter has used this.", closes: "Track hires with employer and student consent for one term." },
    { gap: "Repo and CI verification", status: "Designed. The app does not read GitHub yet.", closes: "Build the checker. Test it on three real repos." },
    { gap: "Recruiter role", status: "Not built. The 5th gate is a preview.", closes: "Add the role, opt-in discoverability and an access log." },
    { gap: "Security audit", status: "Not done.", closes: "Independent review of sign-in and database access rules." },
    { gap: "Data residency and DPDP review", status: "No region chosen. No legal review.", closes: "Pick a region. Have counsel review consent and deletion." },
    { gap: "Phone performance", status: "Measured on a laptop only.", closes: "Record frame times on a mid-range Android phone." },
    { gap: "Screen-reader pass", status: "Automated checks only.", closes: "Walk all three demos with NVDA and VoiceOver." },
  ],
} as const;

export const WAITLIST = {
  title: "Join the waitlist.",
  lead: "Two fields. We email you once, when a pilot opens for your role.",
  roles: [
    { value: "student", label: "Student" },
    { value: "teacher", label: "Teacher" },
    { value: "recruiter", label: "Recruiter" },
  ],
  success: (role: string) => `You are on the ${role} list. We will email you once, when a pilot opens. No date is set.`,
  error: "We could not save that. Check your connection and try again.",
  empty: "Enter an email so we know where to write.",
  invalid: "That email looks incomplete. Try name@college.edu.",
  fine: "We store your email, role and college. We never send marketing mail.",
} as const;
