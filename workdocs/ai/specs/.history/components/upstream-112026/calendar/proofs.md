# ../components/upstream-112026/calendar proofs

**HEAD**: e74e7fe
**Tree**: clean
**Shell**: /bin/sh
**Result**: 63 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `D=src/calendar/components/calendar && P=src/calendar/public-api.ts && grep -q "selector: 'ngx-decaf-calendar'"` | pass |
| C2 | `D=src/calendar/components/calendar && test "$(ls $D / LC_ALL=C sort / tr '\n' ' ')" = "README.md calendar.comp` | pass |
| C3 | `run unit / ✓ DcfCalendarComponent > exposes the upstream inputs and outputs and the IDecafComponent members as` | pass |
| C3 | `run unit / ✓ DcfCalendarComponent > joins the theme root classes with the caller className in elementClass` | pass |
| C3 | `run unit / ✓ DcfCalendarComponent > prefixes template ids with instanceId when set and with uid otherwise` | pass |
| C4 | `! grep -rnE "from '(\.\./)+(lib/shared/services/engine/pipes)" src/calendar && grep -q "from '@decaf-ts/for-an` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > renders seven weekday headers and a fixed forty-two-cell grid` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > normalizes an out-of-range month into the adjacent year` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > emits the selection with the previous date and marks the selected day` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > emits normalized month changes without changing the controlled view` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > today requests the today month and selects the today date` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > marks the today cell with aria-current` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > renders at most three event markers plus an overflow count` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > keeps exactly one day in the tab order using the selected date` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > falls back to today, then the first in-month day, for the tab stop` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > moves the roving tab stop with arrow, Home and End keys` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > requests the adjacent month when keyboard navigation crosses a boundary` | pass |
| C5 | `run unit / ✓ DcfCalendarComponent > builds the accessible day label from the date and event titles` | pass |
| C5 | `run unit / ✓ calendar.utils > toDateKey > zero-pads the local calendar date` | pass |
| C5 | `run unit / ✓ calendar.utils > parseDateKey > rejects empty, malformed and impossible dates` | pass |
| C5 | `run unit / ✓ calendar.utils > normalizeYearMonth > rolls across year boundaries in both directions` | pass |
| C5 | `run unit / ✓ calendar.utils > addDaysToDateKey > moves forward and backward across month and year boundaries` | pass |
| C5 | `run unit / ✓ calendar.utils > buildMonthGrid > always builds a fixed six-week grid of seven cells` | pass |
| C5 | `run unit / ✓ calendar.utils > groupEventsByDate > preserves host order within a date and ignores invalid dates` | pass |
| C5 | `run unit / ✓ calendar.utils > localized labels > formats the month heading and falls back for an invalid local` | pass |
| C5 | `C=src/calendar/components/calendar && ! grep -rn 'jest\.' $C && test "$(grep -cE '^\s*it\(' $C/calendar.compon` | pass |
| C6 | `run unit / ✓ DcfCalendarComponent > month boundary examples > rolls month 13 into January of the next year and` | pass |
| C6 | `run unit / ✓ DcfCalendarComponent > month boundary examples > shows three markers and a +1 overflow for four e` | pass |
| C7 | `run unit / ✓ DcfCalendarComponent > controlled behaviour > keeps the rendered month until the host changes yea` | pass |
| C7 | `run unit / ✓ DcfCalendarComponent > controlled behaviour > emits monthChange with direction previous, next and` | pass |
| C8 | `run unit / ✓ DcfCalendarComponent > keyboard navigation > moves focus by day and week and to the week edges` | pass |
| C8 | `run unit / ✓ DcfCalendarComponent > keyboard navigation > ignores events with an invalid date` | pass |
| C9 | `run unit / ✓ DcfCalendarComponent > shows the translated default labels` | pass |
| C9 | `run unit / ✓ DcfCalendarComponent > lets a label input override its translation` | pass |
| C9 | `node -e "for (const l of ['en','pt']) { const c=require('./src/lib/i18n/data/'+l+'.json').component?.calendar;` | pass |
| C10 | `run unit / ✓ DcfCalendarComponent > locale > follows the app language when empty` | pass |
| C10 | `run unit / ✓ DcfCalendarComponent > locale > updates month and weekday names when the language changes` | pass |
| C10 | `run unit / ✓ DcfCalendarComponent > locale > uses the set locale over the app language` | pass |
| C11 | `run unit / ✓ DcfCalendarComponent > receives the dark palette class from NgxMediaService` | pass |
| C11 | `run unit / ✓ DcfCalendarComponent > ignores the media service color scheme when enableDarkMode is false` | pass |
| C12 | `run unit / ✓ DcfCalendarComponent > renders every theme slot` | pass |
| C12 | `run unit / ✓ DcfCalendarComponent > renders the day variants outside, today and selected from the theme` | pass |
| C13 | `run unit / ✓ DcfCalendarComponent > accessibility contract > names every control and exposes the grid roles` | pass |
| C13 | `run unit / ✓ DcfCalendarComponent > accessibility contract > has no dangling id references` | pass |
| C14 | `F=src/stories/calendar.stories.ts && grep -q "@decaf-ts/for-angular/calendar" $F && grep -q "getStoryMeta" $F ` | pass |
| C15 | `R=src/calendar/components/calendar/README.md && n=$(wc -l < $R) && test $n -ge 60 && test $n -le 120 && grep -` | pass |
| C16 | `NO_COLOR=1 npx ng test app --watch=false` | pass |
| C16 | `node -e "if(!require('./dist/lib/package.json').exports['./calendar']) process.exit(1)" && grep -q DcfCalendar` | pass |
| C17 | `run unit / ✓ DcfCalendarComponent > day states > applies exactly one border, background and text colour utilit` | pass |
| C17 | `! awk '/^  dayDefault/{f=0} f{print} /^  day:/{f=1}' src/calendar/components/calendar/theme.ts / grep -E 'bord` | pass |
| C18 | `run unit / ✓ DcfCalendarComponent > css intent > keeps white markers on the selected day` | pass |
| C18 | `T=src/calendar/components/calendar && grep -qE "forced-colors" $T/theme.ts $T/calendar.component.scss && grep ` | pass |
| C19 | `run unit / ✓ DcfCalendarComponent > accessibility contract > names the region with the label input and the tra` | pass |
| C19 | `! grep -n 'aria-labelledby' src/calendar/components/calendar/calendar.component.html` | pass |
| C20 | `run unit / ✓ DcfCalendarComponent > shows the translated default labels from a catalog that differs from the l` | pass |
| C20 | `run unit / ✓ DcfCalendarComponent > locale > follows pt when the app language is pt before mount` | pass |
| C20 | `run unit / ✓ DcfCalendarComponent > locale > falls back to en when the app language is undefined` | pass |
| C21 | `F=src/stories/calendar.stories.ts && test "$(grep -c 'render:' $F)" -ge 6` | pass |
| C22 | `grep -qi 'follows the app language' src/calendar/components/calendar/README.md && grep -qi 'two-way\/\[(locale` | pass |
| Build | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Build | `npm run lint` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run storybook:build` | pass |

## Output

`Run unit` - exit 0

```
   Duration  3.07s (transform 1.20s, setup 328ms, import 1.83s, tests 708ms, environment 564ms)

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

`D=src/calendar/components/calendar && P=src/calendar/public-api.ts && grep -q "selector: 'ngx-decaf-calendar'"` - exit 0

```
(no output)
```

`D=src/calendar/components/calendar && test "$(ls $D / LC_ALL=C sort / tr '\n' ' ')" = "README.md calendar.comp` - exit 0

```
(no output)
```

`! grep -rnE "from '(\.\./)+(lib/shared/services/engine/pipes)" src/calendar && grep -q "from '@decaf-ts/for-an` - exit 0

```
(no output)
```

`C=src/calendar/components/calendar && ! grep -rn 'jest\.' $C && test "$(grep -cE '^\s*it\(' $C/calendar.compon` - exit 0

```
(no output)
```

`node -e "for (const l of ['en','pt']) { const c=require('./src/lib/i18n/data/'+l+'.json').component?.calendar;` - exit 0

```
(no output)
```

`F=src/stories/calendar.stories.ts && grep -q "@decaf-ts/for-angular/calendar" $F && grep -q "getStoryMeta" $F ` - exit 0

```
(no output)
```

`R=src/calendar/components/calendar/README.md && n=$(wc -l < $R) && test $n -ge 60 && test $n -le 120 && grep -` - exit 0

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

`node -e "if(!require('./dist/lib/package.json').exports['./calendar']) process.exit(1)" && grep -q DcfCalendar` - exit 0

```
(no output)
```

`! awk '/^  dayDefault/{f=0} f{print} /^  day:/{f=1}' src/calendar/components/calendar/theme.ts / grep -E 'bord` - exit 0

```
(no output)
```

`T=src/calendar/components/calendar && grep -qE "forced-colors" $T/theme.ts $T/calendar.component.scss && grep ` - exit 0

```
(no output)
```

`! grep -n 'aria-labelledby' src/calendar/components/calendar/calendar.component.html` - exit 0

```
(no output)
```

`F=src/stories/calendar.stories.ts && test "$(grep -c 'render:' $F)" -ge 6` - exit 0

```
(no output)
```

`grep -qi 'follows the app language' src/calendar/components/calendar/README.md && grep -qi 'two-way\/\[(locale` - exit 0

```
(no output)
```
