# Backlog (working list; TRACKER.md stays the record)
Status: [ ] todo, [x] done, [!] blocked on owner

## Page titles (WCAG 2.4.2)
- [x] B001 student home
- [x] B002 student projects
- [x] B003 project detail
- [x] B004 student achievements
- [x] B005 collaborate
- [x] B006 explore
- [x] B007 settings
- [x] B008 mentor home
- [x] B009 mentor queue
- [x] B010 mentor projects
- [x] B011 mentor history
- [x] B012 department home
- [x] B013 dept members
- [x] B014 dept pipeline
- [x] B015 dept achievements
- [x] B016 dept reports
- [x] B017 admin home
- [x] B018 admin users
- [x] B019 admin audit
- [x] B020 notifications
- [x] B021 login
- [x] B022 signup
- [x] B023 forgot password
- [x] B024 reset password
- [x] B025 architecture
- [x] B026 public profile
- [x] B027 test: every page route has its own title

## Visual check after flattening
- [x] B028 landing hero text legibility
- [ ] B029 login light
- [ ] B030 login dark
- [ ] B031 student home light/dark
- [ ] B032 project detail
- [ ] B033 department charts
- [x] B034 command palette over scrim
- [ ] B035 modal without blur
- [ ] B036 toast solid panel
- [ ] B037 mobile bottom nav
- [ ] B038 avatar and profile banner
- [ ] B039 skeleton visibility without shimmer

## Flatten landing/ site
- [ ] B040 gradients
- [ ] B041 left stripe
- [ ] B042 glass
- [ ] B043 glow
- [ ] B044 large radii
- [ ] B045 rebuild public/landing and run flows

## Dependencies
- [ ] B046 jsdom upgrade to clear 2 high audit findings (dev only; needs download)
- [ ] B047 patch/minor updates (needs download)
- [ ] B048 review major updates: supabase/ssr, framer-motion, eslint, resolvers

## Code health
- [ ] B049 split profile-editor.tsx (423 lines)
- [ ] B050 split team-collaborators.tsx
- [ ] B051 split project detail page
- [ ] B052 split collaborate page
- [ ] B053 raise unit coverage of lib/collaboration
- [ ] B054 raise coverage of lib/profile
- [ ] B055 raise coverage of lib/project
- [ ] B056 coverage report in CI
- [x] B057 remove unused CSS after flatten
- [x] B058 stale 'mesh'/'glass' comments

## SEO and platform
- [ ] B059 sitemap vs noindex audit
- [x] B060 robots disallows dashboard
- [ ] B061 canonical on public pages
- [ ] B062 manifest icons check
- [x] B063 global-error dark mode

## Docs
- [x] B064 README lists test:coverage and tokens.css
- [ ] B065 design notes: flat theme decision
- [ ] B066 reconcile TRACKER with BACKLOG
- [ ] B067 commit other session's docs/ once owner confirms

## Blocked on owner
- [!] B068 T-020 staging
- [!] B069 T-021 restore drill
- [!] B070 T-024 sponsor
- [!] B071 T-025 pilot
- [!] B072 T-026 survey
- [!] B073 T-027 second reviewer
- [!] B074 T-028 decision
- [!] B075 T-046 enforce CSP
- [!] B076 T-047 alerts
- [!] B077 T-108 email
- [!] B078 T-124 accreditation claims
- [!] B079 T-144 3D main-thread blocking
- [!] B080 Terms/Privacy legal approval
- [!] B081 push branch

## Found while working
- [x] B082 student profile card squeezed at laptop width
- [x] B083 achievements column squeezed at laptop width
- [ ] B084 check other dashboards at 1024-1280px for the same squeeze
- [x] B085 noUncheckedIndexedAccess on (TRACKER T-250..T-258)
- [x] B086 root loading state (T-269)
