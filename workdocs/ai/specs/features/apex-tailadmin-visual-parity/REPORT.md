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
| S2 line | `d0d80ac` | `fill` is always `{ type: 'gradient', gradient: { opacityFrom: 0.2, opacityTo: 0 } }`; `area` keeps it and sets `chart.type: 'area'`; `legend.show` only when `legend: true` |
| S3 pie | `2d03f89` | donut `size: '65%'`; total formatter is the new module-private `apexDonutTotal` (one decimal for a fractional thousand; `apexCompact` untouched) |
| S4 look + gates | this commit | C9 preserved-look test; README look sentences and pie row; this report; spec folder |

Deviations from the plan: none. The planner's flagged choice (plain lines always carry the
reference gradient, no flag turns it off) is executed as decided; `area` still selects
`type: 'area'`.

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

| Check | Proof | Result |
| --- | --- | --- |
| C1 | run unit, `✓ rounds both bar ends and keeps the reference column width` | pass |
| C2 | run unit, `✓ hides the bar legend for a single series and shows it top-left for several` | pass |
| C3 | run unit, `✓ fills under a plain line with the reference gradient` | pass |
| C4 | run unit, `✓ keeps the reference gradient and the area type when area is on` | pass |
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

## Tokens

- Planner: not available (the harness exposes no token counters for this run)
- Implementer: not available (the harness exposes no token counters for this run)
