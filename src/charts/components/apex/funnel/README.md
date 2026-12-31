# Apex funnel chart (`ngx-decaf-apex-funnel-chart`)

`DcfApexFunnelChartComponent` renders a funnel chart with ApexCharts. It extends
`DcfApexChartComponent` and pins the `funnel` family, inheriting the base template, stylesheet, theme,
configuration form, dataset loading and accessible data table.

## Consumer API

Shared bindings of the Apex base (`config`, `dataset`, `datasetQuery`, `data`, `colors`, `height`,
`configChangedEvent`, `chartErrorEvent`) live in
[`../apex-chart/README.md`](../apex-chart/README.md). Family configuration (`ApexFunnelChartConfig`):

| Field | Default | Purpose |
| --- | --- | --- |
| `title` | `''` | Optional chart title. |
| `nameField` | `'name'` | Stage name field. |
| `valueField` | `'value'` | Stage value field. |
| `tooltip` | `true` | Render the tooltip. |

```html
<ngx-decaf-apex-funnel-chart
  operation="READ"
  [data]="rows"
  [config]="{ nameField: 'name', valueField: 'value' }"
  [height]="360"
  (chartErrorEvent)="onChartError($event)"
/>
```

## Behavior contracts

- One stage per row, drawn in row order and never sorted; the name and value appear inside the stage.
- Funnel has no legend (`type: 'bar'` with `plotOptions.bar.isFunnel`, the form ApexCharts reduces its
  funnel alias to).
- Marks fill at 30% opacity so the text colour from `apexcharts.scss` stays readable.
- `data` is a writable `model()`; `CREATE`/`UPDATE` render the decorated configuration form above the chart.

## Accessibility

The wrapper is `role="figure"` with the title or translated family name, links a visually hidden data
table through `aria-details`, and leaves ApexCharts' accessibility layer enabled with translated
labels. See the base README for the full contract.

## Tests

`apex-new-families.spec.ts` (funnel options, row order, rendering, table, empty/error states, dark
palette, axe) and `apex-families.spec.ts` (every wrapper renders its family).
