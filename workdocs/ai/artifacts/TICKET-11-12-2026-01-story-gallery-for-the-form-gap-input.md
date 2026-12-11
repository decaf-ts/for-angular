---
author: claude/opus-5.5
session: d4ee6d61-ec4b-4742-9691-eb94796fb4c6
date: 2026-12-11
---

# TICKET-11-12-2026-01: story gallery for the form `gap` input

## Found while

Resolving TICKET-08-12-2026-02 (layout spacing).

## Missing behavior

- `crud-form`, `fieldset` and `crud-wizard` have a new `gap` input with the values `default | small | medium | large | none`.
- No story gallery under `src/stories/` shows the `gap` input.

## Suggested starting point

- Add a gallery story under `src/stories/` for each of `crud-form`, `fieldset` and `crud-wizard`, covering the five `gap` values.
- Follow the `decaf-angular-storybook` skill for the story conventions.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
