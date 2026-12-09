---
author: claude/sonnet-5.5
session: 1a3cae29-f8a8-45e4-86c5-ae9389900aec
date: 2026-12-07
resolved_by: "claude/sonnet-5.5"
resolved_session: "1a3cae29-f8a8-45e4-86c5-ae9389900aec"
resolved_at: "2026-12-07"
resolution: "fixed"
resolution_note: "duplicate CategoryModel fixture removed from the lib spec; implemented by codex gpt-6-luna"
---

# BUG-07-12-2026-02 - page.directive.spec.ts fails intermittently in the full suite

## Context

Found while verifying BUG-07-12-2026-01 with `npx ng test app --no-watch` on `main` after commit 0ac1e79b (@decaf-ts 1.x upgrade).

## Symptom

In one full-suite run, 2 tests of `src/lib/directives/page/page.directive.spec.ts` failed:

- "clears the loaded record when returning to list state (browser back)" (line 201)
- "resolves CREATE state and exposes a fresh CategoryModel instance" (line 216)

Both failed with: `AssertionError: expected CategoryModel2{ …(6) } to be an instance of CategoryModel2`.

## Evidence of intermittence

- The spec alone passed 24/24 twice.
- The next full run passed (362 files, 5334 tests).

## Hypothesis (NOT verified)

Two distinct classes named `CategoryModel` in the shared test bundle collide in the model registry, and the result depends on test order. See the esbuild class-renaming lesson in `workdocs/ai/LESSONS.md` (L-086).

## Where to start

- The spec `src/lib/directives/page/page.directive.spec.ts`.
- Which other spec registers a model with the same name `CategoryModel`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
