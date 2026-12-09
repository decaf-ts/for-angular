# ../components/upstream-112026/gantt proofs

**HEAD**: e8f6639
**Tree**: clean
**Shell**: /bin/sh
**Result**: 77 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `G=src/gantt && D=$G/components/gantt && P=$G/public-api.ts && F=$D/gantt.component.ts && grep -q "selector: 'n` | pass |
| C2 | `D=src/gantt/components && test "$(ls $D / tr '\n' ' ')" = "gantt " && test "$(ls $D/gantt / LC_ALL=C sort / tr` | pass |
| C3 | `run unit / ✓ DcfGanttComponent > exposes the upstream inputs and outputs and the IDecafComponent members as si` | pass |
| C3 | `run unit / ✓ DcfGanttComponent > joins the theme root classes with the caller className in elementClass` | pass |
| C3 | `run unit / ✓ DcfGanttComponent > prefixes template ids with instanceId when set and with uid otherwise` | pass |
| C3 | `run unit / ✓ DcfGanttComponent > binds readOnly through the readonly template alias and viewType two-way` | pass |
| C4 | `! grep -rnE "from '(\.\./)+(lib/shared/services/engine/pipes)" src/gantt && grep -q "from '@decaf-ts/for-angul` | pass |
| C5 | `run unit / ✓ DcfGanttComponent > states > shows the toolbar with five scale buttons and hides it when showTool` | pass |
| C5 | `run unit / ✓ DcfGanttComponent > states > shows the loading status instead of the timeline` | pass |
| C5 | `run unit / ✓ DcfGanttComponent > states > shows the error alert and emits retryRequested from the retry button` | pass |
| C5 | `run unit / ✓ DcfGanttComponent > states > shows the projected empty template, else the empty label, when no ta` | pass |
| C5 | `run unit / ✓ DcfGanttComponent > states > changes viewType from a scale button and announces the scale` | pass |
| C5 | `run unit / ✓ DcfGanttComponent > states > never mutates the items input across a date and a progress change` | pass |
| C6 | `run unit / ✓ DcfGanttComponent > date changes > applyDateChange emits taskDateChanged with reason control and ` | pass |
| C6 | `run unit / ✓ DcfGanttComponent > date changes > Alt+ArrowRight on a bar moves the task one day with reason key` | pass |
| C6 | `run unit / ✓ DcfGanttComponent > date changes > a drag end emits reason drag and derives move or resize from t` | pass |
| C6 | `run unit / ✓ DcfGanttComponent > date rejections > rejects with readonly and with disabled, including a non-ed` | pass |
| C6 | `run unit / ✓ DcfGanttComponent > date rejections > rejects a milestone resize with milestone` | pass |
| C6 | `run unit / ✓ DcfGanttComponent > date rejections > rejects a missing date and an end before the start with inv` | pass |
| C6 | `run unit / ✓ DcfGanttComponent > date rejections > rejects the same range with unchanged` | pass |
| C6 | `run unit / ✓ DcfGanttComponent > date rejections > rejects a range that breaks a dependency with dependency-vi` | pass |
| C6 | `run unit / ✓ DcfGanttComponent > date rejections > rejects an unknown id with unknown-task and a null task` | pass |
| C6 | `run unit / ✓ DcfGanttComponent > date rejections > emits no taskDateChanged on any rejection` | pass |
| C7 | `run unit / ✓ DcfGanttComponent > progress > setProgress emits taskProgressChanged with reason control` | pass |
| C7 | `run unit / ✓ DcfGanttComponent > progress > the bracket keys step progress by a tenth, clamped between zero an` | pass |
| C7 | `run unit / ✓ DcfGanttComponent > progress > rejects with disabled, readonly, invalid-progress, unknown-task an` | pass |
| C8 | `run unit / ✓ DcfGanttComponent > selection and detail > Enter and Space on a bar emit taskSelected` | pass |
| C8 | `run unit / ✓ DcfGanttComponent > selection and detail > E, a double click and requestTaskEdit emit taskEditReq` | pass |
| C8 | `run unit / ✓ DcfGanttComponent > selection and detail > Escape and the close button close the detail and retur` | pass |
| C8 | `run unit / ✓ DcfGanttComponent > selection and detail > closes the detail when the edited task leaves the item` | pass |
| C9 | `run unit / ✓ DcfGanttComponent > model issues > emits modelIssuesChange and renders one warning per issue` | pass |
| C9 | `run unit / ✓ gantt.utils > validateGanttModel > reports each of the eleven issue codes` | pass |
| C9 | `run unit / ✓ gantt.utils > normalizeGanttDate > accepts dates, ISO strings and timestamps and rejects invalid ` | pass |
| C9 | `run unit / ✓ gantt.utils > date helpers > builds ranges, adds days across month and year boundaries and compar` | pass |
| C9 | `run unit / ✓ gantt.utils > ganttDependencyType > resolves the four types and falls back for an unknown one` | pass |
| C9 | `run unit / ✓ gantt.utils > ganttConfigFromFields > builds accessors from a field map` | pass |
| C9 | `run unit / ✓ gantt-mapping > buildGanttMapping > maps tasks, parents, milestones, dependencies and editability` | pass |
| C9 | `run unit / ✓ gantt-mapping > view scales > converts between our scales and the vendor view types` | pass |
| C10 | `run unit / ✓ DcfGanttComponent > bars > decorates each bar as a focusable button with an accessible label` | pass |
| C10 | `run unit / ✓ DcfGanttComponent > bars > marks the selected bar pressed and every bar disabled while busy` | pass |
| C10 | `run unit / ✓ DcfGanttComponent > bars > toggles the selected, milestone and read-only classes` | pass |
| C11 | `run unit / ✓ DcfGanttComponent > i18n > shows the translated default labels from a catalog that differs from t` | pass |
| C11 | `run unit / ✓ DcfGanttComponent > i18n > lets each label input and viewTypeLabels override the translation` | pass |
| C11 | `run unit / ✓ DcfGanttComponent > i18n > builds the bar accessible label and every announcement from the catalo` | pass |
| C11 | `node -e "const f=(o,p='')=>Object.entries(o//{}).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]); con` | pass |
| C12 | `run unit / ✓ gantt-locale > resolves en, de, ja, ru, zh and zh-Hant to the vendor tables and anything else to ` | pass |
| C12 | `run unit / ✓ gantt-locale > provides a pt table with every key the vendor en-US table has` | pass |
| C12 | `run unit / ✓ DcfGanttComponent > locale > follows pt when the app language is pt before mount` | pass |
| C12 | `run unit / ✓ DcfGanttComponent > locale > updates the vendor locale when the language changes` | pass |
| C12 | `run unit / ✓ DcfGanttComponent > locale > uses the set locale over the app language` | pass |
| C13 | `run unit / ✓ DcfGanttComponent > receives the dark palette class from NgxMediaService` | pass |
| C13 | `run unit / ✓ DcfGanttComponent > ignores the media service color scheme when enableDarkMode is false` | pass |
| C14 | `run unit / ✓ DcfGanttComponent > renders every theme slot` | pass |
| C14 | `run unit / ✓ DcfGanttComponent > applies exactly one border, background and text colour utility to the active ` | pass |
| C14 | `D=src/gantt/components/gantt && grep -qE "forced-colors" $D/theme.ts $D/gantt.component.scss && grep -qE "moti` | pass |
| C15 | `run unit / ✓ DcfGanttComponent > accessibility contract > names the region with the label and describes it by ` | pass |
| C15 | `run unit / ✓ DcfGanttComponent > accessibility contract > names the toolbar and exposes aria-pressed on the sc` | pass |
| C15 | `run unit / ✓ DcfGanttComponent > accessibility contract > exposes loading as status, the error as alert and on` | pass |
| C15 | `run unit / ✓ DcfGanttComponent > accessibility contract > names the warnings list and the detail dialog and it` | pass |
| C15 | `run unit / ✓ DcfGanttComponent > accessibility contract > moves focus into the detail when it opens and back t` | pass |
| C15 | `run unit / ✓ DcfGanttComponent > accessibility contract > offers a keyboard equivalent for selecting, editing,` | pass |
| C15 | `grep -rqE "min-(h/w)-(6/\[24px\]/[7-9]/1[0-9])" src/gantt/components/gantt/theme.ts` | pass |
| C16 | `F=src/stories/gantt.stories.ts && V=src/stories/gantt-verification.stories.ts && grep -q "@decaf-ts/for-angula` | pass |
| C17 | `R=src/gantt/components/gantt/README.md && n=$(wc -l < $R) && test $n -ge 80 && test $n -le 160 && grep -q 'ngx` | pass |
| C18 | `NO_COLOR=1 npx ng test app --watch=false` | pass |
| C18 | `! grep -n 'src/gantt' angular.json tsconfig.spec.json && ! grep -rn 'jest\.' src/gantt && node -e "if(!require` | pass |
| C19 | `run unit / ✓ DcfGanttComponent > detail fields > prefills start, end and progress from the task with translate` | pass |
| C19 | `run unit / ✓ DcfGanttComponent > detail fields > committing a new range emits taskDateChanged with reason cont` | pass |
| C19 | `run unit / ✓ DcfGanttComponent > detail fields > committing a progress emits taskProgressChanged with reason c` | pass |
| C19 | `run unit / ✓ DcfGanttComponent > detail fields > shows the rejection reason next to the field and emits the re` | pass |
| C19 | `run unit / ✓ DcfGanttComponent > detail fields > offers a single date for a milestone and read-only fields whi` | pass |
| C20 | `run unit / ✓ DcfGanttComponent > lib components > renders ngx-decaf-button for scales, retry and close, ngx-decaf-spinner ... ngx-decaf-empty-state` | pass |
| C20 | template uses ariaPressed/tabIndex and contains zero native button/select/input/textarea controls | pass |
| Build | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Build | `npm run lint` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run storybook:build` | pass |

## Output

`Run unit` - exit 0

## Addendum — view-scale button forwarding (2026-11-12, uncommitted)

| Gate | Result |
| --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| `npm run lint` | pass; 0 errors, 13 pre-existing warnings in `DecafComponent.ts` |
| `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/components/button/**/*.spec.ts'` | pass; 94 tests |
| `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/gantt/**/*.spec.ts'` | pass; 75 tests |
| `npm run build:lib` | pass |
| `npm run storybook:build -- --output-dir /tmp/button-sb` | pass; emitted two React `useSyncExternalStore` export warnings |
| C20 template source proof | pass; `gantt.component.html:34-42` uses the lib control and has no native control tags |

```
   Duration  5.71s (transform 1.39s, setup 740ms, import 6.47s, tests 1.75s, environment 1.19s)

The 'buildTarget' is configured to use '@angular-builders/custom-esbuild:application', which is not supported. The 'unit-test' builder is designed to work with '@angular/build:application' or '@angular/build:ng-packagr'. Unexpected behavior or build failures may occur.
▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DashboardPage [plugin angular-compiler]

    src/app/pages/dashboard/dashboard.page.ts:19:24:
      19 │   imports: [IonContent, DcfCardComponent, DcfCardTitleComponent, D...
         ╵                         ~~~~~~~~~~~~~~~~


▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DcfLayoutComponent [plugin angular-compiler]

    src/lib/components/layout/layout.component.ts:45:4:
      45 │     DcfCardComponent,
         ╵     ~~~~~~~~~~~~~~~~
```

`G=src/gantt && D=$G/components/gantt && P=$G/public-api.ts && F=$D/gantt.component.ts && grep -q "selector: 'n` - exit 0

```
(no output)
```

`D=src/gantt/components && test "$(ls $D / tr '\n' ' ')" = "gantt " && test "$(ls $D/gantt / LC_ALL=C sort / tr` - exit 0

```
(no output)
```

`! grep -rnE "from '(\.\./)+(lib/shared/services/engine/pipes)" src/gantt && grep -q "from '@decaf-ts/for-angul` - exit 0

```
(no output)
```

`node -e "const f=(o,p='')=>Object.entries(o//{}).flatMap(([k,v])=>typeof v==='object'?f(v,p+k+'.'):[p+k]); con` - exit 0

```
(no output)
```

`D=src/gantt/components/gantt && grep -qE "forced-colors" $D/theme.ts $D/gantt.component.scss && grep -qE "moti` - exit 0

```
(no output)
```

`grep -rqE "min-(h/w)-(6/\[24px\]/[7-9]/1[0-9])" src/gantt/components/gantt/theme.ts` - exit 0

```
(no output)
```

`F=src/stories/gantt.stories.ts && V=src/stories/gantt-verification.stories.ts && grep -q "@decaf-ts/for-angula` - exit 0

```
(no output)
```

`R=src/gantt/components/gantt/README.md && n=$(wc -l < $R) && test $n -ge 80 && test $n -le 160 && grep -q 'ngx` - exit 0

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

`! grep -n 'src/gantt' angular.json tsconfig.spec.json && ! grep -rn 'jest\.' src/gantt && node -e "if(!require` - exit 0

```
(no output)
```

`grep -rq "ngx-decaf-button" src/gantt/components/gantt/gantt.component.html && grep -q "ngx-decaf-spinner" src` - exit 0

```
(no output)
```

## C21 re-verification (worktree HEAD 9751e63)

The prior C1-C20 proof above remains the earlier run at `e8f6639`. C21 and the requested gates
were run in the Gantt worktree with the following results:

| Check | Proof | Result |
| --- | --- | --- |
| C21 | `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/gantt/**/*.spec.ts'` — two consecutive date commits preserve both values | pass |
| C21 | same unit command — selected-task toolbar edit control opens the panel; read-only and disabled states omit the control | pass |
| C21 | same unit command — a picker-handled Escape leaves the detail panel open | pass |
| C21 | same unit command — loading renders one polite live region | pass |
| C21 | same unit command — rejection announcement assertion runs after its microtask | pass |
| C21 | same unit command — dark progress overlay uses the dark palette token | pass |
| Gate | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Gate | `npm run lint` | pass, 13 existing warnings in `src/lib/engine/uidecorators/DecafComponent.ts` |
| Gate | Gantt unit command above | pass, 75 tests across 4 files |
| Gate | `npm run build:lib` | pass |
| Gate | `npm run storybook:build -- --output-dir=/tmp/gantt-storybook-build` | pass |

The full `ng test app` suite was not run, as directed. The AD-022 browser follow-up for the
library date-picker input editability and locale remains flagged.
