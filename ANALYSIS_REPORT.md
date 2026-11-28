# Campus Innovation OS: full file analysis (27 Nov 2026)

Method: static reading. The app, unit tests, e2e tests and SQL were **not run** (no `node_modules`, no database). Only `scripts/contrast.mjs` and `scripts/check-claims.mjs` were executed. "Breaks" below means "by code reading".

## 0. Executive summary
1. A student-innovation platform: portfolios, 5-stage evidence-backed projects, mentor review, department analytics, and a 3D landing page.
2. Current state: a **polished demo, not production ready**, although README says "Milestones 1–8 Complete — Production Ready".
3. The consolidated SQL (the one README says to run) does not match the app code and contains a statement that errors.
4. The migrations match the code better, but let a student self-verify achievements and self-approve stages.
5. Sign-up is blocked by RLS (only a mentor under the migrations, with email confirmation off, gets through).
6. Many demo write actions fail UUID validation on mock IDs; some report success anyway.
7. Dashboards, CSV export, admin audit log and the public profile's project card are hard-coded.
8. No achievement review, evidence upload, notifications, admin management or password reset.
9. `middleware.ts` checks only that a cookie exists: no session or role check.
10. `.env.local` holds placeholders only; no real secret found in the env files.

## Phase 1: Inventory
The per-file table is in the Appendix at the end.

## Phase 2: Per-file deep analysis

### 2.1 Documents
| File | Purpose / audience | Key content and problems |
|---|---|---|
| `INDEX.md` | Doc index | Order README → PRODUCT_BLUEPRINT → PRD → TECH_STACK. Omits `docs/`, MERGED_SITE |
| `README.md` | Overview, setup | Next.js, Supabase, Vercel. Says "**16 tables**" (waitlist makes 17, and is not in the consolidated SQL), "69 tests", "7 tests" e2e (both stale) |
| `README (4).md` | Older README | Pre-implementation "Setup direction"; MVP success criteria (60% activation, 20 submissions, ≤7 days, 80%). Superseded duplicate |
| `PRODUCT_BLUEPRINT.md` | Vision, for team and institution | Pillars, workflows, IA, 13 entities (incl. `comments`, never built), statuses draft…rejected, rollout phases 0–5, risks |
| `PRD.md` | Requirements, MVP v0.1, "Proposed" | AUTH-01..06, PROF-01..06, ACH-01..05, PROJ-01..09, MENT-01..05, DASH-01..07, NOTIF-01..04, ADMIN-01..04; 10 business rules; 13 screens; 14-item checklist (all unticked); pilot metrics; 7 open decisions |
| `TECH_STACK.md` | Engineering blueprint | shadcn/ui listed but no such dependency; `comments`/`permissions/`/`analytics/` absent; env list lacks `NEXT_PUBLIC_APP_URL`; 10-item deploy checklist unticked |
| `MERGED_SITE.md` | How landing and app merge | Rewrites; verified 24 Nov 2026: vitest 113/113, contrast 121/121, app e2e 26/26, landing 12/12. Says `.env.local` is not in the distributed zip; the zip here **does** contain it |
| `docs/CHANGELOG.md` | Releases 0.1.0–0.9.0 | Stops 13 Nov; no landing/UI-audit entries. `package.json` still says 0.1.0 |
| `docs/TRACKER.md` | Delivery status | Records 16-table reconciliation (`mentor_notes` removed), 4 missing routes added, `isLocalDev()` spinner fixes |
| `docs/PILOT_ONBOARDING.md` | Pilot runbook | Apex Institute of Technology (`apex-tech`), CSE, 4 weeks, 1 HOD / 3 mentors / 25 students (table names only 2 mentors). Describes private upload and 900 s signed URL, neither implemented as described |
| `docs/LANDING.md` | Old Next landing | Score table, flags, Lighthouse 100/100/100 (Calm), JS 161 kB, 3D 129 kB gz. That page is now hidden by the rewrite |
| `docs/UI_AUDIT.md` | UX audit | 87 tests, e2e 28/28, axe 0. **Honestly lists**: route guard weak, no rate limit, evidence not uploaded, mock mentor IDs, hard-coded demo data, CSV formula injection |
| `landing/README.md` | Vite landing | Port 4400/4401; `VITE_FORM_ENDPOINT`; says "no web fonts" and also mentions "fontsource files"; "~40" vs "≈25" draw calls |

### 2.2 Config and scripts
| File | Details / issues |
|---|---|
| `package.json` | Scripts dev, build, start, lint, typecheck, test, test:watch, test:contrast, test:claims, test:e2e, build:landing. 15 deps, 19 dev deps |
| `package-lock.json` | v3, 786 packages, all from npm registry, matches package.json. next 14.2.35, react 18.3.1, supabase-js 2.119.0, ssr 0.5.2, zod 3.25.76, recharts 3.10.1, framer-motion 10.17.0, three 0.170.0, typescript 5.9.3, vitest 3.2.7. Install scripts: esbuild, fsevents. No CVE audit done |
| `next.config.js` | HSTS, X-Frame DENY, nosniff, XSS, referrer, permissions headers; no CSP. `beforeFiles` rewrites `/` and `/for/:a` to the static landing |
| `middleware.ts` | Guards `/dashboard` only when URL is real; accepts any `sb-*-auth-token` cookie name |
| `vercel.json` | Regions bom1, iad1; cleanUrls; duplicate headers. Does not run `build:landing`, so committed output ships |
| `.env.example`, `.env.local` | Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (never used by code except optional env schema), `NEXT_PUBLIC_APP_URL`, optional `WAITLIST_FILE`. Values masked |
| Other env read by code | `WAITLIST_RATE_MAX`, `NEXT_PUBLIC_DEMO_VIDEO_URL` (docs only), `CHROME_PATH`, `NO_WEBSERVER`, `CI`, `VITE_FORM_ENDPOINT` |
| `tsconfig.json`, `.eslintrc.json`, `postcss.config.js`, `next-env.d.ts`, `.gitignore` | Standard. `landing` excluded from TS. Folder is not a git repo |
| `tailwind.config.ts` | Tokens map to CSS variables; type scale 13–40px; radii 8–32px |
| `playwright.config.ts` | Ignores `home.spec.ts`, `scene.spec.ts` |
| `vitest.config.ts`, `tests/setup.ts` | jsdom, `tests/unit/**` |
| `scripts/contrast.mjs` | Reads `globals.css`; ran: **121/121 pass** |
| `scripts/check-claims.mjs` | Ran: stages 5, contrast 121/121, users 0 all PASS. "users" is hard-coded; `roles` computed but has no claim |

### 2.3 Database
| File | Content | Issues |
|---|---|---|
| `…000000_core_schema.sql` | 12 tables, lowercase stages, indexes | `memberships.status` pending/active/rejected |
| `…000001_rls_policies.sql` | RLS; `is_platform_admin`, `is_department_admin`, `is_project_member`, `is_assigned_mentor` | See 3.3 |
| `…000002_stage_transition_rpc.sql` | `is_valid_stage_progression`, `decide_stage_transition` | Validator is **never called**; no row lock; no self-review check |
| `…20261112…profile_links_and_evidence.sql` | Links, review fields, private `evidence` bucket 10 MB (pdf/png/jpeg/webp) | Any active mentor/admin anywhere reads all evidence |
| `…20261113000000_project_enhancements.sql` | `expected_outcome`, `progress_description`, trigger `trg_guard_project_stage` (flag `campus_os.stage_transition_in_progress`), RPC v2 | RPC v2 awards no points |
| `…20261113000001_enhancements_schema.sql` | `project_points`, invitations, opportunities, applications + RLS | Points insert allowed for self with any value |
| `…20261124000000_waitlist.sql` | `waitlist_signups`, insert-only for anon | Not in consolidated file |
| `production_schema_consolidated.sql` | 16 tables, trigger, RPC (+25 points, `FOR UPDATE`), RLS | Diverges heavily, see 3.2 |
| `seed.sql` | Apex (`a000…0001`), CSE (`b000…0001`), demo "Demo Benchmark University" (`a000…0002`), EE (`b000…0002`) | No users or admin membership |
| `.temp/cli-latest` | Empty | |

### 2.4 `lib/`, `types/`, `src/`
| File | Exports and logic | Issues |
|---|---|---|
| `auth/actions` | `getVerifiedUserRole`, `signInAction`, `signUpAction`, `signOutAction` | Student membership inserted `active`; profile insert needs a session; non-atomic; pending redirect query unhandled |
| `collaboration/actions` | search, invite, respond, list, publish, get, apply, respondToApplication; mock stores | Search is mock only; DB errors return success; `respondToApplicationAction` has no UI; fallback user `mock-student-id` / `stu-101` |
| `mentor/actions` | queue, assigned, history, decide, signed URL | `team_size` fixed 2; empty results show mock data; signed URL 3600 s, no ownership check, fake `institution.storage.local` URL on failure |
| `project/actions` | create, requestTransition, workspace | Mock short-circuit for `mock-`/`aero`; member/evidence/audit insert errors ignored |
| `profile/actions` | update, public profile, submit achievement, signed URL (60 s) | `.maybeSingle()` on possibly many memberships; falls back to pilot IDs |
| `points/actions` | award, list; +10/+25/+15/+5 | Server action callable with client-chosen user/points; only +25 is ever triggered; live RPC (consolidated) and TS both award |
| `department/actions` | analytics, CSV | Demo returns mock; live mixes mock fields (builders, turnaround, workloads, categories); date range barely used; **CSV rows are literal strings** |
| `validation/*` | auth, collaboration, department, mentor, points, profile, project | IDs require UUID (mentor accepts any ≥3 chars); password min 6 login / 8 signup; semester label "Spring 2026", "AY 2025-26" now stale; `membershipReviewSchema`, achievement review schema unused |
| `project/tips` | 4 tips × 5 stages | |
| `stages`, `types/index` | `STAGES_ORDER`, `STAGE_META`; domain types | Types follow migrations, not consolidated SQL |
| `site`, `env`, `utils`, `safe-redirect` | `SITE`, `isDemoMode`; zod defaults; `cn`, initials; redirect allowlist (`/dashboard*` or `/`) | Two demo detectors (`isDemoMode` vs `isLocalDev`) disagree on `placeholder`/`your-project`; SITE department lacks "& Engineering" |
| `supabase/{client,server,middleware}` | SSR clients | |
| `waitlist` | zod, honeypot, 5 per 10 min, JSONL or Supabase | In-memory limiter, unbounded map; demo rows with emails go to OS temp |
| `command-items` | 22 static items, fuzzy search | `?new=1` is never handled |
| `motion`, `og`, `landing-content`, `landing/class-sample`, `landing/student-evidence` | Motion tokens; OG renderer; copy, claims; sample class of 12; evidence rules | Landing parts mostly serve the hidden page |
| `scene/{score,nodes,capability,store}` | 240 nodes, seed 20261124, gates z −18…−130, budget 24 ms | Hidden page only. Score header gate table matches code |
| `src/components/ArchitectureExplorer` | `/architecture` | Loads unpinned Mermaid CDN without SRI; injects diagram into a div lacking class `mermaid`, so raw text likely shows; legend has no colours in logic |
| `src/design/tokens.{ts,css}` | Two palettes (monochrome #111111 vs sunrise) | Unused and contradictory |

### 2.5 `app/` routes
| Route / file | Behaviour | Issues |
|---|---|---|
| `layout`, `manifest`, `robots`, `sitemap`, `not-found`, `icon.svg`, `opengraph-image`, `og/[audience]` | Shell, metadata | Sitemap omits `/for/*` |
| `page.tsx`, `landing.css` | Old Next landing | Unreachable at `/` |
| `globals.css` | Light/dark tokens, glass, mesh, motion | |
| `(auth)/login`, `signup`, `verify-email`; `auth/callback` | Forms; code exchange | No password reset or resend; pilot IDs hard-coded |
| `api/waitlist` | POST: 429/400/200/500 | IP from spoofable `x-forwarded-for` |
| `u/[slug]` | Public profile | Every profile gets "Verified Student Builder" and the **same AeroMesh card**; year defaults "3" |
| `dashboard/layout` | Shell | No role check |
| `student` (+`projects`, `[id]`, `achievements`, `collaborate`, `settings`) | Aarav Sharma demo | Lists hard-coded, new items never appear; mentor name fixed; `isOwner` always true; "View Evidence" on project page has no handler |
| `mentor` (+`queue`, `projects`, `history`) | Queue and decisions | Name and "2.8 Days" hard-coded; no achievement queue |
| `department` (+`pipeline`, `achievements`, `reports`) | KPIs, charts, CSV | Static arrays; "Pending Review 6" literal; "5 Active Projects" vs 24 |
| `admin` (+`users`, `audit`) | Static | "Add Department" does nothing; audit IPs and signatures are invented yet labelled "Cryptographically verifiable" |

### 2.6 `components/`
| Group (files) | Role | Issues |
|---|---|---|
| auth-shell; brand/logo | Frame, mark | |
| collaboration: apply, card, publish | Hub UI | Mock project IDs fail validation |
| command: host, palette | ⌘K, lazy | Person links for mentors go to mentor dashboard |
| department: 2 charts, table | Recharts | Hard-coded hex colours |
| landing: root, dive, hero, gate-section, 3 demos, build/ship panels, static, waitlist, use-in-view, scene/scene | Old landing | Only reachable code is dead behind rewrite |
| marketing: nav, footer, mesh | Used by 404/old page | Footer `/#gate-1`, `/#not-proven` do not exist in the new landing (`gate-idea`, `notproven`); `SunriseMesh` unused |
| mentor/review-decision-modal | Approve/changes/reject, ≥10 chars | `signed_url` never set, so "Open" links to `#` |
| navigation: shell, sidebar, topbar, mobile, menu, user menu, role switcher, config, current user | 4 roles | Role switcher only in demo mode |
| profiles: editor, achievement modal, card | Profile and submissions | Only file **metadata** saved; path `evidence/…` violates the storage policy (first folder must be user ID); completeness assumes 1 achievement; card has no file ID so View does nothing |
| projects: create, points, history, tips, tracker, transition, team | Project workspace | Mentor options `mock-mentor-id(-2)` fail UUID; history shows raw approver ID |
| providers, theme (2) | `cios-theme` | |
| ui (17): avatar, badge, button, card, chip, empty-state, field, file-drop, input, modal, password-input, progress-ring, segmented, skeleton, stage-badge, switch, toast | Primitives; modal focus trap | chip, empty-state, progress-ring, switch appear unused |

### 2.7 Tests
| File | Covers | Weakness |
|---|---|---|
| unit: auth-authorization, project-tracker, profile-achievements | Schemas | Permission/privacy cases test **functions defined inside the test**, not app or RLS |
| unit: security-audit, mentor-review, department-analytics, enhancements | Schemas, mock fallbacks | Pass because of mocks; CSV "privacy" checks a literal string; points award failure is not asserted |
| unit: env, file-drop, modal, safe-redirect, score, stage-badge, landing-demos | Focused, real | |
| e2e: student, mentor-department, ui-audit | Render, axe, dialogs, 390/768/1440 | No write flows. `/` now tests the Vite page |
| e2e: home, scene | Old landing | Ignored by config |
| `landing/tests/e2e.spec.ts` | 12 tests | Needs installed Chrome |

No test runs SQL or RLS.

### 2.8 `landing/`, `public/`, zip
- `index.html`: static page, 5 gates (Idea, Prototype, Validation, Pilot, Launched), JSON-LD FAQ of 7 whose **answers differ from the visible FAQ**; placeholder domain `campus-innovation-os.example`.
- `src/main.ts`: copy per audience, 3 demos, waitlist (honeypot, `form-endpoint` localStorage override ships to production), theme, Calm/Full. Leftover `STATUS`, `names`. College field has no max length (API max 120).
- `src/scene.ts`, `world.ts`, `score.ts`: three.js campus, crowd (76 instances; README says ~100 with cast), rocket, post-processing, frame guard (median of 90 > 28 ms). `QUALITY.frameBudgetMs`/`window` now unused.
- `style.css`, `vite.config.ts` (base `/landing/`), `tsconfig`, `playwright.config`, `package.json` (three, vite ^6; **no lockfile**).
- `scripts/pages.mjs` (per-audience HTML), `og.mjs`, `size.mjs`. `public/404.html`, favicon, robots, sitemap.
- Models (CC0, Grab3D), each with walk+run: businessman 35,061 tris; woman 32,699; man 30,050; scientist 21,566; elderly-woman 11,552; construction-worker 10,712; hoodie-teen 10,500. Total **152,140** triangles, over the 150k budget before the world; ~12.4 MB.
- OG PNGs 1200×630: colours (cyan, amber, violet) do not match what `og.mjs` now produces, so they are stale.
- `public/landing/`: built output. Models identical to source; JS contains current features (`forceFull`, `/api/waitlist`); not rebuilt to byte-compare.
- `public/campus-photo.jpg` (books, apple, ABC blocks, 1200×847), `campus-illustration.svg` (undefined CSS variables), `campus-innovation-logo.svg`: no code references found.
- `Campus Innovation OS.zip` (17,870,597 bytes, 24 Nov): **older snapshot**. Differs in `landing/src/main.ts`, `scene.ts`, `README.md`, built assets/HTML, `.DS_Store`. Same `.env.local`.

## Phase 3: Cross-file understanding

### 3.1 Relations and flow
`/` → rewrite → `public/landing` (built from `landing/`) → `/signup`, `/login`, `POST /api/waitlist` → `lib/waitlist`.
Dashboard: page → component → server action (`lib/*/actions`) → zod (`lib/validation`) → Supabase (RLS, RPC) or mock → `revalidatePath`. `types` and `stages` are shared; tokens live in `globals.css` → Tailwind.

### 3.2 Code vs consolidated SQL (blocking)
| Item | App / migrations | Consolidated |
|---|---|---|
| Stage values | `idea` | `Idea` |
| Project columns | `solution_description`, `technology_stack`, `status` | `proposed_solution`, `tech_stack`, no status, `slug` NOT NULL |
| Visibility | private / institution_only / public | private / department_only / institution_public / public |
| Member role | `membership_role`, `contribution_summary` | `role`, neither |
| Stage request | `from_stage`, `to_stage`, `requested_by`, `student_notes`, `reviewer_id`; status submitted | `current_stage`, `target_stage`, `created_by`, `notes`, `reviewed_by`; status pending |
| History | from/to, `evidence_summary` | `stage`, `notes` |
| Achievement | `achievement_type`, `achieved_on`, institution/department, visibility | `category` (no certification/other), `issue_date`, none of the rest |
| Audit | `actor_user_id`, `metadata` | `actor_id`, `payload`, `institution_id` required |
| Application | `statement` | `message` |

Also: the evidence policy references `achievements.department_id`, **which does not exist there**, so that statement errors. Invitations have RLS but no policy. No insert policy for memberships, project_members, stage_requests, audit_events, opportunities. Points insert is `WITH CHECK (true)`. Application `FOR ALL` lets applicants accept themselves. `institution_only` profiles are readable across institutions. **Use neither file as is.**

### 3.3 Security holes in the migrations (fix before any real user)
1. Achievement update policy: `WITH CHECK` only checks ownership, so a student can set a draft to `verified`.
2. Project insert/update does not restrict `mentor_id`: a member can name themselves mentor and approve their own request.
3. Stage skipping: DB does not validate from/to.
4. Any user can insert `reviews` (as themselves) and own `project_points`.
5. Department admin can grant any role, including `platform_admin`, in their department.
6. Evidence storage readable by any mentor or admin in any institution.
7. Sign-up: students insert `active`, policy allows only `pending` (see Broken flows B1).
8. Invite acceptance inserts `project_members`, which only the creator may do.

### 3.4 Other mismatches
| Topic | Conflict |
|---|---|
| Signed URL life | docs 900 s; mentor code 3600 s; profile code 60 s |
| HOD name | Dr. A. Sharma / Dr. Meera Iyer / Prof. S. Rao |
| Mentors | Kulkarni, Sen (runbook) vs Nair, Verma, Joshi, Rao (UI) |
| Students | Aarav Mehta vs Aarav Sharma; Priya Sharma vs Priya Mehra |
| Email domains | institution.edu, student.edu, apex.edu, apex-tech.edu |
| Patent | 2026-01-18 (Aarav) vs 2026-01-14 (Vikram), different titles |
| AeroMesh team | "3" vs 2 members listed |
| Counts | 28 users vs 42 active builders; 24 projects vs 5 listed/exported |
| Conversion % | mock relative to Idea count; live relative to total |
| Gate names | Idea/Build/Review/Ship/Hired (Next) vs the 5 lifecycle names (Vite) |
| Privacy copy | Next: no region chosen, deletion channel not live. Vite: "Hosting in India is the plan", "Ask once and… removed" |
| Frame guard | 60-frame avg 24 ms (Next) vs 90-frame median 28 ms (Vite) |
| Storage keys | audience `campus_audience_v1` vs `aud`; mode `campus_scene_mode_v1` vs `mode` |
| Test counts | 8, 27, 37, 49, 55, 61, 69, 87, 113 across history |

**Duplicates:** two landings, two READMEs, two score/scene stacks, two token sets, two schema sources, zip copy of the project.

**Implied but missing:** achievement verification flow; Storage upload; notifications; admin CRUD and membership approval; password reset; draft/archive projects; real CSV and date filtering; application review UI; recruiter role; repo/CI checker; CI pipeline; git history; landing lockfile; error monitoring; data deletion.

**Demo-mode flows that fail UUID validation:** publish, invite, apply, respond to invitation (UI still says "Invitation accepted!"), points on approval, project creation with a mentor selected. (Stage transition is not reachable in demo at all, see B5.)

## Phase 4: Big picture
- **Plain language:** a system of record where students show projects with proof, faculty approve progress, and the department reports on it.
- **Goals:** portfolios, consistent lifecycle, traceable verification, less manual reporting, private by default.
- **Users:** student, mentor, HOD, platform admin; recruiter later; institution IT and sponsor.
- **Stack:** TypeScript, Next.js 14 App Router, Tailwind, Framer Motion, React Hook Form, Zod, Recharts, Supabase (Auth, Postgres, RLS, Storage), Vite + three.js, Vitest, Playwright, axe, Lighthouse, Vercel. External: jsDelivr (Mermaid), Grab3D assets.
- **State:** UI largely complete; backend integration unproven and broken in places; never run against live Supabase (stated in MERGED_SITE); no pilot, 0 users.

| PRD area | Status |
|---|---|
| Auth, roles | Partial (sign-up blocked, weak guard) |
| Profiles | Partial |
| Achievements | Submit only; no review |
| Projects/stages | Designed in DB; UI partly mock |
| Mentor | Demo works from memory store |
| Department | Mock |
| Notifications, admin | Missing |

## Phase 5: Coverage verification
- 29 text chunks covering every authored source, doc, SQL, config and test file were read.
- **Elided for token economy:** indentation, blank lines, Tailwind `className` strings and long SVG path data. Styling defects inside class strings were therefore not reviewed.
- **Not read line by line:** `package-lock.json` (parsed), `public/landing` bundles (marker-checked), `.glb` (header parsed), zip (diffed against folder), `README (4).md` (diff and later section only), `.DS_Store` (not analysed), `__MACOSX` entry.
- `public/landing` copies of 404/favicon/robots/sitemap/models/PNGs matched the source.
- Unverified: all runtime behaviour, SQL execution, test pass claims, performance and Lighthouse figures, "unused file" findings (import search only).

| Group | Confidence | Reason |
|---|---|---|
| Docs, SQL, lib, types | High | Read in full |
| app, components `.tsx` | Medium-High | Class strings elided |
| Tests | High for content, none for results | Not run |
| landing source | Medium-High | Dense minified-style lines, not run |
| Built output, lockfile, binaries, README (4) | Low-Medium | Sampled or parsed |

## Glossary
**CIOS** Campus Innovation OS · **HOD** Head of Department · **CSE** Computer Science & Engineering · **EE** Electrical Engineering · **MVP** minimum viable product · **P0/P1/P2** priority · **RLS** Row Level Security · **RPC** database function call · **SLA** turnaround target · **Department Pulse** HOD analytics · **Builders Profile** student portfolio · **Idea-to-Impact Tracker** 5-stage lifecycle · **Stage request** evidence-backed promotion request · **Calm/Full** no-3D / 3D mode · **Frame guard** auto quality reduction · **Honeypot** hidden anti-bot field · **DPDP** India's data protection act · **NAAC/NBA/NIRF** Indian accreditation and ranking bodies · **OG** social share image · **GLB** 3D model file · **Apex Institute of Technology** pilot institution · **AeroMesh, BioSync** sample projects · **SIH** Smart India Hackathon

## Timeline
| Date | Event |
|---|---|
| Jul 2023, Aug 2024, Sep 2025 | Sample user join dates |
| 2025-09-10 / 09-12 | AeroMesh created / collaborator added (sample) |
| 2025-10-15 | SIH finalist; waste-management approval (sample) |
| 2025-11-20 | AeroMesh Idea→Prototype (sample) |
| 2025-11-28, 12-04, 12-18 | Summit prize; IEEE paper; micro-inverter transition |
| 2026-01-05 | BioSync created |
| 2026-01-14 / 01-18 / 01-22 | Patents; library project transition |
| 2026-02-01 → 02-13 | Pilot transition, opportunities, invitations, queue items; IEEE 02-10; stage request 02-12 |
| 2026-11-11 | v0.1.0, v0.2.0 |
| 2026-11-12 | v0.3.0 |
| 2026-11-13 | v0.4.0–v0.9.0 and enhancement migration |
| 2026-11-24 | Waitlist migration, landing results, merge verification, zip |

Sample dates predate the November 2026 build dates; "Spring 2026" labels are stale.

## Open questions
1. Which schema is authoritative: the migrations or the consolidated file? Has either been applied anywhere?
2. Is the goal a demo or a real pilot with student data?
3. Keep the Vite landing and delete the Next one?
4. Is `CAMPUS_INVENTION_fixed.zip` (named in MERGED_SITE) available? It is not in this folder.
5. Is the zip meant to be distributed? It includes `.env.local`.
6. The PRD excludes a recruiter marketplace; should the landing keep the recruiter pitch?
7. Real domain, hosting region, HOD/mentor names, and the decisions in PRD §12?

## Suggested next steps
1. Make the migrations the only schema source; regenerate the consolidated file from them (include waitlist).
2. Fix the 3.3 policies and add RLS tests against a local Supabase.
3. Fix sign-up (server-side or trigger-based profile and membership creation).
4. Enforce session and role on the server for `/dashboard/*` and every action.
5. Remove success-on-error mock fallbacks; keep demo data behind one explicit flag.
6. Build achievement review and real evidence upload.
7. Replace hard-coded dashboards, CSV, audit log and public-profile card (and escape CSV formulas).
8. Initialise git, add CI, delete duplicates, correct README status.

## Broken flows: deep dive
From code reading; nothing was run. Line numbers refer to the current files.

### Demo mode (no real Supabase)
| ID | User action → what happens | Cause | Fix |
|---|---|---|---|
| B2 | Create project → always an error | `lib/project/actions.ts:57-78` has no mock branch. Choosing a mentor fails earlier: `validation/project.ts:54` vs `create-project-modal.tsx:290-291` | Demo store; real mentor IDs |
| B3 | Accept invitation → "You have joined", invitation stays | `inv-1` fails `validation/collaboration.ts:14`; `collaborate/page.tsx:73-76` ignores the result | Check `result.success`; valid demo IDs |
| B4 | Invite, publish, apply → "Invalid project/opportunity ID" | `collaboration.ts:4,19,44` vs `mock-project-*`, `stu-101`, `opp-1` | UUID demo IDs |
| B5 | Request stage transition → button never appears | `project/actions.ts:245` returns AeroMesh with a pending request for every `mock-`/`aero` ID; `[id]/page.tsx:142` hides the button | Per-project mock data |
| B6 | Open BioSync → shows AeroMesh (points are BioSync's) | Same line 245 | Same |
| B7 | Pipeline "Inspect" on 3 of 5 projects → not found | `proj-*` IDs (`pipeline/page.tsx:55,65,75`) miss the mock check | Same |
| B8 | Mentor approves → no points; student still sees pending, old stage | `points/actions.ts:75` rejects mock IDs, result ignored (`mentor/actions.ts:408`); mentor store and workspace data are separate copies | One shared store |
| B9 | Submit achievement, save profile, sign in/up → error | No mock branch; there is no server to reach | Demo branch or disable |
| B10 | ⌘K "Create new project" → page opens, no dialog | `?new=1` never read (`command-palette.tsx:49`) | Read the query |

### Live mode (real Supabase, migrations schema)
| ID | User action → what happens | Cause | Fix |
|---|---|---|---|
| B1 | Sign up. Email confirmation on: profile insert rejected, orphan auth user. Off: student membership rejected, orphan profile, retry says handle taken. Mentor succeeds only with it off | `auth/actions.ts:138-178`; policy lines 124, 146-151 | Create profile and membership in a DB trigger or server-side with the service key |
| L1 | A stage request can never get a mentor through the UI | Only mentor options are mock IDs | Load mentors from `memberships` |
| L2 | Mentor queue likely always shows **fake** requests | `mentor/actions.ts:189` embeds `evidence_files(*)`, but no foreign key links it to `stage_requests`; the error falls back to mock (line 194) | Fetch files by `project_id`, or add `stage_request_id`; no mock fallback |
| L3 | Approval awards no points, silently | Mentor is not a project member, so the insert policy (enhancements line 99) rejects; `points/actions.ts:124` falls back to memory | Award inside the RPC |
| L4 | Evidence "Open"/"View" does nothing; file is never stored | No `.upload(` anywhere; `review-decision-modal.tsx:124` links `#` | Upload to `<userId>/…`, then sign a URL |
| L5 | Invitations cannot be sent | Student search returns only `mockStudents` (`collaboration/actions.ts:190-192`) | Query `profiles` |
| L6 | Accepting an invitation would not add the member | `collaboration/actions.ts:314` error ignored; only the creator may insert (policy line 215) | Security-definer RPC |
| L7 | Applications can never be accepted | No UI calls `respondToApplicationAction` | Build owner view |
| L8 | Achievements stay unverified forever | No review action or screen | Build review flow |
| L9 | Empty hub or history shows mock items that then fail | `collaboration/actions.ts:468`, mentor history fallback | Show empty states |

L2 rests on how PostgREST resolves embedded tables; confirm it against a real instance.

**Fix order:** B1 → L1 → L2 → L4 → L3 (the core student-to-mentor loop), then L8, then collaboration (L5-L7, L9). For a demo only: B5/B6, B3, B2.

## Live loop fix (27 Nov 2026)
Fixed B1, L1-L4. Sections above describe the code **before** this change.
- New: `supabase/migrations/20261127000000_live_loop.sql`, `lib/evidence-upload.ts`.
- Sign-up creates profile and membership in a DB trigger; students pick a real mentor; stage requests go through `submit_stage_request`; evidence is uploaded and opened via signed URLs; approval awards +25 points; mentor views no longer show sample data in live mode; student sees mentor feedback and their own project list.
- Also closed: self-approval, stage skipping, client-written points, cross-institution evidence reads (3.3 items 2, 3, 6, 7, and the points half of 4).
- Verified: tsc, lint, vitest 113/113, contrast 121/121, claims, `next build`; 18-step SQL scenario on local PostgreSQL 16 with **stubbed** `auth`/`storage` schemas.
- Not verified: real Supabase (auth, Storage upload, PostgREST embed), browser run, e2e tests.
- Still open: 3.3 items 1, 5, 8 and self-inserted `reviews`; mentor approval UI; assigning a mentor to an existing project; L5-L9; hard-coded names/summary figures on dashboards; orphan file if a submit fails after upload; a `127.0.0.1` Supabase URL is still treated as demo mode; consolidated SQL not regenerated.

## Demo flow fix (27 Nov 2026)
Fixed B2-B10 with one in-memory store (`lib/demo/store.ts`) and demo-aware ID validation (`lib/validation/id.ts`). Demo data resets on server restart; demo sign-in accepts anything (an email containing "mentor" opens the mentor view); files are not stored.
- Two further bugs found by browser testing and fixed, both also affecting live mode: project creation submitted from step 2, so a mentor could never be picked; team member names collapsed to zero width.
- Verified: tsc, lint, vitest 113/113, `next build`, existing e2e 26/26, 4 new flow scenarios (kept outside the project).
- Still static in demo: department dashboards and CSV, student dashboard project card, mentor header figures.

## Achievement review and landing content (27 Nov 2026)
- `20261127000001_achievement_review.sql`: trigger blocks self-verification; `decide_achievement` is the only decision path; client review inserts removed (closes 3.3 items 1 and 4). Review list on `/dashboard/mentor/queue`; students see status and feedback.
- Landing: pitch block added above the existing hero in `landing/index.html` and the four built pages (edited by hand, not rebuilt with Vite).
- Verified: tsc, lint, vitest 113/113, build, e2e 26/26, 7 flow scenarios, SQL scenario on local PostgreSQL with stubbed auth/storage. Not tried on real Supabase.
- Correction: the earlier e2e runs lacked `public/landing` in the test copy, so their `/` checks ran against the 404 page. This run included it and passed.
- Still open: 3.3 items 5 and 8.

## Landing scroll spacing (27 Nov 2026)
CSS only (`landing/src/style.css` and the built CSS, by hand): 128px between scroll sections above 900px wide (was 0); the scene slate fades after about 2s (hidden under reduced motion).

## Appendix: Phase 1 inventory
Purpose per file is in Phase 2.

| File | Type | Lines | Bytes | Read status |
|---|---|---|---|---|
| `.DS_Store` | DS_Store | 4 | 8196 | not analysed |
| `.env.example` | example | 25 | 1323 | full |
| `.env.local` | local | 5 | 290 | full |
| `.eslintrc.json` | json | 3 | 40 | full |
| `.gitignore` | gitignore | 30 | 280 | full |
| `INDEX.md` | md | 10 | 425 | full |
| `MERGED_SITE.md` | md | 25 | 1958 | full |
| `PRD.md` | md | 274 | 10554 | full |
| `PRODUCT_BLUEPRINT.md` | md | 247 | 9031 | full |
| `README (4).md` | md | 183 | 5876 | partial |
| `README.md` | md | 217 | 9002 | full |
| `TECH_STACK.md` | md | 308 | 10421 | full |
| `app/(auth)/login/page.tsx` | tsx | 110 | 4408 | full, class strings elided |
| `app/(auth)/signup/page.tsx` | tsx | 157 | 6996 | full, class strings elided |
| `app/(auth)/verify-email/page.tsx` | tsx | 40 | 1995 | full, class strings elided |
| `app/api/waitlist/route.ts` | ts | 30 | 1257 | full |
| `app/architecture/page.tsx` | tsx | 5 | 157 | full, class strings elided |
| `app/auth/callback/route.ts` | ts | 24 | 855 | full |
| `app/dashboard/admin/audit/page.tsx` | tsx | 138 | 4765 | full, class strings elided |
| `app/dashboard/admin/page.tsx` | tsx | 162 | 5762 | full, class strings elided |
| `app/dashboard/admin/users/page.tsx` | tsx | 150 | 5068 | full, class strings elided |
| `app/dashboard/department/achievements/page.tsx` | tsx | 182 | 7124 | full, class strings elided |
| `app/dashboard/department/page.tsx` | tsx | 304 | 12787 | full, class strings elided |
| `app/dashboard/department/pipeline/page.tsx` | tsx | 195 | 7103 | full, class strings elided |
| `app/dashboard/department/reports/page.tsx` | tsx | 175 | 7531 | full, class strings elided |
| `app/dashboard/layout.tsx` | tsx | 5 | 218 | full, class strings elided |
| `app/dashboard/mentor/history/page.tsx` | tsx | 171 | 7170 | full, class strings elided |
| `app/dashboard/mentor/page.tsx` | tsx | 341 | 14664 | full, class strings elided |
| `app/dashboard/mentor/projects/page.tsx` | tsx | 136 | 5167 | full, class strings elided |
| `app/dashboard/mentor/queue/page.tsx` | tsx | 195 | 8160 | full, class strings elided |
| `app/dashboard/student/achievements/page.tsx` | tsx | 191 | 7383 | full, class strings elided |
| `app/dashboard/student/collaborate/page.tsx` | tsx | 320 | 12681 | full, class strings elided |
| `app/dashboard/student/page.tsx` | tsx | 287 | 12980 | full, class strings elided |
| `app/dashboard/student/projects/[id]/page.tsx` | tsx | 338 | 12310 | full, class strings elided |
| `app/dashboard/student/projects/page.tsx` | tsx | 253 | 9868 | full, class strings elided |
| `app/dashboard/student/settings/page.tsx` | tsx | 70 | 2581 | full, class strings elided |
| `app/globals.css` | css | 391 | 13756 | full |
| `app/icon.svg` | svg | 1 | 450 | full |
| `app/landing.css` | css | 84 | 3449 | full |
| `app/layout.tsx` | tsx | 46 | 1600 | full, class strings elided |
| `app/manifest.ts` | ts | 15 | 453 | full |
| `app/not-found.tsx` | tsx | 23 | 1074 | full, class strings elided |
| `app/og/[audience]/route.tsx` | tsx | 12 | 410 | full, class strings elided |
| `app/opengraph-image.tsx` | tsx | 11 | 370 | full, class strings elided |
| `app/page.tsx` | tsx | 78 | 3653 | full, class strings elided |
| `app/robots.ts` | ts | 9 | 280 | full |
| `app/sitemap.ts` | ts | 6 | 298 | full |
| `app/u/[slug]/page.tsx` | tsx | 261 | 10164 | full, class strings elided |
| `components/auth/auth-shell.tsx` | tsx | 21 | 955 | full, class strings elided |
| `components/brand/logo.tsx` | tsx | 40 | 1368 | full, class strings elided |
| `components/collaboration/apply-opportunity-modal.tsx` | tsx | 142 | 5204 | full, class strings elided |
| `components/collaboration/opportunity-card.tsx` | tsx | 110 | 4268 | full, class strings elided |
| `components/collaboration/publish-opportunity-modal.tsx` | tsx | 239 | 8697 | full, class strings elided |
| `components/command/command-palette-host.tsx` | tsx | 41 | 1208 | full, class strings elided |
| `components/command/command-palette.tsx` | tsx | 169 | 6904 | full, class strings elided |
| `components/department/achievement-category-chart.tsx` | tsx | 86 | 2421 | full, class strings elided |
| `components/department/mentor-activity-table.tsx` | tsx | 67 | 2529 | full, class strings elided |
| `components/department/stage-distribution-chart.tsx` | tsx | 83 | 2349 | full, class strings elided |
| `components/landing/build-panel.tsx` | tsx | 65 | 3785 | full, class strings elided |
| `components/landing/dive.tsx` | tsx | 146 | 6026 | full, class strings elided |
| `components/landing/gate-section.tsx` | tsx | 32 | 1660 | full, class strings elided |
| `components/landing/hero.tsx` | tsx | 136 | 6815 | full, class strings elided |
| `components/landing/landing-root.tsx` | tsx | 88 | 3369 | full, class strings elided |
| `components/landing/recruiter-demo.tsx` | tsx | 113 | 6688 | full, class strings elided |
| `components/landing/scene/scene.ts` | ts | 609 | 20057 | full |
| `components/landing/ship-panel.tsx` | tsx | 45 | 2539 | full, class strings elided |
| `components/landing/static-sections.tsx` | tsx | 113 | 5256 | full, class strings elided |
| `components/landing/student-demo.tsx` | tsx | 122 | 7586 | full, class strings elided |
| `components/landing/teacher-demo.tsx` | tsx | 126 | 7112 | full, class strings elided |
| `components/landing/use-in-view.ts` | ts | 25 | 736 | full |
| `components/landing/waitlist-form.tsx` | tsx | 92 | 5252 | full, class strings elided |
| `components/marketing/footer.tsx` | tsx | 44 | 1741 | full, class strings elided |
| `components/marketing/marketing-nav.tsx` | tsx | 100 | 3853 | full, class strings elided |
| `components/marketing/mesh.tsx` | tsx | 71 | 2560 | full, class strings elided |
| `components/mentor/review-decision-modal.tsx` | tsx | 155 | 5985 | full, class strings elided |
| `components/navigation/dashboard-shell.tsx` | tsx | 25 | 933 | full, class strings elided |
| `components/navigation/menu-sheet.tsx` | tsx | 102 | 3934 | full, class strings elided |
| `components/navigation/mobile-nav.tsx` | tsx | 57 | 2114 | full, class strings elided |
| `components/navigation/nav-config.ts` | ts | 112 | 4094 | full |
| `components/navigation/role-switcher.tsx` | tsx | 24 | 911 | full, class strings elided |
| `components/navigation/sidebar.tsx` | tsx | 58 | 2243 | full, class strings elided |
| `components/navigation/topbar.tsx` | tsx | 74 | 3060 | full, class strings elided |
| `components/navigation/use-current-user.ts` | ts | 38 | 1180 | full |
| `components/navigation/user-menu.tsx` | tsx | 110 | 4183 | full, class strings elided |
| `components/profiles/achievement-card.tsx` | tsx | 151 | 4739 | full, class strings elided |
| `components/profiles/achievement-modal.tsx` | tsx | 163 | 6035 | full, class strings elided |
| `components/profiles/profile-editor.tsx` | tsx | 391 | 14759 | full, class strings elided |
| `components/projects/create-project-modal.tsx` | tsx | 303 | 10528 | full, class strings elided |
| `components/projects/points-display.tsx` | tsx | 119 | 5010 | full, class strings elided |
| `components/projects/project-history-timeline.tsx` | tsx | 69 | 2873 | full, class strings elided |
| `components/projects/project-tips.tsx` | tsx | 170 | 6597 | full, class strings elided |
| `components/projects/stage-progress-tracker.tsx` | tsx | 105 | 4234 | full, class strings elided |
| `components/projects/stage-transition-modal.tsx` | tsx | 195 | 6455 | full, class strings elided |
| `components/projects/team-collaborators.tsx` | tsx | 372 | 14825 | full, class strings elided |
| `components/providers/providers.tsx` | tsx | 21 | 693 | full, class strings elided |
| `components/theme/theme-provider.tsx` | tsx | 87 | 3220 | full, class strings elided |
| `components/theme/theme-toggle.tsx` | tsx | 36 | 1482 | full, class strings elided |
| `components/ui/avatar.tsx` | tsx | 30 | 728 | full, class strings elided |
| `components/ui/badge.tsx` | tsx | 33 | 1153 | full, class strings elided |
| `components/ui/button.tsx` | tsx | 102 | 3916 | full, class strings elided |
| `components/ui/card.tsx` | tsx | 49 | 1884 | full, class strings elided |
| `components/ui/chip.tsx` | tsx | 48 | 1368 | full, class strings elided |
| `components/ui/empty-state.tsx` | tsx | 29 | 897 | full, class strings elided |
| `components/ui/field.tsx` | tsx | 74 | 2466 | full, class strings elided |
| `components/ui/file-drop.tsx` | tsx | 119 | 3937 | full, class strings elided |
| `components/ui/input.tsx` | tsx | 49 | 1950 | full, class strings elided |
| `components/ui/modal.tsx` | tsx | 182 | 6913 | full, class strings elided |
| `components/ui/password-input.tsx` | tsx | 25 | 1127 | full, class strings elided |
| `components/ui/progress-ring.tsx` | tsx | 48 | 1393 | full, class strings elided |
| `components/ui/segmented.tsx` | tsx | 92 | 3209 | full, class strings elided |
| `components/ui/skeleton.tsx` | tsx | 19 | 805 | full, class strings elided |
| `components/ui/stage-badge.tsx` | tsx | 34 | 1394 | full, class strings elided |
| `components/ui/switch.tsx` | tsx | 41 | 1312 | full, class strings elided |
| `components/ui/toast.tsx` | tsx | 114 | 4298 | full, class strings elided |
| `docs/CHANGELOG.md` | md | 144 | 12058 | full |
| `docs/LANDING.md` | md | 76 | 6838 | full |
| `docs/PILOT_ONBOARDING.md` | md | 114 | 6469 | full |
| `docs/TRACKER.md` | md | 126 | 15552 | full |
| `docs/UI_AUDIT.md` | md | 47 | 3860 | full |
| `landing/.DS_Store` | DS_Store | 2 | 6148 | not analysed |
| `landing/README.md` | md | 71 | 8364 | full |
| `landing/index.html` | html | 176 | 21168 | full |
| `landing/package.json` | json | 23 | 554 | full |
| `landing/playwright.config.ts` | ts | 7 | 380 | full |
| `landing/public/404.html` | html | 5 | 1401 | full |
| `landing/public/favicon.svg` | svg | 1 | 203 | full |
| `landing/public/models/LICENSE.txt` | txt | 1 | 112 | full |
| `landing/public/models/businessman.glb` | glb | 15009 | 2575380 | header parsed |
| `landing/public/models/construction-worker.glb` | glb | 6783 | 1010888 | header parsed |
| `landing/public/models/elderly-woman.glb` | glb | 6012 | 1154928 | header parsed |
| `landing/public/models/hoodie-teen.glb` | glb | 6171 | 907064 | header parsed |
| `landing/public/models/man.glb` | glb | 16556 | 2379904 | header parsed |
| `landing/public/models/scientist.glb` | glb | 6715 | 1810508 | header parsed |
| `landing/public/models/woman.glb` | glb | 12150 | 2531268 | header parsed |
| `landing/public/og-recruiter.png` | png | 1263 | 339530 | viewed/dimensions |
| `landing/public/og-student.png` | png | 1275 | 351243 | viewed/dimensions |
| `landing/public/og-teacher.png` | png | 1465 | 371194 | viewed/dimensions |
| `landing/public/robots.txt` | txt | 3 | 81 | full |
| `landing/public/sitemap.xml` | xml | 1 | 382 | full |
| `landing/scripts/og.mjs` | mjs | 13 | 1711 | full |
| `landing/scripts/pages.mjs` | mjs | 15 | 1400 | full |
| `landing/scripts/size.mjs` | mjs | 5 | 684 | full |
| `landing/src/main.ts` | ts | 197 | 23017 | full |
| `landing/src/scene.ts` | ts | 364 | 32977 | full |
| `landing/src/score.ts` | ts | 87 | 5661 | full |
| `landing/src/style.css` | css | 112 | 18742 | full |
| `landing/src/world.ts` | ts | 153 | 15714 | full |
| `landing/tests/e2e.spec.ts` | ts | 79 | 9081 | full |
| `landing/tsconfig.json` | json | 1 | 215 | full |
| `landing/vite.config.ts` | ts | 5 | 302 | full |
| `lib/auth/actions.ts` | ts | 214 | 5560 | full |
| `lib/collaboration/actions.ts` | ts | 604 | 17988 | full |
| `lib/command-items.ts` | ts | 71 | 4840 | full |
| `lib/department/actions.ts` | ts | 228 | 8962 | full |
| `lib/env.ts` | ts | 15 | 664 | full |
| `lib/landing-content.ts` | ts | 168 | 8420 | full |
| `lib/landing/class-sample.ts` | ts | 41 | 2581 | full |
| `lib/landing/student-evidence.ts` | ts | 56 | 2655 | full |
| `lib/mentor/actions.ts` | ts | 521 | 16821 | full |
| `lib/motion/index.ts` | ts | 29 | 957 | full |
| `lib/og.tsx` | tsx | 32 | 1654 | full, class strings elided |
| `lib/points/actions.ts` | ts | 214 | 5938 | full |
| `lib/profile/actions.ts` | ts | 326 | 8854 | full |
| `lib/project/actions.ts` | ts | 383 | 11471 | full |
| `lib/project/tips.ts` | ts | 210 | 8118 | full |
| `lib/safe-redirect.ts` | ts | 16 | 608 | full |
| `lib/scene/capability.ts` | ts | 54 | 2621 | full |
| `lib/scene/nodes.ts` | ts | 101 | 3741 | full |
| `lib/scene/score.ts` | ts | 198 | 8611 | full |
| `lib/scene/store.ts` | ts | 126 | 3423 | full |
| `lib/site.ts` | ts | 19 | 783 | full |
| `lib/stages.ts` | ts | 46 | 1654 | full |
| `lib/supabase/client.ts` | ts | 9 | 229 | full |
| `lib/supabase/middleware.ts` | ts | 37 | 1053 | full |
| `lib/supabase/server.ts` | ts | 29 | 864 | full |
| `lib/utils.ts` | ts | 15 | 563 | full |
| `lib/validation/auth.ts` | ts | 37 | 1345 | full |
| `lib/validation/collaboration.ts` | ts | 60 | 2339 | full |
| `lib/validation/department.ts` | ts | 15 | 564 | full |
| `lib/validation/mentor.ts` | ts | 22 | 964 | full |
| `lib/validation/points.ts` | ts | 36 | 1226 | full |
| `lib/validation/profile.ts` | ts | 105 | 3442 | full |
| `lib/validation/project.ts` | ts | 76 | 2901 | full |
| `lib/waitlist.ts` | ts | 47 | 2238 | full |
| `middleware.ts` | ts | 38 | 1218 | full |
| `next-env.d.ts` | ts | 5 | 233 | full |
| `next.config.js` | js | 55 | 1162 | full |
| `package-lock.json` | json | 11261 | 395187 | parsed |
| `package.json` | json | 55 | 1759 | full |
| `playwright.config.ts` | ts | 41 | 1400 | full |
| `postcss.config.js` | js | 6 | 83 | full |
| `public/campus-illustration.svg` | svg | 5 | 512 | full |
| `public/campus-innovation-logo.svg` | svg | 1 | 450 | full |
| `public/campus-photo.jpg` | jpg | 290 | 79884 | viewed/dimensions |
| `public/landing/404.html` | html | 5 | 1401 | compared with source |
| `public/landing/assets/index-BzRcu4el.js` | js | 5 | 20275 | partial: marker check |
| `public/landing/assets/index-DWkS8gKH.css` | css | 1 | 18442 | partial: marker check |
| `public/landing/assets/scene-CXd_5Gtb.js` | js | 36 | 30114 | partial: marker check |
| `public/landing/assets/three-BI2JGhR_.js` | js | 4043 | 627756 | partial: marker check |
| `public/landing/favicon.svg` | svg | 1 | 203 | compared with source |
| `public/landing/for/recruiter/index.html` | html | 177 | 21294 | compared with source |
| `public/landing/for/student/index.html` | html | 177 | 21294 | compared with source |
| `public/landing/for/teacher/index.html` | html | 177 | 21293 | compared with source |
| `public/landing/index.html` | html | 177 | 21291 | compared with source |
| `public/landing/models/LICENSE.txt` | txt | 1 | 112 | compared with source |
| `public/landing/models/businessman.glb` | glb | 15009 | 2575380 | header parsed |
| `public/landing/models/construction-worker.glb` | glb | 6783 | 1010888 | header parsed |
| `public/landing/models/elderly-woman.glb` | glb | 6012 | 1154928 | header parsed |
| `public/landing/models/hoodie-teen.glb` | glb | 6171 | 907064 | header parsed |
| `public/landing/models/man.glb` | glb | 16556 | 2379904 | header parsed |
| `public/landing/models/scientist.glb` | glb | 6715 | 1810508 | header parsed |
| `public/landing/models/woman.glb` | glb | 12150 | 2531268 | header parsed |
| `public/landing/og-recruiter.png` | png | 1263 | 339530 | viewed/dimensions |
| `public/landing/og-student.png` | png | 1275 | 351243 | viewed/dimensions |
| `public/landing/og-teacher.png` | png | 1465 | 371194 | viewed/dimensions |
| `public/landing/robots.txt` | txt | 3 | 81 | compared with source |
| `public/landing/sitemap.xml` | xml | 1 | 382 | compared with source |
| `scripts/check-claims.mjs` | mjs | 31 | 1509 | full |
| `scripts/contrast.mjs` | mjs | 115 | 5884 | full |
| `src/components/ArchitectureExplorer.tsx` | tsx | 222 | 8270 | full, class strings elided |
| `src/design/tokens.css` | css | 44 | 1210 | full |
| `src/design/tokens.ts` | ts | 34 | 979 | full |
| `supabase/.temp/cli-latest` | temp/cli-latest | 0 | 0 | empty |
| `supabase/migrations/20261111000000_core_schema.sql` | sql | 191 | 9690 | full |
| `supabase/migrations/20261111000001_rls_policies.sql` | sql | 366 | 11261 | full |
| `supabase/migrations/20261111000002_stage_transition_rpc.sql` | sql | 162 | 4850 | full |
| `supabase/migrations/20261112000000_profile_links_and_evidence.sql` | sql | 55 | 1808 | full |
| `supabase/migrations/20261113000000_project_enhancements.sql` | sql | 180 | 5867 | full |
| `supabase/migrations/20261113000001_enhancements_schema.sql` | sql | 191 | 7478 | full |
| `supabase/migrations/20261124000000_waitlist.sql` | sql | 17 | 948 | full |
| `supabase/production_schema_consolidated.sql` | sql | 618 | 28448 | full |
| `supabase/seed.sql` | sql | 37 | 1148 | full |
| `tailwind.config.ts` | ts | 115 | 4250 | full |
| `tests/e2e/home.spec.ts` | ts | 274 | 15645 | full |
| `tests/e2e/mentor-department-workflows.spec.ts` | ts | 32 | 1988 | full |
| `tests/e2e/scene.spec.ts` | ts | 124 | 6823 | full |
| `tests/e2e/student-workflows.spec.ts` | ts | 41 | 2075 | full |
| `tests/e2e/ui-audit.spec.ts` | ts | 72 | 2871 | full |
| `tests/setup.ts` | ts | 1 | 36 | full |
| `tests/unit/auth-authorization.test.ts` | ts | 145 | 5671 | full |
| `tests/unit/department-analytics.test.ts` | ts | 91 | 3790 | full |
| `tests/unit/enhancements.test.ts` | ts | 204 | 7079 | full |
| `tests/unit/env.test.ts` | ts | 14 | 544 | full |
| `tests/unit/file-drop.test.tsx` | tsx | 33 | 1588 | full, class strings elided |
| `tests/unit/landing-demos.test.ts` | ts | 101 | 5560 | full |
| `tests/unit/mentor-review.test.ts` | ts | 82 | 3243 | full |
| `tests/unit/modal.test.tsx` | tsx | 44 | 1449 | full, class strings elided |
| `tests/unit/profile-achievements.test.ts` | ts | 202 | 7542 | full |
| `tests/unit/project-tracker.test.ts` | ts | 238 | 8813 | full |
| `tests/unit/safe-redirect.test.ts` | ts | 25 | 844 | full |
| `tests/unit/score.test.ts` | ts | 133 | 6190 | full |
| `tests/unit/security-audit.test.ts` | ts | 137 | 5784 | full |
| `tests/unit/stage-badge.test.tsx` | tsx | 28 | 1178 | full, class strings elided |
| `tsconfig.json` | json | 39 | 657 | full |
| `types/index.ts` | ts | 247 | 5372 | full |
| `vercel.json` | json | 35 | 788 | full |
| `vitest.config.ts` | ts | 13 | 364 | full |
| `Campus Innovation OS.zip` | zip | 60497 | 17870597 | listed and diffed |

## Platform completion (28 Nov migration)
L5, L6, L7, L9 and security findings 5 and 8 fixed; sample data removed from live paths. Current state: `docs/REQUIREMENTS_STATUS.md`, `docs/SECURITY.md`, `docs/TESTING.md`.
