# ADR 0005: Report logic as pure TypeScript

Status: accepted

## Context
Department figures need tests without a database.

## Decision
Load rows under row security, compute in lib/department/metrics.ts.

## Consequences
Simple and testable; move to SQL views if data grows.
