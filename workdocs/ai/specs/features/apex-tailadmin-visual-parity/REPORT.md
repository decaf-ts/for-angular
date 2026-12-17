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

One obvious shape: the six deltas are default values in three existing pure builders
(`buildApexBarOptions`, `buildApexLineOptions`, `buildApexPieOptions`), asserted by unit tests on
the resolved options. No proposals step was run (README: a one-shape change skips it). No one-way
door, no public type change, no dependency.

DECISION FLAGGED FOR REVIEW: plain line charts always carry the reference gradient fill (0.2 → 0)
vs keeping the fill behind `area: true` only — every reference line card draws the gradient and the
owner asked for maximum pixel parity, so the default look wins; a consumer that wanted a bare line
now gets the fill and no flag turns it off (`area` keeps selecting `type: 'area'`). Reversible in
one line if the owner prefers the old split.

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
| Line | every card fills under the line, light gradient fading to 0 (alpha ≈ 0.13 six px under the peak); no legend on any card | fill only when `area: true`, and at `opacityFrom: 0.55` (`:213`); legend on by default (`:231`) | gradient `0.2 → 0` on every line; `area` keeps the same gradient with `type: 'area'`; legend hidden unless `legend: true` |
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

## Implementer report

### Reference Map

- Target: `src/charts/components/apex/apex-options.ts:124-341` — pure family builders
  (`buildApexBarOptions`, `buildApexLineOptions`, `buildApexPieOptions`).
- Analog: `src/charts/components/apex/apex-options.ts:109-318` — the owner-validated family
  builders; `src/assets/theme/overrides/apexcharts.scss:13-29` — third-party overrides on
  `--dcf-*`; `src/charts/components/apex/apex-chart/apex-chart.component.ts:403-418` — palette
  resolved from `--dcf-*` tokens.
- Kit primitives: existing `apexLegend`, `apexCycleColors`, `apexCompact` (untouched) and the new
  private `apexDonutTotal` formatter at `apex-options.ts:83-86`.
- Styles/tokens inherited: no colour literal added; series/text/grid come from `IApexPalette`
  (`apex-options.ts:51-62`), resolved in `apex-chart.component.ts:403-418`; `apexcharts.scss`
  keeps forcing text/gridline to our tokens (`apexcharts.scss:18-24`).
- Repository rules applied: `decaf-angular-component` (README updated with behavior),
  `decaf-angular-styling` (palette only), `decaf-angular-testing` (spec titles match `checks.md`
  proofs), POLICY 2026-12-16 (no screenshots).
- Gaps: none.

### What was built

- S1 bar: `plotOptions.bar` uses `borderRadius: 8`, `borderRadiusApplication: 'around'`,
  `columnWidth: '39%'`; `legend.show` hidden for one series, shown top-left for two or more;
  explicit `legend` flag wins (`apex-options.ts:135-180`).
- S2 line: `fill` is the reference vertical gradient
  `{ type: 'gradient', gradient: { type: 'vertical', opacityFrom: 0.2, opacityTo: 0 } }` by
  default and `chart.type: 'area'` (ApexCharts only draws an area path for `type: 'area'`);
  `area: false` keeps a plain solid line and `fill: { type: 'solid', opacity: 1 }`. Legend is
  hidden unless `legend: true` (`apex-options.ts:203-262`).
- S3 pie: donut `size: '65%'`; the donut total uses private `apexDonutTotal` (`12.5K`, `13K`,
  `950`, `0`) while `apexCompact` stays unchanged for the axes; `donut: false` stays a plain pie
  with `chart.type: 'pie'` and `plotOptions.pie.donut: {}`
  (`apex-options.ts:70-86,277-341`).
- S4: radar and radial builders untouched; remaining reference values preserved (asserted by
  C9). Spec renamed the C3 test to the proof title in `checks.md`; README behavior sentences
  describe the new defaults (`src/charts/components/apex/apex-chart/README.md:63-78`).
- Registered bundle/story sources unchanged. No new public type; five wrappers untouched.

### Data shape

No persisted shape, schema, seed or API change. Options are derived per render from config, rows
and the resolved palette.

### Deviations and flagged decisions

- DECISION FLAGGED FOR REVIEW (same as planner decision): a plain line (no `area` flag) carries
  the reference gradient; `area: true` keeps it with `chart.type: 'area'`.
- Retained review-round-1 fix from commit `645a186d`: the line family defaults to
  `chart.type: 'area'` with `gradient.type: 'vertical'`, because ApexCharts renders only the
  area path for `type: 'area'`; `area: false` keeps the pre-change plain solid line opt-out.
  This satisfies C3/C4 and the live scenario in actual SVG rendering. The literal check claim
  omits `gradient.type`; the extra `type: 'vertical'` field is required for a vertical gradient
  and is asserted in the unit test.
- No hard-coded TailAdmin hex or other colour literal added.

### Live scenario

Storybook dev server was already up at `http://localhost:6006` (reused, not restarted).
Opened `Libraries/Charts/Apex` stories (`libraries-charts-apex--line`, `--bar`, `--donut`,
`--stacked-bar`, `--dark-mode`) in the browser:
- Line: rendered SVG carries two area paths; the area fill is `url(#SvgjsGradient1)` with a
  vertical `linearGradient` (`x1=0 y1=0 x2=0 y2=1`) and stops opacity `0.2 -> 0`; legend text is
  empty (hidden).
- Bar: bar column SVG paths round both top and bottom corners (`C` curves at both ends); single
  series legend is hidden; `--stacked-bar` shows a top-left legend (`apexcharts-align-left`,
  `apx-legend-position-top`).
- Donut: inner/outer arc radii are `90.3024 / 138.9268 = 0.65` (`'65%'`); legend sits at the
  bottom; story total renders `10K` for the whole-thousand data and the formatter returns
  `12.5K` for a fractional thousand (unit proof C7); `--donut` story data has no fractional
  thousand.
- Dark mode: `html` carries `dcf-palette-dark`; chart text fill resolves to `rgb(255, 255, 255)`.
- Result: pass, no screenshot saved (POLICY 2026-12-16).

### Gates

- `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts'` -> exit 0, 9 files,
  68 tests passed, 5.82 s.
- `npx tsc -p tsconfig.spec.json --noEmit` -> exit 0, no errors.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> exit 0, no errors.
- `rtk proxy npm run lint` -> exit 0, `All files pass linting.`, 12.4 s.
- `npm run storybook:build` -> exit 0, `Storybook build completed successfully`, 33.8 s.
- `validate_checks.py workdocs/ai/specs/features/apex-tailadmin-visual-parity` -> 0 errors,
  0 warnings.
- Not run per orchestrator: full suite, `npm run build:lib`, `npm run docs`.

### Documented symbols

`buildApexBarOptions`, `buildApexLineOptions`, `buildApexPieOptions`, `apexDonutTotal` (private)
and module-level JSDoc in `src/charts/components/apex/apex-options.ts`.

## Tokens

- Planner: not available (the harness exposes no token counters for this run)
- Implementer: not available

## Files in this spec folder

- `plan.md`, `checks.md`, `REPORT.md`
- `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`
- `evidence/baseline.md`, `evidence/parity-measurements.md`
