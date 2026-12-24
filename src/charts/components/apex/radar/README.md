# Apex radar chart (`ngx-decaf-apex-radar-chart`)

`DcfApexRadarChartComponent` renders a radar chart with ApexCharts. It extends
`DcfApexChartComponent` and pins the `radar` family, inheriting the base template, stylesheet, theme,
configuration form, dataset loading and accessible data table.

## Consumer API

Shared bindings of the Apex base (`config`, `dataset`, `datasetQuery`, `data`, `colors`, `height`,
`configChangedEvent`, `chartErrorEvent`) live in
[`../apex-chart/README.md`](../apex-chart/README.md). Family configuration (`ApexRadarChartConfig`):

| Field | Default | Purpose |
| --- | --- | --- |
| `title` | `''` | Optional chart title. |
| `xField` | `'x'` | Field naming the radar axes (spokes). |
| `yField` | `'y'` | Value field. |
| `seriesField` | `''` | Rows split into one polygon per distinct value. |
| `filled` | `true` | Fill the polygon of every series. |
| `legend` / `tooltip` | `true` / `true` | Render the legend / tooltip. |

```html
<ngx-decaf-apex-radar-chart
  operation="READ"
  [data]="rows"
  [config]="{ xField: 'month', yField: 'value', seriesField: 'kind', filled: false }"
  [height]="360"
  (chartErrorEvent)="onChartError($event)"
/>
```

## Behavior contracts

- One polygon per series over the shared axes; `xField` names the spokes and `yField` the value.
- `data` is a writable `model()`; `colors` replaces the palette.
- `CREATE`/`UPDATE` render the decorated configuration form above the chart; `READ` hides it.

## Accessibility

The wrapper is `role="figure"` with the title or translated family name, links a visually hidden data
table through `aria-details`, and leaves ApexCharts' accessibility layer enabled with translated
labels. See the base README for the full contract.

## Tests

`apex-radar-chart.component.spec.ts` (radar type, inherited slots, models, registries and spoke
labels of a `data` write), `apex-families.spec.ts` and `apex-options.spec.ts` (radar option mapping).
