# Evidence index — entry component contract port, harness-ui slice (block palette)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`a8956549541a232f8402bd3d95e6397126c15509` (the agent-editor delivery commit). The working tree
also carries rows 76-77's in-flight agent-library move (its `public-api.ts` edit and the
`studio/` files) and the sibling spec folders, which this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen row

- Roadmap row 80 of 173, newest-to-oldest order: `HarnessBlockPalette`
  (`ngx-decaf-harness-block-palette`), added 2026-12-09 in `f5e824eb`, entry `harness-ui`.
  Source: `src/harness-ui/workflow/harness-block-palette.component.ts` (142 lines; selector 17,
  `OnPush` 19, inline template 21-55, inline styles 56-134, class 137-142), component spec
  (61 lines, 3 tests), story `src/stories/harness-ui/harness-block-palette.stories.ts` (47 lines,
  `Default` plus the closing `Dark mode`) and its 2-test story spec, export at
  `src/harness-ui/public-api.ts:332`, hosted by `HarnessWorkflowCanvas` at
  `harness-workflow-canvas.component.ts:159`.
- Roadmap notes for the row: no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`; off-palette hex `#16a34a,#2563eb,#6b7280`; `saaskit: none`.
- Not taken: row 82 (`HarnessBoardPage`, 1726 lines), the next pending in-scope row after the
  canvas. It is above the program's largest delivered component (1144 lines), so the program rules
  give it a spec of its own and the palette is taken alone, as the task allows.
- Planner assignment applied to the shared roadmap: row 80 is
  `in spec entry-component-contract-port-harness-block-palette` in the parent `roadmap.md`
  (status and spec column) and in `evidence/inventory.tsv` (status column). Rows 81 and 82 stay
  outside.
- Re-verification before choosing: the component still sits flat on 2026-12-16 (no folder, no
  `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`), so it is
  not already ported. The scoped lib and app baselines are green at this tree.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessBlockPalette`, `harness-block-palette` and `ngx-decaf-harness-block-palette` across the
  checkout: matches only in its `README.md`, `dist/lib/README.md` and `workdocs/5-HowToUse.md`
  catalog tables (same tag), no component source.
- No component source file exists for the class in the reference checkout, so there is no partially
  migrated counterpart to compare; the port is contract alignment in this repository. The roadmap
  records `saaskit: none` for the row; the catalog mention is documentation only and was inspected
  as the owner asked.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: rows 76-77 (agent studio)
are being implemented (the agent editor landed at `a8956549`; the agent-library move is in the
working tree), rows 4-13 are delivered or implementing, and the canvas slice (row 81) has its spec
written. This planner changed only this spec folder, roadmap row 80 and inventory row 80, and
preserved every sibling line in `src/harness-ui/public-api.ts`, `src/harness-ui/README.md`, the
roadmap and the inventory. The roadmap/inventory pair is shared by the series and is normally
committed in a chore by whichever spec closes first; this planner does not commit. This spec is
the "later slice" the canvas plan names for the palette move: it owns the canvas palette import
line, the palette selectors in the canvas story and app page spec, the palette mentions of the
canvas implementer prompt, and the palette-state expectations of the canvas gate.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-block-palette*.spec.ts' --include='**/workflow/i18n.spec.ts'` | 3 files, 9 tests passed; 4.61 s |
| App unit | `npm run test:app` | 75 files, 439 tests passed; 22.84 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 69 pending, 3 done, 16 in spec, 37 excluded`, exit 0 |
| Canvas gate, before the row 80 assignment | `node .../check-harness-workflow-canvas-contract.mjs` | `check-harness-workflow-canvas-contract: row 81 assigned to this spec`, exit 0 |
| Canvas gate, after the row 80 assignment | same | expected RED until the implementation applies C11 — 2 errors: roadmap and inventory row 80 are no longer `pending` |
| Inspector gate | `node .../check-harness-test-bench-inspector-contract.mjs` | `check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec`, exit 0 |
| Agent-studio gate | `node .../check-harness-agent-studio-contract.mjs` | `check-harness-agent-studio-contract: rows 76-77 assigned to this spec`, exit 0 |
| New spec state | `node .../check-harness-block-palette-contract.mjs` | `check-harness-block-palette-contract: row 80 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-block-palette-contract.mjs --contract` | expected RED before the implementation — 3 errors: the flat file and flat spec are still present and the folder is missing |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette --root .` | 0 error(s), 0 warning(s), exit 0 |

Scoped lib unit files: `harness-block-palette.component.spec.ts` (3 tests),
`harness-block-palette.stories.spec.ts` (2) and `harness-ui/workflow/i18n.spec.ts` (4).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-block-palette*.spec.ts' --include='**/workflow/i18n.spec.ts'` | 3 files, 9+ tests passed |
| 2 | App unit | `npm run test:app` | 75 files, 439+ tests passed |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| 6 | Contract (state) | `node .../check-harness-block-palette-contract.mjs` | `row 80 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node .../check-harness-block-palette-contract.mjs --contract` | exit 0 after the implementation |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |
| 9 | Canvas gate | `node .../check-harness-workflow-canvas-contract.mjs` | `row 81 assigned to this spec`, exit 0 after the palette-state lines are updated |

## Implementation evidence (filled by the implementer at delivery)

Implementer run: 2026-12-16, branch `newForAngularMigrations`, slice 1 commit `7069deb2` plus the
slice 2 documentation change (README, this block, `REPORT.md`; no code change after the gate run).
Every command below ran from the repository root at that HEAD, one heavy job at a time.

| Gate | Command | Output at the reviewed HEAD |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-block-palette*.spec.ts' --include='**/workflow/i18n.spec.ts'` | `Test Files 3 passed (3)` / `Tests 13 passed (13)`; 5.46 s. Component spec 7 tests (3 behavior + theme, slot walk, contract surface, dark mode), palette story spec 2, `workflow/i18n.spec.ts` 4 |
| App unit | `npm run test:app` | `Test Files 75 passed (75)` / `Tests 439 passed (439)`; 23.91 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`; exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; `spec types exit 0` |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; `lib types exit 0` |
| Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs` | `check-harness-block-palette-contract: row 80 assigned to this spec`; exit 0 |
| Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs --contract` | `check-harness-block-palette-contract: row 80 assigned to this spec, contract green`; exit 0 (red before the implementation: 3 errors - flat file, flat spec, missing folder) |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 68 pending, 3 done, 17 in spec, 37 excluded`; exit 0 |
| Canvas gate | `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs` | `check-harness-workflow-canvas-contract: row 81 assigned to this spec`; exit 0 (red before C11 with 4 errors: roadmap/inventory rows 80 and 82 no longer `pending`) |

Visual check (prose only, `POLICY.md` 2026-12-16): the palette story rendered in the shared
Storybook dev server on port 6006 - nine entries in `BLOCK_PALETTE` order, the nine labels,
descriptions and class tags, the translated section label, the llm item with a 3 px primary left
border and the deterministic item with a 3 px success left border computed live, a 2 px focus
outline at offset 2 px on keyboard focus, no horizontal overflow at 390 px, and the closing
`Dark mode` story entering dark (`dcf-palette-dark`, white text, translucent white surface,
lighter primary border). The canvas `Add block` play passed against the moved palette (5 to 6
nodes, inspector kind `llm`). No PNG produced, stored or indexed.
