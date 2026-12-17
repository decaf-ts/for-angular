# Entry component contract port — charts slice: apex charts checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-apex-charts/check-apex-charts-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-apex-charts/check-apex-charts-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-apex-charts/plan.md`

11 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - apex base component contract

**C1** - `DcfApexChartComponent` lives at `src/charts/components/apex/apex-chart/apex-chart.component.ts`, the flat `src/charts/components/apex/apex-chart.component.ts` is gone, its spec moved into the same folder, and `public-api.ts` plus the five wrappers import the new path (AC 1)
Proof: run contract | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green

**C2** - `apex-chart.component.html` and `apex-chart.component.scss` exist in the folder as byte-identical copies of the ECharts pair, and the component declares `templateUrl: './apex-chart.component.html'` and `styleUrl: './apex-chart.component.scss'` (AC 2)
Proof: run contract | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green
Proof: walk - `git diff --no-index src/charts/components/echarts/chart.component.html src/charts/components/apex/apex-chart/apex-chart.component.html` prints no hunk, same for the `.scss`

**C3** - `theme.ts` exports `apexChartTheme` typed `satisfies IChartTheme` with exactly the seven slots (`root`, `form`, `canvas`, `tableWrapper`, `table`, `caption`, `emptyText`) carrying the same class strings as `chartTheme`, every slot is referenced by the component or its template, and the component keeps selector, `@Dynamic()`, `OnPush`, the `DcfFormDirective` base, `elementClass` and every public member (AC 3, AC 4)
Proof: run contract | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green
Proof: run unit-lib | ✓ for-angular-app src/charts/components/apex/apex-chart/apex-chart.component.spec.ts

**C4** - The three named palette fallback constants exist (`APEX_TEXT_FALLBACK_LIGHT = 'CanvasText'`, `APEX_TEXT_FALLBACK_DARK = '#ffffff'`, `APEX_GRID_FALLBACK = 'GrayText'`) and `palette()` reads them instead of hex literals (AC 3)
Proof: run contract | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green

**C5** - The component `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero `color-mix` literals and no relative `src/lib` import (AC 5)
Proof: run contract | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green

**C6** - The folder spec asserts all seven slots through the rendered DOM of `DcfApexChartComponent` from `apexChartTheme` — READ with rows for `root`, `canvas`, `tableWrapper`, `table`, `caption`; UPDATE for `form`; a completed empty load for `emptyText` — and keeps the three container-width tests unchanged and green (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/charts/components/apex/apex-chart/apex-chart.component.spec.ts
Proof: run contract | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green

**C7** - The family README lives in the base folder, keeps What it is, Consumer API, Families and configuration, Behavior contracts, Gotchas and Tests, documents all six classes, its Tests section records the scoped run named `unit-lib` in this file's Run lines, and `src/charts/README.md` points at the new README path (AC 7)
Proof: run contract | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green
Proof: walk - open `src/charts/components/apex/apex-chart/README.md` and `src/charts/README.md` and read each named section and the apex README reference

### S2 - apex bar wrapper contract

**C8** - The five wrappers keep their selector, `@Dynamic()`, `OnPush`, their `extends DcfApexChartComponent` base and family value, import the base from `../apex-chart/apex-chart.component`, and declare `templateUrl: '../apex-chart.component.html'` / `styleUrl: '../apex-chart.component.scss'` with no other change (AC 8)
Proof: run contract | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green
Proof: run unit-lib | ✓ for-angular-app src/charts/components/apex/apex-families.spec.ts

**C9** - The new bar spec proves through `DcfApexBarChartComponent` the `bar` family with the design tokens, all seven `apexChartTheme` slots in their rendering states, and the inherited writable `data`/`config` models and `handlers`/`events` registries (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/charts/components/apex/bar/apex-bar-chart.component.spec.ts

**C10** - The bar component's own `.ts` carries zero off-palette hex and no relative `src/lib` import, and `public-api.ts` exports `DcfApexChartComponent` from `./components/apex/apex-chart/apex-chart.component` while both wrapper exports resolve (AC 10)
Proof: run contract | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green
Proof: run lib-types | TypeScript: No errors found

**C11** - The contract gate exits 0 in both modes, the shared roadmap gate exits 0, the one scoped run passes the apex component spec, the bar spec, the family specs and the direct-import guard (49 baseline tests plus the new contract tests), lint passes and both typechecks pass (AC 11)
Proof: run contract | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts, contract green
Proof: run contract-state | check-apex-charts-contract: rows 18, 19 assigned to entry-component-contract-port-apex-charts
Proof: run roadmap | check-roadmap: 173 rows
Proof: run unit-lib | ✓ for-angular-app tests 49 + new contract tests passed
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| theme slots (7) | `root` C6 · `form` C6 · `canvas` C6 · `tableWrapper` C6 · `table` C6 · `caption` C6 · `emptyText` C6 | - |
| theme exports (4) | `apexChartTheme` C3 · `APEX_TEXT_FALLBACK_LIGHT` C4 · `APEX_TEXT_FALLBACK_DARK` C4 · `APEX_GRID_FALLBACK` C4 | - |
| contract artifacts (6) | `.ts` C1 · `.html` C2 · `.scss` C2 · `theme.ts` C3 · README C7 · spec C6 | - |
| base public surface (9) | selector C3 · `@Dynamic` C3 · `OnPush` C3 · `DcfFormDirective` base C3 · `elementClass` C3 · `config` C3 · `data` C9 · `configChanged` C3 · `chartError` C3 | - |
| inherited surfaces (4) | writable `data` model C9 · writable `config` model C9 · `handlers` registry C9 · `events` registry C9 | - |
| family wrappers (5) | `bar` C8, C9 · `line` C8 · `pie` C8 · `radar` C8 · `radial` C8 | - |
| existing tests (49) | 49 baseline tests, table-driven over the four family specs and the direct-import guard, C8/C11; the 3 container-width tests C6 | - |
| importers (6) | `public-api.ts` C1, C10 · bar wrapper C1 · line wrapper C1 · pie wrapper C1 · radar wrapper C1 · radial wrapper C1 | - |
| palette literals (3) | off-palette hex C5, C10 · `color-mix` literal C5 · relative `src/lib` import C5, C10 | - |
| documentation (2) | family README C7 · `src/charts/README.md` apex path C7 | - |
| story (2) | `src/stories/charts/apex-chart.stories.ts` location C11 · `Dark mode` entry C11 | - |
| shared roadmap state (4) | `roadmap.md` row 18 C11 · `roadmap.md` row 19 C11 · `inventory.tsv` rows 18 and 19 C11 · rows 17 and 20 outside C11 | - |
| gates (7) | unit-lib C11 · lint C11 · spec typecheck C11 · lib typecheck C11 · contract C11 · contract-state C11 · roadmap C11 | - |

- Claims naming a selector, a slot, a constant or a path: C1, C2, C3, C4, C6, C8, C10 - each has a contract-gate or unit proof that fails if the name or path is lost.

## Swept

- validation: n/a - the change validates no user input; the chart configuration form comes from the decorated models, unchanged
- failure modes: existing - the unchanged renderer error path (`chartError`) and the completed empty load are covered by the existing family tests and C6's empty state
- idempotency: n/a - the change issues no write; the component renders what the host passes
- authorization: n/a - no route, guard or API call in this change
- concurrency: existing - the load/render token guards stay as delivered and the container-width tests exercise the resize path (C6)
- data lifecycle: existing - the dataset resolution and the discarded stale load are covered by the existing family specs (C11)
- dependency failure: existing - ApexCharts stays real under the runner and the lazy import failure path emits `chartError`, unchanged (C6)
- state transitions: C6 - the READ, UPDATE and empty-load fixtures enter each state before asserting its slots; no transition is added
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `dee91418f5c6e20bacaaaa587503e409ababd522` (branch `spec/entry-component-contract-port-builder-dashboard`; `roadmap.md` and `evidence/inventory.tsv` carry the orchestrator's rows 18/19 assignment in the planning tree, not touched by this spec's files)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped run green (5 files, 49 tests); both typechecks green; lint green; roadmap gate green (173 rows, 8 in spec); the new contract gate is green in default mode and red in `--contract` mode before implementation by design
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the apex family story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
