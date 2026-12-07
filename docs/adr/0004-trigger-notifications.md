# ADR 0004: Notifications from database triggers

Status: accepted

## Context
Notices must follow every decision, whichever client made it, and must not be forgeable.

## Decision
One trigger function writes notices; clients can only mark them read.

## Consequences
No email or push; message text lives in SQL.
