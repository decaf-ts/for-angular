# Entry component contract port — charts slice: ECharts wrappers final checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-charts: `npm run test:fast -- --include='**/charts/**/*.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-echarts-wrappers-final/check-echarts-wrappers-final-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-echarts-wrappers-final/check-echarts-wrappers-final-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-echarts-wrappers-final/plan.md`

20 checks in 4 slices · 1 one-way door · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - line wrapper contract proof (row 26)

**C1** - `DcfLineChartComponent` keeps selector `ngx-decaf-line-chart`, `@Dynamic()`, `OnPush`, `extends DcfChartComponent`, family `line` and the inherited family template/stylesheet; the wrapper folder gains `line-chart.component.spec.ts` (AC 1)
Proof: run contract | check-echarts-wrappers-final-contract: contract green
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/line/line-chart.component.spec.ts

**C2** - The new line spec proves through the live ECharts option the `line` series type with the design-token series colours and the terminal `var(--dcf-color-primary-shade)` expression when no token resolves (AC 2)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/line/line-chart.component.spec.ts
Proof: run contract | check-echarts-wrappers-final-contract: contract green

**C3** - The line spec renders all seven `chartTheme` slots in the state that renders each (`root`, `canvas`, `tableWrapper`, `table`, `caption` in READ; `form` in UPDATE; `emptyText` on a completed empty load) (AC 2)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/line/line-chart.component.spec.ts

**C4** - The line spec proves the inherited writable `data` and `config` models and the `handlers` and `events` registries (AC 2)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/line/line-chart.component.spec.ts

**C5** - The family README names the line spec beside the bar spec in `## Tests` and keeps every other section and the scoped test command (AC 3)
Proof: run contract | check-echarts-wrappers-final-contract: contract green
Proof: walk - open `src/charts/components/echarts/chart/README.md` and read the `## Tests` section

### S2 - pie wrapper contract proof (row 27)

**C6** - `DcfPieChartComponent` keeps selector `ngx-decaf-pie-chart`, `@Dynamic()`, `OnPush`, `extends DcfChartComponent`, family `pie` and the inherited family template/stylesheet; the wrapper folder gains `pie-chart.component.spec.ts` (AC 4)
Proof: run contract | check-echarts-wrappers-final-contract: contract green
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/pie/pie-chart.component.spec.ts

**C7** - The new pie spec proves through the live ECharts option the `pie` series type with slice colours from the design-token palette (AC 5)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/pie/pie-chart.component.spec.ts
Proof: run contract | check-echarts-wrappers-final-contract: contract green

**C8** - The pie spec renders all seven `chartTheme` slots in the state that renders each and proves the inherited writable `data`/`config` models and `handlers`/`events` registries (AC 5)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/pie/pie-chart.component.spec.ts

**C9** - Story `Pie` (`libraries-charts--pie`) still renders `ngx-decaf-pie-chart` in `src/stories/charts/chart.stories.ts`, unchanged (AC 6)
Proof: run contract | check-echarts-wrappers-final-contract: contract green

### S3 - scatter wrapper contract proof (row 28)

**C10** - `DcfScatterChartComponent` keeps selector `ngx-decaf-scatter-chart`, `@Dynamic()`, `OnPush`, `extends DcfChartComponent`, family `scatter` and the inherited family template/stylesheet; the wrapper folder gains `scatter-chart.component.spec.ts` (AC 7)
Proof: run contract | check-echarts-wrappers-final-contract: contract green
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/scatter/scatter-chart.component.spec.ts

**C11** - The new scatter spec proves through the live ECharts option the `scatter` series type with design-token series colours and the configured `symbolSize` (AC 8)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/scatter/scatter-chart.component.spec.ts
Proof: run contract | check-echarts-wrappers-final-contract: contract green

**C12** - The scatter spec renders all seven `chartTheme` slots in the state that renders each and proves the inherited writable `data`/`config` models and `handlers`/`events` registries (AC 8)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/scatter/scatter-chart.component.spec.ts

**C13** - Story `Scatter` (`libraries-charts--scatter`) still renders `ngx-decaf-scatter-chart` in `src/stories/charts/chart.stories.ts`, unchanged (AC 9)
Proof: run contract | check-echarts-wrappers-final-contract: contract green

### S4 - curve editor palette token chains (row 135)

**C14** - `ICurveEditorTheme` keeps the `root`/`chart` class slots byte-identical and its three colour channels are token chains: `curveColor`/`handleStroke` shade-first in light and base-first in dark, `handleFill` background-chain ending in `--dcf-color-gray-1`/`--dcf-color-gray-9`; `theme.ts` carries zero hex literals (AC 10)
Proof: run contract | check-echarts-wrappers-final-contract: contract green
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-theme.spec.ts

**C15** - `resolveEChartColorToken(style, chain)` resolves the first non-empty chain member, dereferences `var(--*)` up to depth 8, converts `oklch(...)` to hex, and returns `var(<terminal>)` when nothing resolves or there is no reader (AC 11)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-theme.spec.ts
Proof: run contract | check-echarts-wrappers-final-contract: contract green

**C16** - `DcfChartComponent` uses the shared resolver and its unedited base spec stays green (same resolved colours, same terminal expression, same forced-colors keywords) (AC 12)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/chart/chart.component.spec.ts
Proof: run contract | check-echarts-wrappers-final-contract: contract green

**C17** - `DcfCurveEditorComponent` resolves the three chains once per render from the host computed style and passes the resolved colours to the series and the draggable handles; no theme value reaches ECharts unresolved (AC 12)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/curve-editor/curve-editor.component.spec.ts
Proof: run contract | check-echarts-wrappers-final-contract: contract green

**C18** - When a token resolves on the host the curve option carries the resolved colour; when none resolves it carries the terminal `var(--dcf-color-…)` expression; the dark scheme keeps selecting the dark chain and toggling `dcf-palette-dark` (AC 13)
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/curve-editor/curve-editor.component.spec.ts

**C19** - `curve-editor/README.md` Theme/Gotchas/Tests sections describe the token chains and the terminal fallback, `echarts-theme.spec.ts` covers the helper, and the curve-editor story keeps its seven ids (AC 14)
Proof: run contract | check-echarts-wrappers-final-contract: contract green
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/echarts-theme.spec.ts

**C20** - The reviewed HEAD passes the contract gate in both modes, the shared roadmap gate, the scoped charts run (257 baseline tests plus the new assertions), both typechecks and lint (AC 15)
Proof: run contract | check-echarts-wrappers-final-contract: contract green
Proof: run contract-state | check-echarts-wrappers-final-contract: rows 26, 27, 28, 135 assigned
Proof: run roadmap | check-roadmap: 173 rows
Proof: run unit-charts | ✓ for-angular-app src/charts/components/echarts/chart-wrappers.spec.ts
Proof: run lint | All files pass linting.
Proof: `npx tsc -p tsconfig.spec.json --noEmit`
Proof: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| wrapper contract artifacts (6) | line `.ts` C1 · line spec C2 · pie `.ts` C6 · pie spec C7 · scatter `.ts` C10 · scatter spec C11 | - |
| chartTheme slots (7) | `root` C3, C8, C12 · `form` C3, C8, C12 · `canvas` C3, C8, C12 · `tableWrapper` C3, C8, C12 · `table` C3, C8, C12 · `caption` C3, C8, C12 · `emptyText` C3, C8, C12 | - |
| inherited surfaces (4) | writable `data` model C4 · writable `config` model C4 · `handlers` registry C4 · `events` registry C4 | - |
| family wrappers (4) | `bar` existing row 24 C20 · `line` C1 · `pie` C6 · `scatter` C10 | - |
| curve colour channels (6) | `curveColor` light C14 · `curveColor` dark C14 · `handleFill` light C14 · `handleFill` dark C14 · `handleStroke` light C14 · `handleStroke` dark C14 | - |
| resolver behaviours (4) | chain hit C15 · `var()` dereference C15 · terminal expression C15 · `oklch` conversion C15 | - |
| stories (4) | `Libraries/Charts` line ids C1 · `libraries-charts--pie` C9 · `libraries-charts--scatter` C13 · `libraries-charts-curve-editor--*` C19 | - |
| importers (4) | `public-api.ts` C14 · chart base C16 · curve component C17 · wrapper components C1, C6, C10 | - |
| documentation (3) | family README C5 · curve-editor README C19 · entry charts README C20 | - |
| existing tests (257) | 257 baseline tests table-driven across the scoped run C20; chart base spec C16; bar wrapper spec existing | - |
| roadmap state (6) | row 26 C20 · row 27 C20 · row 28 C20 · row 135 C20 · row 24 outside C20 · row 25 outside C20 | - |
| policy (2) | no screenshot in the spec folder C20 · `OnPush` not added C1, C6, C10, C14 | - |
| gates (7) | unit-charts C20 · contract C20 · contract-state C20 · roadmap C20 · spec-types C20 · lib-types C20 · lint C20 | - |

- Claims naming a selector, a slot, a token or a path: C1-C19 - each has a contract-gate or unit
  proof that fails if the name, path or value is lost.

## Swept

- validation: n/a - the change validates no user input; the configuration form comes from the decorated models, unchanged
- failure modes: existing - the chart load/render failure path (`chartError`) and the curve editor's inert-on-failed-init path keep their coverage in the existing specs (C16, C17)
- idempotency: n/a - the change issues no write; both components render what the host passes
- authorization: n/a - no route, guard or API call in this change
- concurrency: existing - the chart load-token stale-load discard and resize paths keep their assertions in the base and wrapper specs (C3, C16)
- data lifecycle: n/a - nothing is stored; the palette and the option are derived per render
- dependency failure: existing - `echarts` and the lazily loaded compute engine keep their current loaders and failure paths; no dependency is added (C17)
- state transitions: existing - READ, UPDATE and the completed empty load are the spec fixtures that render each slot; the curve editor's dark toggle covers its palette transition (C3, C18)
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `89c017af` (branch `spec/wave6`; `roadmap.md` and `evidence/inventory.tsv` carry the orchestrator's rows 26-28/135 assignment in the planning tree, not touched by this spec's files)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped charts run green (22 files, 257 tests); both typechecks green; lint green; roadmap gate green (173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded); the new contract gate is green in default mode and red in `--contract` mode before implementation by design
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the four families and the curve editor in the Storybook dev server (prose only, no screenshots, per POLICY 2026-12-16)
