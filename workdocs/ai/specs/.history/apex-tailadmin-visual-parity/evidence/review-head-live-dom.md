# Reviewer — live scenario at the head under review (prose + DOM probes, no screenshot)

Build: `npm run storybook:build` at lane Q head (`e03e0438`); served statically from the worktree's
`dist/storybook/for-angular`. No PNG is stored (POLICY 2026-12-16). The probes below read the
rendered ApexCharts SVG in the browser; they are the reviewer's own evidence, not the
implementer's.

## Line (`libraries-charts-apex--line`) — FAILS the parity claim

Probe: `.apexcharts-canvas svg` paths and gradients.

```json
{
  "chartAriaLabel": "line chart with 1 data series: sales",
  "pathClasses": ["apexcharts-line", "apexcharts-marker wbtvigg16 no-pointer-events"],
  "areaPathCount": 0,
  "lineStroke": "url(#SvgjsGradient1)",
  "lineComputedStroke": "url(\"#SvgjsGradient1\")",
  "grads": [{
    "attrs": "id=SvgjsGradient1 x1=0 y1=1 x2=1 y2=1",
    "stops": [
      "offset=0 stop-color=rgba(38,19,92,0.2) stop-opacity=0.2",
      "offset=0.5 stop-color=rgba(76,37,184,0) stop-opacity=0",
      "offset=1 stop-color=rgba(76,37,184,0) stop-opacity=0"
    ]
  }],
  "legendText": ""
}
```

Reading: a plain line chart at head draws NO area under the line; the LINE ITSELF is stroked with
the fill gradient, and the gradient is horizontal (`x1=0 y1=1 x2=1 y2=1`, the ApexCharts default
`fill.gradient.type: 'horizontal'` — `node_modules/apexcharts/src/modules/settings/Options.js:2339`,
`Graphics.drawGradient` `g.from(0, 1).to(1, 1)`), so the stroke fades from 20 % alpha on the left
to 0 at half the width. The reference print (`line-chart.png`, Line Charts 1-5) draws a solid 2 px
line with a vertical gradient fill under it.

Cause, in the installed ApexCharts source (`node_modules/apexcharts/src/charts/Line.js:875, 921-941`):
area paths are drawn only when the resolved type is `'area'`; for type `'line'` the same
`fill.fillPath()` output (a `url(#gradient)` when `fill.type === 'gradient'`,
`src/modules/Fill.js:216, 375-383`) is used as the line STROKE. The option value C3/C4 assert is
true, but the rendered family default is not the reference look.

## Smooth area (`libraries-charts-apex--smooth-area`) — the look the plan wants

```text
apexcharts-area  fill=url(#SvgjsGradient1) stroke=none     (fill path)
apexcharts-area  fill=none                 stroke=rgb(76, 37, 184)   (stroke path)
gradient attrs: x1=0 y1=0 x2=0 y2=1  (vertical), stops 0.2 -> 0
apexcharts-area  fill=url(#SvgjsGradient2) stroke=none     (series 2, same shape)
```

Same options object except `chart.type: 'area'`: vertical gradient fill under a solid line, which
is exactly the print. This A/B proves the divergence above is caused by the chart type, not by the
gradient settings.

## Bar (`libraries-charts-apex--bar`)

```text
barCount: 6
first bar path head: M 17.17 230.51 L 17.17 34.05 C ... (top corner)
first bar path tail: ... C 20.88 238.51 17.17 234.51 17.17 230.51 Z (bottom corner)
legendText: "" (single series)
```

Columns rounded at both ends (pill), single-series legend empty. Matches the print.

## Stacked bar (`libraries-charts-apex--stacked-bar`)

```text
legend items: ["Sales", "Revenue"]
legendClasses: apexcharts-legend apexcharts-align-left apx-legend-position-top
```

Multi-series legend at the top-left. Matches AC 2 and the print cards.

## Donut (`libraries-charts-apex--donut`)

```text
sliceCount: 3
radii: [138.93, 90.3] -> holeRatio 0.65
centre texts: "Total", "10K"
legendItems: ["Desktop", "Mobile", "Tablet"], legendCentreOffset: 0 (bottom, centred)
strokeWidth on slices: 0px
```

Hole `0.65` of the outer radius, no slice stroke, bottom-centre legend. Print measured 0.67
(documented assumption; see the findings note).

## Pie (`libraries-charts-apex--pie`)

```text
chartLabel: "pie chart with 3 data series"; no centre text (plain pie, no donut labels)
```

## Dark mode (`libraries-charts-apex--dark-mode`)

```text
paletteClasses: ["dcf-palette-dark ...", "dcf-palette-dark"]
centre text fill: rgb(255, 255, 255)
```

The dark story enters dark and the chart resolves the dark tokens.

## Palette

No colour literal is added by the lane diff: `git diff 014ef1d1..HEAD -- src/charts src/stories/charts`
added lines contain no `#hex` or `rgb(` literal. The gradients observed use the palette tokens
(`rgba(76,37,184,...)` = the resolved `--dcf` series colour).

# Fix round 1 (head `645a186d`) — the same probe, positive side

Fresh `npm run storybook:build` at the fix head, served statically from the worktree.

## Line (`libraries-charts-apex--line`) — F1 closed

Probe (same read as the failing one):

```json
{
  "chartAriaLabel": "area chart with 1 data series: sales",
  "paths": [
    { "cls": "apexcharts-area", "fill": "url(#SvgjsGradient1)", "stroke": "none" },
    { "cls": "apexcharts-area", "fill": "none", "stroke": "rgb(76, 37, 184)" },
    { "cls": "apexcharts-marker wm4rsopzt no-pointer-events", "fill": "#ffffff", "stroke": "rgb(76, 37, 184)" }
  ],
  "gradientFilledPathCount": 1,
  "gradientStrokedPathCount": 0,
  "grads": [{
    "attrs": "id=SvgjsGradient1 x1=0 y1=0 x2=0 y2=1",
    "stops": [
      "offset=0 stop-color=rgba(76,37,184,0.2) stop-opacity=0.2",
      "offset=1 stop-color=rgba(166,146,220,0) stop-opacity=0",
      "offset=1 stop-color=rgba(166,146,220,0) stop-opacity=0"
    ]
  }],
  "legendText": ""
}
```

Reading: an area path filled with the gradient, gradient vertical (`x1=0 y1=0 x2=0 y2=1`), top stop
0.2, the line stroked with the solid palette colour, zero gradient-stroked paths, legend empty —
exactly the print's look, and the old `areaPathCount: 0` / `lineStroke: url(...)` reading is gone.

## Smooth area (`--smooth-area`, `area: true`)

```text
aria: "area chart with 2 data series: Sales, Revenue"
gradientFilled: 2, gradientStroked: 0, solidStrokes: 4
gradients: x1=0 y1=0 x2=0 y2=1 (both series)
```

## Opt-out (`area: false`) — probe limitation, covered elsewhere

No story passes `area: false`, the static Storybook build does not expose the Angular debug
helpers (`window.ng` carries only `ɵcompilerFacade`, so an input cannot be injected at runtime),
and the URL `args` parameter did not reach the object-valued `config`. The opt-out is therefore
proven by (a) the deliverer's render-level spec run at this head — real ApexCharts, `area: false`
sets `chart.type: 'line'`, zero gradient-filled paths and no `url(...)` stroke, exercising the
`updateOptions` deep-merge path (`src/charts/components/apex/line/apex-line-chart.component.spec.ts`,
`✓ keeps the reference fill for area true and renders a solid line for area false`), and (b) the
reviewer's own builder probe (`evidence/review-head-fix1-probe.md`). The default path is proven
live above.

## Other families unchanged

```text
bar:  "bar chart with 1 data series", barCount 6, bottom corners rounded, legend empty
donut: holeRatio 0.65, centre texts "Total", "10K"
```

These match round-0 readings, so the `apex-config.ts` default is contained to the line family.

