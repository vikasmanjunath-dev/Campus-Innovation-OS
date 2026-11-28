# Campus Innovation OS — 3D scroll-driven landing page (demo build)

**Idea of the scene (from the product docs):** a project's life is the Idea-to-Impact journey: Idea, Prototype, Validation, Pilot, Launched. A stage change is a mentor-decided request with evidence, never an edit. The page is one continuous cinematic shot down a campus road at dawn. Each stage is a set built under an arch (studio, workshop, review hall with a stage-progress board, pilot kiosk, launch pad) with its own character: student at a laptop, builder with a hammer, mentor with a clipboard, three pilot testers, the department head and a recruiter, all procedural and animated. The 240 sample projects are lanterns floating near the stage they have reached (most early, few launched: a Department Pulse funnel), coloured by evidence level. The sky brightens from night (or pale morning in light theme) to sunrise as you scroll; at the end a rocket lifts off and the camera cranes up over the whole campus. Recruiter discovery is a later phase in the docs, so it is labelled that way.

**Real people:** the hero cast are rigged human models (CC0, [Grab3D](https://grab3d.com/free-rigged-3d-models/): hoodie student, construction-worker builder, scientist mentor, two testers, businessman dean, woman in a blazer as recruiter), simplified to 10-35k triangles with 1K WebP textures (`public/models`, ~13 MB, loaded lazily after the scene starts; licence note in `public/models/LICENSE.txt`). Standers use a neutral frame of the walk clip with breathing and head turns; the dean, recruiter, a tester and the older woman walk patrol paths. If a model fails to load, the procedural stand-in (`buildCast`) stays. Rebuild the files with `gltf-transform weld/simplify/resize/webp` from the originals.

**Life in the shot:** ~100 background extras of real scale (instanced, vertex-shader walk cycles, mixed clothes and skin tones) walk the campus paths and gather at the launch; hero cast have faces and PBR shading; real depth of field keeps the hero in focus and softens the crowd and lanterns.

**Cinematic layer:** lit scene (hemisphere, key, and a low sun that casts long soft shadows), desktop film stack (bloom, lens chromatic aberration, teal/orange grade; dropped first by the frame guard, off on mobile), exponential fog tinted by the horizon, procedural sky with clouds, stars and sun, anamorphic lens streak, handheld camera sway, vignette and film grain (CSS), scene slates. 0 textures; ~40 draw calls.

Theme: taken only from the project design tokens (docs/UI_AUDIT.md, tokens.css in the Next.js sibling build): canvas #FBFBFD light / #000 dark, glass surfaces, sunrise mesh hero, Times display serif, system sans and mono (no web fonts). Audience accents are brand roles: Student = Build blue, Teacher = Mentor green, Recruiter = Analytics purple. The whole page, including the 3D canvas, follows the light/dark toggle (system by default): dark = additive light on #000, light = subtractive "ink" blending on #FBFBFD.

Stack: Vite + TypeScript + three.js (own lazy chunk), no UI kit. (The brief defaulted to Next.js static export; Vite was chosen because the page is one static document and ships ~8 kB gz of first-load JS.)

## Run, test, deploy
```bash
npm install
npm run dev        # http://localhost:4400 (add ?guard=off to keep Full mode in a slow preview)
npm run build      # typecheck + build + per-audience pages in dist/for/*
npm run preview    # http://localhost:4401
npm test           # Playwright (uses installed Chrome; needs `npm run preview` free on 4401)
npm run og         # regenerate public/og-*.png from page copy
npm run size       # gz bundle sizes
```
Deploy `dist/` to any static host (it serves `404.html`). Before launch replace `campus-innovation-os.example` in `index.html`, `public/robots.txt`, `public/sitemap.xml`, `scripts/pages.mjs`.
Waitlist: set `VITE_FORM_ENDPOINT` at build time (JSON POST `{email, role, college}`). Empty = mock mode, which says plainly that nothing was sent.

## Edit content
Copy lives in `index.html` (readable with no JS) and `COPY` in `src/main.ts` (audience swap). Sample data is generated in `src/score.ts` (`makeBuilders`) and `src/main.ts` (class of 12).

## Scene score (`src/score.ts`, no three.js import)
| Gate | p range | z | Camera dwell p | Scene element | DOM demo |
|---|---|---|---|---|---|
| Intro | 0.00–0.12 | – | 0 → 0.12 | dust field, drift | hero, audience cards |
| 1 Idea | 0.12–0.30 | -40 | 0.21 | gate rings, your node ignites | A: project builder |
| 2 Prototype | 0.30–0.50 | -85 | 0.40 | commit branch grows (tube + 8 commit points) | repo/CI states (static sample) |
| 3 Validation | 0.50–0.68 | -130 | 0.59 | milestone ring, 5 segments fill; class nodes | B: class tracker |
| 4 Pilot | 0.68–0.86 | -175 | 0.77 | four evidence orbs light | evidence tags |
| 5 Launched | 0.86–1.00 | -220 | 0.93 → 1.0 | camera swings to a side view: every sample project at its stage, sunrise at the end | C: Department Pulse funnel + public-portfolio filters |

Section heights in `index.html` = range width × `DIVE_VH` (1400 vh). Progress p is computed per section (`onScroll`), so it also holds on mobile where sections shrink. Camera: `CatmullRomCurve3` through anchors, `easeInOutCubic` per segment, exponential damping, ±2° pointer parallax. Nodes: one `InstancedMesh` (240) plus one instanced halo mesh; no textures; ≈ 25 draw calls.

## Performance and safety
3D loads after `load` + idle, as its own chunk. Calm starts for reduced motion, Save-Data, deviceMemory ≤ 4, no WebGL2, software/low-end GPU. Frame guard: median of 90 frames > 28 ms sheds cost in steps (DPR 1.25 → shadows off → film post off → half crowd/particles, DPR 1); Calm only as a last resort (median > 45 ms) and never after the visitor clicked Full; ignores the first 90 frames, hidden tabs and one-off stutters; never auto-restores. Rendering pauses when hidden or off-screen; unmount disposes everything and swaps the canvas (a lost context cannot be reused).

## Results (24 Nov 2026, local machine)
| Check | Result |
|---|---|
| First-load JS | 8.7 kB gz (budget 170) |
| 3D chunks | 129.0 kB gz (budget 600): three 122.3 + scene/figures 6.6 |
| CSS / HTML | 5.0 kB / 6.2 kB gz |
| Playwright | 12 / 12 pass |
| Lighthouse mobile, 3 runs (headless Chrome, **Calm path**) | perf 0.82 (noisy run) / 1.00, a11y 1.00, SEO 1.00, best-practices 1.00 |
| Typecheck, build | pass |

## Not proven yet
- **Humans are CC0 stylised-realistic models, not photographs.** No idle/talk/typing clips exist in the free set (only walk and run), so standers hold a neutral frame; props (laptop, clipboard) are not attached. Model files add ~13 MB (lazy). Triangle budget (150k) is exceeded on desktop when all models, the crowd and the world draw together; the frame guard sheds post-processing first.
- **Full-3D frame times on a real mid-range phone: not measured.** Headless Chrome uses software GL, so Lighthouse exercised the Calm path. The frame guard is untested on hardware.
- **Lighthouse perf of Full mode** not measured.
- Not done: broken-link crawl in CI, CI config itself, manual passes at 768 px and with 4× CPU throttle, gyro parallax, captions (no video shipped), bloom (glow is shader-faked), self-hosted font subsetting beyond fontsource files, real domain/OG URLs.
- The CI check and repo verification, real teacher/recruiter accounts, and any pilot, hiring, or security-audit claim do not exist. The page says so.
- Waitlist runs in mock mode until you set an endpoint; end-to-end against a real endpoint is untested (tested against a mocked route).
- Light-theme 3D (subtractive ink) was checked by eye on Student/Teacher only; no pixel tests.
- Clickable nodes, opaque chrome and the token theme were ported from the sibling Next.js build (`campus-os-next`, untouched). Its own test results are its own.

## Next 5, ranked by expected sign-up lift
1. Replace sample data with one real pilot class and a named teacher quote (with permission).
2. Real waitlist endpoint plus confirmation email with the promised timing.
3. Student-first share card: a generated profile page a student can post.
4. Real repo/CI checker for the Verified tag, shown as a live demo on 3 sample public repos.
5. Measure on a Moto G-class phone and tune the frame budget; add a 15 s captioned walkthrough.
