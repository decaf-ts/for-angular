# Evidence index — entry component contract port, harness-ui slice (run graph mini and project settings)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`55f90bc1da70153bed4510292ceba19c69e31e8d`. The working tree also carries rows 80-81's in-flight
implementations (block palette and workflow canvas), row 80's `public-api.ts`/`README.md` edits and
the sibling spec folders, which this planner preserved unchanged.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o
roadmap, commita e para, eu reviso e libero pra vc continuar".
Coordinator correction, 2026-12-16: row 83 is above the solo benchmark and gets its own spec; row
84 pairs with the next pending row (85); the board-page gate's row-83 pending pin is relaxed; the
`#2563eb` -> `primary-*` question is settled from code precedent.

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 84 of 173: `RunGraphMini` (`ngx-decaf-run-graph-mini`), added 2026-12-09 in
  `590cdd72`, entry `harness-ui`. Source:
  `src/harness-ui/graph/run-graph-mini.component.ts` (237 lines; selector 29, `OnPush` 31, host
  metadata 33, inline template 34-105, inline styles 106-168 with 13 rule blocks and no media
  block, class 171-237), spec (105 lines, 7 tests), story
  `src/stories/harness-ui/harness-run-graph-mini.stories.ts` (118 lines, 8 exports including the
  closing `Dark mode` at 94-117) and its 3-test story spec, export at
  `src/harness-ui/public-api.ts:296`.
- Roadmap row 85 of 173: `HarnessProjectSettings` (`ngx-decaf-harness-project-settings`), added
  2026-12-09 in `590cdd72`, entry `harness-ui`. Source:
  `src/harness-ui/projects/harness-project-settings.component.ts` (631 lines; selector 37,
  `OnPush` 39, imports list 40-46, host metadata 47, inline template 48-236, inline styles
  237-392 with 28 rule blocks and one 480 px media block, class 395-631), spec (519 lines, 18
  tests), story `src/stories/harness-ui/harness-project-settings.stories.ts` (7 exports at 35, 37,
  50, 69, 78, 89, 98 with the `Save` play at 64 and `Dark mode` at 98-117) and its 2-test story
  spec, export at `src/harness-ui/public-api.ts:256`.
- Roadmap notes for the rows: no `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no
  `IDecafComponent`; row 85 also carries `#ffffff`, 5 `color-mix` and 30 `--dcf-alias-*`
  references. `saaskit: none` for both.
- Pairing: row 83 (`GraphCanvas`, 1224 lines) is above the program's 1144-line solo benchmark and
  stays in the sibling spec `entry-component-contract-port-harness-graph-canvas-mini`; rows 84
  (237 lines) and 85 (631 lines) are both below it and form this pair (coordinator correction
  2026-12-16).
- Planner assignment applied to the shared roadmap: rows 84-85 are
  `in spec entry-component-contract-port-harness-run-graph-mini-project-settings` in the parent
  `roadmap.md` (status and spec column) and in `evidence/inventory.tsv` (status column). Row 83 is
  the canvas spec's; row 86 stays outside.
- Re-verification before choosing: both components still sit flat on 2026-12-16 (no folder, no
  `.html`, no `.scss`, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`), so neither
  is already ported. The scoped lib and app baselines are green at this tree.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `RunGraphMini`, `HarnessProjectSettings`, `run-graph-mini` and `harness-project-settings`
  across the checkout: matches only in `README.md`, `workdocs/5-HowToUse.md`, the upstream
  handover docs and generated graphify reports - catalog references naming the same tags, no
  component source.
- No component source file exists for either class in the reference checkout, so there is no
  partially migrated counterpart to compare; the port is contract alignment in this repository.
  The roadmap records `saaskit: none` for both rows.

## Shared-checkout note

The checkout is shared with the in-flight sibling slices of the series: rows 78-79 are in review,
rows 80-81 are being implemented now, row 82 has its spec written, and the canvas spec owns row
83. This planner changed only the two spec folders and roadmap/inventory rows 83-85, preserved
every sibling line in `src/harness-ui/public-api.ts` and `src/harness-ui/README.md`, and relaxed
the board-page gate's row-83 pending pin (flagged in the canvas spec's `REPORT.md`). One scoped
run attempted while the rows 80-81 implementations were half-applied failed to compile
(`swatchTone` in `src/harness-ui/workflow/harness-workflow-canvas/theme.ts`); the retry went green
when that edit settled. The two components import nothing from those folders; the mini's only
shared read is `src/harness-ui/graph/graph-layout.ts`, locked byte-identical by the contract
gate's hash.

## Baseline gates at the planning tree

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/graph/run-graph-mini.component.spec.ts' --include='**/graph/run-graph-mini/run-graph-mini.component.spec.ts' --include='**/harness-run-graph-mini.stories.spec.ts' --include='**/projects/harness-project-settings.component.spec.ts' --include='**/projects/harness-project-settings/harness-project-settings.component.spec.ts' --include='**/harness-project-settings.stories.spec.ts' --include='**/harness-workspace-session.page.spec.ts'` | 5 files, 40 tests passed; 5.21 s (mini component 7, mini story 3, settings component 18, settings story 2, workspace-session page 10) |
| App unit | `npm run test:app` | 75 files, 439 tests passed; 21.83 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap (after the rows 83-85 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 65 pending, 3 done, 20 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/check-harness-run-graph-mini-project-settings-contract.mjs` | `check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-harness-run-graph-mini-project-settings-contract.mjs --contract` | expected RED before the implementation - 23 errors: both flat files and flat specs are still present, both folders are missing, the page and app-spec imports/selectors are still flat, the entry README does not name the two components, and the flat-import scan reports the consumer lines |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings --root .` | 0 error(s), 0 warning(s), exit 0 |
| Sibling gates | workflow canvas, block palette, test bench, agent studio, board page and canvas gates (default mode) | green after the rows 83-85 assignment and the board gate's row-83 pin relaxation |

Scoped lib unit files: `run-graph-mini.component.spec.ts` (7 tests),
`harness-run-graph-mini.stories.spec.ts` (3), `harness-project-settings.component.spec.ts` (18),
`harness-project-settings.stories.spec.ts` (2) and `harness-workspace-session.page.spec.ts` (10).
The `Run unit-lib` line names both path states of each component spec (flat before the move and
`<name>/<name>.component.spec.ts` after it), so the same command covers both slices.

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/graph/run-graph-mini.component.spec.ts' --include='**/graph/run-graph-mini/run-graph-mini.component.spec.ts' --include='**/harness-run-graph-mini.stories.spec.ts' --include='**/projects/harness-project-settings.component.spec.ts' --include='**/projects/harness-project-settings/harness-project-settings.component.spec.ts' --include='**/harness-project-settings.stories.spec.ts' --include='**/harness-workspace-session.page.spec.ts'` | 5 files, 49+ tests passed |
| 2 | App unit | `npm run test:app` | 75 files, 439+ tests passed |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 6 | Contract (state) | `node .../check-harness-run-graph-mini-project-settings-contract.mjs` | `rows 84-85 assigned to this spec`, exit 0 |
| 7 | Contract (gate) | `node .../check-harness-run-graph-mini-project-settings-contract.mjs --contract` | `rows 84-85 assigned to this spec, contract green`, exit 0 |
| 8 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementer run: 2026-12-16, branch `newForAngularMigrations`. Slices: commit `a3a2ce23` (S1,
`RunGraphMini`), commit `68967914` (S2, `HarnessProjectSettings`) and the S3 documentation change
(entry README, this block, `REPORT.md`; no code change after the gate run). Every command below ran
from the repository root at that HEAD, one heavy job at a time.

| Gate | Command | Output at the reviewed HEAD |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/graph/run-graph-mini.component.spec.ts' --include='**/graph/run-graph-mini/run-graph-mini.component.spec.ts' --include='**/harness-run-graph-mini.stories.spec.ts' --include='**/projects/harness-project-settings.component.spec.ts' --include='**/projects/harness-project-settings/harness-project-settings.component.spec.ts' --include='**/harness-project-settings.stories.spec.ts' --include='**/harness-workspace-session.page.spec.ts'` | `Test Files 5 passed (5)` / `Tests 49 passed (49)`; 5.23 s. Mini spec 12 (7 behavior + theme slots, slot walk, dash attributes, contract surface, dark mode), mini story spec 3, settings spec 22 (18 behavior incl. the two converted slot claims + theme slots, slot walk, contract surface, dark mode), settings story spec 2, workspace-session page spec 10 |
| App unit | `npm run test:app` | `Test Files 75 passed (75)` / `Tests 439 passed (439)`; 20.66 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`; exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; `spec types exit 0` |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; `lib types exit 0` |
| Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/check-harness-run-graph-mini-project-settings-contract.mjs` | `check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec`; exit 0 |
| Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/check-harness-run-graph-mini-project-settings-contract.mjs --contract` | `check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green`; exit 0 (red before the implementation with 23 errors: flat files and specs present, folders missing, flat consumer lines, README unnamed) |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 60 pending, 3 done, 25 in spec, 37 excluded`; exit 0 |

Gate fix (flagged in `REPORT.md`): the old-id scan now matches `id="<old-id>"` at an attribute
boundary, because its own mandated `data-testid="settings-edit-panel"` string contains
`id="settings-edit-panel"` and the gate was unsatisfiable otherwise. A real old id attribute still
fails.

Visual check (prose only, `POLICY.md` 2026-12-16): the shared Storybook dev server on port 6006
(already running; nothing started or stopped) rendered `Components/Harness/Run Graph Mini` with its
6 nodes and summary name, and `Components/Harness/Project Settings` with the project select, the
four fact rows, the collapsed panel and the three hosted children; the `Edit panel` story opened
the form, collapsing to one column at 390 px (`gridTemplateColumns` one track) with the textarea at
`min-height: 96px`, the single text-field focus pattern on focus and the button's 2 px outline; the
`Save` story persisted and showed `settings-saved`; both `Dark mode` stories entered dark
(`dcf-palette-dark` on the host, white text, muted gray-400 pairing, translucent white pill). No
PNG produced, stored or indexed.
