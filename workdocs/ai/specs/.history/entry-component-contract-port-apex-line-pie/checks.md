# Entry component contract port — charts slice: apex line and pie checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-apex-line-pie/check-apex-line-pie-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-apex-line-pie/check-apex-line-pie-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-apex-line-pie/plan.md`

8 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - apex line wrapper contract

**C1** - `DcfApexLineChartComponent` stays in its folder with selector `ngx-decaf-apex-line-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, the `DcfApexChartComponent` base, family value `line`, the base import from `../apex-chart/apex-chart.component` and the family `templateUrl`/`styleUrl`, with no template, stylesheet or `theme.ts` of its own in the wrapper folder (AC 1)
Proof: run contract | check-apex-line-pie-contract: rows 20, 21 assigned to entry-component-contract-port-apex-line-pie, contract green

**C2** - The new line spec proves through `DcfApexLineChartComponent`, loaded through the charts barrel, the `line` family in the live ApexCharts instance, the design-token default colour, all seven `apexChartTheme` slots in their rendering states, the inherited writable `data`/`config` models and `handlers`/`events` registries, a `data` write reaching the live x-axis categories and a `config` write reaching the canvas `aria-label`, with the fixture destroyed before the stubbed globals are unstubbed and ApexCharts unmocked (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/charts/components/apex/line/apex-line-chart.component.spec.ts

**C3** - The family README Tests section names `apex-line-chart.component.spec.ts` beside the base, bar and helper specs it already lists (AC 3)
Proof: run contract | check-apex-line-pie-contract: rows 20, 21 assigned to entry-component-contract-port-apex-line-pie, contract green

### S2 - apex pie wrapper contract

**C4** - `DcfApexPieChartComponent` stays in its folder with selector `ngx-decaf-apex-pie-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, the `DcfApexChartComponent` base, family value `pie`, the base import from `../apex-chart/apex-chart.component` and the family `templateUrl`/`styleUrl`, with no template, stylesheet or `theme.ts` of its own in the wrapper folder (AC 4)
Proof: run contract | check-apex-line-pie-contract: rows 20, 21 assigned to entry-component-contract-port-apex-line-pie, contract green

**C5** - The new pie spec proves through `DcfApexPieChartComponent`, loaded through the charts barrel, the `donut` type the pie family renders by default in the live ApexCharts instance, the design-token default colour, all seven `apexChartTheme` slots in their rendering states, the inherited writable `data`/`config` models and `handlers`/`events` registries, a `data` write reaching the live slice labels and a `config` write reaching the canvas `aria-label`, with the fixture destroyed before the stubbed globals are unstubbed and ApexCharts unmocked (AC 5)
Proof: run unit-lib | ✓ for-angular-app src/charts/components/apex/pie/apex-pie-chart.component.spec.ts

**C6** - The family README Tests section names `apex-pie-chart.component.spec.ts` beside the base, bar, line and helper specs (AC 6)
Proof: run contract | check-apex-line-pie-contract: rows 20, 21 assigned to entry-component-contract-port-apex-line-pie, contract green

**C7** - `src/charts/README.md` no longer carries the bars-only sentence and instead states that every wrapper selects its family while the base selector renders bars by default (AC 7)
Proof: run contract | check-apex-line-pie-contract: rows 20, 21 assigned to entry-component-contract-port-apex-line-pie, contract green

### S3 - delivery gates

**C8** - The contract gate exits 0 in both modes, the shared roadmap gate exits 0, one scoped apex run passes the 52 baseline tests plus the two new wrapper specs, lint passes and both typechecks pass (AC 8)
Proof: run contract | check-apex-line-pie-contract: rows 20, 21 assigned to entry-component-contract-port-apex-line-pie, contract green
Proof: run contract-state | check-apex-line-pie-contract: rows 20, 21 assigned to entry-component-contract-port-apex-line-pie
Proof: run roadmap | check-roadmap: 173 rows
Proof: run unit-lib | Test Files  8 passed (8)
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| theme slots (7) | `root` C2, C5 · `form` C2, C5 · `canvas` C2, C5 · `tableWrapper` C2, C5 · `table` C2, C5 · `caption` C2, C5 · `emptyText` C2, C5 | - |
| wrapper artifacts (6) | line `.ts` C1 · line spec C2 · pie `.ts` C4 · pie spec C5 · inherited html/scss/theme C1, C4 · family README C3, C6 | - |
| family wrappers (5) | `line` C1, C2 · `pie` C4, C5 · `bar` C8 · `radar` C8 · `radial` C8 | - |
| inherited surfaces (4) | writable `data` model C2, C5 · writable `config` model C2, C5 · `handlers` registry C2, C5 · `events` registry C2, C5 | - |
| live assertions (6) | `line` family C2 · `donut` default C5 · design-token default colour C2, C5 · x-axis categories C2 · slice labels C5 · canvas `aria-label` C2, C5 | - |
| importers (3) | `public-api.ts` C8 · line wrapper barrel load C2 · pie wrapper barrel load C5 | - |
| documentation (2) | family README Tests list C3, C6 · entry README family statement C7 | - |
| story (2) | line registered in `src/stories/charts/apex-chart.stories.ts` C8 · pie registered with the `Dark mode` entry C8 | - |
| shared roadmap state (4) | `roadmap.md` row 20 C8 · `roadmap.md` row 21 C8 · `inventory.tsv` rows 20 and 21 C8 · rows 19 and 22 outside C8 | - |
| gates (7) | unit-lib C8 · lint C8 · spec typecheck C8 · lib typecheck C8 · contract C8 · contract-state C8 · roadmap C8 | - |

- Claims naming a selector, a slot, a type or a path: C1, C2, C4, C5, C7 - each has a contract-gate or unit proof that fails if the name or path is lost.

## Swept

- validation: n/a - the change validates no user input; the chart configuration form comes from the decorated models, unchanged
- failure modes: existing - the unchanged renderer error path (`chartError`) and the completed empty load are covered by the existing family tests and by the `emptyText` slot proof of C2/C5
- idempotency: n/a - the change issues no write; the components render what the host passes
- authorization: n/a - no route, guard or API call in this change
- concurrency: existing - the load/render token guards stay as delivered; the specs are deterministic through the live instance waits
- data lifecycle: existing - the dataset resolution and the discarded stale load are covered by the existing family specs (C8)
- dependency failure: existing - ApexCharts stays real under the runner and the lazy import failure path emits `chartError`, unchanged (C2, C5)
- state transitions: C2, C5 - the READ, UPDATE and empty-load fixtures enter each state before asserting its slots; no transition is added
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `c41703696eb518517952ff403c38dc3f4d82cbcc` (branch `newForAngularMigrations`; `roadmap.md` and `evidence/inventory.tsv` carry the orchestrator's rows 20/21 assignment in the planning tree, not touched by this spec's files)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped run green (6 files, 52 tests); both typechecks green; lint green; roadmap gate green (173 rows, 8 in spec); the new contract gate is green in default mode and red in `--contract` mode before implementation by design (5 errors: the two wrapper specs, their README listings and the stale entry README sentence)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the apex family story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
