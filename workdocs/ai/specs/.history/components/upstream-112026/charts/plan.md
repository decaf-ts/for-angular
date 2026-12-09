# Charts

**Approved**: 2026-11-12 - user: "quando for entregando você vai mandando o proximo enquanto revisa"; answer to the charts question: "Tabela de dados oculta (Recomendado)"; series answers the same day: "Corrige e lista (Recomendado)"; direction: "muita atenção a requisitos de acessibilidade"

## Problem

`@decaf-ts/for-angular/charts` still ships the five upstream chart components (`BaseChartComponent` `ngx-decaf-chart` and the wrappers `LineChartComponent`, `BarChartComponent`, `PieChartComponent`, `ScatterChartComponent`) in one flat `components/charts/` folder: decorator inputs/outputs (`@Input`, `@Output`, `@ViewChild`, `EventEmitter`) and `ngOnChanges`, an SCSS with no Tailwind theme, no `theme.ts`, no component README, an English literal accessible label, a canvas with `role="img"` and no text alternative for the data, colours that ignore the app palette, seven Jest-era specs excluded from `ng test`, and no story. They do not follow the repository component contract. (`DcfCurveEditorComponent` in the same entry is already ours and is not touched.)

When this ships, the charts are `DcfChartComponent`, `DcfLineChartComponent`, `DcfBarChartComponent`, `DcfPieChartComponent` and `DcfScatterChartComponent` (selectors unchanged) under the contract, in one component folder, with a translated accessible label, a screen-reader data table, palette-aware colours, their upstream tests running under Vitest and a story set.

Upstream contract (read from `src/charts/components/charts/*` at 178cd02): the base extends the form directive (`DcfFormDirective`) and renders ECharts into a canvas; inputs `config` (plain object or decorated model), `dataset` (`VirtualDataset` source or narrowed view), `datasetQuery`, `data` (wins over `dataset`), `height` (320); outputs `configChanged`, `chartError`; READ shows the chart only, CREATE/UPDATE also render the decorated configuration model through `ngx-decaf-renderer`; a submitted configuration is merged, emitted through `configChanged` and the submit event, and re-rendered; other events bubble through `listenEvent`; a stale data load is discarded; the chart resizes with its container and is disposed on destroy; the wrappers only pin the chart type; public helpers and types of `chart.types.ts`, `chart-config.models.ts`, `chart-options.ts`, `virtual-dataset.ts`.

## Shape

Reuses `DcfFormDirective`, `DcfRendererComponent`, `NgxMediaService`, the translate pipe, `echarts` (already a dependency) and `getStoryMeta`. The pure option, model and dataset rules stay in their helper modules and are proven by their own specs.

1. `chart` (exists) moves to `src/charts/components/chart/`: `chart.component.{ts,html,scss,spec.ts}`, the four wrappers `line-chart.component.ts`, `bar-chart.component.ts`, `pie-chart.component.ts`, `scatter-chart.component.ts` (child components of the same folder, sharing the base template), `chart-wrappers.spec.ts`, `theme.ts` (theme plus the types of `chart.types.ts`), `chart-config.models.ts`, `chart-options.ts`, `virtual-dataset.ts` with their specs, `README.md`
2. `public-api` (exists) exports the five components, the theme and types and the helper modules; the curve-editor exports stay as they are
3. `stories` (new) `src/stories/chart.stories.ts`
4. `test config` (exists) `angular.json` and `tsconfig.spec.json` stop excluding `src/charts/components/charts/**/*.spec.ts`
5. i18n catalogs (exist) get the `component.chart.*` keys in `en` and `pt`

```mermaid
flowchart LR
  A[chart] -->|2 exports| B[public-api]
  A -->|3 rendered by| C[stories]
  D[test config] -->|4 runs| A
  E[i18n catalogs] -->|5 keys| A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | classes renamed to `Dcf*` (AD-007, selectors already ours); signals API replaces decorators and `ngOnChanges`; the accessible label is translated (AD-005); a visually hidden data table is added (AD-013); chart colours follow the app palette (AD-010) |
| stored data | none |
| readers | none in the repo outside `src/charts` and its stories |

Data: none - no stored entity is touched.

## Surface

None - nothing consumed outside beyond the package exports named in criterion 1

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Public rename without alias | `import { DcfBarChartComponent } from '@decaf-ts/for-angular/charts'` | alias export of `BarChartComponent`: rejected by AD-007 |
| `config` as a model | `readonly config = model<ChartConfigInput>()` (the component writes the applied configuration back, `(configChange)` exists beside the upstream `configChanged`) | a plain `input`: the upstream component assigns `config` when a form is submitted |
| Screen-reader data table | a visually hidden `<table>` after the canvas, captioned by the chart label, one row per data row and one column per mapped field, referenced by the canvas through `aria-details` | label only: rejected by AD-013 |
| Types merged into `theme.ts` | `import type { ChartConfig } from '@decaf-ts/for-angular/charts'` (names unchanged) | a separate `chart.types.ts`: the component contract puts component-specific types in `theme.ts` |

- Nothing else in this change is hard to reverse

## Criteria

### S1: structure and contract (P1)

**Acceptance Criteria**

1. The system SHALL export `DcfChartComponent` (`ngx-decaf-chart`), `DcfLineChartComponent` (`ngx-decaf-line-chart`), `DcfBarChartComponent` (`ngx-decaf-bar-chart`), `DcfPieChartComponent` (`ngx-decaf-pie-chart`), `DcfScatterChartComponent` (`ngx-decaf-scatter-chart`), each with `@Dynamic()` and OnPush, `chartTheme`, `IChartTheme`, and every upstream public name of `chart.types.ts`, `chart-config.models.ts`, `chart-options.ts` and `virtual-dataset.ts` from `src/charts/public-api.ts`; no `BaseChartComponent`, `LineChartComponent`, `BarChartComponent`, `PieChartComponent` or `ScatterChartComponent` class SHALL remain; the curve-editor exports SHALL be unchanged.
2. The folder `src/charts/components/chart/` SHALL contain exactly `README.md`, `bar-chart.component.ts`, `chart-config.models.spec.ts`, `chart-config.models.ts`, `chart-options.spec.ts`, `chart-options.ts`, `chart-wrappers.spec.ts`, `chart.component.html`, `.scss`, `.spec.ts`, `.ts`, `line-chart.component.ts`, `pie-chart.component.ts`, `scatter-chart.component.ts`, `theme.ts`, `virtual-dataset.spec.ts` and `virtual-dataset.ts`; `src/charts/components/charts/` SHALL NOT exist; the components SHALL use `templateUrl`/`styleUrl`, no `host:` metadata, no decorator-style inputs/outputs, no `ngOnChanges`, `imports: [CommonModule, ...]`.
3. The base SHALL expose `config` (model), `dataset`, `datasetQuery`, `data`, `height` and the outputs `configChanged` and `chartError` as signals with the upstream names, keep extending `DcfFormDirective` (which supplies the `IDecafComponent` members) and apply the theme root class and the caller `className` on its root element.
4. Imports from the root lib SHALL use `@decaf-ts/for-angular`.

### S2: behaviour preserved from upstream (P1)

**Acceptance Criteria**

5. Every test of the seven upstream specs SHALL run under `ng test app` as Vitest with the same test names (the describe `BaseChartComponent` becomes `DcfChartComponent`), none dropped or weakened, and the exclusion SHALL be removed from `angular.json` and `tsconfig.spec.json`.
6. WHEN `data` is set THEN it SHALL be rendered and `dataset` ignored; WHEN only `dataset` is set THEN a source SHALL be sub-queried with `datasetQuery` and a view executed as it is; WHEN `data`, `dataset`, `datasetQuery` or `config` change after init THEN the chart SHALL load or render again; IF a load fails THEN `chartError` SHALL emit; IF a newer load started THEN the stale result SHALL be discarded.
7. WHILE the operation is READ the chart SHALL render without the configuration form; WHILE it is CREATE or UPDATE the decorated configuration model SHALL render; WHEN the form is submitted THEN the configuration SHALL be merged, written to `config`, emitted through `configChanged` and the submit event, and re-rendered; other events SHALL bubble through `listenEvent`.
8. WHEN the component is destroyed THEN the ECharts instance SHALL be disposed and the resize observer disconnected; each wrapper SHALL render its own chart type.

### S3: our contracts (P1)

**Acceptance Criteria**

9. The canvas accessible label SHALL be the configuration title when set, else the translated `component.chart.aria_label` with the translated chart type name as parameter (AD-005); the keys SHALL exist in `en.json` and `pt.json` with identical key sets.
10. WHEN rows are rendered THEN a visually hidden table SHALL follow the canvas, captioned by the chart label, with one column header per mapped field of the configuration and one row per data row up to the first 200 (the caption states the total when truncated, AD-017), updated when data or configuration change, referenced by the canvas through `aria-details`, and absent from the tab order; WHEN there is no row THEN a translated empty text SHALL replace the table (AD-013).
11. WHILE the app palette is dark and `enableDarkMode` is true the host SHALL carry the dark palette class and the chart SHALL be rendered again with text, axis and split-line colours taken from the palette tokens so that text keeps a 4.5:1 and graphics a 3:1 contrast; WHILE `enableDarkMode` is false the palette SHALL be ignored (AD-010).
12. The `theme.ts` contract SHALL be proven through the DOM: every slot of `chartTheme` renders with its tokens (root, form, canvas, table wrapper, empty text) for the base and for one wrapper; signal inputs SHALL be proven with `isSignal`.
13. The accessibility contract SHALL be proven against the rendered DOM (AD-010): the canvas has `role="img"` and a non-empty accessible name; `aria-details` resolves to the table; the table has a caption and column headers with `scope="col"`; no id dangles; the configuration form keeps its own labels; ECharts animation is disabled under `prefers-reduced-motion`.

### S4: stories, docs and gates (P1)

**Acceptance Criteria**

14. `src/stories/chart.stories.ts` SHALL exist, built with `getStoryMeta`, importing from `@decaf-ts/for-angular/charts`, title `Components/Chart`, with `Default` (line chart driven by Controls), `Bar`, `StackedBar`, `HorizontalBar`, `Pie`, `Scatter`, `Editing` (configuration form with `configChanged` wired), `VirtualDatasetSource`, `EmptyData`, `CallerClasses` and a closing `DarkMode`; every output wired with `fn()`.
15. `src/charts/components/chart/README.md` SHALL document the five components (80-160 lines, English) including the data table, the palette behaviour and the dataset contract; `src/charts/README.md` SHALL use the new names and paths.
16. The gates of the series README SHALL pass and `dist/lib` SHALL expose `./charts` with `DcfChartComponent` and `DcfCurveEditorComponent` while the root fesm contains neither.

### S5: owner decisions after the first build

17. The 200-row cap SHALL carry a `TODO(AD-017)` comment at the constant that defines it, saying the cap must be checked with a screen reader in the browser in the second round before it is final (AD-017).
18. The components SHALL render lib components for every control and state (series README rule 16, AD-015); the visible empty-data state (if any) SHALL be `ngx-decaf-empty-state`; no native `<button>`, `<select>`, `<input>` or hand-made spinner SHALL remain.

### S6: findings of the verification round

19. In dark mode every series colour SHALL keep at least 3:1 against the background AND adjacent series SHALL be distinguishable from each other (at least 3:1 between neighbours or a distinct line/symbol style), and split lines SHALL be a subdued grid colour, never the text colour.
20. WHILE forced colors are active every series SHALL be distinguishable without colour (distinct line dash and symbol per series).
21. The legend SHALL keep the upstream click to show and hide a series (AD-018).
22. WHILE the first load is pending the status SHALL announce loading, never "no data"; the status live region SHALL exist before its text changes so the change is announced; the empty state SHALL say no data only after a load returned no row.
23. The visible empty-data state SHALL be `ngx-decaf-empty-state` (rule 16); the visually hidden status text stays as the announcer.
24. The tests SHALL prove the palette path with a stylesheet that defines the tokens (including an `oklch()` value converted for ECharts), reduced motion in both directions (animation on without the preference), and every translated configuration label and placeholder.
25. A numeric `height` SHALL be applied as pixels (the default 320 renders `height: 320px`), as the JSDoc says.

## Out of scope

| Excluded | Why |
| --- | --- |
| `curve-editor` | already rebuilt (merge group 1) |
| new chart families or ECharts features | not in upstream |
| lazy loading of `echarts` | upstream imports it statically inside this secondary entry; changing the load path is a separate decision (appended to pendings) |
| other entries | one spec per entry |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| One folder for five components | the four wrappers are 28-line children that share the base template, so they live in the base folder and README (series README rule 1) | a folder with its own template, theme and spec per wrapper would duplicate the base | y |
| Component naming | the base is `DcfChartComponent` in `chart.component.ts` (upstream `BaseChartComponent` in `base-chart.component.ts`) | the selector is `ngx-decaf-chart` | y |
| Table size | the hidden table renders at most the first 200 rows and states the total in its caption when truncated; a `TODO(AD-017)` at the cap asks for a screen-reader check in the browser before the cap is final | a screen-reader table of thousands of rows is unusable and slow | y - AD-017 |
| Palette colours | read from the existing `--dcf-*` CSS tokens at render time; no new token is added | styling skill: reuse tokens | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| classes `BaseChartComponent`, `LineChartComponent`, `BarChartComponent`, `PieChartComponent`, `ScatterChartComponent` | `DcfChartComponent`, `DcfLineChartComponent`, `DcfBarChartComponent`, `DcfPieChartComponent`, `DcfScatterChartComponent` | y - AD-007 |
| accessible label falls back to the English `"<type> chart"` | translated label with the translated type name | y - AD-005 |
| canvas only | canvas plus a visually hidden data table | y - AD-013 |
| chart colours ignore the app palette | text, axes and split lines follow the palette | y - AD-010 |
| upstream output names | unchanged; `configChange` is added by the `config` model | y - AD-008 |
| legend click shows/hides a series (pointer only) | kept as upstream, no keyboard alternative | y - AD-018 (accepted a11y difference) |

## Sources

- upstream `for-angular` `src/charts/components/charts` as merged (five components, four helper modules, seven Jest specs) - binding - behaviour to preserve
- `workdocs/ai/specs/components/upstream-112026/README.md` - binding - common contract
- `workdocs/ai/specs/STATE.md` AD-005, AD-007, AD-008, AD-010, AD-013
