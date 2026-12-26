# Chart components

The chart component family renders line, bar, pie and scatter data with ECharts. The base
`DcfChartComponent` defaults to a line chart; the four wrappers pin a chart family. The base owns
this folder's template, stylesheet, `theme.ts` and spec; every wrapper **inherits** them through
`templateUrl: '../chart/chart.component.html'`, `styleUrl: '../chart/chart.component.scss'` and the
base class, and only declares its selector and family. Import components and public helpers from
`@decaf-ts/for-angular/charts`.

## ECharts loads on demand

`echarts` is an optional peer that only users of these components (and of the curve editor) install.
It is never imported statically (guarded by `src/charts/lazy-echarts.spec.ts`), so keep new imports
of it `import type`. The first render waits for the module and then draws the inputs current at that
moment; a component destroyed meanwhile creates no instance. A failed load shows the load-error
state, emits `chartErrorEvent` with an `Error` whose `cause` is the loader failure, and is retried by
the next render.

## Usage

```ts
import { DcfLineChartComponent } from '@decaf-ts/for-angular/charts';
import type { ChartConfig } from '@decaf-ts/for-angular/charts';

readonly config: ChartConfig = { title: 'Monthly revenue', xField: 'month', yField: 'revenue' };
readonly data = [{ month: 'Jan', revenue: 18 }, { month: 'Feb', revenue: 25 }];
```

```html
<ngx-decaf-line-chart
  operation="READ"
  [config]="config"
  [data]="data"
  (chartErrorEvent)="handleChartError($event)"
/>
```

## Components

| Class                      | Selector                  | Family          |
| -------------------------- | ------------------------- | --------------- |
| `DcfChartComponent`        | `ngx-decaf-chart`         | Line by default |
| `DcfLineChartComponent`    | `ngx-decaf-line-chart`    | Line            |
| `DcfBarChartComponent`     | `ngx-decaf-bar-chart`     | Bar             |
| `DcfPieChartComponent`     | `ngx-decaf-pie-chart`     | Pie             |
| `DcfScatterChartComponent` | `ngx-decaf-scatter-chart` | Scatter         |

`DcfChartComponent` lives beside this README (`chart.component.ts`). The wrappers live in the
sibling folders `../bar/`, `../line/`, `../pie/` and `../scatter/` and inherit this folder's
template, stylesheet and theme; each wrapper folder keeps only its class file and its spec.

All components extend `DcfFormDirective`, so they also receive its CRUD operation and renderer
context. `READ` displays the chart. `CREATE` and `UPDATE` display the decorated configuration
model above it. The nested renderer keeps its own field labels and standard form behavior.

## Inputs and outputs

| Binding         | Type                      | Default         | Contract                                                                                    |
| --------------- | ------------------------- | --------------- | ------------------------------------------------------------------------------------------- |
| `config`        | `model<ChartConfigInput>` | Family defaults | Plain configuration or decorated model. Applying the form writes the effective config back. |
| `dataset`       | `ChartDatasetBinding`     | `undefined`     | A query source to sub-query or an already narrowed view.                                    |
| `datasetQuery`  | `VirtualDatasetQuery`     | `{}`            | Additional query used only with a source.                                                   |
| `data`          | `readonly unknown[]`      | `undefined`     | Direct rows; takes precedence over `dataset`.                                               |
| `height`        | `number \| string`        | `320`           | Root height; numbers use CSS pixels.                                                        |
| `configChangedEvent` | `ChartConfig`             | —               | Emits the merged config after form submission.                                              |
| `chartErrorEvent`    | `unknown`                 | —               | Emits dataset load or ECharts rendering failures.                                           |

The `config` model also provides Angular's `configChange` output. Inherited `submitEvent` carries
the normal form submission, and other nested-renderer events pass through `listenEvent`.

## Data and query behavior

Direct `data` wins when both it and `dataset` are set. A dataset source is sub-queried with
`datasetQuery`; a view returned by `subQuery` executes as supplied and ignores that additional
query. Updates to `data`, `dataset`, `datasetQuery` load again. Updating `config` rerenders the
existing rows. If another request starts first, the earlier result is discarded.

`VirtualDataset` (`../virtual-dataset.ts`) composes its base query with each sub-query: conditions
are AND-combined, projections are intersected, limits take the smaller value and offsets add. Query
allow flags use `@decaf-ts/core` semantics and reject disallowed clauses by default. The source's
loader owns execution; the chart does not implement persistence or query execution.

## Accessible data and palette

The ECharts canvas has `role="img"` and an accessible name from the translated chart-family
label, unless the configuration title is set. When rows exist, `aria-details` points to a
visually hidden table after the canvas. The table caption repeats the chart label, headers use
the configured mapped fields with `scope="col"`, and each displayed row carries those values.
The table has no focusable cells. Empty data renders the translated empty message instead.

The live status region is present from the first render. It announces loading while a request is
pending and announces an empty result only after a successful load returns no rows. The visible
empty result uses `ngx-decaf-empty-state`; the announcement remains visually hidden. When a load
fails, `chartErrorEvent` emits the failure and both the status region and visible empty state announce
the translated load-error message.

For large results the accessible table includes the first 200 rows and its caption states the
full row count. The cap has a `TODO(AD-017)` for a browser screen-reader check before it is final.
The chart itself is not a keyboard-operated data editor; the table provides the same mapped values
without relying on hover or color. The legend keeps the upstream click to show and hide a series;
the owner accepted that it has no keyboard alternative (AD-018).

Every chart colour resolves through a `--dcf-color-*` token chain of `theme.ts`:
`CHART_TEXT_TOKEN_CHAIN` (`--dcf-text-color` → `--dcf-color-gray-9`),
`CHART_BACKGROUND_TOKEN_CHAIN` (`--dcf-background-color` → `--dcf-color-gray-1`),
`CHART_GRID_TOKEN_CHAIN` (`--dcf-border-color` → `--dcf-color-gray-2`) and the two series tables
`CHART_LIGHT_SERIES_TOKENS` / `CHART_DARK_SERIES_TOKENS`. The component walks each chain over the
host computed style; the first token that resolves wins, and a chain that resolves nothing renders
its terminal `var(--dcf-color-…)` expression - never a hex literal. Text and axis labels use the
text chain; split lines use the grid chain. Dark series colors meet 3:1 against the chart
background and use distinct line and symbol styles where neighboring colors are too similar. Pie
slices receive their own palette colors and decal patterns. Decal colors contrast with the series
fill. With `enableDarkMode` true, `NgxMediaService` applies the dark palette class and the dark
series table; colour resolution always walks the chains, so the flag never switches a colour to a
literal. With `enableDarkMode` false, media-service palette changes are ignored: the dark class is
not applied and the light series table is used. ECharts animation follows
`prefers-reduced-motion`. Forced-colors mode uses the system colors `Canvas`, `CanvasText` and
`GrayText`, distinct series and pie-slice dash/symbol patterns and ECharts accessibility decals.

## Canvas layout (deliberate divergence from upstream)

`../chart-options.ts` places the chart header and the axis name of every family (BUG-23-11-2026-08):

- With a `title`, the title is pinned to the top of the canvas (`top: 4`), the legend sits right
  below it (`top: 28`) and the plot grid starts below both (`top: 76`). Without a title nothing
  moves: the legend stays at `top: 24` and the grid at `top: 24`.
- The name of a horizontal axis (the category axis of line and vertical bar charts, the x value
  axis of scatter charts) is centered under the axis (`nameLocation: 'middle'`, `nameGap: 30`) and
  the grid keeps `bottom: 48` for it. `containLabel` still keeps the tick labels inside the grid.
  The name of a vertical axis (horizontal bar charts, the y value axis of scatter charts) stays
  at the top of the axis, where nothing runs past an edge.

Upstream draws the title at its default height, which is the legend's line, and puts the x-axis
name after the end of the axis, where a narrow canvas clips it. Do not restore either.

## Theme

`./theme.ts` exports `IChartTheme`, `chartTheme` and the chart configuration/data types. The
component template uses theme slots for its root, configuration form, canvas, hidden table,
caption and empty text. The class strings are owned here; the wrappers do not redeclare them.

## Do not regress

- Keep `config` as a model and preserve both `configChangedEvent` and `configChange` emissions.
- Keep direct data precedence, source sub-querying, narrowed-view execution and stale-load discard.
- Keep the hidden table tied to the current chart title, mapped fields and rows.
- Keep the table out of the tab order and cap its rendered body at 200 rows.
- Keep palette updates, high-contrast axis colors, reduced-motion behavior and chart disposal.
- Keep every chart colour on its `--dcf-color-*` token chain; never restore a hex fallback.
- Keep the converted chart specs included in the app test target.
- Keep the canvas layout above: `../chart-options.spec.ts` asserts the title, legend and grid
  offsets with and without a title and the `nameLocation` of every named axis.

## Preset option layer (`../echarts-presets.ts`, `../echarts-sanitize.ts`, `../echarts-theme.ts`, `../echarts-runtime.ts`)

The sibling modules at the `echarts/` area root also own the preset-based option layer, exported by
`@decaf-ts/for-angular/charts` so that a consumer keeps no ECharts bootstrap, presets, sanitizer,
theme chains and runtime typing of its own.

| Export | Contract |
| --- | --- |
| `ECHART_PRESET_NAMES`, `EChartPreset`, `isEChartPreset` | The fourteen preset names: `bar` (default), `line`, `area`, `bigline`, `pie`, `scatter`, `funnel`, `gauge`, `radar`, `sankey`, `graph`, `heatmap`, `treemap`, `wordCloud`. |
| `EChartPresetInput`, `buildEChartPresetOption` | Expands `{ preset, data, series, links, option }` into an ECharts option. A raw `option` wins over the preset and reaches the engine sanitized; an unknown or missing preset falls back to the `bar` shape. |
| `sanitizeEChartOption` | Allowlist sanitizer for raw options: drops `on*`/`graphic`/`html`/`renderer` keys and `url()`/`javascript:`/`data:` payloads, caps depth (`maxDepth = 10`) and arrays (`maxArray = 500`), and forces `tooltip.renderMode: 'richText'`. |
| `ECHART_COLOR_CHAINS`, `EChartThemeColors`, `resolveEChartThemeColors` | Resolves the primary, secondary and border colors through computed-style token chains that end in `--dcf-color-*`, falling back to the `var(...)` expression without a view (SSR). |
| `resolveEChartColorToken(style, chain)` | The entry's strict chain resolver: first non-empty member wins, `var(--*)` references are dereferenced up to depth 8, `oklch(...)` is converted to hex for ECharts, and the terminal `var(--dcf-color-…)` expression is returned when nothing resolves or there is no style reader. Shared by the chart base and the curve editor. |
| `buildEChartThemeDefaults`, `withEChartThemeDefaults` | Theme defaults for the keys the option already carries; authored values always win, and `patchOnly` returns only the missing keys for an appearance-only replay. |
| `EChartsApi`, `EChartsInstance`, `resolveEChartRuntime` | Types the `init`/`setOption`/`resize`/`dispose` slice of a lazily loaded engine and resolves it once per source function, rejecting with `EChartRuntimeError` when the value has no `init`. |

The twelve presets that predate this layer (`bar`, `line`, `area`, `bigline`, `pie`, `scatter`,
`funnel`, `gauge`, `radar`, `sankey`, `graph`, `treemap`) keep their option graph unchanged and
are compared against the previous builder by `../echarts-presets.spec.ts`. `heatmap` emits category
`xAxis`/`yAxis`, a `visualMap` and `[xIndex, 0, value]` data; `wordCloud` emits one axis-less
`type: 'wordCloud'` series with `{ name, value }` data (BUG-16-12-2026-02). The `wordCloud` series
needs the `echarts-wordcloud` extension registered by the consumer; without it ECharts logs
`Unknown series wordCloud` and draws nothing, but the option no longer throws on cartesian axes.

## Tests

The contract specs are `chart.component.spec.ts` (beside this README; slot walk, data loading,
status, i18n, table, palette, contrast, forced-colors, a11y), `../bar/bar-chart.component.spec.ts`
(the bar wrapper's inherited contract), `../line/line-chart.component.spec.ts` (the line wrapper's
inherited contract), `../pie/pie-chart.component.spec.ts` (the pie wrapper's inherited contract),
`../scatter/scatter-chart.component.spec.ts` (the scatter wrapper's inherited contract),
`../chart-wrappers.spec.ts`, `../chart-config.models.spec.ts`,
`../chart-options.spec.ts` and `../virtual-dataset.spec.ts`; the preset layer specs are
`../echarts-presets.spec.ts`, `../echarts-sanitize.spec.ts`, `../echarts-theme.spec.ts` and
`../echarts-runtime.spec.ts`. Run the scoped charts suite from the repository root:

```bash
npm run test:fast -- --include='**/charts/**/*.spec.ts'
```
