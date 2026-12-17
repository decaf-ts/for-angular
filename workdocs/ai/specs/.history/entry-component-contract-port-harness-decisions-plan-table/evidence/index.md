# Evidence index — entry component contract port, harness-ui slice (decisions and plan table)

Planner run: 2026-12-16, branch `newForAngularMigrations`. The run started at `f5e2881e`; the
sibling rows 5-6 slice committed the docs-only `7c37a225` during the run, so the recorded base
commit is `7c37a2258652cf04bb467c8ae881503cec744ec5`.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 9 of 173, newest-to-oldest order: `HarnessDecisionsComponent`
  (`ngx-decaf-harness-decisions`), added 2026-12-13 in `a9bcbf5d`, entry `harness-ui`. Source:
  `src/harness-ui/chat/harness-decisions.component.ts` (340 lines, inline template at line 42,
  inline styles at line 121), component spec (7 tests, class queries at lines 83, 103, 149, 157-158
  and 183), story `src/stories/harness-ui/harness-decisions.stories.ts` (six exports plus the
  closing `Dark mode` at line 132), export at `src/harness-ui/public-api.ts:120`.
- Roadmap row 10 of 173: `HarnessPlanTableComponent` (`ngx-decaf-harness-plan-table`), added
  2026-12-13 in `a9bcbf5d`, entry `harness-ui`. Source:
  `src/harness-ui/chat/harness-plan-table.component.ts` (191 lines, inline template at line 42,
  inline styles at line 81), component spec (3 tests, `.plan-state` query at line 85), story
  `src/stories/harness-ui/harness-plan-table.stories.ts` (four exports plus the closing `Dark mode`
  at line 55), export at `src/harness-ui/public-api.ts:181-185`.
- Roadmap notes for both rows: no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`; off-palette hex `#1a7f37`, `#cf222e`, `#dafbe1` (decisions) and `#15803d`
  (plan table); `saaskit: none`. Neither tag has a consumer in `src/app` besides the stories.
- Planner assignment applied to the shared roadmap: rows 9 and 10 are
  `in spec entry-component-contract-port-harness-decisions-plan-table` in the parent `roadmap.md`
  (status and spec column) and in `evidence/inventory.tsv` (status column). Row 11 stays `pending`.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessDecisions`, `HarnessPlanTable`, `harness-decisions` and `harness-plan-table` across the
  checkout: 0 matches.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note

Two siblings share this checkout: rows 5-6
(`entry-component-contract-port-harness-memory-recovery`, in flight at planning time and
committed `7c37a225` during the run, a docs/evidence-only commit) and rows 7-8
(`entry-component-contract-port-recovery-card-genui-visual`, about to implement). Both touch
`src/harness-ui/public-api.ts` and `src/harness-ui/README.md`; the working tree also carries the
siblings' uncommitted roadmap/inventory assignments for rows 5-8, preserved unchanged by this
planner (only rows 9-10 were edited). The planner changed nothing outside this spec folder and the
two roadmap rows.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-decisions*.spec.ts' --include='**/harness-plan-table*.spec.ts'` | 4 files, 16 tests passed; 4.85 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 78 pending, 3 done, 7 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/check-harness-decisions-plan-table-contract.mjs` | `check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-decisions-plan-table-contract.mjs --contract` | expected RED before the implementation - 6 errors: both flat files still present, both folders missing, and both entry-README names absent |

Scoped lib unit files: `harness-decisions.component.spec.ts` (7 tests),
`harness-decisions.stories.spec.ts` (3 tests), `harness-plan-table.component.spec.ts` (3 tests) and
`harness-plan-table.stories.spec.ts` (3 tests).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-decisions*.spec.ts' --include='**/harness-plan-table*.spec.ts'` | 4 files, 16 tests passed |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node .../check-harness-decisions-plan-table-contract.mjs` | `rows 9 and 10 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node .../check-harness-decisions-plan-table-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementation HEAD: S1 `a021641`, S2 `0a1938c`, S3 this docs/evidence commit (branch
`newForAngularMigrations`). Every gate below ran at the S2 code HEAD (S3 changes no source file):
one heavy job at a time, in the foreground.

- Scoped lib unit at the reviewed HEAD:
  `npm run test:fast -- --include='**/harness-decisions*.spec.ts' --include='**/harness-plan-table*.spec.ts'`
  -> `Test Files 4 passed (4)`, `Tests 23 passed (23)` at the review-round-1 HEAD (`22` before the
  cascade test), exit 0; 4.17 s test time, 28.7 s wall.
  Per file: `harness-decisions.component.spec.ts` (11 tests = the 7 kept + 3 contract + 1
  cascade), `harness-decisions.stories.spec.ts` (3), `harness-plan-table.component.spec.ts` (6 =
  the 3 kept + 3 contract), `harness-plan-table.stories.spec.ts` (3). The count exceeds the
  planner's 16 because the contract and cascade tests C5/C9/C13/C15 and the review B1/B2 fix
  demand are added beside the kept ones (the same shape the rows 5-6 and 7-8 slices shipped);
  flagged in `REPORT.md`.
- Lint: `rtk proxy npm run lint` -> `All files pass linting.`, exit 0, 12.1 s.
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` -> no output, exit 0, 11.6 s.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> no output, exit 0, 5.1 s.
- Contract gate (default):
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/check-harness-decisions-plan-table-contract.mjs`
  -> `check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec`, exit 0.
- Contract gate (`--contract`):
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-decisions-plan-table/check-harness-decisions-plan-table-contract.mjs --contract`
  -> `check-harness-decisions-plan-table-contract: rows 9 and 10 assigned to this spec, contract green`,
  exit 0. Red before the implementation (6 errors) as recorded in the baseline block above.
- Parent roadmap gate: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
  -> `check-roadmap: 173 rows, 48 ported, 76 pending, 3 done, 9 in spec, 37 excluded`, exit 0.
  The `pending`/`in spec` split differs from the planner baseline (`78 pending, 7 in spec`) because
  the shared working tree also carries the sibling rows 7-8 (and later row 11) `in spec`
  assignments, so the pair moves while the siblings edit; this spec changed no roadmap file and the
  gate re-ran green at the final docs HEAD (`75 pending, 10 in spec`).

A visual check of the two Storybook stories was walked in the already-running dev server
(port 6006) in light and dark, at 1280 px and 390 px width, without screenshots; the result is
recorded as prose in `REPORT.md`.

### Review round 1 (B1/B2 cascade fix)

All gates re-ran green at the review-round HEAD (`npm run test:fast ...` -> `Test Files 4 passed
(4)`, `Tests 23 passed (23)`, 4.17 s; `rtk proxy npm run lint` -> `All files pass linting.`; spec and
lib typechecks -> `TypeScript: No errors found`, exit 0; contract gate default and `--contract`
-> exit 0). Real computed-style numbers before/after (browser, choices and proofs) are in
`REPORT.md`, section "Review round 1: cascade fix (B1/B2)", together with the flagged limitation
that the jsdom unit runner cannot resolve Tailwind palette declarations, so the spec pins the
single-state contract against `src/assets/core.css` instead of `getComputedStyle`.
