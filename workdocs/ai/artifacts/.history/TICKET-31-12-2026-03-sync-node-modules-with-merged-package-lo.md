---
author: claude/neutron[1m]
session: eeeaba1e-404d-4eaa-b4a6-b32a73e2eec1
date: 2026-12-31
---

# TICKET-31-12-2026-03 - Sync node_modules with merged package-lock for sentry integrations exports

Found on 2026-12-31 while running the unit test gate during the merge of
`origin/DECAF-899_improvements` into `DECAF-26_newForAngular` (merge commit `b7413ac2`).

## What is missing

The merge updates `package.json` / `package-lock.json` to require
`@decaf-ts/integrations` `^1.8.2-5` (lockfile resolves `1.8.2-5`), the version that
exports `@decaf-ts/integrations/sentry` and `@decaf-ts/integrations/sentry/angular`.
The checkout's `node_modules/@decaf-ts/integrations` is still `1.8.0`, whose `exports`
map has no `./sentry` or `./sentry/angular` entries. Other `@decaf-ts/*` packages are
likewise still at their pre-merge versions (for example `@decaf-ts/core` 1.1.0 vs
`^1.1.3-1`, `@decaf-ts/ui-decorators` 1.8.2 vs `^1.8.3-0`).

## What is blocked

`npm run test:fast` fails at bundle generation (`Application bundle generation failed.
[25.807 seconds]`) with 23 TypeScript errors (9 TS2307, 3 TS2882, 11 TS18046) all in
the merged `tests/sentry/*.spec.ts` files and `tests/fixtures/sentry/sentry-angular-mock.ts`:

```text
TS2307: Cannot find module '@decaf-ts/integrations/sentry/angular' or its corresponding type declarations.
TS2882: Cannot find module or type declarations for side-effect import of '@decaf-ts/integrations/sentry/angular'.
TS18046: 'instrumentation' is of type 'unknown'.
```

Library build (`npm run build:lib`) and app build (`npm run build:app`) pass, so this is
limited to the spec compilation (and any code path that imports the sentry subpaths).

## Suggested fix

Run `npm install` (or `npm ci`) in the repository root so `node_modules` matches the
merged `package-lock.json`, then re-run `npm run test:fast`. The merge task was not
allowed to install dependencies, so the install was deliberately left undone.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
