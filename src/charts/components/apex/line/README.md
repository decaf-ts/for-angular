# Apex line chart (`ngx-decaf-apex-line-chart`)

`DcfApexLineChartComponent` renders a line chart with ApexCharts. It extends `DcfApexChartComponent`
and pins the `line` family, inheriting the base template, stylesheet, theme, configuration form,
dataset loading and accessible data table.

## Consumer API

Shared bindings of the Apex base (`config`, `dataset`, `datasetQuery`, `data`, `colors`, `height`,
`configChangedEvent`, `chartErrorEvent`) live in
[`../apex-chart/README.md`](../apex-chart/README.md). Family configuration (`LineChartConfig`):

| Field | Default | Purpose |
| --- | --- | --- |
| `title` | `''` | Optional chart title. |
| `xField` | `'x'` | Category axis field. |
| `yField` | `'y'` | Value axis field. |
| `seriesField` | `''` | Rows split into one series per distinct value. |
| `smooth` | `false` | Smooth curve instead of straight segments. |
| `area` | `true` | Fill below the line with the gradient (Apex default differs from ECharts). |
| `legend` / `tooltip` | `true` / `true` | Render the legend / tooltip; `legend: false` hides it. |

```html
<ngx-decaf-apex-line-chart
  operation="READ"
  [data]="rows"
  [config]="{ xField: 'month', yField: 'value', seriesField: 'kind', smooth: true }"
  [height]="360"
  (chartErrorEvent)="onChartError($event)"
/>
```

## Behavior contracts

- Drawn as an area chart (`chart.type: 'area'`): a solid 2px line over a vertical gradient, no
  markers, no vertical grid; `area: false` keeps a plain solid line with no fill.
- `data` is a writable `model()`; `colors` replaces the token palette.
- `CREATE`/`UPDATE` render the decorated configuration form above the chart; `READ` hides it.

## Accessibility

The wrapper is `role="figure"` with the title or translated family name, links a visually hidden data
table through `aria-details`, and leaves ApexCharts' accessibility layer enabled with translated
labels. See the base README for the full contract.

## Tests

`apex-line-chart.component.spec.ts` (family, inherited slots, models, registries and the x-axis
categories of a `data` write), `apex-families.spec.ts` and `apex-options.spec.ts` (line option
mapping, area default and legend rules).
