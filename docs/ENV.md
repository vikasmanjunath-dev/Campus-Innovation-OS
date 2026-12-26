# Environment variables

Version: 1.0 | Status: Draft | Owner: Manjunath | Classification: internal
Current as of: dfe8577, 2026-12-25

Question answered: what can be set, who reads it and what happens? Template: [.env.example](../.env.example). `CI` and `NODE_ENV` are set by the tools.

| Variable | Read by | Default | Effect |
| --- | --- | --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | lib/env.ts, lib/supabase/*, lib/site.ts, next.config.js | empty | Hosted or local database URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | lib/env.ts, lib/supabase/* | empty | Browser key; row security applies |
| SUPABASE_SERVICE_ROLE_KEY | lib/env.ts, scripts/backup-evidence.mjs | empty | **Secret, server only.** Bypasses row security |
| NEXT_PUBLIC_APP_URL | lib/env.ts, lib/auth/*, lib/site.ts | empty | Base URL for auth redirects and emails |
| NEXT_PUBLIC_DEMO_MODE | lib/site.ts | unset (automatic) | `true` forces demo data, `false` connects to local Supabase |
| DEMO_MENTOR_TEST | lib/demo/store.ts | unset | `true` adds the five mentor-test requests |
| CSP_ENFORCE | next.config.js | unset (report only) | `true` blocks instead of reporting |
| WAITLIST_FILE | lib/waitlist.ts | OS temp dir | Where demo waitlist rows are appended |
| WAITLIST_RATE_MAX | lib/waitlist.ts | 5 per 10 min | Waitlist rate limit |
| VITE_FORM_ENDPOINT | landing/src/main.ts | empty | Landing form target, fixed at build |
| LH_PORT | scripts/lighthouse.mjs | 3131 | Lighthouse server port |
| LOAD_USERS / LOAD_SECONDS | scripts/load-test.mjs | 200 / 60 | Load test size |
| CHROME_PATH | playwright configs, scripts/lighthouse.mjs | unset | Browser binary for tests |
| LIVE_URL, LIVE_MAIL_URL, LIVE_DB_CONTAINER, LIVE_CONFIRM, LIVE_PERF, NO_WEBSERVER | tests/live, playwright configs | see files | Test-run switches only |

## Gaps
- `.env.example` lists the first four and, commented out, `NEXT_PUBLIC_DEMO_MODE` and `WAITLIST_FILE`; `CSP_ENFORCE`, `DEMO_MENTOR_TEST`, `WAITLIST_RATE_MAX` and `VITE_FORM_ENDPOINT` are not in it.
- `NEXT_PUBLIC_DEMO_VIDEO_URL` appears in `ANALYSIS_REPORT.md`; no reader found in `app`, `lib`, `scripts` or `landing`.

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-25 | Created |
