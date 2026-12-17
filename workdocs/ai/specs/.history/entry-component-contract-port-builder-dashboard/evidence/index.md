# Evidence index — entry component contract port, builders slice: dashboard

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`eadbf97c54600d5c4243000e17d45b72ab2cb050`. Clean checkout (`git status --porcelain` empty at the
start of the run), so no sibling slice is in flight and the baselines below are measured on the
committed tree plus this planner's own `workdocs/ai/` writes.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "use o time faster e siga com o
handoff 01a28156-d137-7c02-9726-943b665864af".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the mechanical contract gate plus
deterministic specs and the recorded gate commands. A visual check may be noted narratively in
`REPORT.md` without a PNG. The new contract gate fails if an image file appears under this spec
folder.

## Chosen row

- Roadmap row 15 of 173, newest-to-oldest order: `DcfBuilderDashboardComponent`
  (`ngx-decaf-builder-dashboard`), added 2026-12-10 in `946806ba`, entry `builders`. It is the first
  `pending` row; rows 14 (`DcfBarcodeComponent`) and 16 (`DcfCalendarComponent`) are `ported`.
- The component is very large (1159-line class, 300-line template, 655-line spec, GridStack
  lifecycle), so it takes a spec of its own instead of pairing with the next pending row (18,
  `DcfApexChartComponent`).
- Planner assignment applied to the shared roadmap: row 15 is
  `in spec entry-component-contract-port-builder-dashboard` in the parent `roadmap.md` (status and
  spec column) and in `evidence/inventory.tsv` (status and gaps column). Rows 14 and 16 stay
  untouched.

## Re-verification of row 15 against the code (audit is from 2026-12-16)

The audit listed a single gap (`no theme.ts`). Re-checked artifact by artifact:

| Contract artifact | State at the base commit | Gap |
| --- | --- | --- |
| `<name>.component.ts` | `src/builders/dashboard/builder-dashboard.component.ts` (1159 lines), `@Dynamic()` at 100, `templateUrl`/`styleUrl` at 116-117, `OnPush` at 118, class at 120 extends `DcfFormDirective` | none |
| `<name>.component.html` | 300 lines; every visual class bound from `theme`; the palette drag hook is a literal at 205 | drag hook literal duplicates the component constant |
| `<name>.component.scss` | 11 lines, `:host` display rule only; header names `builder-dashboard.theme.ts` at 6 | stale module name in the header |
| `theme.ts` | exists as `builder-dashboard.theme.ts` (364 lines): interface at 117-299, constant at 310-364, five union types, three size maps | file name; `confirmOverlay` at 267/355 renders nowhere |
| `<name>.component.spec.ts` | 655 lines, 29 tests C1-C29; `expectSlotRendered` at 90-101; theme assertions only for the edit-button family (C29 at 639) | 28 of 33 slots unproven; no gap-preset test; density map walked partially |
| `README.md` | 147 lines with What it is, Consumer API, behavior contracts, persistence, editing-vs-read, Gotchas, Testing | Testing command at 143 uses `npm test -- --include=...`, which does not forward args under the owner rule |
| `@Dynamic()` / base | `@Dynamic()` at 100; `extends DcfFormDirective` at 120 | none |
| story | `src/stories/builders/dashboard-builder.stories.ts`, closing `DarkMode` export at 133 | none |
| palette-only classes | zero off-palette hex in `src/builders/` (grep for `#hex` outside `#fff`/`#000` returns nothing) | none |

Conclusion: row 15 is not complete; the theme file name plus the unproven slots are the remaining
work. The component is not "already resolved".

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), `src/builders/dashboard/`:
  the reference holds the same `builder-dashboard.component.html`, `.component.scss`, `.types.ts`
  and `README.md` byte for byte, and the same `builder-dashboard.theme.ts` file name.
- `diff -u` against this checkout: `builder-dashboard.component.ts`, `builder-dashboard.theme.ts`,
  `builder-dashboard.component.spec.ts` and `builder-dashboard.utils.ts` differ in formatting only
  (union member layout on one line, indentation of a returned object, one function signature on one
  line). Nothing there is migrated further than this checkout.
- Conclusion: there is no partially migrated version to carry over; the port is contract alignment
  in this repository, and the reference keeps the old theme file name too.

## Baseline gates at the planning tree

Run one at a time from the repository root; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'` | 1 file, 29 tests passed; 4.05 s |
| App unit | `npm run test:app` | 75 files, 439 tests passed; 19.42 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 42 pending, 45 done, 1 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-builder-dashboard/check-builder-dashboard-contract.mjs` | `check-builder-dashboard-contract: row 15 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-builder-dashboard-contract.mjs --contract` | expected RED before the implementation - 3 errors: the stale theme module still exists, `theme.ts` is missing, and the component lacks it |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-builder-dashboard --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-builder-dashboard --root .` | 0 error(s), 0 warning(s), exit 0 |

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'` | 1 file, 29+ tests passed |
| 2 | App unit | `npm run test:app` | 75 files, 439+ tests passed |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| 6 | Contract (state) | `node .../check-builder-dashboard-contract.mjs` | `row 15 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node .../check-builder-dashboard-contract.mjs --contract` | exit 0 after the implementation |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementation run: 2026-12-16, worktree
`.claude/worktrees/entry-component-contract-port-builder-dashboard`, branch
`spec/entry-component-contract-port-builder-dashboard`, base `eadbf97c`. S1 `0b90d9c2`,
S2 `HEAD` after this commit. Every command ran from the worktree root, one heavy job at a time;
output lines pasted verbatim.

| # | Gate | Command | Output |
| --- | --- | --- | --- |
| 0 | Pin (before, step 1) | `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'` | `✓ for-angular-app src/builders/dashboard/builder-dashboard.component.spec.ts (29 tests) 1507ms` · `Test Files 1 passed (1)` · `Tests 29 passed (29)` · `Duration 3.98s`, 29.7 s wall |
| 1 | Scoped lib unit (after S2) | `npm run test:fast -- --include='**/builder-dashboard.component.spec.ts'` | `Test Files 1 passed (1)` · `Tests 33 passed (33)` · `Duration 5.18s (transform 1.67s, setup 203ms, import 2.39s, tests 2.13s, environment 323ms)` |
| 2 | App unit | `npm run test:app` | `Test Files 75 passed (75)` · `Tests 439 passed (439)`, 42.3 s wall |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, 12.4 s wall |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0, 12.3 s wall |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0, 5.0 s wall |
| 6 | Contract (state) | `node .../check-builder-dashboard-contract.mjs` | `check-builder-dashboard-contract: row 15 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node .../check-builder-dashboard-contract.mjs --contract` | `check-builder-dashboard-contract: row 15 assigned to this spec, contract green`, exit 0 |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 42 pending, 45 done, 1 in spec, 37 excluded`, exit 0 |

Equivalence proof: the 29-test pin ran green before the change (row 0) and the same spec plus the
four new theme-contract tests (C30-C33) ran green at HEAD (row 1); the rendered class strings are
unchanged byte for byte (same theme constants, same bindings), the palette drag hook is the same
`dcf-builder-dashboard-palette-drag` string now sourced from `theme.ts`. No screenshot is produced,
stored or indexed (`POLICY.md`, 2026-12-16); the Storybook check was not performed and is not
claimed.

