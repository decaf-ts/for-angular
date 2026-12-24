# Apex scatter chart (`ngx-decaf-apex-scatter-chart`)

`DcfApexScatterChartComponent` renders a scatter chart with ApexCharts. It extends
`DcfApexChartComponent` and pins the `scatter` family, inheriting the base template, stylesheet, theme,
configuration form, dataset loading and accessible data table.

## Consumer API

Shared bindings of the Apex base (`config`, `dataset`, `datasetQuery`, `data`, `colors`, `height`,
`configChangedEvent`, `chartErrorEvent`) live in
[`../apex-chart/README.md`](../apex-chart/README.md). Family configuration (`ScatterChartConfig`,
shared with the ECharts scatter chart):

| Field | Default | Purpose |
| --- | --- | --- |
| `title` | `''` | Optional chart title. |
| `xField` | `'x'` | Horizontal field. |
| `yField` | `'y'` | Vertical field. |
| `seriesField` | `''` | Rows split into one series per distinct value. |
| `symbolSize` | `10` | Marker diameter in pixels. |
| `legend` / `tooltip` | `true` / `true` | Render the legend / tooltip. |

```html
<ngx-decaf-apex-scatter-chart
  operation="READ"
  [data]="rows"
  [config]="{ xField: 'minutes', yField: 'pages', seriesField: 'device', symbolSize: 12 }"
  [height]="360"
  (chartErrorEvent)="onChartError($event)"
/>
```

## Behavior contracts

- The x axis is numeric when every x value is a number; otherwise each distinct value takes one
  position in row order, so repeated values keep all their points. Switching between the two
  rebuilds the chart instance because `updateOptions` would keep the category bounds.
- A row without a numeric `y` draws no point; series differ by color and marker shape.
- `data` is a writable `model()`; `CREATE`/`UPDATE` render the decorated configuration form above the chart.

## Accessibility

The wrapper is `role="figure"` with the title or translated family name, links a visually hidden data
table through `aria-details`, and leaves ApexCharts' accessibility layer enabled with translated
labels. See the base README for the full contract.

## Tests

`apex-new-families.spec.ts` (scatter options, rendering, table, empty/error states, dark palette,
axe and the axis rebuild) and `apex-families.spec.ts` (every wrapper renders its family).
