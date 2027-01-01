# for-angular: stale peer range in tools CLI spec (BUG-31-12-2026-02)

Branch: `DECAF-26_newForAngular`. No push, tag, publish or version change; `src/environments/environment.ts` not committed.

## Root cause

`tools/tests/cli.spec.ts` (`published package declares the optional peers`) hardcoded
`@decaf-ts/cli` as `^0.14.1`, while root `package.json` declares `^0.14.2-0` (copied unchanged into
`dist/lib/package.json`). Any peer bump broke the assertion.

## Fix

- `tools/tests/cli.spec.ts`: the expected ranges now come from the root `package.json`
  (`peerDependencies`), and the test asserts for both `@decaf-ts/cli` and `@inquirer/prompts` that
  the root declares a string range, the published `dist/lib/package.json` carries the same range,
  and `peerDependenciesMeta[peer]` is `{ optional: true }`. A bump stays green; a missing peer or a
  non-optional peer still fails.
- `vitest.config.ts`: `exclude: [...configDefaults.exclude, '.claude/**']`. `vitest run tools/tests`
  also discovered `.claude/worktrees/{context-menu,ui-skill}/tools/tests/cli.spec.ts`; their stale
  copies failed (old `^0.14.1` assertion and the earlier command list without `icons`). No worktree
  was deleted or modified.

## Gates

- `npm run test:tools` -> 7 test files passed, 84 tests passed, 0 failed.
- `rtk proxy npm run lint` -> "All files pass linting."

STATUS: DONE
