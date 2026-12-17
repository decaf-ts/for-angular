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
