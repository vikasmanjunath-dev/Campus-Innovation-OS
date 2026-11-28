# ADR 0003: Static 3D landing beside the app

Status: accepted

## Context
The front page is a Vite and three.js experience with its own build.

## Decision
Serve its build from public/landing through rewrites.

## Consequences
Separate source and build step; hand edits to built files can be lost.
