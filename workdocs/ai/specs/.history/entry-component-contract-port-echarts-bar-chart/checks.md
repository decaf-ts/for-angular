# Entry component contract port — charts slice: echarts bar and chart checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-charts: `npm run test:fast -- --include='**/charts/**/*.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-echarts-bar-chart/check-echarts-bar-chart-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-echarts-bar-chart/check-echarts-bar-chart-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-echarts-bar-chart/plan.md`

12 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - echarts base component contract

**C1** - `DcfChartComponent` lives at `src/charts/components/echarts/chart/chart.component.ts` with `chart.component.html`, `chart.component.scss`, `theme.ts`, `chart.component.spec.ts` and `README.md`; the five flat files are gone and the family README moved into the folder (AC 1)
Proof: run contract | check-echarts-bar-chart-contract: contract green

**C2** - The component declares the folder `templateUrl`/`styleUrl`, the template and stylesheet are byte-identical to the base-commit pair, the stylesheet is `:host`-only, and selector `ngx-decaf-chart`, `@Dynamic()`, `OnPush`, the `DcfFormDirective` base, `elementClass` and every public member are kept (AC 2)
Proof: run contract | check-echarts-bar-chart-contract: contract green
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/chart/chart.component.spec.ts

**C3** - `theme.ts` keeps `IChartTheme`, `chartTheme` with the seven slots and the base-commit class strings byte for byte, `ChartType`, `CHART_TYPES`, `CHART_DEFAULT_TYPE`, `CHART_TABLE_ROW_LIMIT`, `CHART_SERIES_SYMBOLS` and the configuration/data types (AC 3)
Proof: run contract | check-echarts-bar-chart-contract: contract green

**C4** - The two series tables are two-element chains of `--dcf-color-*` token names, and `CHART_TEXT_TOKEN_CHAIN`, `CHART_BACKGROUND_TOKEN_CHAIN` and `CHART_GRID_TOKEN_CHAIN` end in `--dcf-color-gray-9`, `--dcf-color-gray-1` and `--dcf-color-gray-2` (AC 3)
Proof: run contract | check-echarts-bar-chart-contract: contract green

**C5** - An unresolved token chain renders the terminal palette token expression (`var(--dcf-color-…)`) in the ECharts option, never a hex; forced-colors keeps `Canvas`, `CanvasText` and `GrayText`; `enableDarkMode` keeps the dark class and the dark series table and no longer gates colours to a literal (AC 4)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/chart/chart.component.spec.ts
Proof: run contract | check-echarts-bar-chart-contract: contract green

**C6** - The component `.ts`, template, stylesheet and `theme.ts` carry zero off-palette hex (only `#fff`, `#ffffff`, `#000`, `#000000`), zero `color-mix` literal and no relative `src/lib` import (AC 5)
Proof: run contract | check-echarts-bar-chart-contract: contract green

**C7** - The moved spec asserts token resolution in light and dark, the terminal token expression when a token is missing and the system colours in forced-colors, and keeps every other base assertion unweakened (48 tests at the base commit) (AC 6)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/chart/chart.component.spec.ts
Proof: run contract | check-echarts-bar-chart-contract: contract green

**C8** - `public-api.ts`, the four wrappers, the apex modules and specs, the helper modules and specs and the two demo-app components resolve the component, wrappers and theme from the new paths (AC 7)
Proof: run contract | check-echarts-bar-chart-contract: contract green
Proof: `npx tsc -p tsconfig.spec.json --noEmit`

**C9** - `chart/README.md` keeps every named content section with updated paths, states the wrapper inheritance and carries a `## Tests` section with the scoped run; `src/charts/README.md` points at the new README and component folder (AC 8)
Proof: run contract | check-echarts-bar-chart-contract: contract green
Proof: walk - open `src/charts/components/echarts/chart/README.md` and `src/charts/README.md` and read each named section, the inheritance statement and the referenced paths

### S2 - echarts bar wrapper contract

**C10** - The bar wrapper keeps selector `ngx-decaf-bar-chart`, `@Dynamic()`, `OnPush`, `extends DcfChartComponent` and family `bar`, changing only its import, `templateUrl` and `styleUrl` (AC 9)
Proof: run contract | check-echarts-bar-chart-contract: contract green
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/chart-wrappers.spec.ts

**C11** - The new bar spec proves through the live ECharts option the `bar` series type with the design-token colours, the seven `chartTheme` slots in their rendering states, and the inherited writable `data`/`config` models and `handlers`/`events` registries (AC 10)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/bar/bar-chart.component.spec.ts
Proof: run contract | check-echarts-bar-chart-contract: contract green

**C12** - The reviewed HEAD passes the contract gate in both modes, the shared roadmap gate, the scoped charts run (254 baseline tests plus the new bar assertions), lint and both typechecks (AC 11)
Proof: run contract | check-echarts-bar-chart-contract: contract green
Proof: run contract-state | check-echarts-bar-chart-contract: rows 24, 25 assigned
Proof: run roadmap | check-roadmap: 173 rows
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/chart/chart.component.spec.ts
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/bar/bar-chart.component.spec.ts
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/chart-wrappers.spec.ts
Proof: run lint | All files pass linting.
Proof: `npx tsc -p tsconfig.spec.json --noEmit`
Proof: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C2 · `.scss` C2 · `theme.ts` C3 · README C9 · spec C7 | - |
| theme slots (7) | `root` C7, C11 · `form` C7, C11 · `canvas` C7, C11 · `tableWrapper` C7, C11 · `table` C7, C11 · `caption` C7, C11 · `emptyText` C7, C11 | - |
| theme exports (10) | `IChartTheme` C3 · `chartTheme` C3 · `ChartType` C3 · `CHART_TYPES` C3 · `CHART_DEFAULT_TYPE` C3 · `CHART_TABLE_ROW_LIMIT` C3 · `CHART_SERIES_SYMBOLS` C3 · `CHART_LIGHT_SERIES_TOKENS` C4 · `CHART_DARK_SERIES_TOKENS` C4 · chrome chains C4 | - |
| palette channels (6) | text C5 · background C5 · grid C5 · light series C5 · dark series C5 · forced-colors C5 | - |
| base public surface (9) | selector C2 · `@Dynamic` C2 · `OnPush` C2 · `DcfFormDirective` base C2 · `elementClass` C2 · `config` C2 · `data` C11 · `configChanged` C2 · `chartError` C2 | - |
| inherited surfaces (4) | writable `data` model C11 · writable `config` model C11 · `handlers` registry C11 · `events` registry C11 | - |
| family wrappers (4) | `bar` C10, C11 · `line` C8 · `pie` C8 · `scatter` C8 | - |
| importers (8) | `public-api.ts` C8 · bar wrapper C8 · line wrapper C8 · pie wrapper C8 · scatter wrapper C8 · apex modules C8 · helper modules C8 · app components C8 | - |
| existing tests (254) | 254 baseline tests table-driven across the scoped run C12; the 48 base tests C7; the 15 wrapper tests C10 | - |
| story (2) | `src/stories/charts/chart.stories.ts` location C12 · `Dark mode` entry C12 | - |
| roadmap state (4) | `roadmap.md` row 24 C12 · `roadmap.md` row 25 C12 · rows 23 and 26-28 outside C12 · `inventory.tsv` rows 24-25 C12 | - |
| documentation (2) | family README C9 · entry README paths C9 | - |
| policy (2) | no screenshot in the spec folder C12 · `OnPush` not added C2, C10 | - |
| gates (7) | unit-charts C12 · contract C12 · contract-state C12 · roadmap C12 · spec-types C12 · lib-types C12 · lint C12 | - |

- Claims naming a selector, a slot, a constant or a path: C1-C11 - each has a contract-gate or unit
  proof that fails if the name or path is lost.

## Swept

- validation: n/a - the change validates no user input; the configuration form comes from the decorated models, unchanged
- failure modes: existing - the chart load/render failure path (`chartError`) and the completed empty load keep their coverage in the moved spec (C7) and the new bar spec (C11)
- idempotency: n/a - the change issues no write; the chart renders what the host passes
- authorization: n/a - no route, guard or API call in this change
- concurrency: existing - the load-token stale-load discard and the resize path keep their assertions in the moved spec (C7)
- data lifecycle: n/a - nothing is stored; the palette and the option are derived per render
- dependency failure: existing - `echarts` stays a required engine of the entry with no loader added; the render error path is unchanged (C7)
- state transitions: existing - READ, UPDATE and the completed empty load are the spec fixtures that render each slot; no transition is added (C7, C11)
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `c7868d45` (branch `spec/wave5`; `roadmap.md` and `evidence/inventory.tsv` carry the orchestrator's rows 24/25 assignment in the planning tree, not touched by this spec's files)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped charts run green (21 files, 254 tests); both typechecks green; lint green; roadmap gate green (173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded); the new contract gate is green in default mode and red in `--contract` mode before implementation by design
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the charts story in the Storybook dev server (prose only, no screenshots, per POLICY 2026-12-16)
