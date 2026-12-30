# Apex radial chart (`ngx-decaf-apex-radial-chart`)

`DcfApexRadialChartComponent` renders an ApexCharts `radialBar` chart. It extends
`DcfApexChartComponent` and pins the `radial` family, inheriting the base template, stylesheet, theme,
configuration form, dataset loading and accessible data table.

## Consumer API

Shared bindings of the Apex base (`config`, `dataset`, `datasetQuery`, `data`, `colors`, `height`,
`configChangedEvent`, `chartErrorEvent`) live in
[`../apex-chart/README.md`](../apex-chart/README.md). Family configuration (`ApexRadialChartConfig`):

| Field | Default | Purpose |
| --- | --- | --- |
| `title` | `''` | Optional chart title. |
| `nameField` | `'name'` | Ring label field. |
| `valueField` | `'value'` | Ring value field, as a percentage (0-100). |
| `semi` | `false` | Draw half-circle gauges instead of full rings. |
| `legend` | `false` | Render the legend (`true` opts in). |
| `tooltip` | `true` | Render the tooltip. |

```html
<ngx-decaf-apex-radial-chart
  operation="READ"
  [data]="rows"
  [config]="{ nameField: 'name', valueField: 'value', semi: true }"
  [height]="360"
  (chartErrorEvent)="onChartError($event)"
/>
```

## Behavior contracts

- One ring or half gauge per row; ring values are passed as percentages and formatted with `%`.
- With more than one row the chart draws a total in the center; `semi` makes the display value use the
  documented 40px exception.
- `data` is a writable `model()`; `colors` replaces the palette.
- `CREATE`/`UPDATE` render the decorated configuration form above the chart; `READ` hides it.

## Accessibility

The wrapper is `role="figure"` with the title or translated family name, links a visually hidden data
table through `aria-details`, and leaves ApexCharts' accessibility layer enabled with translated
labels. See the base README for the full contract.

## Tests

`apex-radial-chart.component.spec.ts` (radialBar type, inherited slots, models, registries and ring
labels of a `data` write), `apex-families.spec.ts` and `apex-options.spec.ts` (radial option mapping,
`legend` opt-in and the semi gauge).
