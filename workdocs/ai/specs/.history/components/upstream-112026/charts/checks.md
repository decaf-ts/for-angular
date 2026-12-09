# Charts checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/charts/components/chart/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/charts/plan.md`

26 checks in 6 slices · 4 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - The five components, the theme, the types and the helper modules are exported under the new names; no upstream class remains; curve-editor exports unchanged (AC 1)
Proof: `C=src/charts/components/chart && P=src/charts/public-api.ts && for s in "chart:DcfChartComponent:ngx-decaf-chart" "line-chart:DcfLineChartComponent:ngx-decaf-line-chart" "bar-chart:DcfBarChartComponent:ngx-decaf-bar-chart" "pie-chart:DcfPieChartComponent:ngx-decaf-pie-chart" "scatter-chart:DcfScatterChartComponent:ngx-decaf-scatter-chart"; do f=${s%%:*}; r=${s#*:}; n=${r%%:*}; sel=${r#*:}; F=$C/$f.component.ts; grep -q "export class $n\b" $F && grep -q "selector: '$sel'" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q "chart/$f.component'" $P || { echo "bad $s"; exit 1; }; done && for m in theme chart-config.models chart-options virtual-dataset; do grep -q "chart/$m'" $P || { echo "not exported $m"; exit 1; }; done && grep -q 'export const chartTheme' $C/theme.ts && grep -q 'export interface IChartTheme' $C/theme.ts && for n in ChartType ChartRow ChartConfig ChartConfigInput; do grep -qE "export type $n\b" $C/theme.ts || { echo "missing $n"; exit 1; }; done && for n in CartesianChartConfig LineChartConfig BarChartConfig ScatterChartConfig PieChartConfig ChartDatasetSource; do grep -qE "export interface $n\b" $C/theme.ts || { echo "missing $n"; exit 1; }; done && grep -q 'export const CHART_TYPES' $C/theme.ts && for e in curve-editor.component curve-interpolation; do grep -q "curve-editor/$e'" $P || { echo "curve export $e"; exit 1; }; done && ! grep -rnE "\b(BaseChartComponent|LineChartComponent|BarChartComponent|PieChartComponent|ScatterChartComponent)\b" src/charts src/stories | grep -vE "Dcf(Line|Bar|Pie|Scatter)?ChartComponent"`

**C2** - The folder holds exactly the seventeen files; the old folder is gone; templateUrl/styleUrl, no `host:`, no decorator inputs/outputs, no `ngOnChanges`, `CommonModule` imported (AC 2)
Proof: `C=src/charts/components/chart && test ! -e src/charts/components/charts && test "$(ls $C | LC_ALL=C sort | tr '\n' ' ')" = "README.md bar-chart.component.ts chart-config.models.spec.ts chart-config.models.ts chart-options.spec.ts chart-options.ts chart-wrappers.spec.ts chart.component.html chart.component.scss chart.component.spec.ts chart.component.ts line-chart.component.ts pie-chart.component.ts scatter-chart.component.ts theme.ts virtual-dataset.spec.ts virtual-dataset.ts " && for f in chart line-chart bar-chart pie-chart scatter-chart; do F=$C/$f.component.ts; grep -q "templateUrl: './chart.component.html'" $F && grep -q "styleUrl: './chart.component.scss'" $F && grep -q 'CommonModule' $F && ! grep -nE "^\s*host:|@Input|@Output|@ViewChild|EventEmitter|ngOnChanges" $F || { echo "bad contract $f"; exit 1; }; done`

**C3** - Inputs and outputs are signals with the upstream names, `config` is a model, the base extends `DcfFormDirective`, root carries the theme class and `className` (AC 3)
Proof: run unit | ✓ DcfChartComponent > exposes config as a model and dataset, datasetQuery, data, height, configChanged and chartError as signals
Proof: run unit | ✓ DcfChartComponent > extends DcfFormDirective and joins the theme root classes with the caller className

**C4** - Root imports use the package path (AC 4)
Proof: `! grep -rnE "from '(\.\./)+(lib|shared|services|engine|pipes|directives)" src/charts && grep -q "from '@decaf-ts/for-angular'" src/charts/components/chart/chart.component.ts`

### S2 - behaviour preserved from upstream

**C5** - The upstream specs run as Vitest under the same names, none dropped; exclusion removed (AC 5)
Proof: run unit | ✓ DcfChartComponent > creates the ECharts instance and renders the dataset
Proof: run unit | ✓ DcfChartComponent > sub-queries a VirtualDataset source with datasetQuery (F-2)
Proof: run unit | ✓ DcfChartComponent > executes an already narrowed view without applying datasetQuery
Proof: run unit | ✓ DcfChartComponent > exposes the effective configuration and an accessible label
Proof: run unit | ✓ DcfChartComponent > is read-only for READ and editing for CREATE/UPDATE
Proof: run unit | ✓ DcfChartComponent > renders the decorated configuration model
Proof: run unit | ✓ DcfChartComponent > applies a submitted configuration and emits the change
Proof: run unit | ✓ DcfChartComponent > forwards non-submit events through listenEvent
Proof: run unit | ✓ DcfChartComponent > disposes the chart on destroy
Proof: run unit | ✓ chart config models > maps each chart family to its decorated model
Proof: run unit | ✓ chart config models > toPlainChartConfig > drops __proto__ and constructor keys
Proof: run unit | ✓ chart-options > buildChartOption > builds a bar chart and supports stacking and horizontal axes
Proof: run unit | ✓ chart-options > buildChartOption > builds a scatter chart with paired coordinates
Proof: run unit | ✓ virtual-dataset > mergeVirtualDatasetQuery > intersects projections so a sub-query can only narrow the select
Proof: run unit | ✓ virtual-dataset > applyVirtualDatasetQueryOptions > rejects a disallowed clause by default
Proof: run unit | ✓ virtual-dataset > VirtualDataset > passes the merged query to the loader
Proof: `C=src/charts/components/chart && ! grep -rn 'jest\.' $C && test "$(grep -cE '^\s*it\(' $C/chart.component.spec.ts)" -ge 9 && test "$(grep -cE '^\s*it\(' $C/chart-config.models.spec.ts)" -ge 10 && test "$(grep -cE '^\s*it\(' $C/chart-options.spec.ts)" -ge 8 && test "$(grep -cE '^\s*it\(' $C/virtual-dataset.spec.ts)" -ge 15 && ! grep -n 'src/charts' angular.json tsconfig.spec.json`

**C6** - Data precedence, dataset source and view, reload on change, error output and stale-load discard (AC 6)
Proof: run unit | ✓ DcfChartComponent > data loading > renders data and ignores dataset when both are set
Proof: run unit | ✓ DcfChartComponent > data loading > loads again when data, dataset, datasetQuery or config change after init
Proof: run unit | ✓ DcfChartComponent > data loading > emits chartError when a load fails
Proof: run unit | ✓ DcfChartComponent > data loading > discards a stale load when a newer one started

**C7** - READ hides the form, CREATE/UPDATE render it, submit merges and writes back `config`, other events bubble (AC 7)
Proof: run unit | ✓ DcfChartComponent > editing > writes the applied configuration back to the config model

**C8** - Disposal and per-wrapper chart type (AC 8)
Proof: run unit | ✓ DcfChartComponent > disconnects the resize observer on destroy
Proof: run unit | ✓ chart wrappers > renders line, bar, pie and scatter from the matching wrapper

### S3 - our contracts

**C9** - Translated accessible label with the translated type name; title wins; keys in both catalogs (AC 9, AD-005)
Proof: run unit | ✓ DcfChartComponent > i18n > labels the canvas with the translated type name from a catalog that differs from the literals
Proof: run unit | ✓ DcfChartComponent > i18n > labels the canvas with the configuration title when it is set
Proof: `node -e "const f=(o,p='')=>Object.entries(o||{}).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]); const k=l=>f(require('./src/lib/i18n/data/'+l+'.json').component?.chart).sort().join(); const e=k('en'); if(!e||e!==k('pt')) process.exit(1); for (const n of ['aria_label','empty','type.line','type.bar','type.pie','type.scatter']) if(!e.split(',').includes(n)) process.exit(2)" && ! grep -rnE "\\\$\{this\.chartType\} chart|' chart'" src/charts/components/chart --include=*.ts --exclude=*.spec.ts`

**C10** - Hidden data table: caption, column headers, rows, updates, `aria-details`, not focusable, empty text (AC 10, AD-013)
Proof: run unit | ✓ DcfChartComponent > data table > renders a visually hidden table with the chart label as caption, one header per mapped field and one row per data row
Proof: run unit | ✓ DcfChartComponent > data table > updates the table when data or configuration change
Proof: run unit | ✓ DcfChartComponent > data table > references the table from the canvas through aria-details and keeps it out of the tab order
Proof: run unit | ✓ DcfChartComponent > data table > shows the translated empty text when there is no row
Proof: run unit | ✓ DcfChartComponent > data table > renders at most two hundred rows and states the total in the caption when truncated

**C11** - Dark palette class and palette-driven chart colours; ignored when `enableDarkMode` is false (AC 11, AD-010)
Proof: run unit | ✓ DcfChartComponent > receives the dark palette class from NgxMediaService and renders again with the palette text and axis colours
Proof: run unit | ✓ DcfChartComponent > ignores the media service color scheme when enableDarkMode is false

**C12** - Every theme slot renders through the DOM for the base and one wrapper (AC 12)
Proof: run unit | ✓ DcfChartComponent > renders every theme slot
Proof: run unit | ✓ chart wrappers > renders every theme slot through the bar wrapper

**C13** - Accessibility contract against the rendered DOM (AC 13, AD-010)
Proof: run unit | ✓ DcfChartComponent > accessibility contract > names the img canvas and resolves every id reference
Proof: run unit | ✓ DcfChartComponent > accessibility contract > gives the table a caption and column headers with scope col
Proof: run unit | ✓ DcfChartComponent > accessibility contract > disables chart animation under prefers-reduced-motion

### S4 - stories, docs and gates

**C14** - The story file has the canonical set (AC 14)
Proof: `F=src/stories/chart.stories.ts && grep -q "@decaf-ts/for-angular/charts" $F && grep -q "getStoryMeta" $F && grep -q "title: 'Components/Chart'" $F && for s in Default Bar StackedBar HorizontalBar Pie Scatter Editing VirtualDatasetSource EmptyData CallerClasses DarkMode; do grep -q "export const $s\b" $F || { echo "missing $s"; exit 1; }; done && grep -q 'fn()' $F`

**C15** - Component README (80-160 lines) and the entry README use the new names (AC 15)
Proof: `R=src/charts/components/chart/README.md && n=$(wc -l < $R) && test $n -ge 80 && test $n -le 160 && grep -q 'DcfChartComponent' $R && grep -qi 'table' $R && grep -qi 'palette' $R && grep -q 'DcfBarChartComponent' src/charts/README.md && ! grep -nE '\b(BaseChartComponent|BarChartComponent|LineChartComponent|PieChartComponent|ScatterChartComponent)\b' src/charts/README.md | grep -vE 'Dcf'`

**C16** - The full suite passes and `dist/lib` exposes `./charts` with both components while the root fesm has neither (AC 16)
Proof: `NO_COLOR=1 npx ng test app --watch=false`
Proof: `node -e "if(!require('./dist/lib/package.json').exports['./charts']) process.exit(1)" && grep -q DcfChartComponent dist/lib/fesm2022/decaf-ts-for-angular-charts.mjs && grep -q DcfCurveEditorComponent dist/lib/fesm2022/decaf-ts-for-angular-charts.mjs && ! grep -lE "DcfChartComponent|DcfCurveEditorComponent" dist/lib/fesm2022/decaf-ts-for-angular.mjs`

**C17** - The 200-row cap carries the AD-017 browser-check TODO (AC 17)
Proof: `grep -rn "TODO(AD-017)" src/charts/components/chart --include=*.ts | grep -qi "browser\|screen reader"`

**C18** - Lib components only (AC 18, AD-015)
Proof: `! grep -rnE "<(button|select|input|textarea)\b" src/charts/components/chart --include=*.html`

**C19** - Dark series are distinguishable from each other and from the background; split lines are a subdued grid colour (AC 19, finding 1)
Proof: run unit | ✓ DcfChartComponent > palette > keeps dark series at 3:1 against the background and distinguishable between neighbours
Proof: run unit | ✓ DcfChartComponent > palette > draws split lines with the grid colour and never the text colour

**C20** - Forced colors: series differ by dash and symbol (AC 20, finding 2)
Proof: run unit | ✓ DcfChartComponent > palette > gives every series a distinct dash and symbol in forced-colors mode

**C21** - The legend keeps the upstream show/hide click (AC 21, AD-018)
Proof: run unit | ✓ DcfChartComponent > keeps the upstream legend selection enabled
Proof: `! grep -rn "selectedMode: false" src/charts/components/chart --include=*.ts`

**C22** - Loading is announced before data; no "no data" before a load finishes; the live region exists before its text (AC 22, finding 4)
Proof: run unit | ✓ DcfChartComponent > status > announces loading during the first load and no data only after an empty result
Proof: run unit | ✓ DcfChartComponent > status > keeps the status live region in the DOM before its text changes

**C23** - The visible empty state is ngx-decaf-empty-state (AC 23, finding 5)
Proof: run unit | ✓ DcfChartComponent > lib components > renders ngx-decaf-empty-state when a load returns no row

**C24** - Stronger tests: palette tokens from a stylesheet including oklch, reduced motion both ways, every translated form label and placeholder (AC 24, findings 7, 8, 10)
Proof: run unit | ✓ DcfChartComponent > palette > reads the palette tokens from the stylesheet and converts oklch values for ECharts
Proof: run unit | ✓ DcfChartComponent > accessibility contract > keeps chart animation on without the reduced-motion preference
Proof: run unit | ✓ DcfChartComponent > i18n > renders translated labels and placeholders for every configuration control

**C25** - A numeric height is applied as pixels (AC 25, finding 9)
Proof: run unit | ✓ DcfChartComponent > applies a numeric height as pixels

**C26** - Re-verification findings: pie and decal contrast in dark and forced colors, failed load feedback, grid in forced colors, strict tests (re-verification findings 11-15)
Proof: run unit | ✓ DcfChartComponent > palette > gives pie slices distinguishable colours and patterns in dark and forced-colors mode
Proof: run unit | ✓ DcfChartComponent > palette > keeps decal patterns at 3:1 against the series colour in dark mode
Proof: run unit | ✓ DcfChartComponent > status > announces a failed load and shows the empty state with an error message
Proof: run unit | ✓ DcfChartComponent > palette > draws the grid with a system colour distinct from text and series in forced-colors mode
Proof: run unit | ✓ DcfChartComponent > palette > proves neighbour distinguishability beyond dash and converts oklch tokens to valid colours

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| components (5) | chart C1 · line C1 · bar C1 · pie C1 · scatter C1 | - |
| inputs (5) | config C3 · dataset C6 · datasetQuery C5 · data C6 · height C3 | - |
| outputs (2) | configChanged C5 · chartError C6 | - |
| upstream specs (5 files) | base C5 · config models C5 · options C5 · virtual dataset C5 · wrappers C8 | - |
| catalog keys (6) | aria_label C9 · empty C9 · type.line C9 · type.bar C9 · type.pie C9 · type.scatter C9 | - |
| stories (11) | Default C14 · Bar C14 · StackedBar C14 · HorizontalBar C14 · Pie C14 · Scatter C14 · Editing C14 · VirtualDatasetSource C14 · EmptyData C14 · CallerClasses C14 · DarkMode C14 | - |
| doors (4) | rename without alias C1 · config model C7 · data table C10 · types in theme C1 | - |
| spec exclusions (2) | angular.json C5 · tsconfig.spec.json C5 | - |

## Swept

- validation: C5 (prototype keys dropped, disallowed query clauses)
- failure modes: C6 (load error emitted)
- idempotency: n/a - rendering only
- authorization: C5 (dataset query options reject disallowed clauses)
- concurrency: C6 (stale load discarded)
- data lifecycle: C7 (config written back on submit)
- dependency failure: C6 (dataset failure)
- state transitions: C7 (READ versus CREATE/UPDATE)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** answer 2026-11-12: screen-reader data table (AD-013)
- **Dispatched:** none yet
- **Boundary:** none yet
- **Abandoned:** none
- **Walked:** n/a - no capture binds
