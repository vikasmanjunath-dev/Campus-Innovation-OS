# ADR 0001: Database enforces authorization

Status: accepted

## Context
The anon key lets anyone call the database directly, so app checks alone protect nothing.

## Decision
Row security on every table; privileged writes only through definer functions and triggers.

## Consequences
Rules are testable in SQL and apply to every client. Changes need a migration.
