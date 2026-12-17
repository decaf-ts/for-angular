# Entry component contract port — charts slice: apex radar and radial checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-apex-radar-radial/check-apex-radar-radial-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-apex-radar-radial/check-apex-radar-radial-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-apex-radar-radial/plan.md`

7 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - apex radar wrapper contract

**C1** - `DcfApexRadarChartComponent` stays in its folder with selector `ngx-decaf-apex-radar-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, the `DcfApexChartComponent` base, family value `radar`, the base import from `../apex-chart/apex-chart.component` and the family `templateUrl`/`styleUrl`, with no template, stylesheet or `theme.ts` of its own in the wrapper folder (AC 1)
Proof: run contract | check-apex-radar-radial-contract: rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial, contract green

**C2** - The new radar spec proves through `DcfApexRadarChartComponent`, loaded through the charts barrel, the `radar` type in the live ApexCharts instance, the design-token default colour, all seven `apexChartTheme` slots in their rendering states, the inherited writable `data`/`config` models and `handlers`/`events` registries, a `data` write reaching the live labels `['Jan', 'Mar']` and a `config` write reaching the canvas `aria-label`, with the fixture destroyed before the stubbed globals are unstubbed and ApexCharts unmocked (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/charts/components/apex/radar/apex-radar-chart.component.spec.ts

**C3** - The family README Tests section names `apex-radar-chart.component.spec.ts` beside the base, bar, line, pie and helper specs it already lists (AC 3)
Proof: run contract | check-apex-radar-radial-contract: rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial, contract green

### S2 - apex radial wrapper contract

**C4** - `DcfApexRadialChartComponent` stays in its folder with selector `ngx-decaf-apex-radial-chart`, `@Dynamic()`, `ChangeDetectionStrategy.OnPush`, the `DcfApexChartComponent` base, family value `radial`, the base import from `../apex-chart/apex-chart.component` and the family `templateUrl`/`styleUrl`, with no template, stylesheet or `theme.ts` of its own in the wrapper folder (AC 4)
Proof: run contract | check-apex-radar-radial-contract: rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial, contract green

**C5** - The new radial spec proves through `DcfApexRadialChartComponent`, loaded through the charts barrel, the `radialBar` type in the live ApexCharts instance, the design-token default colour, all seven `apexChartTheme` slots in their rendering states, the inherited writable `data`/`config` models and `handlers`/`events` registries, a `data` write reaching the live labels `['Desktop', 'Tablet']` and a `config` write reaching the canvas `aria-label`, with the fixture destroyed before the stubbed globals are unstubbed and ApexCharts unmocked (AC 5)
Proof: run unit-lib | ✓ for-angular-app src/charts/components/apex/radial/apex-radial-chart.component.spec.ts

**C6** - The family README Tests section names `apex-radial-chart.component.spec.ts` beside the base, bar, line, pie, radar and helper specs (AC 6)
Proof: run contract | check-apex-radar-radial-contract: rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial, contract green

### S3 - delivery gates

**C7** - The contract gate exits 0 in both modes, the shared roadmap gate exits 0, one scoped apex run passes the 65 baseline tests plus the new wrapper specs, lint passes and both typechecks pass (AC 7)
Proof: run contract | check-apex-radar-radial-contract: rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial, contract green
Proof: run contract-state | check-apex-radar-radial-contract: rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial
Proof: run roadmap | check-roadmap: 173 rows
Proof: run unit-lib | Test Files  10 passed (10)
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| theme slots (7) | `root` C2, C5 · `form` C2, C5 · `canvas` C2, C5 · `tableWrapper` C2, C5 · `table` C2, C5 · `caption` C2, C5 · `emptyText` C2, C5 | - |
| wrapper artifacts (6) | radar `.ts` C1 · radar spec C2 · radial `.ts` C4 · radial spec C5 · inherited html/scss/theme C1, C4 · family README C3, C6 | - |
| family wrappers (5) | `radar` C1, C2 · `radial` C4, C5 · `bar` C7 · `line` C7 · `pie` C7 | - |
| inherited surfaces (4) | writable `data` model C2, C5 · writable `config` model C2, C5 · `handlers` registry C2, C5 · `events` registry C2, C5 | - |
| live assertions (6) | `radar` type C2 · `radialBar` type C5 · design-token default colour C2, C5 · radar labels write C2 · radial labels write C5 · canvas `aria-label` C2, C5 | - |
| importers (3) | `public-api.ts` C7 · radar wrapper barrel load C2 · radial wrapper barrel load C5 | - |
| documentation (1) | family README Tests list C3, C6 | - |
| story (2) | radar entries in `src/stories/charts/apex-chart.stories.ts` C7 · radial entries with the `Dark mode` entry C7 | - |
| shared roadmap state (4) | `roadmap.md` row 22 C7 · `roadmap.md` row 23 C7 · `inventory.tsv` rows 22 and 23 C7 · rows 21 and 24 outside C7 | - |
| gates (7) | unit-lib C7 · lint C7 · spec typecheck C7 · lib typecheck C7 · contract C7 · contract-state C7 · roadmap C7 | - |

- Claims naming a selector, a slot, a type or a path: C1, C2, C4, C5 - each has a contract-gate or unit proof that fails if the name or path is lost.

## Swept

- validation: n/a - the change validates no user input; the chart configuration form comes from the decorated models, unchanged
- failure modes: existing - the unchanged renderer error path (`chartError`) and the completed empty load are covered by the existing family tests and by the `emptyText` slot proof of C2/C5
- idempotency: n/a - the change issues no write; the components render what the host passes
- authorization: n/a - no route, guard or API call in this change
- concurrency: existing - the load/render token guards stay as delivered; the specs are deterministic through the live instance waits
- data lifecycle: existing - the dataset resolution and the discarded stale load are covered by the existing family specs (C7)
- dependency failure: existing - ApexCharts stays real under the runner and the lazy import failure path emits `chartError`, unchanged (C2, C5)
- state transitions: C2, C5 - the READ, UPDATE and empty-load fixtures enter each state before asserting its slots; no transition is added
- observability: n/a - no logging, metric or trace in this change

## Handoff

- **Base commit:** `abba34bc` (branch `newForAngularMigrations`; `roadmap.md` and `evidence/inventory.tsv` carry the orchestrator's rows 22/23 assignment in the planning tree, not touched by this spec's files)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped run green (8 files, 65 tests); both typechecks green; lint green; roadmap gate green (173 rows, 8 in spec); the new contract gate is green in default mode and red in `--contract` mode before implementation by design (4 errors: the two wrapper specs and their README listings)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of the apex family story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
