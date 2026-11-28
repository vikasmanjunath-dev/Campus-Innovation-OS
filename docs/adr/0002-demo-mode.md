# ADR 0002: Demo mode with in-memory data

Status: accepted

## Context
The app must be explorable without a Supabase project.

## Decision
isDemoMode switches server actions to in-memory stores.

## Consequences
Two code paths to maintain; demo behaviour does not prove live behaviour.
