# Apex heatmap chart (`ngx-decaf-apex-heatmap-chart`)

`DcfApexHeatmapChartComponent` renders a heatmap with ApexCharts. It extends
`DcfApexChartComponent` and pins the `heatmap` family, inheriting the base template, stylesheet, theme,
configuration form, dataset loading and accessible data table.

## Consumer API

Shared bindings of the Apex base (`config`, `dataset`, `datasetQuery`, `data`, `colors`, `height`,
`configChangedEvent`, `chartErrorEvent`) live in
[`../apex-chart/README.md`](../apex-chart/README.md). Family configuration (`ApexHeatmapChartConfig`,
the shared cartesian fields):

| Field | Default | Purpose |
| --- | --- | --- |
| `title` | `''` | Optional chart title. |
| `xField` | `'x'` | Column field. |
| `seriesField` | `''` | Row field (one series per distinct value). |
| `yField` | `'y'` | Value field that shades each cell. |
| `legend` / `tooltip` | `true` / `true` | Render the value-scale legend / tooltip. |

```html
<ngx-decaf-apex-heatmap-chart
  operation="READ"
  [data]="rows"
  [config]="{ xField: 'month', seriesField: 'kind', yField: 'value' }"
  [height]="360"
  (chartErrorEvent)="onChartError($event)"
/>
```

## Behavior contracts

- One hue; the shade is the value. A missing cell takes the shade of zero.
- `legend` draws the value scale.
- `data` is a writable `model()`; `colors` replaces the palette.
- `CREATE`/`UPDATE` render the decorated configuration form above the chart; `READ` hides it.

## Accessibility

The wrapper is `role="figure"` with the title or translated family name, links a visually hidden data
table through `aria-details`, and leaves ApexCharts' accessibility layer enabled with translated
labels. See the base README for the full contract.

## Tests

`apex-new-families.spec.ts` (heatmap options, missing cells, legend flag, rendering, table,
empty/error states, dark palette, axe) and `apex-families.spec.ts` (every wrapper renders its family).
