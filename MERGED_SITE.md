# Campus Innovation OS: complete site (landing merged into the app)

- **`/`, `/for/<student|teacher|recruiter>`**: the cinematic 3D landing (Vite + three.js, source in `landing/`, built output in `public/landing/`, served through the rewrites in `next.config.js`).
- **`/login`, `/signup`, `/dashboard/*`, `/u/<slug>`, `/api/waitlist`**: the Next.js app from `CAMPUS_INVENTION_fixed.zip`, unchanged. The landing's "Sign in" and "Create profile" link here; its waitlist form posts to `/api/waitlist`.
- The original Next landing (`app/page.tsx`) is still in the app but hidden behind the rewrite.

## Run
```bash
cp .env.example .env.local        # for a no-Supabase demo set NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
npm ci
npm run build:landing             # rebuilds landing/ into public/landing/ (needs network for npm)
npm run build && npm start        # http://localhost:3000
```
Without real Supabase credentials the dashboards run in demo mode (as the app already does). Landing tests: `cd landing && npm test` (Chrome, port 4401 preview).

## Notes
- Landing theme follows the app's `cios-theme` key (light, dark, system).
- Landing human models (CC0, Grab3D) live in `public/landing/models` (~13 MB). Licence note beside them.
- The landing's canonical and OG URLs still use the placeholder `campus-innovation-os.example`; replace with the real domain.
- Not verified: Supabase-backed auth and storage (no credentials), Lighthouse on the merged site, mobile 3D.

## Verified on a clean copy (24 Nov 2026)
`npm ci`, `tsc --noEmit`, `next lint` (clean), `vitest` 113/113, `next build` (all routes), contrast 121/121, claims check, app e2e (student, mentor/department, UI audit) 26/26 against `next start`, landing e2e 12/12.
`tests/e2e/home.spec.ts` and `scene.spec.ts` (old landing) are ignored in `playwright.config.ts`.
Secrets: the original zip shipped a `.env.local`. It is NOT in the distributed zip; create your own from `.env.example`.
