# Apex bar chart (`ngx-decaf-apex-bar-chart`)

`DcfApexBarChartComponent` renders a bar chart with ApexCharts. It extends `DcfApexChartComponent` and
pins the `bar` family, inheriting the base template, stylesheet, theme, configuration form, dataset
loading and accessible data table. The look follows the TailAdmin Angular demo (the colors are the
design tokens).

## Consumer API

Shared bindings of the Apex base (`config`, `dataset`, `datasetQuery`, `data`, `colors`, `height`,
`configChangedEvent`, `chartErrorEvent`) live in
[`../apex-chart/README.md`](../apex-chart/README.md). Family configuration (`BarChartConfig`):

| Field | Default | Purpose |
| --- | --- | --- |
| `title` | `''` | Optional chart title. |
| `xField` | `'x'` | Category axis field. |
| `yField` | `'y'` | Value axis field. |
| `seriesField` | `''` | Rows split into one series per distinct value. |
| `stack` | `false` | Stack series on top of each other. |
| `horizontal` | `false` | Swap the category and value axes. |
| `legend` / `tooltip` | `true` | Render the legend / tooltip. |

```html
<ngx-decaf-apex-bar-chart
  operation="READ"
  [data]="rows"
  [config]="{ xField: 'x', yField: 'y', seriesField: 'kind', stack: true }"
  [height]="360"
  (chartErrorEvent)="onChartError($event)"
/>
```

## Behavior contracts

- Columns are rounded at both ends; a single series hides the legend, several series show it top-left.
- `data` is a writable `model()` and takes precedence over `dataset`; `colors` replaces the token palette.
- X-axis labels follow the container width (rotated below 480px, horizontal from there); horizontal
  bars carry categories on the y-axis and send no x-axis label settings.
- `CREATE`/`UPDATE` render the decorated configuration form above the chart; `READ` hides it.

## Accessibility

The wrapper is `role="figure"` with the title or translated family name, links a visually hidden data
table through `aria-details`, and leaves ApexCharts' accessibility layer enabled with translated
labels. See the base README for the full contract.

## Tests

`apex-bar-chart.component.spec.ts` (inherited slots, family, models and registries),
`apex-families.spec.ts` (every wrapper renders its family) and `apex-options.spec.ts` (bar option
mapping including label rotation, stacking and legend rules).
