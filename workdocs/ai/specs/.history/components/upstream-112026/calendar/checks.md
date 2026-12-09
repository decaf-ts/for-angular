# Calendar checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/components/calendar/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/calendar/plan.md`

16 checks in 4 slices · 3 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - `DcfCalendarComponent`, the eleven helpers, the theme and every upstream type name are exported; no upstream class or selector remains (AC 1)
Proof: `D=src/calendar/components/calendar && P=src/calendar/public-api.ts && grep -q "selector: 'ngx-decaf-calendar'" $D/calendar.component.ts && grep -q '@Dynamic()' $D/calendar.component.ts && grep -q 'ChangeDetectionStrategy.OnPush' $D/calendar.component.ts && grep -q 'IDecafComponent' $D/calendar.component.ts && for f in calendar.component calendar.utils theme; do grep -q "calendar/$f" $P || { echo "not exported $f"; exit 1; }; done && for n in toDateKey parseDateKey normalizeDateKey normalizeYearMonth addDaysToDateKey weekdayIndexOf buildMonthGrid groupEventsByDate formatMonthTitle formatDayLabel weekdayLabels; do grep -q "export function $n\b" $D/calendar.utils.ts || { echo "missing $n"; exit 1; }; done && for n in CalendarWeekday CalendarMonthDirection CalendarEvent CalendarDay CalendarWeek CalendarSelectionEvent CalendarMonthChangeEvent CalendarMonthGridOptions CalendarWeekdayLabel; do grep -qE "export (type|interface) $n\b" $D/theme.ts || { echo "missing type $n"; exit 1; }; done && grep -q 'export const calendarTheme' $D/theme.ts && grep -q 'export interface ICalendarTheme' $D/theme.ts && ! grep -rnP "(?<![\w-])(CalendarComponent|decaf-calendar)\b" src/calendar | grep -v "DcfCalendarComponent\|ngx-decaf-calendar"`

**C2** - The folder holds exactly the eight files; templateUrl/styleUrl, no `host:`, no decorator inputs/outputs, `CommonModule` imported, root carries the theme root class and `className` (AC 2)
Proof: `D=src/calendar/components/calendar && test "$(ls $D | LC_ALL=C sort | tr '\n' ' ')" = "README.md calendar.component.html calendar.component.scss calendar.component.spec.ts calendar.component.ts calendar.utils.spec.ts calendar.utils.ts theme.ts " && F=$D/calendar.component.ts && grep -q "templateUrl: './calendar.component.html'" $F && grep -q "styleUrl: './calendar.component.scss'" $F && ! grep -nE "^\s*host:|@Input|@Output|@ViewChild|EventEmitter" $F && grep -q 'CommonModule' $F && grep -q 'elementClass' $D/calendar.component.html && test ! -e src/calendar/components/calendar.types.ts`

**C3** - Upstream inputs/outputs and `IDecafComponent` members exist as signals; id prefix is `instanceId()` else `uid()` (AC 3)
Proof: run unit | ✓ DcfCalendarComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfCalendarComponent > joins the theme root classes with the caller className in elementClass
Proof: run unit | ✓ DcfCalendarComponent > prefixes template ids with instanceId when set and with uid otherwise

**C4** - Root imports use the package path and nothing declared in `src/lib/shared` is redeclared (AC 4)
Proof: `! grep -rnE "from '(\.\./)+(lib|shared|services|engine|pipes)" src/calendar && grep -q "from '@decaf-ts/for-angular'" src/calendar/components/calendar/calendar.component.ts`

### S2 - behaviour preserved from upstream

**C5** - The 34 upstream tests run as Vitest under the same names, none dropped, exclusion removed (AC 5)
Proof: run unit | ✓ DcfCalendarComponent > renders seven weekday headers and a fixed forty-two-cell grid
Proof: run unit | ✓ DcfCalendarComponent > normalizes an out-of-range month into the adjacent year
Proof: run unit | ✓ DcfCalendarComponent > emits the selection with the previous date and marks the selected day
Proof: run unit | ✓ DcfCalendarComponent > emits normalized month changes without changing the controlled view
Proof: run unit | ✓ DcfCalendarComponent > today requests the today month and selects the today date
Proof: run unit | ✓ DcfCalendarComponent > marks the today cell with aria-current
Proof: run unit | ✓ DcfCalendarComponent > renders at most three event markers plus an overflow count
Proof: run unit | ✓ DcfCalendarComponent > keeps exactly one day in the tab order using the selected date
Proof: run unit | ✓ DcfCalendarComponent > falls back to today, then the first in-month day, for the tab stop
Proof: run unit | ✓ DcfCalendarComponent > moves the roving tab stop with arrow, Home and End keys
Proof: run unit | ✓ DcfCalendarComponent > requests the adjacent month when keyboard navigation crosses a boundary
Proof: run unit | ✓ DcfCalendarComponent > builds the accessible day label from the date and event titles
Proof: run unit | ✓ calendar.utils > toDateKey > zero-pads the local calendar date
Proof: run unit | ✓ calendar.utils > parseDateKey > rejects empty, malformed and impossible dates
Proof: run unit | ✓ calendar.utils > normalizeYearMonth > rolls across year boundaries in both directions
Proof: run unit | ✓ calendar.utils > addDaysToDateKey > moves forward and backward across month and year boundaries
Proof: run unit | ✓ calendar.utils > buildMonthGrid > always builds a fixed six-week grid of seven cells
Proof: run unit | ✓ calendar.utils > groupEventsByDate > preserves host order within a date and ignores invalid dates
Proof: run unit | ✓ calendar.utils > localized labels > formats the month heading and falls back for an invalid locale
Proof: `C=src/calendar/components/calendar && ! grep -rn 'jest\.' $C && test "$(grep -cE '^\s*it\(' $C/calendar.component.spec.ts)" -ge 12 && test "$(grep -cE '^\s*it\(' $C/calendar.utils.spec.ts)" -ge 22 && ! grep -n 'src/calendar' angular.json tsconfig.spec.json`

**C6** - Grid, month roll-over, marker overflow and tab stop boundaries with the plan's examples (AC 6)
Proof: run unit | ✓ DcfCalendarComponent > month boundary examples > rolls month 13 into January of the next year and month 0 into December of the previous year
Proof: run unit | ✓ DcfCalendarComponent > month boundary examples > shows three markers and a +1 overflow for four events on one date

**C7** - Controlled: selection and month changes emit and never change the component's own view (AC 7)
Proof: run unit | ✓ DcfCalendarComponent > controlled behaviour > keeps the rendered month until the host changes year and month
Proof: run unit | ✓ DcfCalendarComponent > controlled behaviour > emits monthChange with direction previous, next and today

**C8** - Keyboard moves, edge keys and invalid event dates (AC 8)
Proof: run unit | ✓ DcfCalendarComponent > keyboard navigation > moves focus by day and week and to the week edges
Proof: run unit | ✓ DcfCalendarComponent > keyboard navigation > ignores events with an invalid date

### S3 - our contracts

**C9** - Translated label defaults, input override and the four keys in both catalogs (AC 9, AD-005)
Proof: run unit | ✓ DcfCalendarComponent > shows the translated default labels
Proof: run unit | ✓ DcfCalendarComponent > lets a label input override its translation
Proof: `node -e "for (const l of ['en','pt']) { const c=require('./src/lib/i18n/data/'+l+'.json').component?.calendar; for (const k of ['label','previous_month','next_month','today']) if(!c?.[k]) process.exit(1) }"`

**C10** - `locale` follows the app language, reacts to a language change and a set value wins (AC 10, AD-006)
Proof: run unit | ✓ DcfCalendarComponent > locale > follows the app language when empty
Proof: run unit | ✓ DcfCalendarComponent > locale > updates month and weekday names when the language changes
Proof: run unit | ✓ DcfCalendarComponent > locale > uses the set locale over the app language

**C11** - Dark palette class on the host with the media service; ignored when `enableDarkMode` is false (AC 11)
Proof: run unit | ✓ DcfCalendarComponent > receives the dark palette class from NgxMediaService
Proof: run unit | ✓ DcfCalendarComponent > ignores the media service color scheme when enableDarkMode is false

**C12** - Every theme slot renders through the DOM and the signal inputs are proven (AC 12)
Proof: run unit | ✓ DcfCalendarComponent > renders every theme slot
Proof: run unit | ✓ DcfCalendarComponent > renders the day variants outside, today and selected from the theme

**C13** - Accessibility contract against the rendered DOM (AC 13)
Proof: run unit | ✓ DcfCalendarComponent > accessibility contract > names every control and exposes the grid roles
Proof: run unit | ✓ DcfCalendarComponent > accessibility contract > has no dangling id references

### S4 - stories, docs and gates

**C14** - The story file has the canonical set (AC 14)
Proof: `F=src/stories/calendar.stories.ts && grep -q "@decaf-ts/for-angular/calendar" $F && grep -q "getStoryMeta" $F && grep -q "title: 'Components/Calendar'" $F && for s in Default FirstDayOfWeek WithEvents SelectedDate Locales CallerClasses DarkMode; do grep -q "export const $s" $F || { echo "missing $s"; exit 1; }; done && grep -q 'fn()' $F`

**C15** - Component README (60-120 lines) and the entry README use the new names (AC 15)
Proof: `R=src/calendar/components/calendar/README.md && n=$(wc -l < $R) && test $n -ge 60 && test $n -le 120 && grep -q 'ngx-decaf-calendar' $R && grep -q 'ngx-decaf-calendar' src/calendar/README.md && ! grep -nP '(?<![\w-])decaf-calendar\b' src/calendar/README.md | grep -v ngx-decaf-calendar`

**C16** - The full suite passes and `dist/lib` exposes `./calendar` with the component and the root fesm has none of it (AC 16)
Proof: `NO_COLOR=1 npx ng test app --watch=false`
Proof: `node -e "if(!require('./dist/lib/package.json').exports['./calendar']) process.exit(1)" && grep -q DcfCalendarComponent dist/lib/fesm2022/decaf-ts-for-angular-calendar.mjs && ! grep -l DcfCalendarComponent dist/lib/fesm2022/decaf-ts-for-angular.mjs`

**C17** - The day states survive Tailwind ordering: today shows a primary border, selected shows white text on a primary background, outside-month days are dimmed, in light and dark; only one of base/variant colour utilities is present per state (Verifier finding 1)
Proof: run unit | ✓ DcfCalendarComponent > day states > applies exactly one border, background and text colour utility per state
Proof: `! awk '/^  dayDefault/{f=0} f{print} /^  day:/{f=1}' src/calendar/components/calendar/theme.ts | grep -E 'border-transparent|bg-transparent'`

**C18** - The upstream CSS intent is kept: white markers on the selected day, focus-visible outline offset, forced-colors, prefers-reduced-motion and the small-screen size step (finding 2)
Proof: run unit | ✓ DcfCalendarComponent > css intent > keeps white markers on the selected day
Proof: `T=src/calendar/components/calendar && grep -qE "forced-colors" $T/theme.ts $T/calendar.component.scss && grep -qE "motion-reduce|prefers-reduced-motion" $T/theme.ts $T/calendar.component.scss && grep -q "outline-offset\|outline-offset-2" $T/theme.ts $T/calendar.component.scss`

**C19** - The calendar region is named by the `label` input (or its translated default) and not by the month title: no `aria-labelledby` on the section (finding 3)
Proof: run unit | ✓ DcfCalendarComponent > accessibility contract > names the region with the label input and the translated default
Proof: `! grep -n 'aria-labelledby' src/calendar/components/calendar/calendar.component.html`

**C20** - Stronger proofs: the translated default labels are proven with a catalog value that differs from any English literal; both outputs are proven as real `OutputRef`s emitting; locale is proven with `pt` set before mount and with an undefined current language (findings 4, 5)
Proof: run unit | ✓ DcfCalendarComponent > shows the translated default labels from a catalog that differs from the literals
Proof: run unit | ✓ DcfCalendarComponent > locale > follows pt when the app language is pt before mount
Proof: run unit | ✓ DcfCalendarComponent > locale > falls back to en when the app language is undefined

**C21** - Every story is controlled: FirstDayOfWeek, Locales, WithEvents, SelectedDate and CallerClasses navigate and select (finding 6)
Proof: `F=src/stories/calendar.stories.ts && test "$(grep -c 'render:' $F)" -ge 6`

**C22** - The README documents that an empty `locale` follows the app language and that writing a value back stops following it (finding 5)
Proof: `grep -qi 'follows the app language' src/calendar/components/calendar/README.md && grep -qi 'two-way\|\[(locale)\]' src/calendar/components/calendar/README.md`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| upstream inputs (11) | year C3 · month C3 · selectedDate C3 · events C3 · today C3 · firstDayOfWeek C3 · label C3 · previousMonthLabel C3 · nextMonthLabel C3 · todayLabel C3 · instanceId C3 | - |
| outputs (2) | dateSelected C7 · monthChange C7 | - |
| IDecafComponent members (5) | className C3 · uid C3 · locale C10 · refreshing C3 · enableDarkMode C11 | - |
| public helpers (11) | toDateKey C5 · parseDateKey C5 · normalizeDateKey C1 · normalizeYearMonth C5 · addDaysToDateKey C5 · weekdayIndexOf C1 · buildMonthGrid C5 · groupEventsByDate C5 · formatMonthTitle C5 · formatDayLabel C1 · weekdayLabels C1 | - |
| theme slots (18) | root C12 · header C12 · title C12 · nav C12 · today C12 · icon C12 · grid C12 · row C12 · weekdays C12 · weekday C12 · day C12 · dayOutside C12 · dayToday C12 · daySelected C12 · dayNumber C12 · markers C12 · marker C12 · markerMore C12 | - |
| label keys (4) | label C9 · previous_month C9 · next_month C9 · today C9 | - |
| stories (7) | Default C14 · FirstDayOfWeek C14 · WithEvents C14 · SelectedDate C14 · Locales C14 · CallerClasses C14 · DarkMode C14 | - |
| doors (3) | rename without alias C1 · locale model following the app language C10 · types merged into theme C1 | - |
| spec exclusions (2) | angular.json C5 · tsconfig.spec.json C5 | - |

## Swept

- validation: C5 C8 (invalid dates, months and keys are normalised or ignored)
- failure modes: C5 (invalid locale falls back)
- idempotency: n/a - presentation only
- authorization: n/a - client component
- concurrency: n/a - synchronous
- data lifecycle: C7 (controlled view: the host owns month and selection)
- dependency failure: C5 (Intl failure fallbacks)
- state transitions: C7 C8 (month and selection requests, roving focus)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** answers 2026-11-12: label defaults translated by default (AD-005); locale follows the app language (AD-006)
- **Dispatched:** Verifier at HEAD 3d61493 (diff 5b63d7d..3d61493)
- **Boundary:** C1-C16 closed at 3d61493; check_proofs 52 pass
- **Abandoned:** none
- **Walked:** n/a - no capture binds
