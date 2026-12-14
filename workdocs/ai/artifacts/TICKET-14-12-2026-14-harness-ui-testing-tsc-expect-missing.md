---
author: claude/haiku-5.5
session: not available
date: 2026-12-14
---

# TICKET-14-12-2026-14 - harness-ui-testing.ts: `expect` is not imported (tsc lib fails)

## Context

Found while running the type-check gate for TICKET-14-12-2026-08 (NgxFormService date seed hardening).
Not caused by that change: the error is in `src/harness-ui/testing/harness-ui-testing.ts`, which this task does not touch.
Last commit touching the file: `799b5038` (`DECAF-26 fix(harness-ui): land review round 1 of the upstream sync`).

## Command and output

```
$ npx tsc -p tsconfig.lib.json --noEmit
src/harness-ui/testing/harness-ui-testing.ts(1310,5): error TS2304: Cannot find name 'expect'.
```

The lib tsconfig type-check exits non-zero with this single error. The spec tsconfig reports no error in this file.

## Evidence

- `src/harness-ui/testing/harness-ui-testing.ts:1310`: `expect(violations).toEqual([]);` inside a `try/finally` of an axe a11y helper.
- The file imports `vi` from `vitest` (line 11) but not `expect`.

## What is blocked

The lib type-check gate (`npx tsc -p tsconfig.lib.json --noEmit`) cannot pass cleanly, so every task that uses it as a gate has to report the failure as pre-existing.

## Suggested fix

Add `expect` to the existing `vitest` import on line 11 (`import { expect, vi } from 'vitest';`), or confirm whether the lib tsconfig should exclude this testing helper. Re-run the lib type-check.

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
