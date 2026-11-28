# Bugs

Earlier fixed bugs are listed in [docs/CHANGELOG.md](docs/CHANGELOG.md).

| ID | Repro | Root cause | Fix | Regression test | Status |
|---|---|---|---|---|---|
| BG01 | `GET /_next/image?url=/icon.svg&w=64&q=75` is served | Next 14 enables the optimizer by default; it has RCE advisories | `images.unoptimized` | tests/e2e/security-surface.spec.ts | VERIFIED |
| BG02 | At 375px the project, achievements and review-history pages scrolled sideways | Non-wrapping rows | wrap and truncate | tests/flows/mobile.spec.ts | VERIFIED |
| BG03 | Some actions passed any string to the database; role lookup was callable from the browser | Missing validation; export in a "use server" file | validate IDs; unexport | tests/unit/action-ids.test.ts | VERIFIED |
| BG04 | A failed query looked like an empty list | Read errors were ignored | throw on error; page-level notice | tests/e2e/load-failure.spec.ts, tests/unit/live-actions.test.ts | VERIFIED |
| BG06 | Pages violated the content policy after the Zod 4 upgrade | Zod 4 probes `new Function` | `z.config({ jitless: true })` | tests/flows/csp.spec.ts | VERIFIED |
| BG07 | `npm test` exited 1 although all 153 tests passed (4 unhandled errors), so CI would have failed; earlier "unit pass" records missed it | Server actions called `cookies()` outside a request; the check script ignored the exit code | mock `next/headers` in tests/setup.ts; check script prints the exit code | `npm test` exit code | VERIFIED |
