# Evidence index — entry component contract port, harness-ui slice (board page)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`0d0581db4c41e5c18bb1094d033164058894ded7` (the rows 76-77 closing docs commit at the time of the
run). The working tree also carries the rows 78-79 test-bench/inspector implementation in flight
and the sibling spec folders, which this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen row

- Roadmap row 82 of 173, newest-to-oldest order: `HarnessBoardPage`
  (`ngx-decaf-harness-board-page`), added 2026-12-09 in `590cdd72`, entry `harness-ui`. Source:
  `src/harness-ui/board/harness-board-page.component.ts` (1726 lines; inline template at 77-488,
  inline styles at 489-1134, class at 1135), component spec (643 lines, 24 tests), story
  `src/stories/harness-ui/harness-board-page.stories.ts` (145 lines, 9 exports including the
  closing `Dark mode` at 126-144) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:254`, host page `src/app/pages/harness/board/board.page.ts:11`.
- Roadmap notes for the row: no `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no
  `IDecafComponent`; `saaskit: none`.
- Not taken: rows 78-81 (test bench, inspector, palette, canvas). Rows 78-79 are being implemented
  and rows 80-81 have their plans written; the board is 1726 lines, above the program's largest
  delivered component (1144 lines), and the program rules give a very large component a spec of its
  own.
- Planner assignment applied to the shared roadmap: row 82 is
  `in spec entry-component-contract-port-harness-board-page` in the parent `roadmap.md` (status and
  spec column) and in `evidence/inventory.tsv` (status column). Rows 81 and 83 stay outside.
- Re-verification before choosing: the component still sits flat on 2026-12-16 (no folder, no
  `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`), so it is
  not already ported. The scoped lib and app baselines are green at this tree.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessBoardPage`, `harness-board-page` and `ngx-decaf-harness-board-page` across the checkout:
  matches only in `README.md`, `workdocs/5-HowToUse.md` and
  `workdocs/ai/analisys/upstream-handover-roadmap-2026-12-10.md` (catalog tables naming the same
  tag), no component source.
- No component source file exists for the class in the reference checkout, so there is no partially
  migrated counterpart to compare; the port is contract alignment in this repository. The roadmap
  records `saaskit: none` for the row; the catalog mentions are documentation only and were
  inspected as the owner asked.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: rows 78-79 (test bench +
inspector) are being implemented now, rows 80 (palette) and 81 (canvas) have their plans written,
and rows 4-13, 76-77 are delivered. This planner changed only this spec folder, roadmap row 82 and
inventory row 82, and preserved every sibling line in `src/harness-ui/public-api.ts`,
`src/harness-ui/README.md`, the roadmap and the inventory. One scoped run attempted while the
rows 78-79 test-bench story was half-moved failed to compile (TS7031/TS7006 in
`harness-agent-test-bench.stories.ts`); the retry went green when that edit settled. The board
imports nothing from those folders.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-board-page*.spec.ts'` | 2 files, 27 tests passed; 5.62 s (board component spec 24, story spec 3) |
| App unit | `npm run test:app` | 75 files passed; 25.02 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 68 pending, 3 done, 17 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/check-harness-board-page-contract.mjs` | `check-harness-board-page-contract: row 82 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-board-page-contract.mjs --contract` | expected RED before the implementation — 2 errors: the flat file is still present and the folder is missing; the remaining contract items are audited once the folder exists |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-board-page --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-board-page --root .` | 0 error(s), 0 warning(s), exit 0 |

Scoped lib unit files: `harness-board-page.component.spec.ts` (24 tests) and
`harness-board-page.stories.spec.ts` (3).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-board-page*.spec.ts'` | 2 files, 27+ tests passed |
| 2 | App unit | `npm run test:app` | 75 files passed |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| 6 | Contract (state) | `node .../check-harness-board-page-contract.mjs` | `row 82 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node .../check-harness-board-page-contract.mjs --contract` | exit 0 after the implementation |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Ran in this order, one heavy job at a time, at the S2 working tree (S1 commit `9d1c4b6d` plus the
S2 story/README/evidence edits). Slice 1 was committed after the scoped lib, app, lint and both
typecheck gates passed; the contract gate was still red in `--contract` mode for the S2-only items
(story plays, entry README) until this evidence block was written.

- Scoped lib unit at the reviewed HEAD:
  `npm run test:fast -- --include='**/harness-board-page*.spec.ts'` ->
  `Test Files 2 passed (2)` / `Tests 31 passed (31)` (board component spec 28: the 24 behavior
  tests plus the theme-contract, keyed-record, `IDecafComponent`-surface and dark-mode tests; story
  spec 3), 5.57 s.
- App unit: `npm run test:app` -> `Test Files 75 passed (75)` / `Tests 439 passed (439)`, 22.27 s.
- Lint: `rtk proxy npm run lint` -> `All files pass linting.` (one earlier run failed on
  `@typescript-eslint/array-type` in `compose(...)`; fixed to `(string | null | undefined)[]`).
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` -> `TypeScript: No errors found`,
  `spec types exit 0`.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> `TypeScript: No errors
  found`, `lib types exit 0`.
- Contract gate: `node workdocs/ai/specs/features/entry-component-contract-port-harness-board-page/check-harness-board-page-contract.mjs`
  -> `check-harness-board-page-contract: row 82 assigned to this spec`, exit 0;
  `... --contract` -> `check-harness-board-page-contract: row 82 assigned to this spec, contract
  green`, exit 0.
- Parent roadmap gate: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
  -> `check-roadmap: 173 rows, 48 ported, 62 pending, 3 done, 23 in spec, 37 excluded`, exit 0
  (pending/in-spec counts moved from the planner baseline because sibling slices were assigned
  rows in the shared roadmap meanwhile; this slice edited no roadmap line).
