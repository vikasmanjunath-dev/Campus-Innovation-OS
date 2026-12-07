# UI/UX audit and fixes

Stack kept: Next.js 14, Tailwind, Framer Motion, Supabase. Theme: Apple-style, translucent, curvy, with a Times New Roman display serif for headlines and the system sans for UI.

## Verified (all run on the production build)

| Check | Result |
| --- | --- |
| `tsc --noEmit` | 0 errors |
| `next lint` | clean |
| `npm test` (Vitest) | 87 pass (69 existing + 18 new: safe redirect, file drop, modal focus) |
| `npm run test:contrast` | 121/121 token pairs pass, light and dark |
| `npm run build` | succeeds, landing 164 kB first load |
| Playwright | 28/28 pass |
| axe WCAG 2.1 A/AA | 0 violations on `/`, `/login`, `/signup`, student, projects, mentor, department, light and dark |

Run e2e: `npm run build && npm start`, then `npm run test:e2e` (set `CHROME_PATH` to use a system Chrome).

## Problems found and fixed

- **Colour system**: ad-hoc palette, failing contrast, hard-coded hexes. Replaced by semantic tokens (light and dark) with an automated contrast gate.
- **Typography and shape**: 9 to 12px text, mixed radii and shadows. Now one Apple-style scale, 12/20/28 radii, three shadows.
- **Landing**: rebuilt with a sunrise mesh hero, Build/Mentor/Analytics cards, Innovation Journey stepper, role preview. Invented statistics removed. Demo video only shows when `NEXT_PUBLIC_DEMO_VIDEO_URL` is set.
- **Navigation**: no mobile nav. Added responsive sidebar, bottom tab bar, menu sheet, role switcher (demo only), command palette (Cmd/Ctrl+K), skip link.
- **Auth**: rewritten with proper labels, inline errors, password reveal. Open-redirect hole in the auth callback closed (`safeRedirectPath`).
- **Dialogs**: four hand-rolled overlays (no focus trap, no Esc, no scroll lock) replaced by one accessible `Modal` (bottom sheet on phones). Project creation is now 3 steps with draft autosave. Evidence upload is a keyboard-operable drag-and-drop with limits shown up front.
- **Bugs caught by the new tests**: focus trap never attached when a modal mounted open; two `<h1>` per page; button names not containing their visible text; low-contrast labels in the segmented control and dark-mode link badges; 11px horizontal overflow in the landing nav at 768px.
- **Dashboards**: dark gradient heroes replaced with light surfaces; invalid classes (`shadow-2xs`, `backdrop-blur-xs`, `animate-in`) removed; `<Link><Button>` nesting replaced with `ButtonLink`; loading skeletons on department charts; shared segmented control.
- Dead `src/components/previews` removed; stale nested copy of the project excluded.

## Not done (needs your decision or more work)

- Mentor queue keyboard shortcuts (J/K/A/R), undo toasts, admin analytics with sparklines, accessible chart table alternatives, formula-injection-safe CSV export, and search/empty states on every list. The primitives exist (`EmptyState`, `Skeleton`, `Toast`, `Segmented`); the pages are not all wired.
- Evidence upload records file metadata only. Nothing is sent to Supabase Storage yet, so the progress ring was not added.
- Remaining dashboard pages (collaboration, department sub-pages, admin) got the token and component sweep but not a structural redesign.

## Out of scope but worth fixing

- Route guard: `middleware.ts` only checks that a Supabase auth cookie exists (and is skipped when the Supabase URL is unset or local). It does not validate the session or the user's role, so any signed-in user can open any `/dashboard/*` path. Enforce role server-side.
- No rate limiting on auth actions.
- The data model has 5 stages; the original brief described 6. `lib/stages.ts` is the single source of truth.
- Mentor options in project creation use placeholder ids (`mock-mentor-id`).
- Demo data (Aarav Sharma, Dr. Radhika Nair) is hard-coded on dashboards.

## To supply

Campus name, logo, domain, Supabase keys (`.env.example`), optional demo video URL.
