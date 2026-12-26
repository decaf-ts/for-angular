# `@decaf-ts/for-angular/charts`

CRUD-ready chart layout components, a virtual-dataset layer over the decaf core
query types, an interactive curve editor and interpolation helpers backed by
Apache ECharts, ApexCharts and the Cortex compute engine. The entry point keeps
chart engines out of the root bundle. Component inputs and outputs use plain
data and configuration types; the explicitly exported Apex option builders
return ApexCharts' `ApexOptions` type.

## Install

```bash
npm install @decaf-ts/for-angular echarts@^6.1.0 @cortex-js/compute-engine@^0.147.0 apexcharts@^8.9.1
```

`echarts`, `@cortex-js/compute-engine` and `apexcharts` are **optional peer
dependencies** of `@decaf-ts/for-angular`. Install them only in applications
that import `/charts`. `echarts` and `apexcharts` are both loaded on demand (`await import()`),
so only the users of a family install its library: an application with only Apex charts builds
without `echarts`, and one with only ECharts components without `apexcharts`. The
compute engine evaluates LaTeX formulas against the control points; the editor
still renders points when the formula is empty.

### Compatibility

| Package | Tested range |
| --- | --- |
| `@angular/*` | `21.2.17` – `21.2.25` |
| `echarts` | `^6.1.0` (optional peer) |
| `apexcharts` | `^8.9.1` (optional peer) |
| `@cortex-js/compute-engine` | `^0.147.0` (optional peer) |
| `@decaf-ts/for-angular` | `1.7.x` |

See the package `NOTICE` for the exact SPDX identifiers (ECharts is
Apache-2.0; the compute engine is MIT).

### Bare-host / non-Angular install

A plain `npm install @decaf-ts/for-angular` in a truly empty directory can fail
with `ERESOLVE` because npm 11 auto-installs the optional `@angular/cdk` peer,
floats Angular to 22 and collides with this package's `^21.2.17` anchor. That is
an npm optional-peer resolution artifact, not a manifest defect. For a scratch or
non-Angular host use `npm install @decaf-ts/for-angular --legacy-peer-deps`; the
fallback is the supported scratch-host contract for every entry point in this
package (see [`/kanban`](../kanban/README.md) for the full explanation).

## Controlled-view contract

The component never persists or publishes a curve. The host owns the points and
the formula; the component reports what the user did.

- `points` and `formula` are two-way bindings. Writing `points` re-renders and
  regenerates the formula; writing `formula` samples it over `xRange` and
  replaces the points.
- Each edit emits a typed event (`pointAddedEvent` and `pointRemovedEvent` from the imperative
  `addPoint`/`removePoint`, `pointMovedEvent` from dragging, `curveChangedEvent`,
  `formulaChangedEvent`). Apply the event to your own state and feed `points` back in.
- Points are always sorted by ascending `x` before emission. Locked endpoints
  (`lockEndpoints`) keep the first/last `x` pinned to `xRange` and cannot be
  removed.
- Values are clamped to `xRange`/`yRange`; nothing is silently extrapolated.

## Usage

```ts
import { Component, signal } from '@angular/core';
import {
  DcfCurveEditorComponent,
  type CurvePoint,
  type CurveEditorPointEvent,
} from '@decaf-ts/for-angular/charts';

@Component({
  standalone: true,
  imports: [DcfCurveEditorComponent],
  template: `
    <ngx-decaf-curve-editor
      [(points)]="points"
      [(formula)]="formula"
      interpolation="monotonic"
      [xRange]="[0, 10]"
      [yRange]="[0, 100]"
      [height]="360"
      (pointAddedEvent)="log('added', $event)"
      (pointRemovedEvent)="log('removed', $event)"
      (pointMovedEvent)="log('moved', $event)"
      (curveChangedEvent)="sampled.set($event)"
      (formulaChangedEvent)="log('formula', $event)"
    />
  `,
})
export class CurveEditorDemoComponent {
  points = signal<CurvePoint[]>([
    { x: 0, y: 0 },
    { x: 5, y: 40 },
    { x: 10, y: 100 },
  ]);
  formula = signal('');
  readonly sampled = signal<CurvePoint[]>([]);

  log(kind: string, payload: unknown): void {
    // Persist or display the interaction.
  }
}
```

### Inputs

| Input | Type | Default | Purpose |
| --- | --- | --- | --- |
| `points` | `CurvePoint[]` (model) | `[]` | Control points, sorted by `x`. |
| `formula` | `string` (model) | `''` | LaTeX description of the curve. |
| `interpolation` | `'monotonic' \| 'linear'` | `'monotonic'` | Fritsch–Carlson monotone cubic (no overshoot) or straight segments. |
| `xRange` | `[number, number]` | `[0, 1]` | Inclusive abscissa domain; bounds dragging and sampling. |
| `yRange` | `[number, number]` | `[0, 1]` | Inclusive ordinate domain; clamps points. |
| `lockEndpoints` | `boolean` | `false` | Pin first/last point `x` to the range bounds. |
| `height` | `number` | `320` | Rendered chart height in pixels. |

### Outputs

| Output | Payload | When |
| --- | --- | --- |
| `pointAddedEvent` | `CurvePoint` | A point is added. |
| `pointRemovedEvent` | `CurvePoint` | A point is removed (never a locked endpoint). |
| `pointMovedEvent` | `{ index, point, previous }` | A point is dragged. |
| `curveChangedEvent` | `CurvePoint[]` | The sampled curve is re-rendered (121 samples). |
| `formulaChangedEvent` | `string` | The formula changes from either direction. |

### Imperative API

`setPoints(points, { regenerateFormula? })`, `addPoint(x, y)`,
`removePoint(index)`, `movePoint(index, x, y)`, `applyFormula(latex, { emit? })`
(async, `Promise<void>`), `formulaToPoints(latex)` (async, `Promise<CurvePoint[]>`),
`generateFormula()` and `resize()`. `applyFormula` and `formulaToPoints` lazily
import `@cortex-js/compute-engine` on first non-empty formula evaluation. Use
imperative methods only when a host control must drive the editor; normal
interaction flows through bindings and outputs.

### Pure helpers

`CurvePoint`, `CurveInterpolation`, `sortCurvePoints`, `computeMonotoneTangents`,
`evaluateCurve`, `sampleCurve`, `curveToLatex`, `polynomialLatex`,
`formatLatexNumber`, `dataToPixel` and `pixelToData` are exported for hosts that
need the same math or coordinate mapping outside the component.

## Chart components

`DcfChartComponent` and its four wrappers render charts from direct rows or a
query-backed dataset. In `CREATE`/`UPDATE`, each component also renders its
decorated configuration model through `ngx-decaf-renderer`:

| Component | Selector | Family | Configuration model |
| --- | --- | --- | --- |
| `DcfChartComponent` | `ngx-decaf-chart` | Line by default | `LineChartConfigModel` |
| `DcfLineChartComponent` | `ngx-decaf-line-chart` | line | `LineChartConfigModel` |
| `DcfBarChartComponent` | `ngx-decaf-bar-chart` | bar | `BarChartConfigModel` |
| `DcfPieChartComponent` | `ngx-decaf-pie-chart` | pie | `PieChartConfigModel` |
| `DcfScatterChartComponent` | `ngx-decaf-scatter-chart` | scatter | `ScatterChartConfigModel` |

The base component lives in `components/echarts/chart/` with its template, stylesheet and theme;
the four wrappers live in their own folders and inherit them. The component contract, theme slots
and tests are documented in [`components/echarts/chart/README.md`](components/echarts/chart/README.md).
`config` is a model; Angular's `configChange` output is available alongside the
preserved `configChangedEvent` output. `chartErrorEvent` emits data-loading or rendering
failures. `READ` hides the form; `CREATE` and `UPDATE` render it.

| Input | Type | Default | Purpose |
| --- | --- | --- | --- |
| `config` | `ChartConfigInput` | Family defaults | Plain config or decorated model; submitted form values are written back. |
| `dataset` | `ChartDatasetBinding` | `undefined` | Query source to sub-query or already narrowed view. |
| `datasetQuery` | `VirtualDatasetQuery` | `{}` | Query applied to a source only. |
| `data` | `readonly unknown[]` | `undefined` | Direct rows; takes precedence over `dataset`. |
| `height` | `number \| string` | `320` | Root height; numbers use CSS pixels. |

### Configuration fields

The decorated create/update form uses these family-specific fields. `title` is
optional and defaults to `''`; `legend` and `tooltip` default to `true` in every
ECharts family. Apex radial defaults `legend` to `false`, and Apex funnel and
treemap have no legend. `seriesField` splits rows into series when present.

| Family | Fields and defaults |
| --- | --- |
| Line | `xField: 'x'`, `yField: 'y'`, `seriesField: ''`, `smooth: false`, `area: false` |
| Bar | `xField: 'x'`, `yField: 'y'`, `seriesField: ''`, `stack: false`, `horizontal: false` |
| Pie | `nameField: 'name'`, `valueField: 'value'`, `radius: '60%'` |
| Scatter | `xField: 'x'`, `yField: 'y'`, `seriesField: ''`, `symbolSize: 10` |

The ApexCharts adapter uses the same bar configuration fields.

Direct data wins over a dataset. A source is sub-queried with `datasetQuery`; a
view from `subQuery` executes as supplied. A newer request discards an earlier
result. The ECharts canvas has a translated accessible name and references a
visually hidden data table with the current chart label, mapped field headers and
row values. The table shows at most 200 rows and announces the full count when
truncated; empty results show translated text. Text, axes, split lines and series
colors follow the app palette tokens. Reduced motion and forced colors are
respected.

The chart classes, theme types, model builders, option builders and
virtual-dataset helpers are exported explicitly from `public-api.ts`.

### ApexCharts charts (bar, line, pie, radar, radial, scatter, funnel, heatmap, treemap)

`IApexPalette.fontSizes` carries optional `xs`, `sm`, `base`, `lg` and `xl` values resolved by
`DcfApexChartComponent.palette()` from the host's computed `--text-*` tokens; the option builders
use them for legend (`sm`), axis labels (`xs`), donut labels (`sm`, value fixed at `24px`/`text-2xl`)
and radial labels (`base`). An absent `fontSizes` keeps the desktop fallbacks (12/14/16/17/21px);
the radial-semi `40px` display value is a documented exception.

`DcfApexChartComponent` (`ngx-decaf-apex-chart`) and its concrete
`DcfApexBarChartComponent`, `DcfApexLineChartComponent`, `DcfApexPieChartComponent`,
`DcfApexRadarChartComponent`, `DcfApexRadialChartComponent`, `DcfApexScatterChartComponent`,
`DcfApexFunnelChartComponent`, `DcfApexHeatmapChartComponent` and `DcfApexTreemapChartComponent` (`ngx-decaf-apex-*-chart`) render
their family with ApexCharts, in the look of the TailAdmin Angular demo (the colors are ours). They share the chart configuration models, query-backed datasets,
accessible data table and CRUD form behavior described above; ApexCharts is
loaded when the chart first renders.

| Binding | Type | Default | Contract |
| --- | --- | --- | --- |
| `config` | `ChartConfigInput` model | Family defaults | Plain config or decorated model; submitted form values are written back and emit `configChangedEvent`. |
| `dataset` | `ChartDatasetBinding` | `undefined` | Query source to sub-query or already narrowed view. |
| `datasetQuery` | `VirtualDatasetQuery` | `{}` | Query applied to a source only. |
| `data` | `model<readonly unknown[] \| undefined>` | `undefined` | Direct rows; takes precedence over `dataset`; writable for model-route handlers. |
| `colors` | `readonly string[]` | `undefined` | Series colors (any CSS color or `var(--token)`); unset uses the design tokens. |
| `height` | `number \| string` | `320` | Root height; numbers use CSS pixels. |
| `configChange` | `ChartConfigInput` output | — | Angular model output of `config`. |
| `configChangedEvent` | `ChartConfig` output | — | Emits the effective config after a create/update submission. |
| `chartErrorEvent` | `unknown` output | — | Emits dataset-loading or chart-rendering failures. |

Scatter shares `ScatterChartConfig` with ECharts. Pie, radar, radial, funnel, heatmap and treemap have their own
configuration (`ApexPieChartConfig`, `ApexRadarChartConfig`, `ApexRadialChartConfig`, `ApexFunnelChartConfig`,
`ApexHeatmapChartConfig`, `ApexTreemapChartConfig`) and form models, see `components/apex/apex-chart/README.md`. Wire
`src/assets/theme/overrides/apexcharts.scss` into the consumer styles for the `.apexcharts-*` rules.

The `config` model also exposes Angular's `configChange` output. Every wrapper
selects its family, and the base selector renders bars by default.
The family option builders (`buildApexBarOptions`, `buildApexLineOptions`,
`buildApexPieOptions`, `buildApexRadarOptions`, `buildApexRadialOptions`,
`buildApexScatterOptions`, `buildApexFunnelOptions`, `buildApexHeatmapOptions`,
`buildApexTreemapOptions`) and `buildApexOptions` are exported for hosts that
need to build the same Apex options outside the component.

### Virtual datasets

`VirtualDataset` is a thin wrapper over `@decaf-ts/core` query types. It does not
re-implement query execution: a sub-query is merged over the source's global
query (conditions are AND-combined, projections are intersected, limits take the
smaller bound, offsets add) and the source's loader owns execution. `QueryOptions`
allow flags are enforced with the core semantics (`QueryError` by default,
stripped when `throws` is `false`). `[datasetQuery]` is developer-trusted input:
build it from application code, never from unvalidated end-user input.

```ts
import { Condition } from '@decaf-ts/core';
import { VirtualDataset, type VirtualDatasetQuery } from '@decaf-ts/for-angular/charts';

const dataset = new VirtualDataset<Sale>({
  model: Sale,
  query: { where: Condition.attribute<Sale>('active').eq(true) },
  options: { allowLimit: true, allowOffset: true },
  load: (query, options) => {
    let statement = repository.select();
    if (query.where) statement = statement.where(query.where);
    if (query.limit !== undefined) statement = statement.limit(query.limit);
    if (query.offset !== undefined) statement = statement.offset(query.offset);
    return statement.execute();
  },
});

const north: VirtualDatasetQuery = {
  where: Condition.attribute<Sale>('region').eq('north'),
  limit: 50,
};
```

`mergeVirtualDatasetQuery`, `applyVirtualDatasetQueryOptions`,
`toChartRows`, `toChartDatasetSource` and `buildChartOption` are exported for
hosts that need the same composition or option mapping outside the components.

### Preset option layer

`buildEChartPresetOption` expands a named preset — `bar` (default), `line`, `area`, `bigline`,
`pie`, `scatter`, `funnel`, `gauge`, `radar`, `sankey`, `graph`, `heatmap`, `treemap`,
`wordCloud` — or a raw `option` into an ECharts option. `ECHART_PRESET_NAMES`, `EChartPreset`
and `isEChartPreset` expose the names; `sanitizeEChartOption` cleans raw options;
`ECHART_COLOR_CHAINS`, `EChartThemeColors`, `resolveEChartThemeColors`,
`buildEChartThemeDefaults` and `withEChartThemeDefaults` resolve the app palette and merge it
under authored values; `EChartsApi`, `EChartsInstance` and `resolveEChartRuntime` type and
resolve a lazily loaded engine. See [`components/echarts/chart/README.md`](components/echarts/chart/README.md).


## Chart lifecycle and accessibility

Rendering runs outside Angular's zone, resizes with its container, and disposes
the ECharts instance and resize observer on destroy. The canvas is a named image;
the mapped data table is its screen-reader alternative and is not in the tab
order. Configuration fields retain their translated labels and native form
behavior.

## License

ECharts is Apache-2.0 and `@cortex-js/compute-engine` is MIT. Both are external
peers and are not vendored. Their notices remain with their own packages.
