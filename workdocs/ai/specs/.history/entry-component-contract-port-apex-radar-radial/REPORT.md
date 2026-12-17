# Report — entry component contract port, charts slice: apex radar and radial

**Base commit:** abba34bc (branch `newForAngularMigrations`, 2026-12-17; `roadmap.md` and
`evidence/inventory.tsv` carry the orchestrator's rows 22/23 assignment in the planning tree — this
spec did not write them)

## Playbook: feature

Route: **spec** via `spec-lean`. Roadmap rows 22 (`DcfApexRadarChartComponent`) and 23
(`DcfApexRadialChartComponent`) of the `charts` entry reach the wrapper contract: each wrapper
folder gains its contract spec beside its class, and the family README lists both specs in its Tests
section. No production file changes: the wrappers, the family artifacts, the entry README and the
story are already at HEAD.

The classification is the spec route by the program's own rules (series roadmap, sibling specs and
the lane's delivery list: plan, checks, report, prompts, evidence and contract gate). The playbook
is `feature` because the delivery adds new proof and consumer documentation; it is not
`refactoring` (no production structure changes) and not `small-fix`/`bug-fix` (nothing is broken;
the gaps are unproven inheritance and an incomplete documentation list).

## Trace

Read in full before planning: both wrappers
(`src/charts/components/apex/radar/apex-radar-chart.component.ts:1-37`,
`src/charts/components/apex/radial/apex-radial-chart.component.ts:1-37`), the three delivered
wrapper specs (bar 160 lines/2 tests, line 4 tests including the wave-4 area-fill regression, pie 2
tests), the Apex base component (`apex-chart/apex-chart.component.ts`: writable `config`/`data`
models at :85/:91, `handlers`/`events` at :81-83, `ariaLabel` at :169, `palette()`/`tableFields` for
the radar/radial name/value columns), its template (`role="img"`/`aria-label` at :17-19, empty state
at :68) and `theme.ts` (seven slots at :59-66 + three fallbacks), the family specs
(`apex-families.spec.ts` 15 tests, `apex-config.spec.ts`, `apex-options.spec.ts`), the pure builders
(`buildApexRadarOptions` at `apex-options.ts:354` and `buildApexRadialOptions` at :414), the
ApexCharts label pipeline (`node_modules/apexcharts/src/modules/Data.js:1529`, top-level `labels`),
the direct-import guard (`src/charts/direct-apex-wrapper-import.spec.ts`), the family README (Tests
at :101-118), the entry README apex section (`src/charts/README.md:200-224`, already carrying the
family statement from the line-pie slice), the story (`src/stories/charts/apex-chart.stories.ts`,
`Libraries/Charts/Apex` at :49 with `Radar`/`Radial`/`RadialRings`/`SemiRadial`/`EditingRadar`/
`EditingRadial` at :121-156 and `DarkMode` at :161), the i18n data (`src/lib/i18n/data/en.json`),
the program roadmap rows 21-24 and the shared-roadmap gate (`check-roadmap.mjs`). The
`@decaf-ts/for-angular` counterparts were inspected (read-only): pre-port wrappers (ECharts template
paths, flat base import, no specs), nothing to migrate.

## Data shape

One contract spec per wrapper folder, identical in structure to the delivered bar/line/pie specs
and differing only in the deterministic family facts: wrapper created through
`@decaf-ts/for-angular/charts`; live ApexCharts instance asserted for the family (`radar`, and
`radialBar` for the radial family); design-token default colour (`#4c25b8`, the first light series
token); the seven `apexChartTheme` slots walked through the DOM in the states that render them;
writable `data`/`config` models and `handlers`/`events` registries; a `data` write reaching the live
labels (`['Jan', 'Feb']` → `['Jan', 'Mar']` for radar, `['Desktop', 'Mobile']` →
`['Desktop', 'Tablet']` for radial) and a `config` write reaching the canvas `aria-label`. The
harness is the delivered one: stubbed `ResizeObserver`, `getBoundingClientRect`, canvas `getContext`
returning `null`, global `Apex` with animations disabled, real ApexCharts, fixture destroyed before
the globals are unstubbed.

## Throughput

- Blocking first steps: none — the family artifacts the wrappers inherit already exist at the base; the two new specs import the theme and the barrel that exist.
- Independent workstreams: the two wrapper specs are disjoint files and can be built in either order; the family README Tests list is a single edit at the end.
- Shared mutable state: only the family README Tests list, edited once after both specs exist; no other shared file.
- Smallest safe decomposition: one implementer in two slices (radar then radial), one commit per slice; the work is two spec files plus one doc list, so parallel implementers would add coordination cost with no wall-clock gain.

## Decision

One obvious shape: the roadmap names the delivered bar/line/pie specs as the wrapper pattern for
rows 20-23, and the wrapper contract (family, inherited slots, models, registries) is fixed by the
delivered rows and the family specs. The proposals subagent was therefore not dispatched (no
competing valid shapes); the spec's plan is the shape. Two sub-calls are flagged:

DECISION FLAGGED FOR REVIEW: the radar and radial wrapper folders carry only their class and
contract spec, inheriting `apex-chart.component.html`/`.scss`/`theme.ts` from the family folder vs
duplicating the artifacts per wrapper — the delivered bar/line/pie wrappers establish the
inheritance pattern the roadmap names, and duplicating the presentation would create six divergent
skins; the roadmap's `no html; no scss; no theme.ts` wording is an audit view of the inherited
artifacts, not a demand to copy them.

DECISION FLAGGED FOR REVIEW: the specs assert the `data` write through `w.config.labels` vs
`w.labelData.labels` — the builders emit top-level `labels`, the pie spec already proves that
merged-config path on the same options shape, and ApexCharts copies `config.labels` into
`labelData.labels` for both families (`Data.js:1529`); the implementer records a probe deviation if
the live instance keeps them elsewhere, as the line spec did with `w.globals.categoryLabels`.

## Baseline gates

Measured at the planning tree, one at a time; full output in `evidence/index.md`.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'` | 8 files, 65 tests passed; 5.79 s |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `node .../entry-component-contract-port-program/check-roadmap.mjs` | `173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded`, exit 0 |
| `node .../check-apex-radar-radial-contract.mjs` | `rows 22, 23 assigned to entry-component-contract-port-apex-radar-radial`, exit 0 |
| `node .../check-apex-radar-radial-contract.mjs --contract` | red by design (4 errors: the two wrapper specs and their README listings) |
| `validate_plan.py` / `validate_checks.py` | 0 errors, 0 warnings each, exit 0 |

## Delivered components and stories (owner list)

| Row | Component | Selector | Story file | Title / id to open |
| --- | --- | --- | --- | --- |
| 22 | `DcfApexRadarChartComponent` | `ngx-decaf-apex-radar-chart` | `src/stories/charts/apex-chart.stories.ts` | title `Libraries/Charts/Apex`; `libraries-charts-apex--radar` (`Radar`), `libraries-charts-apex--editing-radar` (`EditingRadar`) |
| 23 | `DcfApexRadialChartComponent` | `ngx-decaf-apex-radial-chart` | `src/stories/charts/apex-chart.stories.ts` | title `Libraries/Charts/Apex`; `libraries-charts-apex--radial` (`Radial`), `libraries-charts-apex--radial-rings` (`RadialRings`), `libraries-charts-apex--semi-radial` (`SemiRadial`), `libraries-charts-apex--editing-radial` (`EditingRadial`), and `libraries-charts-apex--dark-mode` (`Dark mode`) |

The story is unchanged by this spec (it imports the barrel, registers all six classes and carries
the radar/radial entries plus the `Dark mode` entry); no screenshot is produced (`POLICY.md`,
2026-12-16).

## Roadmap / inventory changes for the orchestrator to fold at close

This run did not edit `roadmap.md` or `evidence/inventory.tsv` (other lanes write the same files).
At close, apply:

- Rows 22 and 23: status stays `in spec entry-component-contract-port-apex-radar-radial` during the
  build; move both to `done <commit>` when the reviewer approves, with the two delivered commit shas.
- Rows 22 and 23 gaps: clear (`no spec` closed by the two wrapper specs; `no html; no scss; no
  theme.ts` are the family artifacts the wrappers inherit and the family README documents; `no
  IDecafComponent/base` was an audit false positive — both wrappers extend
  `DcfApexChartComponent`, i.e. `DcfFormDirective`).
- Program note: with rows 22-23 delivered, all five Apex wrappers (bar, line, pie, radar, radial)
  carry their contract specs; the next charts rows are the ECharts family (rows 24-28).

## Complexity

**2** — two new spec files, one documentation list edit and one mechanical gate script; no
production file changes, no public API change, no shared-code change, no one-way door.

## Tokens

- planner: input 176783, output 48910, cache read 6576513, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 79272, output 17195, cache read 3511055, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 104076, output 30216, cache read 4749791, cache write 0, cost_usd not available (session-usage.py)

## Frontend note

This lane changes no rendered artifact: no component, template, stylesheet, token or copy change.
The frontend complement `prompt-frontend.md` is included for the implementer and marks the visual
verification as not required (`POLICY.md` 2026-12-16); the Storybook check is optional prose only.

## Implementer report

### What was built and why

Two contract specs and one documentation list, exactly the plan's shape; no production file changed.

- `src/charts/components/apex/radar/apex-radar-chart.component.spec.ts` (new, S1, `f6063ad5`): creates
  `DcfApexRadarChartComponent` through `@decaf-ts/for-angular/charts`, asserts the live `radar` type,
  the first design token (`#4c25b8`), `w.config.labels` `['Jan', 'Feb']`, the writable `data`/`config`
  models and `handlers`/`events` registries, a `data` write reaching `['Jan', 'Mar']`, a `config` write
  reaching the canvas `aria-label`, and the seven `apexChartTheme` slots through the DOM (READ for
  `root`/`canvas`/`tableWrapper`/`table`/`caption`, UPDATE for `form`, completed empty load for
  `emptyText`). The fixture is destroyed before the stubbed globals are unstubbed; ApexCharts stays real.
- `src/charts/components/apex/radial/apex-radial-chart.component.spec.ts` (new, S2): same harness for
  the radial family — the live `radialBar` type, ring labels `['Desktop', 'Mobile']`, a `data` write
  reaching `['Desktop', 'Tablet']`, a `config` write reaching the canvas `aria-label`, models,
  registries and the seven slots.
- `src/charts/components/apex/apex-chart/README.md`: Tests section names both new specs beside the
  base, bar, line, pie and helper specs; every other section and command kept.

The specs copy the delivered pie wrapper harness byte-for-byte where the family does not differ,
so the two files diverge only in type, rows, labels and config titles.

### Data shape

Radar rows are `{ x, y }` pairs: `labels` comes from `buildApexRadarOptions`' `chartCategories` over
`xField` (default `x`). Radial rows are `{ name, value }` percentage rings: `labels` comes from
`nameField` (default `name`). Both live on top-level `w.config.labels` as planned; no probe was needed.

### Deviations from the plan

None in the files. One environment deviation: the contract gate's default-mode status rows
(`roadmap.md`, `evidence/inventory.tsv`) carry the orchestrator's rows 22/23 assignment only in the
planning tree, not on `spec/wave5`. See the flagged decision below.

### Difficulties

None technical. The scoped run produced 10 files / 69 tests (65 baseline + 2 + 2) on the first try.
The shared worktree (`wave5`) is used by the other lanes concurrently; a primitives folder appeared
mid-run. No shared file was left dirty.

### Flagged decisions

DECISION FLAGGED FOR REVIEW (already planned, planner's own): wrapper folders inherit the family
`html`/`scss`/`theme.ts` instead of duplicating them — implemented as planned.

DECISION FLAGGED FOR REVIEW (gate state): the contract gate exits 0 in both modes only with the
orchestrator's rows 22/23 `in spec entry-component-contract-port-apex-radar-radial` assignment
present, and that assignment is uncommitted in the planning tree while this worktree branch does not
carry it. To prove the gate, the two shared files were patched temporarily with the exact
orchestrator wording, both modes and the roadmap gate were run green, and the files were reverted
before either commit (`git checkout --`), because the lane prompt forbids editing them and four lanes
share the worktree. At plain branch HEAD the same gate reports only those four status-row errors and
no contract error. Alternative: committing the assignment rows here — rejected as orchestrator-owned
state and a cross-lane conflict; the orchestrator's close-time fold (see above) resolves it.

### Changed files

- `src/charts/components/apex/radar/apex-radar-chart.component.spec.ts` (new)
- `src/charts/components/apex/radial/apex-radial-chart.component.spec.ts` (new)
- `src/charts/components/apex/apex-chart/README.md` (Tests section)
- this `REPORT.md` and `evidence/index.md`

Commits: S1 `f6063ad5`, S2 (this commit; see `git log` for the sha).

### Proof results (verbatim output in `evidence/index.md`)

| Proof | Result |
| --- | --- |
| S1 radar spec (scoped run) | 1 file, 2 tests passed, 3.60 s, exit 0 |
| Scoped apex run (both includes) | 10 files, 69 tests passed, 5.86 s, exit 0 |
| `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| contract gate default mode | green with the assignment applied (exit 0); the 4 status-row errors are the only ones without it |
| contract gate `--contract` | green with the assignment applied (exit 0) |
| shared roadmap gate | `173 rows, 48 ported, 24 pending, 62 done, 2 in spec, 37 excluded`, exit 0 |

Scenario: the two specs are the live scenario (`POLICY.md` 2026-12-16); no screenshot.

### Documented symbols

Both new spec modules carry the `@module`/`@description`/`@summary` header of the delivered wrapper
specs; the local `chart()` helper and `expectSlotRendered` carry their JSDoc (`@description`,
`@summary`, `@param`, `@return`). No documentation of untouched code was modified.
