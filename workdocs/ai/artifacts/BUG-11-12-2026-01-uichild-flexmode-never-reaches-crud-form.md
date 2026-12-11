---
author: claude/opus-5.5
session: d4ee6d61-ec4b-4742-9691-eb94796fb4c6
date: 2026-12-11
---

# BUG-11-12-2026-01: `flexMode` on `@uichild` never reaches crud-form

## Found while

Resolving TICKET-08-12-2026-02 (layout spacing).

## Symptom and evidence

- A `flexMode` prop declared on a `@uichild` does not reach `crud-form`.
- `crud-form` reads the child model's own decoration instead, so the value declared on the `@uichild` is ignored.
- Observed during the task. Not verified beyond that observation.

## Suggested starting point

- Start at `src/lib/components/crud-form/`.
- Then check the child definition merge in `src/lib/engine`.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
