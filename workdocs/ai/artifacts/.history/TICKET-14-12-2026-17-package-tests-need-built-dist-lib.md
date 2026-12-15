---
author: claude/haiku-5.5
session: c31ee946 implementer (BUG-14-12-2026-05 task)
date: 2026-12-14
---

# package tests need a built dist/lib

## Found while

Running the full `npm run test:fast` for BUG-14-12-2026-05 on 2026-12-14.

## Missing

- `tests/package/bare-host-install-hygiene.spec.ts` and `tests/package/bundle-isolation.spec.ts` assert `fs.existsSync(DIST_LIB)`.
- When `dist/lib` is absent, both fail: 2 failures, 7485 other tests pass.
- After `npm run build:lib`, they pass (66 tests).

## Current state

The two specs currently produce a hard failure, not a skip. A clean checkout cannot run the suite green.

## Decision needed

Choose one:

1. Make the build a documented prerequisite of `test:fast` for these two specs.
2. Skip them with an explicit reason when `dist/lib` is missing.

## Starting point

- `tests/package/bare-host-install-hygiene.spec.ts`
- `tests/package/bundle-isolation.spec.ts`
- The `test:fast` script in `package.json`

## Status

open

## Closing instruction

"The agent that resolves this MUST move this file to workdocs/ai/artifacts/.history/ in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves."
