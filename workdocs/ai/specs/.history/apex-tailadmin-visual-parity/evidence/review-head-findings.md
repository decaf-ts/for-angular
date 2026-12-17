# Reviewer — findings and verdict at the head under review

Head: `e03e0438` (lane Q, `spec/wave4`, base `014ef1d1`). Verdict: **CHANGES REQUESTED**.

## Blocking

### F1 — the line family default renders a gradient STROKE and no fill under the line

- Command: Storybook build at head served statically; browser probe of
  `libraries-charts-apex--line` (`evidence/review-head-live-dom.md`).
- Output (head):

  ```text
  pathClasses: ["apexcharts-line", "apexcharts-marker ..."]
  areaPathCount: 0
  lineStroke: "url(#SvgjsGradient1)"
  gradient: x1=0 y1=1 x2=1 y2=1, stops 0.2 / 0 / 0  (horizontal fade, left -> right)
  ```

- Required (plan `## Problem`/S2, `checks.md` C3/C4 intent, print `line-chart.png`): a solid 2 px
  line with a vertical gradient fill underneath. The same build's `--smooth-area` story
  (`chart.type: 'area'`) renders exactly that, which isolates the cause to the chart type.
- Cause: ApexCharts draws area paths only for `chart.type === 'area'`
  (`node_modules/apexcharts/src/charts/Line.js:875, 921-941`); for `type: 'line'` the
  `fill.fillPath()` gradient (`src/modules/Fill.js:216, 375-383`) becomes the line STROKE, and the
  default `fill.gradient.type: 'horizontal'` (`src/modules/settings/Options.js:2339`,
  `Graphics.drawGradient`) fades it left to right. The builders keep `chart.type: 'line'` for
  `area` unset (`src/charts/components/apex/apex-options.ts:220, 231, 249`).
- Impact: every plain line chart (charts page default, `--line` story) becomes a barely visible
  fading line, replacing the previous solid line. The unit checks C3/C4 pass because they assert
  the option value, not the rendered result.
- Routing: this falsifies the plan's unconfirmed assumption "Gradient fill also applies to a plain
  line, not only `area: true`" and the flagged decision built on it. Per the blocking rule it goes
  back to the PLANNER for a new decision (the deliverable likely renders the area type by default,
  which would make the `area` flag redundant), not to the implementer as a bare code fix.
- The same false claim is now in `src/charts/components/apex/apex-chart/README.md` ("a light
  gradient under every line") and in the module/`buildApexLineOptions` JSDoc; the fix must update
  them together.

## Notes (not blocking)

- N1 — Donut hole `'65%'` against a measured `0.67` in the print: documented assumption
  (`plan.md` S3, `evidence/parity-measurements.md`); the probe measured `0.65` on the rendered
  donut. Reasoned, documented divergence.
- N2 — Multi-series bar legend is pinned top-LEFT; the print's Bar Chart 2 puts it top-right while
  cards 3/4 use left. The family default is documented; no change requested.
- N3 — Stacked-column bottom rounding (print Bar Chart 2 appears pill-ended) was not measured at
  4x like Bar Chart 1; no divergence proven, recorded for the pending bar follow-up if any.
- N4 — No added colour literal, no TailAdmin hex in the lane diff; no public type, wrapper,
  `apexcharts.scss`, radar or radial value changed; `apexCompact` untouched (C9 and the probes
  confirm).
- N5 — Flagged decision judged: "plain lines always carry the gradient" is the right product goal
  (every reference line card draws it), but its premise (that setting `fill` is enough) does not
  hold in ApexCharts, so the decision needs re-issue with the rendering fact (F1).

## Checks at head

| Check | Result |
| --- | --- |
| C1 bar pill ends and width | pass (scoped run, JUnit title) |
| C2 bar legend rule | pass (unit + live: single empty, stacked top-left) |
| C3 plain line gradient option | pass as an option; F1: renders as a gradient stroke, no fill |
| C4 area keeps gradient and type | pass (unit; live `--smooth-area` draws the vertical fill) |
| C5 line legend hidden unless asked | pass (unit + live empty legend) |
| C6 donut hole and plain pie | pass (unit + live ratio 0.65, pie without labels) |
| C7 donut total decimals | pass (unit + independent probe) |
| C8 donut default and caption | pass (unit + live `Total` / `10K`) |
| C9 preserved look and radar/radial | pass (unit) |
| C10 storybook build | pass (`Storybook build completed successfully`) |
| Baseline gates | spec tsc, lib tsc, lint, storybook: full green (see `review-head-gates.md`) |

## Reviewer tokens

not available — the harness exposes no token counters for this run.

# Fix round 1 (head `645a186d`) — incremental verdict

F1 is CLOSED. Re-ran the same failing probe at the new head: the line story now renders an
`apexcharts-area` path filled with `url(#SvgjsGradient1)` under a solid `rgb(76,37,184)` stroke,
zero gradient-stroked paths, a vertical `linearGradient` (`x1=0 y1=0 x2=0 y2=1`) with a 0.2 top
stop, and an empty legend (`evidence/review-head-live-dom.md`, fix round 1). Bar and donut reading
unchanged; the apex story set and `src/charts/components/echarts/**` untouched by the fix.
Gates at the fix head: scoped suite 7 files / 64 tests green (C3/C4 titles re-decided and run),
both tsc gates 0 errors, lint green, storybook build green (`evidence/review-head-gates.md`).

## Flagged decision 1 — `apex-config.ts` changed outside the prompt's file list: APPROVED

Sound and necessary. `renderChart` passes `this.resolvedConfig()` (the normalised config) into
`buildApexOptions` (`apex-chart.component.ts:163,358-360`); without the `area: true` default in
`normalizeApexConfig`, the shared ECharts `CHART_CONFIG_DEFAULTS.line.area: false` would always be
spread in first and the builder would never receive the area default. The change is contained:
`git diff e03e0438..645a186d -- src/charts/components/echarts` is empty, bar/pie/radar/radial
defaults are untouched (existing config-registry spec still green; builder probe shows bar/pie
values unchanged), and an explicit `area: false` still wins (top stop of the spread order, proven
by the opt-out render spec). `buildApexConfigModel('line')` starts the form from the same default,
so saving the untouched form keeps the fill.

## Flagged decision 2 — opt-out fill `{ type: 'solid', opacity: 1 }` vs AC 4 literal `{ opacity: 1 }`: APPROVED

Correct minimal divergence. The update path is `chart.updateOptions(options, true)`
(`apex-chart.component.ts:368`), a deep merge; `{ opacity: 1 }` alone would keep the previous
`fill.type: 'gradient'` and re-create the F1 gradient stroke on a live switch to `area: false`.
The render spec exercises exactly that live switch (input change after the area render) and asserts
no gradient-filled path and no `url(...)` stroke; the builder probe confirms the resolved fill.
Rejected alternative (resetting `fill` in the update path) would touch every family — worse.

## Notes (non-blocking, fix round 1)

- N6 — Plan AC 4 and `checks.md` C4 still say `fill` is `{ opacity: 1 }` for `area: false`; the
  delivered value is `{ type: 'solid', opacity: 1 }`. One-line wording alignment for the planner
  (the flagged decision is accepted; the obligation should read what ships).
- N7 — `normalizeApexConfig('line')` is covered end-to-end by the wrapper render specs, but the
  new form-model default (`buildApexConfigModel('line')` -> `area: true`) has no direct assertion
  in `apex-config.spec.ts` (it only asserts `instanceOf`). Cheap assertion to add with the next
  touch of that file; no failing behaviour today.
- N8 — The producer's render proofs read the same SVG attributes as this reviewer's probes, so a
  future `type: 'line'` regression fails in the suite, not only in review.

## Verdict

APPROVED. No blocking findings at `645a186d`.

