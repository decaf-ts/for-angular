# REPORT — Apex TailAdmin visual parity (planner → implementer → reviewer)

**Base commit:** 014ef1d1

## Playbook: feature

Route: spec (`spec-lean` schema, team mode). No source `BUG-*.md`/`TICKET-*.md`: the owner request
is the source. Lane Q of the wave-4 session; the flow folder is
`workdocs/ai/specs/features/apex-tailadmin-visual-parity/`.

## References (captured by the orchestrator; not re-shot)

| Page | URL | Print |
| --- | --- | --- |
| Line | https://angular-demo.tailadmin.com/line-chart | `workdocs/ai/reports/tailadmin-charts/line-chart.png` |
| Bar | https://angular-demo.tailadmin.com/bar-chart | `workdocs/ai/reports/tailadmin-charts/bar-chart.png` |
| Pie | https://angular-demo.tailadmin.com/pie-chart | `workdocs/ai/reports/tailadmin-charts/pie-chart.png` |
| Radar | https://angular-demo.tailadmin.com/radar-chart | `workdocs/ai/reports/tailadmin-charts/radar-chart.png` |
| Radial | https://angular-demo.tailadmin.com/radial-chart | `workdocs/ai/reports/tailadmin-charts/radial-chart.png` |

Sampled values, coordinates and ratios: `evidence/parity-measurements.md`.

## Decision

Re-decided after review round 1, finding F1 (head `e03e0438`). The first decision — keep
`chart.type: 'line'` on a plain line and add the reference `fill` gradient — was falsified by the
render: ApexCharts draws area paths only for `type === 'area'`
(`node_modules/apexcharts/src/charts/Line.js:875,921-941`); for `type: 'line'` the same
`fill.fillPath()` output becomes the line STROKE (`Fill.js:216,375-383`), and the default horizontal
gradient (`Options.js:2339`) fades it left to right. The reviewer's probe
(`evidence/review-head-live-dom.md`) reads `areaPathCount: 0`, `lineStroke: url(#SvgjsGradient1)`,
`x1=0 y1=1 x2=1 y2=1`; the `--smooth-area` story (same options, `type: 'area'`) renders the wanted
vertical fill under a solid stroke — the A/B isolates the chart type, not the gradient settings.

Chosen shape: the line builder resolves `chart.type: 'area'` by default (unset or `area: true`),
with `fill.gradient { type: 'vertical', opacityFrom: 0.2, opacityTo: 0 }` and the solid 2 px stroke;
an explicit `area: false` resolves `chart.type: 'line'` with `fill: { opacity: 1 }` — the pre-change
solid line with no fill, so the input keeps a meaningful opt-out and no public input is removed. No
proposals step was run (one shape survives the render fact). No one-way door, no public type change,
no dependency. C3/C4 now assert the RENDER through the real-ApexCharts wrapper harness (an area path
with a `url(#...)` fill, a vertical `linearGradient`, a non-gradient stroke), not only the option
object, and reproduce the reviewer's probe.

SUPERSEDED (round 0): plain line charts always carry the reference gradient fill — right product
goal, wrong mechanism; its premise (setting `fill` is enough) does not hold in ApexCharts.

## Throughput

- Blocking first steps: none. The three builders are one file; the spec file is updated in the same
  slice it proves.
- Independent workstreams: none worth splitting — all three slices touch the same shared file
  `src/charts/components/apex/apex-options.ts` and its spec, so they run in sequence.
- Shared mutable state: `apex-options.ts` and `apex-options.spec.ts` are single-writer files for
  this task; `apex-chart/README.md` is written once at the end.
- Smallest safe decomposition: one implementer, four small slices (bar, line, pie, preserved look +
  gates); parallel implementers would collide on the same builder file.

## Parity notes — reference vs ours (per family)

"Before" is the base commit `014ef1d1`; "after" is what the checks require.

| Family | Reference print | Ours today (before) | After this spec |
| --- | --- | --- | --- |
| Bar | columns are pills rounded at both ends (Bar Chart 1, 4x crop `evidence/parity-measurements.md`); single-series cards draw no legend, multi-series draw one at the top | `borderRadiusApplication: 'end'` (top only, `apex-options.ts:141`); legend on for one series (`:163`) | `'around'`; `legend.show` false for one series, true top-left for 2+; `legend: false` still wins |
| Line | every card fills under the line, light gradient fading to 0 (alpha ≈ 0.13 six px under the peak); no legend on any card | fill only when `area: true`, and at `opacityFrom: 0.55` (`:213`); legend on by default (`:231`) | `chart.type: 'area'` by default (Apex only draws area paths for `type: 'area'`), vertical gradient `0.2 → 0`, solid 2 px stroke; `area: false` = plain solid line, no fill; legend hidden unless `legend: true` |
| Pie | donut hole ≈ 67 % of the outer diameter; the hole total keeps a decimal (`12.5K`); no slice stroke; legend bottom-centre | hole `'72%'` (`:286`); total rounded by `apexCompact` to `13K` (`:70-73`); stroke off and bottom-centre legend already match | hole `'65%'`; total formatter keeps one decimal for fractional thousands (`12.5K`, `13K`, `950`); stroke and legend unchanged |
| Radar (pending row 22) | light polygon web, 2 px strokes, translucent fill, legend bottom | unchanged | unchanged — no inheritance from this spec (asserted by C9) |
| Radial (pending row 23) | thick track, rounded cap, gradient on the semi arc | unchanged (the print's gradient stroke is noted for its own row) | unchanged — no inheritance from this spec (asserted by C9) |

Palette: every colour stays on the `--dcf-*` tokens resolved in
`apex-chart.component.ts:403-418`; no TailAdmin hex (`#465FFF` etc.) is copied. The reference's
lighter gray for axis text and gridlines is deliberately replaced by our text/border tokens, and
`apexcharts.scss` keeps forcing text and gridline to those tokens (the lane does not own
`src/assets`).

Story path and ids (content unchanged; the defaults change what they draw):
`src/stories/charts/apex-chart.stories.ts`, title `Libraries/Charts/Apex`; ids
`libraries-charts-apex--line`, `--smooth-area`, `--bar`, `--stacked-bar`, `--donut`, `--pie`,
`--radar`, `--radial`, `--radial-rings`, `--semi-radial`, `--custom-colors`, `--editing-radar`,
`--editing-radial`, `--dark-mode`.

## Baseline gates (base commit 014ef1d1)

- `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts'` → exit 0, 7 files,
  55 tests passed, 6.83 s.
- `npx tsc -p tsconfig.spec.json --noEmit` → exit 0.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0.
- `rtk proxy npm run lint` → exit 0 (`All files pass linting.`).
- `npm run storybook:build` → exit 0 (`Storybook build completed successfully`), 37.05 s.
- Full suite: not run (local change; flow gate rule 1/3). Evidence: `evidence/baseline.md`.

Validators (run from the repo root, not the skill folder — the `Build:` line executes in the cwd):
`validate_plan.py` 0/0; `validate_checks.py --execute` 0/0 with the Build line green.

## Complexity

3/10 — three pure option-builder defaults in one file, deterministically asserted, no schema,
dependency, route or public-API change; the risk is visual and reversible.

## Tokens

- Planner: not available (the harness exposes no token counters for this run)

## Files in this spec folder

- `plan.md`, `checks.md`, `REPORT.md`
- `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`
- `evidence/baseline.md`, `evidence/parity-measurements.md`

## Implementation

Built against `plan.md` and `checks.md`, four slices, branch `spec/wave4`, worktree
`.claude/worktrees/wave4` (base `014ef1d1`).

| Slice | Commit | What changed |
| --- | --- | --- |
| S1 bar | `4afdf85` | `borderRadiusApplication: 'around'`; legend hidden for one series, shown top-left for two or more, an explicit `legend` flag always wins (`showLegend` in `buildApexBarOptions`) |
| S2 line | `d0d80ac`, re-decided in fix round 1 | `chart.type: 'area'` by default with a vertical gradient `0.2 → 0`; `area: false` keeps a plain solid line; `legend.show` only when `legend: true` (see `## Fix round 1`) |
| S3 pie | `2d03f89` | donut `size: '65%'`; total formatter is the new module-private `apexDonutTotal` (one decimal for a fractional thousand; `apexCompact` untouched) |
| S4 look + gates | this commit | C9 preserved-look test; README look sentences and pie row; this report; spec folder |

Deviations from the plan: the round-0 line shape was superseded by the planner's F1 re-decision
(`## Decision`), applied in `## Fix round 1`.

Files changed outside the prompt's `## Files to change` list: none. The consumer spec
`src/app/pages/charts/charts.page.spec.ts` needed no change: the charts page passes
`legend: this.legend()` (default `true`, `charts.page.ts:164,196,213`), so its
`legend: { show: true }` pin still holds under the new builder rule; the ECharts line it also
asserts is a different builder.

### Reference Map (frontend rule 2)

- Target and analog: `src/charts/components/apex/apex-options.ts:109-332` — the three family
  builders are the owner-validated analog, edited in place; no new module, no new primitive.
- Kit primitives: `apexLegend` (`apex-options.ts:87-96`) reused for the new bar/line legend rule;
  `groupChartRows`/`seriesValues`/`chartCategories` reused for the series count (`:119-124`).
- Palette: `src/charts/components/apex/apex-chart/apex-chart.component.ts:403-418` — every colour
  still resolves from `--dcf-*` tokens; no hex was added.
- Stylesheet: `src/assets/theme/overrides/apexcharts.scss:13-80` — untouched; axis text and grid
  stay forced to `--dcf-text-color` / `--dcf-border-color`.
- Config surface: `src/charts/components/echarts/theme.ts:63-102` — `legend`/`area`/`smooth` flags
  already existed; no input or type was added or renamed.
- Repository rules applied: OOCSS/utility-first styling (no visual class added), no hardcoded
  colour, no new public type, docs updated in the same change, no screenshot (POLICY 2026-12-16).

### Scenario result (plan step 5) — prose, no screenshot

The live Storybook dev server was **not opened**: the lane's gates declare starting a dev server
"not yours to run", and POLICY 2026-12-16 forbids screenshot evidence. What is verified instead:
`npm run storybook:build` compiles the whole `Libraries/Charts/Apex` set green (C10), and the
resolved options are asserted by the unit proofs (C1-C9). The owner can check `Line`, `SmoothArea`,
`Bar`, `StackedBar`, `Donut`, `Pie`, `Dark mode` in `npm run storybook` and expect the gradient
under every line, pill-shaped bar columns, a `65%` hole with a `12.5K`-style total, and hidden
single-series legends.

### Proofs at HEAD

`checks.md` was re-decided for C3/C4 (render-level); the current proof titles and results are in
`## Fix round 1`. The rest of this table still holds.

| Check | Proof | Result |
| --- | --- | --- |
| C1 | run unit, `✓ rounds both bar ends and keeps the reference column width` | pass |
| C2 | run unit, `✓ hides the bar legend for a single series and shows it top-left for several` | pass |
| C3 | run unit, `✓ renders the reference area fill and a solid stroke for a plain line` (fix round 1) | pass |
| C4 | run unit, `✓ keeps the reference fill for area true and renders a solid line for area false` (fix round 1) | pass |
| C5 | run unit, `✓ hides the line legend unless it is asked for` | pass |
| C6 | run unit, `✓ draws the donut hole at 65 percent of the outer diameter` | pass |
| C7 | run unit, `✓ keeps one decimal in the donut total for a fractional thousand` | pass |
| C8 | run unit, `✓ is a donut by default with the compact total and the given caption in the hole` | pass |
| C9 | run unit, `✓ keeps the remaining reference look and the radar and radial builders` | pass |
| C10 | `npm run storybook:build` | pass, `Storybook build completed successfully` |

Gate output at HEAD (all from the worktree root):

```text
npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts'
 Test Files  7 passed (7)
      Tests  61 passed (61)
   Duration  6.08s (transform 9.54s, setup 1.48s, import 11.76s, tests 9.66s, environment 2.35s)

npx tsc -p tsconfig.spec.json --noEmit        -> TypeScript: No errors found (13.3s)
npx tsc -p tsconfig.lib.json --noEmit --sourceMap -> TypeScript: No errors found (5.6s)
rtk proxy npm run lint                        -> All files pass linting. (13.6s)
npm run storybook:build                       -> Storybook build completed successfully (81.4s)
```

The full suite and `npm run build:lib` were not run (flow gate rule 1/3: the change is local to
`src/charts/components/apex/**`; no export, entry point or `ng-package.json` changed).

### Documented symbols

- `apex-options.ts` module header — look sentence updated (pill columns, gradient under every line).
- `buildApexBarOptions` — new `@summary` (pill ends, legend rule).
- `buildApexLineOptions` — `@summary` updated (gradient on every line, legend hidden unless asked).
- `buildApexPieOptions` — `@summary` updated (65% hole, one-decimal total).
- `apexDonutTotal` — new module-private formatter with full JSDoc.

## Fix round 1

Reviewer finding F1 (head `e03e0438`) is fixed. The line family now resolves and RENDERS the
reference area fill: `chart.type: 'area'` by default with
`fill: { type: 'gradient', gradient: { type: 'vertical', opacityFrom: 0.2, opacityTo: 0 } }` and
the solid 2 px stroke; `area: false` resolves `chart.type: 'line'` with a solid fill and renders a
plain line with no area path. The render proofs reproduce the reviewer's probe from
`evidence/review-head-live-dom.md` on the opposite side.

### What changed

- `apex-options.ts` — line builder: `area = config.area !== false`; vertical gradient default;
  non-area `fill: { type: 'solid', opacity: 1 }`; JSDoc and module header state the area type.
- `apex-config.ts` — `normalizeApexConfig` gives the Apex line family an `area: true` default
  (the shared `CHART_CONFIG_DEFAULTS.line.area` stays `false` for ECharts and an explicit
  `area: false` still wins), and `buildApexConfigModel('line')` starts the edit form from the same
  default, so saving the form untouched keeps the fill.
- `apex-options.spec.ts` — option-level assertions for the area default, `area: true` and the
  `area: false` opt-out.
- `line/apex-line-chart.component.spec.ts` — `beforeEach` waits for `'area'`; two render proofs
  (gradient-filled area path + vertical `linearGradient` + top stop 0.2 + no gradient stroke;
  `area: false` renders no area path and no gradient stroke).
- `apex-families.spec.ts` — the line family table entry expects `type: 'area'`.
- `apex-chart/README.md` — the line look sentence says what renders.

DECISION FLAGGED FOR REVIEW: `src/charts/components/apex/apex-config.ts` changed although it is
not in the prompt's `## Files to change` list — without the `area: true` default there, the wrapper
normaliser injects the shared ECharts `area: false` and the builder never receives the default; the
plan's intended shape is unreachable from the component. Same file, one-line form-model default.

DECISION FLAGGED FOR REVIEW: the `area: false` fill is `{ type: 'solid', opacity: 1 }` where
plan AC 4 literally says `{ opacity: 1 }`. Probe 2 below shows why: `updateOptions` deep-merges, so
`{ opacity: 1 }` alone keeps the previous `fill.type: 'gradient'` and a live switch from area to
line still paints a gradient STROKE (the exact F1 symptom on the opt-out path). The explicit
`type: 'solid'` is the smallest complete fill; the rejected alternative was resetting `fill` in
`apex-chart.component.ts`'s update path, which would touch every family.

### Render probe output (unit harness, real ApexCharts in jsdom, at this HEAD)

Probe 1 — plain line (`chart.type: 'area'` default):

```json
{"chartType":"area","paths":[{"class":"apexcharts-area","fill":"url(#SvgjsGradient4)","stroke":"none"},{"class":"apexcharts-area","fill":"none","stroke":"#4c25b8"},{"class":"apexcharts-marker no-pointer-events","fill":"#ffffff","stroke":"#4c25b8"}],"gradient":{"attrs":"x1=0 y1=0 x2=0 y2=1","stops":["offset=0 opacity=0.2","offset=1 opacity=0","offset=1 opacity=0"]}}
```

Probe 2 — live switch to `area: false`:

```json
{"chartType":"line","areaPaths":0,"paths":[{"class":"apexcharts-line","fill":"none","stroke":"rgba(76,37,184,1)"},{"class":"apexcharts-marker no-pointer-events","fill":"#ffffff","stroke":"#4c25b8"}]}
```

Reading: the default draws an area path filled with a `url(#...)` gradient, the gradient is
vertical (`x1=0 y1=0 x2=0 y2=1`), its top stop is opacity 0.2, the line path is stroked with the
palette colour (never a gradient) — the reviewer's `areaPathCount: 0` / `lineStroke:
url(#SvgjsGradient1)` / horizontal `x1=0 y1=1 x2=1 y2=1` reading is gone. The opt-out renders no
area path and a solid stroke.

### Gates at this HEAD

```text
npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts'
 Test Files  7 passed (7)
      Tests  64 passed (64)

npx tsc -p tsconfig.spec.json --noEmit          -> TypeScript: No errors found
npx tsc -p tsconfig.lib.json --noEmit --sourceMap -> TypeScript: No errors found
rtk proxy npm run lint                          -> All files pass linting.
npm run storybook:build                         -> Storybook build completed successfully (78.4s)
python3 .../spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/apex-tailadmin-visual-parity
                                                -> 0 error(s), 0 warning(s)
```

### Documented symbols (fix round 1)

- `apex-options.ts` module header — line family described as an area chart with a vertical fill.
- `buildApexLineOptions` — `@summary` states the area type, the opt-out and the legend rule.
- `normalizeApexConfig` — new `@summary` (Apex line `area: true` default, shared default untouched).
- `buildApexConfigModel` — new `@summary` (form starts from the same `area: true` default).

## Tokens

- Planner: not available (the harness exposes no token counters for this run)
- Implementer: not available (the harness exposes no token counters for this run)
- Reviewer: not available (the harness exposes no token counters for this run)
