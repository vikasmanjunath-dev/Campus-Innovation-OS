# Quality backlog

Feature-by-feature hardening. ⬜ todo · ✅ done (test or browser evidence) · ➖ no defect found.

| ID | Area | Check | Pri | Status | Note |
|---|---|---|---|---|---|
| Q-001 | create project (`components/projects/create-project-modal.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | create-project-modal.test.tsx; drafts keyed per account |
| Q-002 | create project (`components/projects/create-project-modal.tsx`) | double submit, stale state and lost input | P1 | ✅ | create-project-modal.test.tsx; drafts keyed per account |
| Q-003 | create project (`components/projects/create-project-modal.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | dialogs-a11y.spec.ts: axe in light and dark, focus stays inside, Escape closes |
| Q-004 | invite and remove teammates (`components/projects/team-collaborators.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | team-collaborators.test.tsx; stuck submit, stale auto-close, duplicate offer fixed |
| Q-005 | invite and remove teammates (`components/projects/team-collaborators.tsx`) | double submit, stale state and lost input | P1 | ✅ | team-collaborators.test.tsx; stuck submit, stale auto-close, duplicate offer fixed |
| Q-006 | invite and remove teammates (`components/projects/team-collaborators.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | axe passes; Tab order, visible focus and reachability checked by keyboard-order.spec.ts |
| Q-007 | request a stage change (`components/projects/stage-transition-modal.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | stage-transition-modal.test.tsx; missing and empty file messages fixed |
| Q-008 | request a stage change (`components/projects/stage-transition-modal.tsx`) | double submit, stale state and lost input | P1 | ✅ | stage-transition-modal.test.tsx; missing and empty file messages fixed |
| Q-009 | request a stage change (`components/projects/stage-transition-modal.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | dialogs-a11y.spec.ts: axe in light and dark, focus stays inside, Escape closes |
| Q-010 | command palette (`components/command/command-palette.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | command-palette.test.tsx; sample people hidden in live mode, sign-out fixed |
| Q-011 | command palette (`components/command/command-palette.tsx`) | double submit, stale state and lost input | P1 | ✅ | command-palette.test.tsx; sample people hidden in live mode, sign-out fixed |
| Q-012 | command palette (`components/command/command-palette.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | command-palette.test.tsx; sample people hidden in live mode, sign-out fixed |
| Q-013 | publish an opening (`components/collaboration/publish-opportunity-modal.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | publish-opportunity-modal.test.tsx; dropped skill and spots field fixed |
| Q-014 | publish an opening (`components/collaboration/publish-opportunity-modal.tsx`) | double submit, stale state and lost input | P1 | ✅ | publish-opportunity-modal.test.tsx; dropped skill and spots field fixed |
| Q-015 | publish an opening (`components/collaboration/publish-opportunity-modal.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | axe passes; Tab order, visible focus and reachability checked by keyboard-order.spec.ts |
| Q-016 | submit an achievement (`components/profiles/achievement-modal.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | achievement-modal.test.tsx; orphaned uploads and bad dates fixed |
| Q-017 | submit an achievement (`components/profiles/achievement-modal.tsx`) | double submit, stale state and lost input | P1 | ✅ | achievement-modal.test.tsx; orphaned uploads and bad dates fixed |
| Q-018 | submit an achievement (`components/profiles/achievement-modal.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | dialogs-a11y.spec.ts: axe in light and dark, focus stays inside, Escape closes |
| Q-019 | edit profile (`components/profiles/profile-editor.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | profile-editor.test.tsx: saved, refused and failed |
| Q-020 | edit profile (`components/profiles/profile-editor.tsx`) | double submit, stale state and lost input | P1 | ✅ | profile-editor.test.tsx: typed entries saved; button disabled while saving |
| Q-021 | edit profile (`components/profiles/profile-editor.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | axe passes; Tab order, visible focus and reachability checked by keyboard-order.spec.ts |
| Q-022 | light/dark theme (`components/theme/theme-provider.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | theme-provider.test.tsx |
| Q-023 | light/dark theme (`components/theme/theme-provider.tsx`) | double submit, stale state and lost input | P1 | ➖ | the theme is a local setting; nothing is submitted |
| Q-024 | light/dark theme (`components/theme/theme-provider.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | axe passes; Tab order, visible focus and reachability checked by keyboard-order.spec.ts |
| Q-025 | openings, applications, invitations (`app/dashboard/student/collaborate/page.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | collaborate-page.test.tsx: accepted and refused answers |
| Q-026 | openings, applications, invitations (`app/dashboard/student/collaborate/page.tsx`) | double submit, stale state and lost input | P1 | ✅ | collaborate-page.test.tsx: one answer per invitation |
| Q-027 | openings, applications, invitations (`app/dashboard/student/collaborate/page.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | axe passes; Tab order, visible focus and reachability checked by keyboard-order.spec.ts |
| Q-028 | project list and filters (`app/dashboard/student/projects/page.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | student-projects-page.test.tsx, my-projects-live.test.ts; live counts and list states fixed |
| Q-029 | project list and filters (`app/dashboard/student/projects/page.tsx`) | double submit, stale state and lost input | P1 | ✅ | student-projects-page.test.tsx, my-projects-live.test.ts; live counts and list states fixed |
| Q-030 | project list and filters (`app/dashboard/student/projects/page.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | student-projects-page.test.tsx, my-projects-live.test.ts; live counts and list states fixed |
| Q-031 | project workspace (`app/dashboard/student/projects/[id]/page.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | project-workspace-page.test.tsx: reload and failed load |
| Q-032 | project workspace (`app/dashboard/student/projects/[id]/page.tsx`) | double submit, stale state and lost input | P1 | ✅ | project-workspace-page.test.tsx: page kept during reload |
| Q-033 | project workspace (`app/dashboard/student/projects/[id]/page.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | axe passes; Tab order, visible focus and reachability checked by keyboard-order.spec.ts |
| Q-034 | mentor overview (`app/dashboard/mentor/page.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | mentor-overview-page.test.tsx: failed queue load |
| Q-035 | mentor overview (`app/dashboard/mentor/page.tsx`) | double submit, stale state and lost input | P1 | ✅ | mentor queue kept during reload; decision buttons disabled while pending |
| Q-036 | mentor overview (`app/dashboard/mentor/page.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | dialogs-a11y.spec.ts: axe in light and dark, focus stays inside, Escape closes |
| Q-037 | sign up (`app/(auth)/signup/page.tsx`) | behaviour tests: happy, refusal and network failure | P1 | ✅ | signup-login.test.tsx: refusal and request failure |
| Q-038 | sign up (`app/(auth)/signup/page.tsx`) | double submit, stale state and lost input | P1 | ✅ | signup-login.test.tsx: busy until the next page; handle limit |
| Q-039 | sign up (`app/(auth)/signup/page.tsx`) | keyboard, focus and screen-reader names | P2 | ✅ | axe passes; Tab order, visible focus and reachability checked by keyboard-order.spec.ts |
| Q-040 | collaboration server actions, live (`lib/collaboration/actions.ts`) | behaviour tests: happy, refusal and network failure | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-041 | collaboration server actions, live (`lib/collaboration/actions.ts`) | double submit, stale state and lost input | P1 | ➖ | live paths reviewed: errors surfaced, ownership enforced by RPC and row security |
| Q-042 | profile server actions, live (`lib/profile/actions.ts`) | behaviour tests: happy, refusal and network failure | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-043 | profile server actions, live (`lib/profile/actions.ts`) | double submit, stale state and lost input | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-044 | project server actions, live (`lib/project/actions.ts`) | behaviour tests: happy, refusal and network failure | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-045 | project server actions, live (`lib/project/actions.ts`) | double submit, stale state and lost input | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-046 | department server actions, live (`lib/department/actions.ts`) | behaviour tests: happy, refusal and network failure | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-047 | department server actions, live (`lib/department/actions.ts`) | double submit, stale state and lost input | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-048 | admin server actions, live (`lib/admin/actions.ts`) | behaviour tests: happy, refusal and network failure | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-049 | admin server actions, live (`lib/admin/actions.ts`) | double submit, stale state and lost input | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-050 | sign-in server actions, live (`lib/auth/actions.ts`) | behaviour tests: happy, refusal and network failure | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-051 | sign-in server actions, live (`lib/auth/actions.ts`) | double submit, stale state and lost input | P1 | ➖ | owned by the documentation session (server actions and validation) |
| Q-052 | whole app | coverage floor in CI so it cannot fall | P2 | ✅ | CI runs test:coverage with a line threshold |
| Q-053 | whole app | full browser and axe sweep on the final build | P2 | ✅ | 121 browser and axe tests, 54 journeys passed on cae4191 |
| Q-054 | whole app | Lighthouse on every page | P2 | 🟡 | layout shift fixed, last on the mentor queue (0.098 to 0). Simulated phone LCP, demo mode: student dashboard 0.8 s; department and admin 0.8 s; projects, mentor, mentor queue, openings and project workspace 3.6 to 4.4 s (0.3 to 0.8 s observed), where the main content waits for a client-side fetch |
| Q-055 | whole app | dependency audit | P2 | ✅ | npm audit: 0 vulnerabilities |
| Q-056 | whole app | bundle size per route | P2 | ✅ | measured per page (gzip JS): 208-354 KB; department charts now load on demand, 450 to 324 KB |
| Q-057 | whole app | remove tests that only read source text once behaviour tests exist | P2 | ⬜ | |
| Q-058 | invitations, department and admin forms | double submit and cancelled edits | P1 | ✅ | department-forms.test.tsx |
| Q-059 | sign up and sign in | handle within 30 characters; no early re-enable | P1 | ✅ | signup-login.test.tsx |
| Q-060 | evidence files | tab opened during the click; failures reported | P1 | ✅ | open-evidence.test.ts |
| Q-061 | team panel | invites offered only to the team | P1 | ✅ | team-collaborators.tsx |
| Q-062 | profile completeness | counts only the person's own achievements | P1 | ✅ | profile-editor.tsx |
| Q-063 | CSV downloads | every spreadsheet opens as UTF-8 | P2 | ✅ | download.test.ts |
| Q-064 | department monthly trend | buckets by UTC month while dates show India time (owner decision) | P3 | ⬜ | |
| Q-065 | evidence files, live | project teammates were refused each other's evidence | P0 | ✅ | live-evidence-access.test.ts |
| Q-066 | team, stage requirement and achievement review actions, live | behaviour tests: happy, refusal and failed read | P1 | ✅ | live-team-requirements-achievements.test.ts |
| Q-067 | pages while loading | late content pushed the page down (layout shift up to 0.69) | P1 | ✅ | layout-stability.spec.ts; now 0.013 or less |
