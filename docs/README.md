# Campus Innovation OS: documentation index

Version: 1.0 | Status: Draft | Owner: Manjunath | Reader: everyone | Classification: internal
Current as of: 1cd6c9a, 2026-12-20

## What this suite is
Documents for a web app that tracks student projects from idea to impact, with mentor review and department analytics. Source of truth order: tests and running behaviour, code and migrations, approved decisions, then documents. Run the checks: `python3 tools/docs_check.py --root docs --map docs/DOC_MAP.yml --defs goals.md --defs PRD.md --defs TRACKER.md --defs blueprint.md --tests tests`. The `--defs` files hold IDs defined outside `docs/`. The live tracker, plan and blueprint are the root files; `docs/TRACKER.md` and `docs/PLAN.md` are old copies (OQ-01).

## Brief
Type web app (Next.js, Supabase) | Stage pilot preparation | Packs A (web), D (analytics) | Depth demo (A-01) | Locale India, en | Autonomy ask-first

## Suite
| Document | Answers | Reader | Status |
| --- | --- | --- | --- |
| [STATE](STATE.md) | What is true today | all | Draft |
| [GLOSSARY](GLOSSARY.md) | What terms mean | all | Draft |
| [DECISIONS](DECISIONS.md) | Choices and open questions | owner | Draft |
| [TRACEABILITY](TRACEABILITY.md) | Requirement to code to test | tester | Draft |
| [NOT_MEASURED](NOT_MEASURED.md) | Which claims are allowed | all | Draft |
| [CHANGELOG](CHANGELOG.md) | What changed | all | Existing |
| [REQUIREMENTS_STATUS](REQUIREMENTS_STATUS.md) | Build state per requirement | owner, tester | Existing |
| [ARCHITECTURE](ARCHITECTURE.md), [DATA_MODEL](DATA_MODEL.md), [API](API.md) | How it is built | builder | Existing |
| [TESTING](TESTING.md), [SECURITY](SECURITY.md), [PRIVACY](PRIVACY.md) | Quality and risk | tester, reviewer | Existing |
| [RUNBOOK](RUNBOOK.md), [PILOT_ONBOARDING](PILOT_ONBOARDING.md) | Operate and onboard | operator | Existing |
| [TRACKER](../TRACKER.md), [PLAN](../PLAN.md), [blueprint](../blueprint.md) | Delivery and design | owner | Existing |
| [Audit 2026-12-20](reports/AUDIT_2026-12-20.md) | Drift findings (snapshot) | owner | Superseded |

Documents created by this suite carry the header block; older documents do not yet.

Task list: [TASK_QUEUE](TASK_QUEUE.md). Also: [ENV](ENV.md), [LICENCES](LICENCES.md), [KNOWN_LIMITS](KNOWN_LIMITS.md), [ONBOARDING](ONBOARDING.md), [RELEASE](RELEASE.md), [TEST_STRATEGY](TEST_STRATEGY.md), [ACCESSIBILITY](ACCESSIBILITY.md), [DATA_INVENTORY](DATA_INVENTORY.md), [THREAT_MODEL](THREAT_MODEL.md), [OBSERVABILITY](OBSERVABILITY.md), [INCIDENTS](INCIDENTS.md), [SHIP_READINESS](SHIP_READINESS.md).

## Read this first, by role
| If you are | Read first | Then |
| --- | --- | --- |
| Owner | [DECISIONS](DECISIONS.md) | [STATE](STATE.md) |
| Builder | [ARCHITECTURE](ARCHITECTURE.md) | [DATA_MODEL](DATA_MODEL.md) |
| Tester | [TESTING](TESTING.md) | [REQUIREMENTS_STATUS](REQUIREMENTS_STATUS.md) |
| Operator | [RUNBOOK](RUNBOOK.md) | [PILOT_ONBOARDING](PILOT_ONBOARDING.md) |

## Conventions
Counts live only in STATE. Terms and status words: [GLOSSARY](GLOSSARY.md). Edit in place; never renumber an ID.

## Document control
| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 2026-12-20 | Header and control table added |
