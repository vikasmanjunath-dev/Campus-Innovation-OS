# Data inventory

Version: 1.0 | Status: Draft | Owner: Manjunath | Classification: internal
Current as of: 685c1bb, 2026-12-25

Question answered: what personal data is held, where, for how long?

| Data | Where | Who can read | Retention |
| --- | --- | --- | --- |
| Name, email | `profiles`, auth | owner; mentors and department admins per [SECURITY](SECURITY.md) | until deletion request |
| Work and achievements | `projects`, `achievements`, related tables | by visibility setting and role | 3 years for verified decisions, anonymised (assumption, Q2) |
| Evidence files | private storage bucket | owner, assigned mentor, department admins | removed by hand on deletion |
| Waitlist email | `waitlist_signups` | operator | not set [UNKNOWN: retention -> owner] |
| Audit actor IDs | `audit_events` | per row security | not set |
| Logs and database dumps | host, backup directory | operator | not set |

Deletion is a manual owner-run procedure ([RUNBOOK](RUNBOOK.md), Account deletion requests). Law: India DPDP Act; consent text needs legal approval.

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-25 | Created from SECURITY, RUNBOOK, blueprint, TRACKER and code (READ) |
