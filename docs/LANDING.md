# Landing page: the 3D dive

One scroll-driven product story: a project flies through five gates (Idea, Build, Review, Ship, Hired) toward a constellation of sample projects. The 3D is an enhancement. Every word, demo and CTA works without it.

## What it is
- **Audience switch** (Student, Teacher, Recruiter): hero H1, subhead, CTA, accent colour, preview card and glowing nodes change in under 300 ms. State lives in `?for=`, `<html data-audience>` and `localStorage`.
- **Three client-only demos**, all labelled SAMPLE DATA: project builder (gate 1), class tracker (gate 3), builder search (gate 5). Gates 2 and 4 carry a repo/CI preview and evidence tags.
- **Static sections** below the dive: how verification works, privacy and consent, FAQ, not-proven table, waitlist form.
- **Honest limits** are printed at every gate. The gates are a story metaphor, not the app's five lifecycle stages.

## Scene score (single source of truth)
`lib/scene/score.ts` holds every constant and imports nothing, so the main bundle never pulls three.js (a unit test and an e2e test enforce it).

| Stage   | p range     | Gate z | Camera dwell (p, z)  | What lights up in the scene          | DOM panel                |
|---------|-------------|--------|----------------------|--------------------------------------|--------------------------|
| INTRO   | 0.00-0.12   |  none  | start (0.00, z=16)   | dust field, camera drifts forward    | hero + audience cards    |
| IDEA    | 0.12-0.30   |  -18   | (0.21, z=-6)         | gate 1 pulses, spark ignites on type | student demo             |
| BUILD   | 0.30-0.50   |  -46   | (0.40, z=-34)        | commit branch grows with local p     | repo + CI panel          |
| REVIEW  | 0.50-0.68   |  -74   | (0.59, z=-62)        | milestone ring fills with local p    | teacher demo             |
| SHIP    | 0.68-0.86   | -102   | (0.77, z=-90)        | three evidence tags light up         | ship panel               |
| HIRED   | 0.86-1.00   | -130   | (0.91, z=-118)       | camera pulls back, constellation     | recruiter demo + CTA     |


Camera: `CatmullRomCurve3` through `CAMERA_KEYS`, 55% `easeInOutCubic` per segment, damped each frame (`PERF.cameraDamping`), parallax capped at 2 degrees. Nodes: one `InstancedMesh` (240, colour = evidence level).

## Safety and performance
- 3D chunk loads after window load, then idle, as its own chunk (`components/landing/scene/scene.ts`).
- Calm mode starts on: reduced motion, Save-Data, `deviceMemory <= 4`, no WebGL 2, software or old GPU (`lib/scene/capability.ts`).
- Frame guard: 60-frame rolling average above 24 ms triggers, in order, DPR to 1, half the particles, then Calm. It never restores itself. The Calm/Full toggle is always visible.
- Rendering pauses when the tab is hidden or the dive is off-screen. `dispose()` frees geometry, materials, listeners and the GL context.
- URL flags: `?for=student|teacher|recruiter`, `?scene=full|calm` (overrides device checks), `?guard=off` (tests and software-GL screenshots only).

## Edit content
- Copy: `lib/landing-content.ts`. Rules: 18 words or fewer per sentence, active voice, limits stated. `tests/unit/landing-demos.test.ts` enforces sentence length and banned words.
- Audience H1, accent, CTA: `AUDIENCE_META` in `lib/scene/score.ts`.
- Sample data: `lib/scene/nodes.ts` (constellation), `lib/landing/class-sample.ts` (class of 12). Invent no colleges, companies, logos, users or hire counts.
- Proof numbers: the `CLAIMS` ledger. `npm run test:claims` re-derives each from its source.

## Run, test, deploy
```bash
npm ci && npm run build && npm start        # http://localhost:3000
npm run typecheck && npm run lint && npm test && npm run test:contrast && npm run test:claims
NO_WEBSERVER=1 CHROME_PATH=/usr/bin/google-chrome NEXT_PUBLIC_APP_URL=http://localhost:3000 WAITLIST_RATE_MAX=1000 npx playwright test
```
Deploy: set `NEXT_PUBLIC_APP_URL` to the production origin. Apply `supabase/migrations/20261124000000_waitlist.sql` to store waitlist rows in Supabase (insert-only RLS). In demo mode rows go to `$WAITLIST_FILE` or the OS temp directory, which is not durable on serverless hosts.

## Results (2026-11-24, localhost production build, Chrome with software WebGL)
| Check | Result |
|---|---|
| Typecheck, lint | clean |
| Unit tests | 113 pass (score table, sample data, demo logic, copy rules, waitlist) |
| Playwright | 57 pass: hero without JS, audience switch (<300 ms), `?for=` deep links, all three demos, Calm fallback and each trigger, frame guard to Calm, pause when hidden, keyboard path, waitlist end to end (real route, honeypot, rate limit), links, SEO, OG images, 404, axe light and dark |
| Lighthouse mobile x3 (Calm, default 4x CPU throttle) | Performance 100/100/100, Accessibility 100, Best Practices 100, SEO 100. LCP 1.1 s, CLS 0.002, TBT 50-90 ms |
| Lighthouse mobile, `?scene=full` (software GL) | Performance 80, TBT 840 ms. Software rendering is far slower than a real GPU, so treat as a floor |
| First-load JS for `/` | 161 kB gz (budget 170) |
| 3D chunk | 129 kB gz, 523 kB raw (budget 600 gz) |
| Draw calls, triangles | 19 max, 30,168 max (budget 100, 150k). No textures |
| Frame time | software GL only: 31-61 ms at 1440x900, 17 ms at 390x844. Not a phone measurement |

## Deviations from the brief
- **Fonts:** system stacks (Times New Roman-style display, system sans, system mono), nothing hosted. That is three families, not two.
- **Bloom:** skipped. Additive-blend shaders give the glow without a post-processing pass.
- **Teacher "click a node":** the 12 sample nodes are buttons in the panel (keyboard reachable). The 3D nodes glow and pulse in step but are not click targets.
- **No live URL:** not deployed. Needs hosting credentials.
- **Recruiter CTA** goes to the waitlist form. The app has no recruiter role. Student and teacher CTAs go to `/signup` (students and faculty mentors).
- **Landing theme:** the dive is always dark. Sections below follow the site light/dark setting.

## Not proven yet
No pilot or hiring results. Repo/CI verification is designed, not built. No recruiter role. No security audit. No data-residency choice or DPDP legal review. No frame times on a real phone. No screen-reader pass. The page states each of these in its own table.

## Top 5 next improvements, by expected sign-up lift
1. **Run one real pilot class and show its raw counts.** Proof beats every other change.
2. **Build the repo and CI checker** so "Verified" is real. It is the page's central promise.
3. **Add a recruiter role with opt-in discoverability.** It unlocks the third audience's CTA.
4. **Record a 30-second captioned screen capture of the gate 1 demo** for the hero. People who watch before typing convert more.
5. **Measure on a mid-range Android phone,** then tune the frame guard. Most visitors arrive on phones.
