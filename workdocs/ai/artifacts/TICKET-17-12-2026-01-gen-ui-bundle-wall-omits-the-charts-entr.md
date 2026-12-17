---
author: claude-code/neutron[1m]
session: unknown (subagent run, worktree eccp-wave2)
date: 2026-12-16
---

# TICKET: gen-ui bundle wall omits the charts entry (2 baseline failures)

## Found while

Implementing Lane E of the toast-options-relaxation spec (`workdocs/ai/specs/features/toast-options-relaxation/`)
on 2026-12-16, branch `spec/entry-component-contract-port-program` at `99b0fd7f`. After the lane's own
gates passed, the full library suite ran once against a fresh `npm run build:lib`:

```
npm run test:fast
 Test Files  1 failed | 569 passed (570)
      Tests  2 failed | 8269 passed | 1 skipped | 1 todo (8273)
```

Both failures live in `tests/package/bundle-isolation.spec.ts` and are unrelated to the toast lane
(no toast file is involved, and both source files below are unmodified at this HEAD).

## Symptom and evidence

```
FAIL tests/package/bundle-isolation.spec.ts > packed bundle isolation (Phase 2)
     > ./gen-ui FESM imports only its own feature peers plus root/core
AssertionError: expected [ '@decaf-ts/for-angular/charts' ] to deeply equal []
  ❯ tests/package/bundle-isolation.spec.ts:255:26

FAIL ... > ./gen-ui FESM imports only its explicitly allowed cross-feature entry points
AssertionError: expected [ '@decaf-ts/for-angular/charts' ] to deeply equal []
```

- The gen-ui entry legitimately imports the charts entry at HEAD:
  `src/gen-ui/sanitize.ts:199` (`export { sanitizeEChartOption } from '@decaf-ts/for-angular/charts';`)
  and `src/gen-ui/components/genui-echart/genui-echart.component.ts:24-25`.
- `tests/package/bundle-isolation.spec.ts` `CROSS_ENTRY_SPECIFIERS` (around line 102) has no
  `'./gen-ui'` row, so any cross-entry import from gen-ui is a violation;
  `FEATURE_SPECIFIERS['./gen-ui']` lists only the `twitter-text` slices.
- Reproduction (from a clean tree, after a build):
  `npm run build:lib && npm run test:fast -- --include='../tests/package/bundle-isolation.spec.ts'`
  (the `../tests/` prefix is required for specs under `tests/**`).
- Deterministic and structural: the packed gen-ui FESM
  (`dist/lib/fesm2022/decaf-ts-for-angular-gen-ui.mjs`) imports the charts entry.

## What is missing

Either the allowlist row for the dependency, or a removal of the dependency. The likely intent is
the allowlist: gen-ui owns an ECharts component whose option work belongs to the charts entry
(`src/gen-ui/README.md` says so), so `'./gen-ui': ['@decaf-ts/for-angular/charts']` is the same
treatment `./agent`, `./files`, `./harness-ui`, `./scrum` and `./terminal` already have. That is a
one-line change in `tests/package/bundle-isolation.spec.ts`; confirm with the owner before adding
it, since widening the wall always needs a decision.

## Resolution

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
