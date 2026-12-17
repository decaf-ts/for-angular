# Apex TailAdmin visual parity

**Approved**: 2026-12-17 - user: "os graficos do Apex, deixa seguindo o estilo deles com maior paridade de pixel possivel, usando nossa paleta de cor" (team mode: plan review waived; verification is the team reviewer's)

## Problem

The ApexCharts family in `src/charts/components/apex/**` was ported from the TailAdmin Angular
demo, but its resolved options still diverge from the reference the owner wants it to follow: bar
columns are rounded only at the top end (`apex-options.ts:141` `borderRadiusApplication: 'end'`;
the print's columns are pills, rounded at both ends); a plain line renders with no area fill
(`apex-options.ts:213` fills only when `area: true`; every reference line card carries a light
gradient under the line); the donut hole is `'72%'` (`apex-options.ts:286`) against ≈ 67 % measured
in the print; the donut total rounds away decimals (`apexCompact`, `apex-options.ts:70-73`, gives
`13K` where the print reads `12.5K`); and every single-series chart carries a legend the reference
never draws for one series (`apex-options.ts:163` and `:231` default it on). Anyone putting our
Apex cards next to the reference sees a different family at the same palette.

When this ships, the bar, line and pie wrappers resolve options that read as the TailAdmin cards in
our palette: same shape and weight, our `--dcf-*` colours. The five wrapper APIs and the
`apexcharts.scss` third-party override are unchanged; radar and radial inherit nothing from this
change (their roadmap rows remain pending).

## Shape

This reuses the existing pure option builders and the palette resolution in
`DcfApexChartComponent`; no module is added and no wrapper changes. The rules that change an
outcome are default values in the builders, reachable by the repo's unit tests without a browser.

1. `DcfApexChartComponent.renderChart` (exists) - resolves config, rows, palette and container
   width, then calls the family dispatcher (`apex-chart.component.ts:350-366`)
2. `buildApexOptions` (exists) - switches over the five families (`apex-options.ts:467-488`)
3. `buildApexBarOptions` / `buildApexLineOptions` / `buildApexPieOptions` (exists) - produce the
   resolved ApexCharts option object from the family defaults plus the palette
   (`apex-options.ts:109-318`)
4. out: the ApexCharts options are handed to the lazily imported `ApexCharts` instance, which
   paints the canvas; nothing is persisted

```mermaid
flowchart LR
    A["DcfApexChartComponent.renderChart (exists)"] --> B["buildApexOptions (exists)"]
    B --> C["buildApexBarOptions (exists)"]
    B --> D["buildApexLineOptions (exists)"]
    B --> E["buildApexPieOptions (exists)"]
    C --> F["ApexCharts instance (exists)"]
    D --> F
    E --> F
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | the family defaults: bar rounds both column ends and sets `legend.show` from the series count; line renders the area type by default (vertical gradient fill under a solid stroke) and sets `legend.show` to false unless asked, with `area: false` keeping a plain solid line; pie donut hole becomes `'65%'` and the donut total keeps one decimal. Values are derived per render, not stored |
| stored data | nothing to migrate - no persisted shape, no schema, no seed |
| readers | every consumer of `ngx-decaf-apex-bar-chart`, `ngx-decaf-apex-line-chart` and `ngx-decaf-apex-pie-chart` and the Apex Storybook stories gets the new defaults; `radar` and `radial` builders are untouched, and the ECharts family is not touched |
| palette | no colour literal is added; series, text and grid colours keep coming from `--dcf-*` tokens resolved in `apex-chart.component.ts:403-418`, and `apexcharts.scss` keeps forcing text and gridline to our tokens |

Data: none - the options are derived at render time from the configuration, the rows and the
resolved palette; nothing is persisted, fetched or seeded.

## Surface

None - nothing consumed outside changes: no selector, input, output, route, translation key or
persisted shape is added or renamed. The five wrappers keep their bindings and only the resolved
ApexCharts options behind them change.

## Landing

None - the change is reversible at the next render and touches no persisted schema, no consumed
signature, no dependency and no public type; the option values are ordinary defaults in
`apex-options.ts`.

## Criteria

### S1: Bar family defaults (P1)

The bar builder resolves the reference column shape and legend rule.

**Acceptance Criteria**

1. WHEN a bar chart renders THEN the system SHALL set `plotOptions.bar` to `borderRadius: 8`,
   `borderRadiusApplication: 'around'` and `columnWidth: '39%'`.
2. WHEN a bar chart has exactly one series and `legend` is not set THEN the system SHALL set
   `legend.show` to `false`; WHEN it has two or more series THEN the system SHALL set
   `legend.show` to `true` with `position: 'top'`, `horizontalAlign: 'left'`.

### S2: Line family defaults (P1)

The line builder resolves the reference area fill (the type ApexCharts draws it with) and legend
rule.

**Acceptance Criteria**

3. WHEN a line chart renders with `area` not set THEN the system SHALL set `chart.type` to
   `'area'`, `fill` to `{ type: 'gradient', gradient: { type: 'vertical', opacityFrom: 0.2,
   opacityTo: 0 } }` and `stroke.width` to `2`.
4. WHEN a line chart renders with `area: true` THEN the same values SHALL hold; WHEN it renders
   with `area: false` THEN the system SHALL set `chart.type` to `'line'` with `fill` to
   `{ opacity: 1 }` and `stroke.width` to `2`.
5. WHEN a line chart renders and `legend` is not `true` THEN the system SHALL set `legend.show` to
   `false`.

### S3: Pie family defaults (P1)

The pie builder resolves the reference donut hole and total format.

**Acceptance Criteria**

6. WHEN a pie chart renders as a donut THEN the system SHALL set
   `plotOptions.pie.donut.size` to `'65%'`.
7. WHEN the donut total formatter receives 12500 THEN the system SHALL return `12.5K`; 13000
   SHALL return `13K` and 950 SHALL return `950`.
8. WHEN a pie chart renders with `donut: false` THEN the system SHALL set `chart.type` to `'pie'`
   and `plotOptions.pie.donut` to `{}`.

### S4: Preserved look and gates (P1)

The rest of the reference look and the pending families keep their resolved values, and the story
build stays green.

**Acceptance Criteria**

9. The system SHALL keep `columnWidth: '39%'`, `borderRadius: 8`, `dataLabels.enabled: false` and
   the transparent 4 px grouped-column stroke on bar; `stroke.width: 2`, `markers.size: 0` and
   hidden x-grid lines on line; `stroke.show: false` and a bottom-centre legend on pie; and the
   current radar `fill.opacity: 0.15` and radial `hollow.size: '70%'`.
10. WHEN `npm run storybook:build` runs THEN the system SHALL exit 0 and print
    `Storybook build completed successfully`.

## Out of scope

| Excluded | Why |
| --- | --- |
| Bar data labels (Bar Chart 1's values above columns) | the shared `BarChartConfig` has no data-labels flag; the reference sets it per demo, and only one of its seven bar cards draws it. Adding a flag to a config shared with ECharts is a new API, not a default |
| Line markers on every point (Line Chart 4) | no `markers` flag exists in `LineChartConfig`; the reference draws them on one card only |
| Pie semi donut (Pie Chart 5, 180°) | `ApexPieChartConfig` has no semi/angle fields; a new variant is a feature of its own |
| Per-chart axis formats (2-decimal ticks on Line Chart 3, `$1,200` on Line Chart 5, percent labels) | those are per-demo data/formatter choices, not family defaults; our compact tick formatter is unchanged |
| Radar and radial option changes | roadmap rows 22/23 are still `pending`; their contract work is not this spec. Their builders keep their current values, asserted by C9 |
| `apexcharts.scss` and palette token changes | lane Q owns `src/charts/components/apex/**` and `src/stories/charts/**`; the third-party override already ports the TailAdmin CSS and uses our tokens, and the reference's gray label/grid weights are deliberately replaced by our tokens (owner: "usando nossa paleta de cor") |
| Screenshots and visual-proof captures | `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` (2026-12-16): no PNG is produced, stored or indexed; a visual check stays prose in `REPORT.md` |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Plain line renders the area type, not a line with a gradient fill | `chart.type: 'area'` with a vertical gradient `0.2 → 0` and a solid 2 px stroke by default; `area: false` opts out to a plain solid line | ApexCharts draws area paths only for `type: 'area'`; with `type: 'line'` the gradient becomes the line STROKE, horizontally faded (review round 1, F1: `node_modules/apexcharts/src/charts/Line.js:875,921-941`, `Fill.js:216,375-383`, `Options.js:2339`; probe `evidence/review-head-live-dom.md`) | n |
| Donut hole target | `'65%'` | measured hole/outer ≈ 0.67 in Pie Chart 1; 65 % renders the same ring once antialiasing is accounted for | n |
| Donut total decimals | one decimal for fractional thousands, none for whole thousands, plain below 1000 | print reads `12.5K` in the hole while its axis ticks read `20K`/`5K`; the axis formatter is left untouched | n |
| Bar legend rule | hidden for one series, top-left for two or more, `legend: false` always wins | reference single-series cards draw no legend; multi-series cards draw one at the top | n |
| Line legend default | `legend.show` false unless `legend: true` | none of the five reference line cards draws a legend, single or multi series | n |
| Palette colours | every colour resolved from `--dcf-*` tokens, no TailAdmin hex added | owner request, verbatim | y |
| Reference prints are style references | non-binding; their per-demo toggles are not generalized | owner said "seguindo o estilo deles" (following their style), not that our product must reproduce every demo variant | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| TailAdmin brand `#465FFF` and its gray label/grid hexes | our `--dcf-color-primary-shade` series palette and our text/border tokens (owner: "usando nossa paleta de cor") | y |
| Bar Chart 1 data labels, Line Chart 4 point markers, Pie Chart 5 semi donut, per-card axis formats | omitted: the family config has no flag for them and they are per-demo choices | y |

## Sources

- Owner request (verbatim): "os graficos do Apex, deixa seguindo o estilo deles com maior paridade de pixel possivel, usando nossa paleta de cor"
- `workdocs/ai/reports/tailadmin-charts/line-chart.png` - non-binding - user: "seguindo o estilo deles" - Line Chart 1-5, the line look
- `workdocs/ai/reports/tailadmin-charts/bar-chart.png` - non-binding - user: "seguindo o estilo deles" - Bar Chart 1-7, the bar look
- `workdocs/ai/reports/tailadmin-charts/pie-chart.png` - non-binding - user: "seguindo o estilo deles" - Pie Chart 1-5, the donut look
- `workdocs/ai/reports/tailadmin-charts/radar-chart.png` - non-binding - informational for the pending row 22
- `workdocs/ai/reports/tailadmin-charts/radial-chart.png` - non-binding - informational for the pending row 23
- Measurements, sampled values and the print coordinates: `evidence/parity-measurements.md`
