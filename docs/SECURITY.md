# Security

## Model
- Row security on every public table; the evidence bucket is private.
- Decisions run in definer functions: `decide_stage_transition`, `decide_achievement`, `decide_membership`, `respond_invitation`, `respond_application`.
- Triggers block self-verification, ineligible mentors and direct stage edits.
- Notifications are written only by triggers; users may update only `read_at`.
- Clients cannot write the audit log; triggers and functions record events.
- Role changes go through `set_member_role`.
- Only the project creator or a department admin can archive; archived projects refuse stage requests; mentor feedback is append-only.
- Evidence cannot be added to a decided achievement; project owner and institution cannot be rewritten.
- Hourly per-user limits: invitations 20, achievements 20, applications 10, opportunities 10, stage requests 10, projects 10.
- Uploads can be deleted by their owner only while no record refers to them.
- Report-only Content-Security-Policy; violations are logged by `/api/csp-report`.
- The server takes the department of new projects and achievements from the signed-in membership, not from the form.
- Password reset replies identically for known and unknown addresses.
- Undo actions run in database functions: inviter cancels, creator removes or member leaves (creator stays), requester withdraws only undecided requests.
- Only a creator can delete, and only a draft with no stage requests or history; everything else is archived.
- Mentor reassignment runs in `reassign_mentor`; eligibility is enforced by the mentor trigger.
- A department with members, projects or achievements cannot be deleted.
- Profile links must be web addresses, checked in the form and by a database constraint.
- Free-text columns have database length limits (new and updated rows).
- A project appears publicly only if set to public and at least one stage was approved.
- CSV cells that look like formulas are neutralised.
- Security headers: `next.config.js`, `vercel.json`.

## Audit findings (numbering from [ANALYSIS_REPORT.md](../ANALYSIS_REPORT.md) 3.3)
| # | Finding | State |
|---|---|---|
| 1 | Student could verify own achievement | Fixed, `20261127000001` |
| 2 | Member could name self as mentor | Fixed, `20261127000000` |
| 3 | Stage skipping | Fixed, `20261127000000` |
| 4 | Self-inserted reviews and points | Fixed, `20261127000000`, `…0001` |
| 5 | Department admin could grant any role | Fixed, `20261128000000` |
| 6 | Evidence readable across institutions | Fixed, `20261127000000` |
| 7 | Sign-up policy mismatch | Fixed, `20261127000000` |
| 8 | Invite acceptance could not add member | Fixed, `20261128000000` |

Also fixed in `20261128000000`: applicants could insert an already-accepted application; invitees or inviters could rewrite invitation status.

## Write-policy review (27 Nov 2026)
All non-read policies were listed from a fresh database and the four holes above closed. Still permitted by design: team members can change project visibility and descriptions; anyone can request a pending membership in any department; the waitlist accepts anonymous rows.

## Read-policy review (27 Nov 2026)
Fixed in `20261128000014`: the four items in the changelog. Remaining by design or accepted:
- Signed-in users can see all institution and department names and stage requirements.
- Department admins can read every achievement in their department, including drafts, and all department profiles.
- A mentor sees the profile of anyone who created a project they mentor.
- Signed-in users can still call the permission helpers with other IDs (needed by row security).
- Public profiles, verified public achievements and active public projects are visible to anyone.

## Open risks
- Verified on local PostgreSQL and a local Supabase stack, not on a hosted project. No independent review.
- Sign-up accepts any email domain; no identity check beyond Supabase settings.
- Sign-in, search and the waitlist have no app-level rate limit (submissions are limited in the database).
- The Content-Security-Policy is report-only and allows inline scripts, so it blocks nothing yet.
- Uploaded files are not virus scanned; if the browser closes mid-submission an unreferenced upload can remain.
- Users can download their records and request deletion, but there is no retention rule or deletion procedure yet (needed for India's DPDP Act).
