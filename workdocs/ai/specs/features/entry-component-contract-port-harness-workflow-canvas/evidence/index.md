# Evidence index — entry component contract port, harness-ui slice (workflow canvas)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`96a264b8a14c9436c2c3197225b5d78bb5306be1` (the rows 11-12 closing docs commit). The working tree
also carries row 13's in-flight workspace-picker implementation (its `public-api.ts` edit and the
`projects/` files) and the sibling spec folders, which this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen row

- Roadmap row 81 of 173, newest-to-oldest order: `HarnessWorkflowCanvas`
  (`ngx-decaf-harness-workflow-canvas`), added 2026-12-09 in `f5e824eb`, entry `harness-ui`.
  Source: `src/harness-ui/workflow/harness-workflow-canvas.component.ts` (2261 lines; inline
  template at 75-685, inline styles at 687-1420, class at 1423), component spec (992 lines, 33
  tests), story `src/stories/harness-ui/harness-workflow-canvas.stories.ts` (236 lines, 15 exports
  including the closing `Dark mode` at 219-235) and its 2-test story spec, export at
  `src/harness-ui/public-api.ts:331`, host page
  `src/app/pages/harness/workflow-canvas/workflow-canvas.page.ts:10`.
- Roadmap notes for the row: no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`; `host` class metadata at line 74; off-palette hex
  `#06b6d4,#15803d,#166534,#16a34a` plus `#2563eb,#6b7280,#b91c1c,#1d4ed8,#92400e,#f59e0b`
  and light surfaces; `saaskit: none`.
- Not taken: row 80 (`HarnessBlockPalette`, 142 lines) and row 82 (`HarnessBoardPage`). The canvas
  is 2261 lines, twice the program's largest delivered component (1144 lines), and the program
  rules give a very large component a spec of its own; the task allows one component when one is
  very large. The palette keeps its flat file and inline styling and stays `pending`; the canvas
  imports it from `../harness-block-palette.component` after the move.
- Planner assignment applied to the shared roadmap: row 81 is
  `in spec entry-component-contract-port-harness-workflow-canvas` in the parent `roadmap.md`
  (status and spec column) and in `evidence/inventory.tsv` (status column). Rows 80 and 82 stay
  `pending`.
- Re-verification before choosing: the component still sits flat on 2026-12-16 (no folder, no
  `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`), so it is
  not already ported. The scoped lib and app baselines are green at this tree.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessWorkflowCanvas` and `harness-workflow-canvas` across the checkout: matches only in its
  `README.md` and `workdocs/` catalog tables naming the same tag, no component source.
- No component source file exists for the class in the reference checkout, so there is no partially
  migrated counterpart to compare; the port is contract alignment in this repository. The roadmap
  records `saaskit: none` for the row; the catalog mention is documentation only and was inspected
  as the owner asked.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: row 13 (workspace picker)
is being implemented, rows 4-12 are delivered or planned with their spec folders open, and rows
76-79 have their specs written. This planner changed only this spec folder, roadmap row 81 and
inventory row 81, and preserved every sibling line in `src/harness-ui/public-api.ts`,
`src/harness-ui/README.md`, the roadmap and the inventory. The rows 78-79 slice owns the inspector
move and the inspector selector lines in the canvas spec, story and app page spec; this spec
preserves them exactly and only updates the inspector import to the parent-relative location.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'` | 3 files, 39 tests passed; 9.25 s |
| App unit | `npm run test:app` | 75 files, 439 tests passed; 26.70 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no output |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no output |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs` | `check-harness-workflow-canvas-contract: row 81 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-workflow-canvas-contract.mjs --contract` | expected RED before the implementation — 2 errors: the flat file is still present and the folder is missing; the remaining contract items are audited once the folder exists |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas --root .` | 0 error(s), 0 warning(s), exit 0 |

Scoped lib unit files: `harness-workflow-canvas.component.spec.ts` (33 tests),
`harness-workflow-canvas.stories.spec.ts` (2) and `harness-ui/workflow/i18n.spec.ts` (4).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'` | 3 files, 39+ tests passed |
| 2 | App unit | `npm run test:app` | 75 files, 439+ tests passed |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| 6 | Contract (state) | `node .../check-harness-workflow-canvas-contract.mjs` | `row 81 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node .../check-harness-workflow-canvas-contract.mjs --contract` | exit 0 after the implementation |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementer run 2026-12-16, branch `newForAngularMigrations`, S1 commit `dd687fad` (S2 is the
docs/evidence commit). One heavy job at a time; no screenshot was produced, stored or indexed
(`POLICY.md`, 2026-12-16).

- Scoped lib unit at the reviewed HEAD:
  `npm run test:fast -- --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'`
  -> `Test Files  3 passed (3)` / `Tests  41 passed (41)` (6.45 s; 35 canvas + 2 story + 4 i18n)
- App unit: `npm run test:app` -> `Test Files  75 passed (75)` / `Tests  439 passed (439)` (20.64 s)
- Lint: `rtk proxy npm run lint` -> `All files pass linting.`
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` -> exit 0, no output
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> exit 0, no output
- Contract gate (state): `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs`
  -> `check-harness-workflow-canvas-contract: row 81 assigned to this spec`, exit 0
- Contract gate: `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs --contract`
  -> `check-harness-workflow-canvas-contract: row 81 assigned to this spec, contract green`, exit 0
- Theme contract walk (fix round 1, review finding BF1): 82/82 scalar slots and 8/8 keyed records
  (34 entries) asserted through the rendered DOM from `harnessWorkflowCanvasTheme`; the `nodeGate`
  slot is proven on the held human node of the live-run phase
- Parent roadmap gate: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
  -> `check-roadmap: 173 rows, 48 ported, 65 pending, 3 done, 20 in spec, 37 excluded`, exit 0
  (the pending/in-spec counts moved from the planning baseline because sibling slices advanced
  their own rows in the same checkout; row 81 stays `in spec` under this spec)

Red-to-green evidence for the contract gate: before the implementation it failed with
`HarnessWorkflowCanvas still sits at the flat path src/harness-ui/workflow/harness-workflow-canvas.component.ts`
and `HarnessWorkflowCanvas has no src/harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component.ts`;
at this HEAD both modes exit 0. The gate needed one correction to be satisfiable: its api-import
checks required `from '../api/` (the FLAT file's path) instead of the folder-relative
`../../api/`, so the implementer fixed those two lines to the sibling palette/inspector gate
contract (`from '../../api/'` required, `from '../api/` stale) - see `REPORT.md`, flagged
decisions.

Visual check (prose only, no PNG; Storybook dev server already up on 6006, reused): the
`Components/Harness/Workflow Canvas` Default story renders the API-loaded workflow with the palette
(5 entries), the stage region (`overflow: auto`, `max-height: 480px`, `scrollbar-gutter: stable`),
5 node cards and the mix badge `Mixed 4 / 1 / 5`; clicking the `summarize-digest` node flips
`aria-pressed` to `true`, shows the `workflow-node-selected` badge and loads the inspector (`llm`);
the `Select node` and `Canvas scroll` plays pass with no component console errors; the `Dark mode`
story enters with `dcf-palette-dark` on `<html>` and on the canvas host (white title colour) and
the in-canvas toggle flips light and back.
