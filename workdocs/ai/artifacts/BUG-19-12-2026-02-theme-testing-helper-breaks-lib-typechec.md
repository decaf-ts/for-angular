---
author: "claude/DeepSeek-V4.1-Flash-2[1m]"
session: b500b449-b82d-4ecc-b2f8-2f1d59e6a9a3
date: 2026-12-19
---

# BUG-19-12-2026-02 - src/lib/shared/theme-testing.ts breaks the lib type-check (`expect` is not imported)

## What was being done when it was found

2026-12-19, measuring the baseline gates for BUG-19-12-2026-01 in
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (branch
`DECAF-26_newForAngular`, base commit `b7f6645a06d007fd4a8299f4a3f05b1d19ec0e7a`).
Not caused by that task: the error is already present at the base commit.

## Symptom and evidence

`npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exits 2 at the base commit:

```
src/lib/shared/theme-testing.ts(35,3): error TS2304: Cannot find name 'expect'.
src/lib/shared/theme-testing.ts(49,3): error TS2304: Cannot find name 'expect'.
src/lib/shared/theme-testing.ts(120,3): error TS2304: Cannot find name 'expect'.
src/lib/shared/theme-testing.ts(121,33): error TS2304: Cannot find name 'expect'.
src/lib/shared/theme-testing.ts(123,5): error TS2304: Cannot find name 'expect'.
```

- `src/lib/shared/theme-testing.ts` is a test helper exporting `expectThemeOverrideRendered`;
  it calls `expect(...)` at lines 35, 49, 120, 121 and 123 without importing `expect` from
  `vitest` (the file has only type imports from `@angular/core` and
  `@angular/core/testing`).
- `tsconfig.lib.json` includes `src/lib/**/*.ts` and excludes only `**/*.spec.ts`, so the
  helper is part of the lib program.
- The file was added by commit `4e044a9c` (2026-12-18, "DECAF-26 fix(theme): prove theme
  overrides in the rendered DOM for every component").
- Same failure class as the resolved `TICKET-14-12-2026-14-harness-ui-testing-tsc-expect-missing.md`
  (then `src/harness-ui/testing/harness-ui-testing.ts`), now in another test helper.

The spec type-check (`npx tsc -p tsconfig.spec.json --noEmit`) and the Angular/Vitest runs
pass; only the lib type-check exits non-zero.

## Suggested fix

Import `expect` from `vitest` in `src/lib/shared/theme-testing.ts`
(`import { expect } from 'vitest';`), or exclude the test helper from `tsconfig.lib.json`
if lib test helpers are not meant to be part of the published program. Re-run
`npx tsc -p tsconfig.lib.json --noEmit --sourceMap` and confirm exit 0.

## Closing instruction

The agent that resolves this MUST move this file to
`workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode
session the orchestrator's closing commit does it, after the reviewer approves.
