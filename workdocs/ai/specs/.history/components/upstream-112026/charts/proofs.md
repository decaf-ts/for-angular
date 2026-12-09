# ../components/upstream-112026/charts proofs

**HEAD**: 539d338
**Tree**: clean
**Shell**: /bin/sh
**Result**: 66 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `C=src/charts/components/chart && P=src/charts/public-api.ts && for s in "chart:DcfChartComponent:ngx-decaf-cha` | pass |
| C2 | `C=src/charts/components/chart && test ! -e src/charts/components/charts && test "$(ls $C / LC_ALL=C sort / tr ` | pass |
| C3 | `run unit / ✓ DcfChartComponent > exposes config as a model and dataset, datasetQuery, data, height, configChan` | pass |
| C3 | `run unit / ✓ DcfChartComponent > extends DcfFormDirective and joins the theme root classes with the caller cla` | pass |
| C4 | `! grep -rnE "from '(\.\./)+(lib/shared/services/engine/pipes/directives)" src/charts && grep -q "from '@decaf-` | pass |
| C5 | `run unit / ✓ DcfChartComponent > creates the ECharts instance and renders the dataset` | pass |
| C5 | `run unit / ✓ DcfChartComponent > sub-queries a VirtualDataset source with datasetQuery (F-2)` | pass |
| C5 | `run unit / ✓ DcfChartComponent > executes an already narrowed view without applying datasetQuery` | pass |
| C5 | `run unit / ✓ DcfChartComponent > exposes the effective configuration and an accessible label` | pass |
| C5 | `run unit / ✓ DcfChartComponent > is read-only for READ and editing for CREATE/UPDATE` | pass |
| C5 | `run unit / ✓ DcfChartComponent > renders the decorated configuration model` | pass |
| C5 | `run unit / ✓ DcfChartComponent > applies a submitted configuration and emits the change` | pass |
| C5 | `run unit / ✓ DcfChartComponent > forwards non-submit events through listenEvent` | pass |
| C5 | `run unit / ✓ DcfChartComponent > disposes the chart on destroy` | pass |
| C5 | `run unit / ✓ chart config models > maps each chart family to its decorated model` | pass |
| C5 | `run unit / ✓ chart config models > toPlainChartConfig > drops __proto__ and constructor keys` | pass |
| C5 | `run unit / ✓ chart-options > buildChartOption > builds a bar chart and supports stacking and horizontal axes` | pass |
| C5 | `run unit / ✓ chart-options > buildChartOption > builds a scatter chart with paired coordinates` | pass |
| C5 | `run unit / ✓ virtual-dataset > mergeVirtualDatasetQuery > intersects projections so a sub-query can only narro` | pass |
| C5 | `run unit / ✓ virtual-dataset > applyVirtualDatasetQueryOptions > rejects a disallowed clause by default` | pass |
| C5 | `run unit / ✓ virtual-dataset > VirtualDataset > passes the merged query to the loader` | pass |
| C5 | `C=src/charts/components/chart && ! grep -rn 'jest\.' $C && test "$(grep -cE '^\s*it\(' $C/chart.component.spec` | pass |
| C6 | `run unit / ✓ DcfChartComponent > data loading > renders data and ignores dataset when both are set` | pass |
| C6 | `run unit / ✓ DcfChartComponent > data loading > loads again when data, dataset, datasetQuery or config change ` | pass |
| C6 | `run unit / ✓ DcfChartComponent > data loading > emits chartError when a load fails` | pass |
| C6 | `run unit / ✓ DcfChartComponent > data loading > discards a stale load when a newer one started` | pass |
| C7 | `run unit / ✓ DcfChartComponent > editing > writes the applied configuration back to the config model` | pass |
| C8 | `run unit / ✓ DcfChartComponent > disconnects the resize observer on destroy` | pass |
| C8 | `run unit / ✓ chart wrappers > renders line, bar, pie and scatter from the matching wrapper` | pass |
| C9 | `run unit / ✓ DcfChartComponent > i18n > labels the canvas with the translated type name from a catalog that di` | pass |
| C9 | `run unit / ✓ DcfChartComponent > i18n > labels the canvas with the configuration title when it is set` | pass |
| C9 | `node -e "const f=(o,p='')=>Object.entries(o//{}).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]); con` | pass |
| C10 | `run unit / ✓ DcfChartComponent > data table > renders a visually hidden table with the chart label as caption,` | pass |
| C10 | `run unit / ✓ DcfChartComponent > data table > updates the table when data or configuration change` | pass |
| C10 | `run unit / ✓ DcfChartComponent > data table > references the table from the canvas through aria-details and ke` | pass |
| C10 | `run unit / ✓ DcfChartComponent > data table > shows the translated empty text when there is no row` | pass |
| C10 | `run unit / ✓ DcfChartComponent > data table > renders at most two hundred rows and states the total in the cap` | pass |
| C11 | `run unit / ✓ DcfChartComponent > receives the dark palette class from NgxMediaService and renders again with t` | pass |
| C11 | `run unit / ✓ DcfChartComponent > ignores the media service color scheme when enableDarkMode is false` | pass |
| C12 | `run unit / ✓ DcfChartComponent > renders every theme slot` | pass |
| C12 | `run unit / ✓ chart wrappers > renders every theme slot through the bar wrapper` | pass |
| C13 | `run unit / ✓ DcfChartComponent > accessibility contract > names the img canvas and resolves every id reference` | pass |
| C13 | `run unit / ✓ DcfChartComponent > accessibility contract > gives the table a caption and column headers with sc` | pass |
| C13 | `run unit / ✓ DcfChartComponent > accessibility contract > disables chart animation under prefers-reduced-motio` | pass |
| C14 | `F=src/stories/chart.stories.ts && grep -q "@decaf-ts/for-angular/charts" $F && grep -q "getStoryMeta" $F && gr` | pass |
| C15 | `R=src/charts/components/chart/README.md && n=$(wc -l < $R) && test $n -ge 80 && test $n -le 160 && grep -q 'Dc` | pass |
| C16 | `NO_COLOR=1 npx ng test app --watch=false` | pass |
| C16 | `node -e "if(!require('./dist/lib/package.json').exports['./charts']) process.exit(1)" && grep -q DcfChartCompo` | pass |
| C17 | `grep -rn "TODO(AD-017)" src/charts/components/chart --include=*.ts / grep -qi "browser\/screen reader"` | pass |
| C18 | `! grep -rnE "<(button/select/input/textarea)\b" src/charts/components/chart --include=*.html` | pass |
| C19 | `run unit / ✓ DcfChartComponent > palette > keeps dark series at 3:1 against the background and distinguishable` | pass |
| C19 | `run unit / ✓ DcfChartComponent > palette > draws split lines with the grid colour and never the text colour` | pass |
| C20 | `run unit / ✓ DcfChartComponent > palette > gives every series a distinct dash and symbol in forced-colors mode` | pass |
| C21 | `run unit / ✓ DcfChartComponent > keeps the upstream legend selection enabled` | pass |
| C21 | `! grep -rn "selectedMode: false" src/charts/components/chart --include=*.ts` | pass |
| C22 | `run unit / ✓ DcfChartComponent > status > announces loading during the first load and no data only after an em` | pass |
| C22 | `run unit / ✓ DcfChartComponent > status > keeps the status live region in the DOM before its text changes` | pass |
| C23 | `run unit / ✓ DcfChartComponent > lib components > renders ngx-decaf-empty-state when a load returns no row` | pass |
| C24 | `run unit / ✓ DcfChartComponent > palette > reads the palette tokens from the stylesheet and converts oklch val` | pass |
| C24 | `run unit / ✓ DcfChartComponent > accessibility contract > keeps chart animation on without the reduced-motion ` | pass |
| C24 | `run unit / ✓ DcfChartComponent > i18n > renders translated labels and placeholders for every configuration con` | pass |
| C25 | `run unit / ✓ DcfChartComponent > applies a numeric height as pixels` | pass |
| Build | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Build | `npm run lint` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run storybook:build` | pass |

## Output

`Run unit` - exit 0

```

  It looks like you're using the disabled attribute with a reactive form directive. If you set disabled to true
  when you set up this control in your component class, the disabled attribute will actually be set in the DOM for
  you. We recommend using this approach to avoid 'changed after checked' errors.

  Example:
  // Specify the `disabled` property at control creation time:
  form = new FormGroup({
    first: new FormControl({value: 'Nancy', disabled: true}, Validators.required),
    last: new FormControl('Drew', Validators.required)
  });

  // Controls can also be enabled/disabled after creation:
  form.get('first')?.enable();
  form.get('last')?.disable();
```

`C=src/charts/components/chart && P=src/charts/public-api.ts && for s in "chart:DcfChartComponent:ngx-decaf-cha` - exit 0

```
(no output)
```

`C=src/charts/components/chart && test ! -e src/charts/components/charts && test "$(ls $C / LC_ALL=C sort / tr ` - exit 0

```
(no output)
```

`! grep -rnE "from '(\.\./)+(lib/shared/services/engine/pipes/directives)" src/charts && grep -q "from '@decaf-` - exit 0

```
(no output)
```

`C=src/charts/components/chart && ! grep -rn 'jest\.' $C && test "$(grep -cE '^\s*it\(' $C/chart.component.spec` - exit 0

```
(no output)
```

`node -e "const f=(o,p='')=>Object.entries(o//{}).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]); con` - exit 0

```
(no output)
```

`F=src/stories/chart.stories.ts && grep -q "@decaf-ts/for-angular/charts" $F && grep -q "getStoryMeta" $F && gr` - exit 0

```
(no output)
```

`R=src/charts/components/chart/README.md && n=$(wc -l < $R) && test $n -ge 80 && test $n -le 160 && grep -q 'Dc` - exit 0

```
(no output)
```

`NO_COLOR=1 npx ng test app --watch=false` - exit 0

```
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
```

`node -e "if(!require('./dist/lib/package.json').exports['./charts']) process.exit(1)" && grep -q DcfChartCompo` - exit 0

```
(no output)
```

`grep -rn "TODO(AD-017)" src/charts/components/chart --include=*.ts / grep -qi "browser\/screen reader"` - exit 0

```
(no output)
```

`! grep -rnE "<(button/select/input/textarea)\b" src/charts/components/chart --include=*.html` - exit 0

```
(no output)
```

`! grep -rn "selectedMode: false" src/charts/components/chart --include=*.ts` - exit 0

```
(no output)
```

## Current worktree re-verification (2026-11-12)

| Check | Proof command | Result |
| --- | --- | --- |
| C19, C20, C21, C22, C24, C26 | `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/charts/components/chart/*.spec.ts'` | pass: 5 files, 96 tests |
| C26 pie | `run unit / ✓ DcfChartComponent > palette > gives pie slices distinguishable colours and patterns in dark and forced-colors mode` | pass |
| C26 decal | `run unit / ✓ DcfChartComponent > palette > keeps decal patterns at 3:1 against the series colour in dark mode` | pass |
| C26 failed load | `run unit / ✓ DcfChartComponent > status > announces a failed load and shows the empty state with an error message` | pass |
| C26 forced-colors grid | `run unit / ✓ DcfChartComponent > palette > draws the grid with a system colour distinct from text and series in forced-colors mode` | pass |
| C26 neighbour and oklch | `run unit / ✓ DcfChartComponent > palette > proves neighbour distinguishability beyond dash and converts oklch tokens to valid colours` | pass |
| C21 strict legend assertion | `run unit / ✓ DcfChartComponent > keeps the upstream legend selection enabled` | pass (`selectedMode` is `true`) |
| C16 package artifact | `node -e "if(!require('./dist/lib/package.json').exports['./charts']) process.exit(1)" && grep -q DcfChartComponent dist/lib/fesm2022/decaf-ts-for-angular-charts.mjs && grep -q DcfCurveEditorComponent dist/lib/fesm2022/decaf-ts-for-angular-charts.mjs && ! grep -lE "DcfChartComponent|DcfCurveEditorComponent" dist/lib/fesm2022/decaf-ts-for-angular.mjs` | pass |
| TypeScript | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Lint | `npm run lint` | pass with 13 existing warnings in `src/lib/engine/uidecorators/DecafComponent.ts` |
| Library build | `npm run build:lib` | pass |
| Storybook build | `npm run storybook:build -- --output-dir=/tmp/charts-storybook-20261112` | pass |
| C16 full app suite | `NO_COLOR=1 npx ng test app --watch=false` | not run by explicit task instruction |
