# ApexCharts chart components (`ngx-decaf-apex-chart`, `-bar-chart`, `-line-chart`, `-pie-chart`, `-radar-chart`, `-radial-chart`, `-scatter-chart`, `-funnel-chart`, `-heatmap-chart`, `-treemap-chart`)

## What it is

ApexCharts-backed chart components. `DcfApexChartComponent` mirrors the ECharts base
(`DcfChartComponent`): it owns data loading, configuration editing, the accessible data table and
palette-aware rendering. Its folder owns the presentation — `apex-chart.component.html`,
`apex-chart.component.scss` and `theme.ts` (`apexChartTheme` plus the `APEX_*` palette fallbacks) —
and the class strings and template are byte-identical copies of the ECharts chart presentation at
the port; the configuration models and dataset layer are shared. Only the rendering engine differs,
so a consumer installs `apexcharts` and never needs `echarts` for these components. The family
wrappers (`DcfApexBarChartComponent`, `DcfApexLineChartComponent`, `DcfApexPieChartComponent`, `DcfApexRadarChartComponent`, `DcfApexRadialChartComponent`,
`DcfApexScatterChartComponent`, `DcfApexFunnelChartComponent`, `DcfApexHeatmapChartComponent`, `DcfApexTreemapChartComponent`) only select the chart family and inherit
the base folder's template, stylesheet and theme. The look (not the colors) follows the TailAdmin
Angular demo.

## Consumer API

Same bindings as the ECharts components, plus the `colors` input:

| Binding         | Type                      | Default         | Contract                                               |
| --------------- | ------------------------- | --------------- | ------------------------------------------------------ |
| `config`        | `model<ChartConfigInput \| ApexRadialChartConfig>` | Family defaults | Plain configuration (radial fields included) or decorated model |
| `dataset`       | `ChartDatasetBinding`     | `undefined`     | Query source to sub-query, or an already narrowed view |
| `datasetQuery`  | `VirtualDatasetQuery`     | `{}`            | Additional query, used only with a source              |
| `data`          | `model<readonly unknown[] | undefined>` | `undefined` | Direct rows; takes precedence over `dataset`; writable for model-route handlers |
| `colors`        | `readonly string[]`       | `undefined`     | Series colors, any CSS color or `var(--token)`; unset uses the `CHART_*_SERIES_TOKENS` design tokens |
| `height`        | `number \| string`        | `320`           | Root height; numbers are CSS pixels                    |
| `configChange`  | `ChartConfigInput \| ApexRadialChartConfig` | —   | Angular model output of `config`                       |
| `configChangedEvent` | `ChartConfig`             | —               | Emits the merged config after a form submission        |
| `chartErrorEvent`    | `unknown`                 | —               | Emits dataset load or ApexCharts rendering failures    |

```html
<ngx-decaf-apex-bar-chart
  [operation]="readOperation"
  [data]="rows"
  [config]="{ xField: 'x', yField: 'y' }"
  [height]="360"
/>
```

## Families and configuration

| Wrapper | Config interface | Notes |
| --- | --- | --- |
| bar, line | `BarChartConfig`, `LineChartConfig` | shared with ECharts |
| `ngx-decaf-apex-pie-chart` | `ApexPieChartConfig` (`nameField`, `valueField`, `donut`) | donut with the total in the hole by default (hole at 65% of the outer diameter, one decimal for a fractional thousand such as `12.5K`); `donut: false` is a plain pie; `radius` is ignored |
| `ngx-decaf-apex-radar-chart` | `ApexRadarChartConfig` (`xField` axes, `yField`, `seriesField`, `filled`) | one polygon per series |
| `ngx-decaf-apex-radial-chart` | `ApexRadialChartConfig` (`nameField`, `valueField` 0-100, `semi`) | `radialBar`; `semi` draws half gauges |
| `ngx-decaf-apex-scatter-chart` | `ScatterChartConfig` (`xField`, `yField`, `seriesField`, `symbolSize`) | shared with ECharts; numeric axis when every x is a number, otherwise one position per distinct value (a change between the two rebuilds the instance); color and marker shape per series |
| `ngx-decaf-apex-funnel-chart` | `ApexFunnelChartConfig` (`nameField`, `valueField`) | one stage per row, in row order (never sorted); name and value inside the stage, no legend |
| `ngx-decaf-apex-heatmap-chart` | `ApexHeatmapChartConfig` (`xField` columns, `seriesField` rows, `yField` value) | one hue, the shade is the value; a missing cell takes the shade of zero; `legend` draws the value scale |
| `ngx-decaf-apex-treemap-chart` | `ApexTreemapChartConfig` (`nameField`, `valueField`) | one tile per row, name inside, no legend |

The Apex-only families live in `apex-config.ts` (interfaces, defaults, `Apex*ChartConfigModel` form models,
`normalizeApexConfig`, `buildApexConfigModel`). The ECharts `ChartType`/`CHART_TYPES` are NOT extended: the
charts demo (`src/app/models/ChartsPageModel.ts`) selects its ECharts family separately. The create/update form of
every family is its decorated model.

## Behavior contracts

- **Colors**: unset `colors` resolves the design tokens (`cssColor`); a set `colors` replaces them and each entry is
  resolved the same way (hex, `rgb()`, `oklch()`, `var(--x)`). Pie slices and radial rings cycle through the palette.
- **Model routes**: `data` is a writable `model()` so render handlers can update shared chart rows. Existing one-way
  `[data]` bindings remain supported.
- **CSS**: `src/assets/theme/overrides/apexcharts.scss` carries the `.apexcharts-*` rules (legend, axis text, gridline,
  tooltip). Add it to the consumer's `angular.json` styles after `ionic.scss`; it only uses `--dcf-*` variables, which
  flip in dark mode by themselves.

- **Options are pure functions** (`apex-options.ts`): `buildApexBarOptions`, `buildApexLineOptions`, `buildApexPieOptions`,
  `buildApexRadarOptions`, `buildApexRadialOptions`, `buildApexScatterOptions`, `buildApexFunnelOptions`,
  `buildApexHeatmapOptions`, `buildApexTreemapOptions` and `buildApexOptions`
  map a configuration, rows, the resolved palette, the height, the container width and an
  optional `IApexAccessibilityLabels` localization input onto ApexCharts options. The bar look
  follows the `bar-chart-one` reference (pill columns rounded at
  both ends, legend hidden for a single series and top-left for several, hidden toolbar, light
  grid); the line look follows the `line-chart-one` reference and renders as an area chart
  (`chart.type: 'area'`, the only shape ApexCharts fills under the stroke): a solid 2px line over a
  vertical gradient (`0.2 → 0`), no markers except one visible discrete marker (size 4, in its
  series color) on each isolated point — a gap at both sides, the first or last point next to a
  gap, or the only point of the series (BUG-25-12-2026-02) — no vertical grid, and a line legend the option builder
  hides unless `legend: true` (the family defaults set `legend: true`, so set `legend: false` to hide
  it); `smooth` picks the smooth curve, and `area: false` keeps a plain solid line with
  no fill. Row grouping reuses the ECharts helpers.
- **X-axis labels follow the container width** (BUG-23-11-2026-09, deliberate divergence from
  upstream, which sends no label settings): below `APEX_LABEL_ROTATION_WIDTH` (480px) the labels
  are rotated (`rotate: -45`, `rotateAlways: true`) and never hidden, so they neither collide nor
  disappear on a narrow container. From that width on they stay horizontal (`rotate: 0`) with the
  default overlap handling. An unknown width keeps the labels horizontal. A horizontal bar chart
  carries its categories on the y-axis and sends no x-axis label settings.
- **The width is re-evaluated on resize**: the component measures its host in `ngAfterViewInit`
  and again from a `ResizeObserver`; every width change goes through the same `updateOptions`
  path as a configuration change, so the chart and its labels follow the container. A width that
  did not change renders nothing. No input was added for this.
- **Accessible data and palette** are shared with the ECharts components: the canvas wrapper
  carries `role="figure"` with the chart title or the translated family as its name and
  `aria-details` pointing at the hidden table, the table repeats the mapped rows, and colors
  come from the `--dcf-*` tokens. ApexCharts' accessibility layer stays enabled: the SVG keeps
  `role="application"` + `tabindex` for keyboard navigation and legend items keep
  `role="button"` + `tabindex="0"`. Its accessible labels are translated through the library
  catalogs: the SVG label and `desc` use the chart name (`chart.accessibility.description`, from
  `component.chart.aria_label` + `component.chart.type.*` when no title is set) and the legend
  and keyboard strings come from the `component.chart.a11y.*` keys passed as an Apex locale
  (`chart.locales` + `chart.defaultLocale`). The component rebuilds the chart when the active
  language changes so those labels follow the locale. Never reintroduce `role="img"` on the
  wrapper: `role="img"` forbids the focusable descendants ApexCharts renders, which axe reports as
  `nested-interactive` (BUG-22-12-2026-01).

## Gotchas (do not regress)

- `apexcharts.scss` paints every Apex text with `--dcf-text-color` (`!important`), so a label inside a mark cannot
  take its own color. Funnel and treemap fill their marks at 30% opacity to keep that text readable.
- The funnel is `type: 'bar'` with `plotOptions.bar.isFunnel`, the form ApexCharts reduces its `funnel` alias to.
- **Do not regress the lone-point markers (BUG-25-12-2026-02)**: `buildApexLineOptions` keeps
  `markers.size: 0` and lists isolated points in `markers.discrete` (`apexLonePointMarkers`), each
  sized 4 in its series color (the palette cycled by series index). ApexCharts draws no segment for
  a point with no non-null neighbor and its implicit `showNullDataPoints` dot is 1px radius (and
  nearly invisible at the chart edges), so without the discrete entries lone points disappear.
  Never raise `markers.size` globally to fix it: that marks every point in the series. A series
  whose points all have a non-null neighbor gets an empty `discrete` array, leaving its render
  unchanged.

- Keep the label settings width-driven in `apexXAxisLabels` and keep passing `containerWidth`
  from the component; a static setting either rotates labels on wide containers or lets them
  collide on narrow ones.
- **Specs load the wrapper through `@decaf-ts/for-angular/charts`**, never by path. A second entry
  importing the wrapper directly creates a bundle chunk cycle that leaves
  `DcfChartComponent.tableRowLimit` undefined when `chart.component.spec.ts` runs in the same
  worker (seen 2026-11-23 with a spec whose only content was the import).
- ApexCharts stays real under the unit-test runner: the builder pre-bundles it, so
  `vi.mock('apexcharts')` cannot intercept the lazy `import('apexcharts')`.
- jsdom ships no canvas: specs stub `HTMLCanvasElement.prototype.getContext` to answer `null`,
  otherwise every palette lookup logs an error.

## Tests

`apex-new-families.spec.ts` (scatter, funnel, heatmap and treemap: options, rendering, table, empty and error states,
dark palette, axe), `apex-config.spec.ts` (family registry), `apex-families.spec.ts` (every wrapper renders its family, `colors` input),
`apex-options.spec.ts` (pure mapping, label settings below, at and above the width, unknown width,
horizontal bars, the accessibility layer left enabled and the localization input reaching every
family builder), `apex-chart/apex-chart.component.spec.ts` (real ApexCharts: labels re-applied when
the host width crosses 480px, no render without a width change, observer disconnected on destroy,
the every-slot `apexChartTheme` DOM walk and the accessibility contract: `role="figure"` wrapper
with translated name, enabled Apex accessibility and keyboard navigation, no focusable descendant
under any `role="img"`, translated SVG/legend labels in `en` and `pt` updated on language switch)
and `bar/apex-bar-chart.component.spec.ts` (the bar
wrapper contract: family, inherited slots, models and registries),
`line/apex-line-chart.component.spec.ts` (the line wrapper contract: family, inherited slots,
models, registries and the x-axis categories of a `data` write) and
`pie/apex-pie-chart.component.spec.ts` (the pie wrapper contract: the `donut` type, inherited
slots, models, registries and the slice labels of a `data` write),
`radar/apex-radar-chart.component.spec.ts` (the radar wrapper contract: the `radar` type,
inherited slots, models, registries and the spoke labels of a `data` write) and
`radial/apex-radial-chart.component.spec.ts` (the radial wrapper contract: the `radialBar` type,
inherited slots, models, registries and the ring labels of a `data` write). Use `*.spec.ts` globs: a bare folder glob also matches
this README and the custom builder rejects the `.md` file. Run:

```bash
npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'
```

Model routes can write `data` and `config`; both are writable models. The inherited operation model remains writable for handler-driven READ presentation. `handlers` and `events` are writable registries required for engine render hooks.
