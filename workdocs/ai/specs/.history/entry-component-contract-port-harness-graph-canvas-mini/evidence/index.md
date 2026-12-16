# Evidence index — entry component contract port, harness-ui slice (task graph canvas)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`55f90bc1da70153bed4510292ceba19c69e31e8d`. The working tree also carries rows 80-81's in-flight
implementations (block palette and workflow canvas), row 80's `public-api.ts`/`README.md` edits and
the sibling spec folders, which this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".
Coordinator correction, 2026-12-16 (verbatim, as relayed): row 83 is above the solo benchmark and
gets its own spec; row 84 pairs with the next pending row; the board-page gate's row-83 pending pin
must be relaxed; the `#2563eb` -> `primary-*` question is settled from code precedent.

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen row

- Roadmap row 83 of 173, newest-to-oldest order: `GraphCanvas` (`ngx-decaf-graph-canvas`), added
  2026-12-09 in `590cdd72`, entry `harness-ui`. Source:
  `src/harness-ui/graph/graph-canvas.component.ts` (1224 lines; selector 44, `OnPush` 46, host
  metadata 48, inline template 49-386, inline styles 388-773 with 73 rule blocks and 3 media
  blocks, class 776-1224), spec (511 lines, 18 tests), story
  `src/stories/harness-ui/harness-graph-canvas.stories.ts` (176 lines, 14 exports including the
  closing `Dark mode` at 151-175) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:295`.
- Roadmap notes for the row: no `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no
  `IDecafComponent`; off-palette hex `#16a34a,#2563eb,#6b7280,#d97706` (the code additionally
  carries `#dc2626` three times; this spec covers all five). `saaskit: none`.
- Solo scope: 1224 lines is above the program's 1144-line benchmark (rows 81-82 took their own
  specs above it), so this spec is canvas-only (coordinator correction 2026-12-16). Row 84
  (`RunGraphMini`, 237 lines) pairs with row 85 (`HarnessProjectSettings`, 631 lines) in the
  sibling spec `entry-component-contract-port-harness-run-graph-mini-project-settings`.
- Planner assignment applied to the shared roadmap: row 83 is
  `in spec entry-component-contract-port-harness-graph-canvas-mini` in the parent `roadmap.md`
  (status and spec column) and in `evidence/inventory.tsv` (status column). Rows 84-85 are
  assigned to the sibling spec; row 82 stays outside.
- Re-verification before choosing: the component still sits flat on 2026-12-16 (no folder, no
  `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`), so it is
  not already ported. The scoped lib baseline is green at this tree.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `GraphCanvas`, `RunGraphMini`, `graph-canvas` and `run-graph-mini` across the checkout: matches
  only in `README.md`, `workdocs/5-HowToUse.md`, the upstream handover docs
  (`workdocs/ai/analisys/upstream-handover-d2-2026-12-08.md`,
  `workdocs/ai/specs/features/upstream-handover-prep/port-map.md`,
  `.../reports/report-diagrams.md`) and generated graphify reports - catalog references naming the
  same tags, no component source.
- No component source file exists for the class in the reference checkout, so there is no
  partially migrated counterpart to compare; the port is contract alignment in this repository.
  The roadmap records `saaskit: none`; the catalog mentions are documentation only and were
  inspected as the owner asked.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: rows 78-79 are in review,
rows 80-81 are being implemented now, row 82 has its spec written, and the sibling spec owns rows
84-85. This planner changed only this spec folder and roadmap/inventory rows 83-85 (row 83 here,
rows 84-85 to the sibling), preserved every sibling line in `src/harness-ui/public-api.ts` and
`src/harness-ui/README.md`, and relaxed the board-page gate's row-83 pending pin (flagged in
`REPORT.md`). One scoped run attempted while the rows 80-81 implementations were half-applied
failed to compile (`swatchTone` in `src/harness-ui/workflow/harness-workflow-canvas/theme.ts`);
the retry went green when that edit settled. The canvas imports nothing from those folders; the
only shared read is `src/harness-ui/graph/graph-layout.ts`, locked byte-identical by the contract
gate's hash.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/graph/graph-canvas.component.spec.ts' --include='**/graph/graph-canvas/graph-canvas.component.spec.ts' --include='**/harness-graph-canvas.stories.spec.ts'` | 2 files, 21 tests passed; 4.66 s (canvas component 18, graph story 3) |
| App unit (shared tree, not a gate here) | `npm run test:app` | 75 files, 439 tests passed; 21.83 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (after the rows 83-85 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 65 pending, 3 done, 20 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini/check-harness-graph-canvas-mini-contract.mjs` | `check-harness-graph-canvas-mini-contract: row 83 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-graph-canvas-mini-contract.mjs --contract` | expected RED before the implementation - 5 errors: the flat file and flat spec are still present, the folder is missing, the entry README does not name the component, and the flat-import scan reports the public-api line |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini --root .` | 0 error(s), 0 warning(s), exit 0 |
| Sibling gates | canvas-adjacent sibling gates (workflow canvas, block palette, test bench, agent studio, board page) | green after the rows 83-85 assignment and the board gate's row-83 pin relaxation |

Scoped lib unit files: `graph-canvas.component.spec.ts` (18 tests) and
`harness-graph-canvas.stories.spec.ts` (3). The `Run unit-lib` line names both path states of the
component spec (`graph/graph-canvas.component.spec.ts` before the move and
`graph/graph-canvas/graph-canvas.component.spec.ts` after it), so the same command covers both
slices.

## Implementation gates at the reviewed HEAD

Implementer run: 2026-12-16, branch `newForAngularMigrations`. Slice 1 commit `beb761ac`; slice 2
is the commit that records this block. Commands run from the repository root, one heavy job at a
time. The shared checkout also carried the sibling slices' work; no sibling line was touched.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/graph/graph-canvas.component.spec.ts' --include='**/graph/graph-canvas/graph-canvas.component.spec.ts' --include='**/harness-graph-canvas.stories.spec.ts'` | `Test Files 2 passed (2)`, `Tests 24 passed (24)`; canvas spec 21 tests (the 18 behavior tests plus the theme-contract walk, the `IDecafComponent`-surface test and the dark-palette test), graph story spec 3 tests; 4.98 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, `spec types exit 0` |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, `lib types exit 0` |
| Spec contract state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini/check-harness-graph-canvas-mini-contract.mjs` | `check-harness-graph-canvas-mini-contract: row 83 assigned to this spec`, exit 0 |
| Spec contract | `node workdocs/ai/specs/features/entry-component-contract-port-harness-graph-canvas-mini/check-harness-graph-canvas-mini-contract.mjs --contract` | `check-harness-graph-canvas-mini-contract: row 83 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 62 pending, 3 done, 23 in spec, 37 excluded`, exit 0 |

Contract-gate progression: at the planning tree `--contract` mode was red with 5 errors (the flat
component and spec still present, the folder missing, the entry README silent and the public-api
flat export). After slice 1 the only remaining error was the entry README statement; after slice 2
the gate is green in both modes. The unit-lib command above names both path states of the canvas
spec so the same command covers the move.

Visual check: recorded as prose in `REPORT.md` (shared Storybook dev server on port 6006, light and
dark, selection/inspector and the 390 px collapse verified; the Help/Cycle stories were blocked by
a sibling run re-navigating the shared browser tab and are covered by the deterministic specs). No
screenshot is produced, stored or indexed (`POLICY.md`, 2026-12-16).
