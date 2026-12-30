# Apex pie chart (`ngx-decaf-apex-pie-chart`)

`DcfApexPieChartComponent` renders a pie or donut chart with ApexCharts. It extends
`DcfApexChartComponent` and pins the `pie` family, inheriting the base template, stylesheet, theme,
configuration form, dataset loading and accessible data table.

## Consumer API

Shared bindings of the Apex base (`config`, `dataset`, `datasetQuery`, `data`, `colors`, `height`,
`configChangedEvent`, `chartErrorEvent`) live in
[`../apex-chart/README.md`](../apex-chart/README.md). Family configuration (`ApexPieChartConfig`):

| Field | Default | Purpose |
| --- | --- | --- |
| `title` | `''` | Optional chart title. |
| `nameField` | `'name'` | Slice label field. |
| `valueField` | `'value'` | Slice value field. |
| `donut` | `true` | Draw a donut with the total in the hole; `false` draws a plain pie. |
| `legend` / `tooltip` | `true` / `true` | Render the legend / tooltip. |

`radius` is an ECharts-only field and is ignored by this family.

```html
<ngx-decaf-apex-pie-chart
  operation="READ"
  [data]="rows"
  [config]="{ nameField: 'name', valueField: 'value', donut: false }"
  [height]="360"
  (chartErrorEvent)="onChartError($event)"
/>
```

## Behavior contracts

- The donut hole is 65% of the outer diameter and the total is formatted with one decimal for a
  fractional thousand (such as `12.5K`).
- Slices cycle through the palette; a set `colors` replaces it.
- `data` is a writable `model()`; `CREATE`/`UPDATE` render the decorated configuration form above the chart.

## Accessibility

The wrapper is `role="figure"` with the title or translated family name, links a visually hidden data
table through `aria-details`, and leaves ApexCharts' accessibility layer enabled with translated
labels. See the base README for the full contract.

## Tests

`apex-pie-chart.component.spec.ts` (donut type, inherited slots, models, registries and slice labels
of a `data` write), `apex-families.spec.ts` and `apex-options.spec.ts` (pie option mapping and the
65% hole).
