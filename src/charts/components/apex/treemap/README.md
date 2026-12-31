# Apex treemap chart (`ngx-decaf-apex-treemap-chart`)

`DcfApexTreemapChartComponent` renders a treemap with ApexCharts. It extends `DcfApexChartComponent`
and pins the `treemap` family, inheriting the base template, stylesheet, theme, configuration form,
dataset loading and accessible data table.

## Consumer API

Shared bindings of the Apex base (`config`, `dataset`, `datasetQuery`, `data`, `colors`, `height`,
`configChangedEvent`, `chartErrorEvent`) live in
[`../apex-chart/README.md`](../apex-chart/README.md). Family configuration (`ApexTreemapChartConfig`):

| Field | Default | Purpose |
| --- | --- | --- |
| `title` | `''` | Optional chart title. |
| `nameField` | `'name'` | Tile label field. |
| `valueField` | `'value'` | Tile value field that sizes the tile. |
| `tooltip` | `true` | Render the tooltip. |

```html
<ngx-decaf-apex-treemap-chart
  operation="READ"
  [data]="rows"
  [config]="{ nameField: 'name', valueField: 'value' }"
  [height]="360"
  (chartErrorEvent)="onChartError($event)"
/>
```

## Behavior contracts

- One tile per row, named inside; tile colours cycle through the palette.
- Treemap has no legend.
- Marks fill at 30% opacity so the text colour from `apexcharts.scss` stays readable.
- `data` is a writable `model()`; `CREATE`/`UPDATE` render the decorated configuration form above the chart.

## Accessibility

The wrapper is `role="figure"` with the title or translated family name, links a visually hidden data
table through `aria-details`, and leaves ApexCharts' accessibility layer enabled with translated
labels. See the base README for the full contract.

## Tests

`apex-new-families.spec.ts` (treemap options, tiles, rendering, table, empty/error states, dark
palette, axe) and `apex-families.spec.ts` (every wrapper renders its family).
