# Incidents and recovery

Version: 1.0 | Status: Draft | Owner: Manjunath | Classification: internal
Current as of: 685c1bb, 2026-12-25

Question answered: what do I do when it breaks or data is lost?

## Severity (proposed, needs owner approval)
| Level | Meaning | Example |
| --- | --- | --- |
| S1 | personal data exposed or lost | evidence readable by the wrong user |
| S2 | a core journey is down | stage requests fail |
| S3 | degraded, workaround exists | export fails |

## Steps
1. Check `/api/health` and the server log. 2. For S1: stop access first (disable public pages per institution, or take the app offline), keep logs, then tell the sponsor. 3. Restore from backup if data is damaged. 4. Record cause and fix in [BUGS](../BUGS.md) with a test that failed before the fix.

## Backup and restore
Commands: [RUNBOOK](RUNBOOK.md), Backup and "Backup and rollback". There are no down migrations. A local restore drill passed on 28 Nov 2026; a hosted drill (T-021) is not done. RPO 24 h and RTO 8 h are targets, not measured.

## Not decided
Who is on call, how users are told, and the legal notification duty under the DPDP Act: [UNKNOWN: -> owner and institution].

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-25 | Created from SECURITY, RUNBOOK, blueprint, TRACKER and code (READ) |
