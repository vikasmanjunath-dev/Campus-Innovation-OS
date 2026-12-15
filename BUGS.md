# Bugs

Earlier fixed bugs are listed in [docs/CHANGELOG.md](docs/CHANGELOG.md).

| ID | Repro | Root cause | Fix | Regression test | Status |
|---|---|---|---|---|---|
| BG01 | `GET /_next/image?url=/icon.svg&w=64&q=75` is served | Next 14 enables the optimizer by default; it has RCE advisories | `images.unoptimized` | tests/e2e/security-surface.spec.ts | VERIFIED |
| BG02 | At 375px the project, achievements and review-history pages scrolled sideways | Non-wrapping rows | wrap and truncate | tests/flows/mobile.spec.ts | VERIFIED |
| BG03 | Some actions passed any string to the database; role lookup was callable from the browser | Missing validation; export in a "use server" file | validate IDs; unexport | tests/unit/action-ids.test.ts | VERIFIED |
| BG04 | A failed query looked like an empty list | Read errors were ignored | throw on error; page-level notice | tests/e2e/load-failure.spec.ts, tests/unit/live-actions.test.ts | VERIFIED |
| BG06 | Pages violated the content policy after the Zod 4 upgrade | Zod 4 probes `new Function` | `z.config({ jitless: true })` | tests/flows/csp.spec.ts | VERIFIED |
| BG08 | Light theme: white on green Accept button (2.0:1) and two grey-on-tint texts (4.4:1) | axe covered only 7 pages | black button text; darker text on tints | tests/e2e/ui-audit.spec.ts (all pages) | VERIFIED |
| BG09 | Open forms: unnamed close buttons, unlabelled opportunity fields, file button name missing its text, low contrast in palette and tracker | forms never checked by axe | labels, names, darker text | tests/e2e/dialogs-a11y.spec.ts | VERIFIED |
| BG10 | If a save call failed to reach the server, its button stayed busy with no message | handlers assumed the call always returns | `lib/attempt.ts` and `finally` | tests/unit/attempt.test.ts | VERIFIED |
| BG11 | In live mode a refused or failed evidence request returned an invented link as success (no screen calls it, but the browser can) | demo fallback not gated on demo mode | return no link and an error | tests/unit/evidence-link.test.ts | VERIFIED |
| BG12 | The public waitlist route read a request body of any size | no cap before parsing | shared `lib/read-capped.ts`, 413 above 4 KB | tests/unit/waitlist-limit.test.ts | VERIFIED |
| BG13 | Failed reads in the project workspace, mentor projects, mentor list, public profile and settings looked like missing data | BG04 fix missed these queries | `orThrow` on each; a failed team-lead insert is logged | tests/unit/workspace-read.test.ts | VERIFIED |
| BG14 | Opening "Publish Opportunity" before projects loaded, then submitting, said to create a project first | button usable while loading | disabled until loaded | tests/live/smoke.spec.ts (found it) | VERIFIED |
| BG15 | Mentor picker and student search said there were none while still loading | empty list used as "not loaded" | distinguish not-loaded from empty | existing flows; no dedicated test | DONE |
| BG16 | In a large department the newest project could be missing from the first page of the pipeline | paging over random id order (T-018, T-032) | sort newest first | tests/live/smoke.spec.ts (found it) | VERIFIED |
| BG17 | A dialog accessibility check failed under load | measured during the fade-in | wait for full opacity | tests/e2e/dialogs-a11y.spec.ts | VERIFIED |
| BG18 | Command palette footer text was hard to read over the translucent panel (contrast 3.92) | secondary text colour on glass; showed once the page behind changed | primary text colour | tests/e2e/dialogs-a11y.spec.ts (found it) | VERIFIED |
| BG07 | `npm test` exited 1 although all 153 tests passed (4 unhandled errors), so CI would have failed; earlier "unit pass" records missed it | Server actions called `cookies()` outside a request; the check script ignored the exit code | mock `next/headers` in tests/setup.ts; check script prints the exit code | `npm test` exit code | VERIFIED |
| BG19 | Go offline, then add or rename a department, reassign a mentor, save a stage requirement or answer an invitation | handlers awaited the action with no failure path | `attempt()` wrapper | tests/unit/write-failure.test.tsx (add department only) | VERIFIED |
| BG20 | Browser accessibility checks fail now and then on a loaded machine (2 of 354 under 10 workers) | contrast measured mid-fade; opacity wait capped at 5 s | re-measure until settled, 15 s opacity wait | tests/e2e (354 of 354 under 10 workers; original two failures were not named, so assumed same cause) | VERIFIED |
| BG21 | A data read fails on mentor, collaborate or project pages: spinner never ends | loaders had no failure path | `useLoad` rethrows to the error screen | tests/unit/hooks.test.tsx | VERIFIED |
| BG22 | Run `anonymise_user`: name and email remain in the sign-in tables | function covered only public tables; runbook's manual step missed the stored name | migration 20261201000025 | tests/sql/platform.sql N2 | VERIFIED |
| BG23 | As department admin, the report's review figures and verification dates are empty on a real backend | read policy allowed only the reviewer and platform admin | migration 20261201000026 | tests/sql/platform.sql Z9 | VERIFIED |
| BG24 | Download my data: mentor decisions and project comments are missing | export queried only rows the user owns | extra queries in `exportMyDataAction` | tests/unit/live-actions.test.ts | VERIFIED |
| BG25 | Break a database rule while saving: the raw constraint text is shown | actions returned `error.message` unchanged | `dbMessage()` | tests/unit/db-error.test.ts | VERIFIED |
| BG26 | A user with over 1000 notifications downloads their data: the rest is missing with no warning | one request per table | `fetchAll` paging | tests/unit/live-actions.test.ts | VERIFIED |
| BG27 | 200 users reading: p95 6.1 s, 27 timeouts or errors | profile and achievement read policies ran a lookup for every candidate row | migration 20261207000027 | scripts/load-test.mjs (manual) | VERIFIED |
| BG28 | Real backend: open the student dashboard or settings and click the public page before the profile loads; the address has no handle and a background request to it never finishes | link drawn with an empty handle | draw it once the handle is known | tests/unit/profile-link.test.tsx | fixed |
| BG29 | Department charts: slices and bars used fixed hex colours, some barely visible in dark mode; axes stayed light-mode grey | colours stored in data, not theme | chart components use theme tokens; colour fields removed; animation off under reduced motion | tests/unit/theme-tokens.test.ts | VERIFIED |
