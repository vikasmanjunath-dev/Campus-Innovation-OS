# Blueprint
Owns HOW. Detail lives once: [ARCHITECTURE](docs/ARCHITECTURE.md) · [DATA_MODEL](docs/DATA_MODEL.md) · [API](docs/API.md) · [SECURITY](docs/SECURITY.md) · [TRD](docs/TRD.md) · [RUNBOOK](docs/RUNBOOK.md) · [TESTING](docs/TESTING.md).

## 1. Scope
Responsive web app plus static landing. Out: native apps, integrations, AI features (goals.md Won't).

## 2. Architecture
C4 L1
```mermaid
flowchart LR
  S[Student] & M[Mentor] & H[HOD] & A[Admin] & V[Visitor] --> C((Campus Innovation OS))
  C --> SB[Supabase]
  C -.B02.-> E[Email provider]
```
C4 L2 (trust boundaries)
```mermaid
flowchart LR
  subgraph Untrusted
    B[Browser]
  end
  subgraph Vercel
    L[Static landing] ; N[Next.js 16]
  end
  subgraph Supabase trusted
    AU[Auth] ; DB[(Postgres + RLS)] ; ST[(Private bucket)]
  end
  B-->L ; B-->N ; B-->|signed-in upload|ST ; B-->AU
  N-->|user session|DB ; N-->|signed URL 60s to 15 min|ST
```
C4 L3 (inside Next.js)
```mermaid
flowchart LR
  P[proxy.ts: session refresh] --> PG[app/ pages] --> AC[lib/area/actions.ts] --> Z[lib/validation Zod] --> RPC[(RPC / tables)]
```
Boundary rule: the browser can call every `"use server"` export; the database is the only authority (ADR-0001).

## 3. Stack
| Choice | Why | Rejected |
|---|---|---|
| Next.js 16, React 19 | one codebase for pages and server code | SPA + API (two deploys) |
| Supabase | auth, RLS, storage in one | Firebase (weaker relational rules), own server (ops load) |
| Zod 4 | shared client and server checks | hand-written validation |
| Vite + three.js landing | isolated heavy 3D | inside Next (ADR-0003) |
| Vitest 5, Playwright, SQL scenarios | one layer per risk | Cypress |

## 4. Data
23 tables, 37 migrations [F]. Columns and policies: DATA_MODEL.
```mermaid
erDiagram
  institutions ||--o{ departments : has
  departments ||--o{ memberships : has
  profiles ||--o{ memberships : holds
  departments ||--o{ projects : owns
  projects ||--o{ project_members : has
  projects ||--o{ stage_requests : raises
  stage_requests ||--o{ reviews : gets
  projects ||--o{ project_stage_history : records
  profiles ||--o{ achievements : claims
  achievements ||--o{ evidence_files : proves
  stage_requests ||--o{ evidence_files : proves
  projects ||--o{ project_points : earns
```
Lifecycle: idea → prototype → validation → pilot → launched, one approved step each. Retention [A]: verified records 3 years after a deletion request (R-002, B01). Migrations: forward only; restore from backup to undo (R-006).

## 5. Interfaces
- Server actions are the API (API.md); no public versioning. Route handlers: waitlist, CSP report, OG image, auth callback.
- Errors: validation → `{success:false,error}`; failed read → throw "Could not load your data." → page notice.
- Idempotency: decision functions lock the row and refuse resolved requests; points unique per (user, source type, source) [F].

## 6. Flows
Happy path: ARCHITECTURE §Main flows. Worst failures:
```mermaid
sequenceDiagram
  participant B as Browser
  participant ST as Storage
  participant DB
  B->>ST: upload evidence
  B->>DB: submit_stage_request
  DB--xB: rejected or network lost
  B->>ST: remove upload
  Note over B,ST: tab closed here leaves an orphan file (R-007)
```
```mermaid
sequenceDiagram
  participant M as Mentor
  participant H as HOD
  participant DB
  M->>DB: decide (locks row)
  H->>DB: decide (waits)
  DB-->>M: applied
  DB--xH: already resolved
```

## 7. NFRs (targets are [A]; "measured" says what is true today)
| ID | Target | Measured |
|---|---|---|
| N1 server action p50 / p95 | ≤300 ms / ≤800 ms | database reads p95 41 ms with 200 simulated users, local, 5,000 projects [F]; server actions untimed |
| N2 landing LCP p75, mid Android on 4G | ≤2.5 s | 0.48 s, emulated phone, local |
| N3 availability, pilot | ≥99.5% | no |
| N4 RPO / RTO | 24 h / 8 h | no (T-021) |
| N5 department report, 5,000 projects | ≤2 s | overview page 1.1 s, local |
| N6 accessibility | WCAG 2.2 AA | automated basics, one keyboard journey, 24 px target size on all 24 routes (`target-size.spec.ts`) |
| N7 capacity | 200 concurrent users | local: 5,922 reads in 60 s, 0 errors (T-075); hosted untested |
| N8 upload | ≤10 MB per file | enforced [F] |
| N10 compressed script per page | ≤270–560 kB by page; architecture ≤1050 kB | enforced by `budget.spec.ts`; today 221–473, architecture 893 [F] |
| N9 cost, pilot | ₹0 on free tiers; ask before any spend | n/a |

## 8. Security and privacy
| STRIDE | Threat | Control | Gap |
|---|---|---|---|
| Spoofing | anyone signs up as student | email confirmation; mentors need approval | optional domain list; no identity check (R-003) |
| Tampering | self-verify, stage skip | definer functions, triggers, SQL attack scenarios | no independent review (R-004) |
| Repudiation | disputed decision | append-only feedback, audit written by database | — |
| Disclosure | evidence or profile leak | RLS, private bucket, signed URLs | not verified on hosted (R-001) |
| DoS | sign-in, search, waitlist floods | database limits on submissions, search, waitlist | waitlist cap is global; sign-in relies on Supabase Auth (R-005) |
| Elevation | role change | `set_member_role` only | — |

CSP: framing, plugins, base, form targets enforced; scripts report-only (R-012). Uploads not virus scanned (R-008). Secrets: environment variables only; service key optional, server only. Institution controls: sign-up domains, public pages (D-006).
PII: name, email (`profiles`, auth) · work and achievements · evidence files (bucket) · waitlist email · audit actor IDs. Law: India DPDP Act [A-005]; consent text and retention required before real users.

## 9. AI
None. Verification is human (non-goal).

## 10. Delivery
| Env | Data | State |
|---|---|---|
| demo | in memory | works |
| local Supabase | throwaway | live suite passes |
| staging (hosted) | synthetic | missing (B03) |
| production | real | missing |

CI: types, lint, unit, build, browser, walkthrough, SQL, generated files, real-backend journey. Rollout: staging → pilot cohort. Rollback: redeploy previous build; schema via backup restore. Flags: `NEXT_PUBLIC_DEMO_MODE` only.

## 11. Observability
Today: host logs, CSP reports, one scrubbed JSON line per server error (`instrumentation.ts`); Next's raw error line remains. Needed: alert on error rate >2% over 5 min and on failed sign-ups; pilot metrics script (T-013).

## 12. Tests
Unit (logic) · SQL scenarios (permissions, the security gate) · browser and walkthrough (journeys) · live (real backend). Gate: all exit 0. Missing: concurrent load, hosted restore drill (T-021), screen reader. Counts: TESTING.

## 13. Layout and rules
ARCHITECTURE §Parts; TRD §Rules for new work.

## 14. Decisions
Existing: ADR-0001…0005 in `docs/adr/`. Weights: privacy/security .35, effort .25, cost .20, reversibility .20; score 1–5.

| ID | Decision | Options (score) | Pick, consequence, revisit |
|---|---|---|---|
| D-001 pilot hosting | **Supabase Mumbai + Vercel bom1 (4.1)** · self-host (2.4) · college server (2.6) | managed, data in India for DB; reversible via SQL dump. Revisit if institution requires on-premise. Needs B03 |
| D-002 deletion | **anonymise person, keep verified decisions (3.9)** · hard delete (2.9) · retain all (1.8) | history stays consistent; needs the institution's rule (B01) |
| D-003 email | **in-app only for pilot (4.4)** · provider now (3.0) · own SMTP (2.2) | no key or cost; revisit if KR3.1 >7 days |
| D-004 rate limits | **Supabase Auth limits + database limits for search and waitlist (4.2)** · external store (3.1) · in memory (2.5) | no new service; revisit on abuse |
| D-005 review target | ≤7 days (PRD), 3 stretch (onboarding guide) | one number for kill criteria |

| D-006 public pages | **institution switch, restrictive policy for signed-out readers (4.3)** · force-downgrade stored visibility (2.8) · no control (1.9) | nothing rewritten, reversible; signed-in access unchanged. Revisit if an institution wants it closed to members of other institutions too |
| D-007 publishing for CI | **one snapshot commit on `ci/snapshot` (4.0)** · push full history (2.6) · stay local (2.2) | CI and off-machine copy without releasing history; `main` follows the owner's batch plan. Revisit when batches are done |
| D-008 owner dates | **move 2026-12-18 gates to 2027-01-08 (4.3)** · drop the sponsor gate (3.4) · hold 12-18 and cancel the pilot (2.7) | scores use the weights above; 12-18 passed with Q1–Q3 unanswered; cohort start 2027-01-11 and the M4 window (01-11 to 02-07) are unchanged; reversible; revisit if 2027-01-08 passes unmet, then cancel or re-plan [A] |

## Risks (probability × impact, 1–5)
| ID | Risk | Score | Mitigation | Trigger |
|---|---|---|---|---|
| R-001 | hosted Supabase behaves unlike local | 3×5=15 | T-020 | first staging run |
| R-002 | real data before the retention rule is agreed and shown | 3×5=15 | institution confirms D-002; notice in app (T-045) | pilot invite |
| R-009 | mentors do not review | 4×4=16 | mentor test, queue, sponsor | >7 days median |
| R-010 | one maintainer (bus factor 1) | 4×4=16 | docs, runbook, push work off one machine | any absence |
| R-011 | newest work only on one machine; 5 commits on `dev/theme-audit` unpushed (2026-12-20) [F] | 3×5=15 | push `ci/snapshot` after each batch of work (D-007) | disk loss |
| R-003 | impostor accounts | 3×3=9 | domain allow-list or approval | unknown sign-up |
| R-004 | unreviewed permissions | 2×5=10 | second reviewer before launch | launch |
| R-005 | abuse floods | 2×3=6 | D-004 (T-014) | error spike |
| R-006 | bad migration | 2×5=10 | backup first, drill | schema change |
| R-007 | orphan uploads | 2×2=4 | periodic sweep | storage growth |
| R-008 | malicious upload | 2×4=8 | type and size limits, download only | report |
| R-012 | injected script runs: script policy is report-only | 2×4=8 | enforce after reading real reports (T-046) | csp-report entries |
| R-014 | draft privacy notice and terms never approved, or approved late | 3×4=12 | institution and a lawyer approve both (T-132); operator name, contact, law, liability supplied | pilot invite |
| R-013 | outage or errors unnoticed | 3×3=9 | alerting on hosted logs (T-047) | first pilot week |

**Pre-mortem (dead by 2027-06):** mentors ignore the queue (R-009); students submit once; HOD still asks for spreadsheets; no sponsor renewal; a privacy incident; the only developer leaves (R-010).

## Assumptions
| ID | Assumption | Falsify by |
|---|---|---|
| A-001 | the problem is painful | 5 student, 2 mentor, 1 HOD interviews |
| A-002 | no existing tool the college already uses | ask HOD |
| A-007 | the institution accepts the adopted retention, no-email and cohort defaults | written confirmation by 2027-01-08 (D-008) |
| A-003 | cohort and dates in goals.md | sponsor confirms |
| A-004 | mentors will review weekly | demo test (goals.md) |
| A-005 | DPDP Act applies, adults only | institution legal contact |
| A-006 | one developer, about 15 h a week | owner confirms |

## Open questions
Owner: project owner; due 2026-12-04; defaults in TRACKER §Needs you. Glossary: HOD head of department · RLS row-level security · definer function runs with its owner's rights.
