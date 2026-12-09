# Calendar

**Approved**: 2026-11-12 - user: "segue com as especificações e implementação"; answers to the calendar questions: "Chave traduzida como padrão (Recomendado)" and "Seguir o idioma do app"

## Problem

`@decaf-ts/for-angular/calendar` still ships the upstream `CalendarComponent` (`decaf-calendar`): `host: { class }` binding, a 196-line SCSS with CSS-variable styling and no Tailwind theme, no `theme.ts`, no README of its own, no `IDecafComponent` members (`className`, `elementClass`, `locale` model, `refreshing`, `enableDarkMode`) and no palette reaction, hardcoded English defaults for every visible label, a fixed `en-GB` default locale, types/helpers/component mixed in one flat `components/` folder, an upstream Jest-era spec (34 tests, excluded from `ng test`) and no upstream story. It does not follow the repository component contract.

When this ships, the calendar is `ngx-decaf-calendar` (`DcfCalendarComponent`) under the contract, in its own folder, translated by default in `en`/`pt`, following the app language, with its 34 tests running under Vitest, the theme proven through the DOM, and a story set written in our canonical shape (upstream has none).

Upstream contract (read from `src/calendar/components/*` at b61c10d): inputs `year`, `month` (1-based, out-of-range rolls over), `selectedDate` (`YYYY-MM-DD`), `events`, `today`, `locale` (`en-GB`), `firstDayOfWeek` (`1`), `label`, `previousMonthLabel`, `nextMonthLabel`, `todayLabel`, `instanceId`; outputs `dateSelected` (`CalendarSelectionEvent`), `monthChange` (`CalendarMonthChangeEvent`); controlled (never changes its own month); fixed 42-cell grid; roving tabindex with arrow/Home/End navigation that requests the adjacent month; at most three markers plus an overflow count; day aria-label with event titles; public helpers `toDateKey`, `parseDateKey`, `normalizeDateKey`, `normalizeYearMonth`, `addDaysToDateKey`, `weekdayIndexOf`, `buildMonthGrid`, `groupEventsByDate`, `formatMonthTitle`, `formatDayLabel`, `weekdayLabels` and the public types of `calendar.types.ts`.

## Shape

Reuses `IDecafComponent`, `NgxMediaService`, the translate pipe and `TranslateService`, and `getStoryMeta`; the pure date rules stay in the helper module (`calendar.utils.ts`) and are proven by its spec, the rules that change an outcome in the component are proven by the component spec.

1. `calendar` (exists) moves to its own folder `src/calendar/components/calendar/`: `calendar.component.{ts,html,scss,spec.ts}`, `theme.ts` (theme plus every calendar type and interface), `calendar.utils.ts` and `calendar.utils.spec.ts` (same folder, they only serve this component), `README.md`
2. `public-api` (exists) exports the component, the helpers and the theme; `calendar.types.ts` is merged into `theme.ts` with the same public names
3. `stories` (exists) `src/stories/calendar.stories.ts` is created
4. `test config` (exists) `angular.json` and `tsconfig.spec.json` stop excluding `src/calendar/**/*.spec.ts`
5. i18n catalogs (exist) get the `component.calendar.*` keys in `en` and `pt`

```mermaid
flowchart LR
  A[calendar] -->|2 exports| B[public-api]
  A -->|3 rendered by| C[stories]
  D[test config] -->|4 runs| A
  E[i18n catalogs] -->|5 keys| A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `CalendarComponent`/`decaf-calendar` become `DcfCalendarComponent`/`ngx-decaf-calendar` (AD-007); label inputs default to translated keys (AD-005); `locale` becomes a `model` that follows the app language when empty (AD-006) |
| stored data | none |
| readers | none in the repo (no consumer of `@decaf-ts/for-angular/calendar` outside `src/calendar`; the scrum entry does not use it) |

Data: none - no stored entity is touched.

## Surface

None - nothing consumed outside beyond the package exports named in criterion 1

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Public rename without alias | `import { DcfCalendarComponent } from '@decaf-ts/for-angular/calendar'` | alias export of `CalendarComponent`: rejected by AD-007 |
| `locale` as `model` following the app language | `readonly locale = model<string>('')` with the effective locale `locale() \|\| translate.currentLang \|\| 'en'` | keeping the fixed `en-GB` default: rejected by AD-006 |
| Types merged into `theme.ts` | `import type { CalendarEvent } from '@decaf-ts/for-angular/calendar'` (names unchanged) | a separate `calendar.types.ts`: the component contract puts component-specific types in `theme.ts` |

- Nothing else in this change is hard to reverse

## Criteria

### S1: structure and contract (P1)

**Acceptance Criteria**

1. The system SHALL export `DcfCalendarComponent` (selector `ngx-decaf-calendar`, `@Dynamic()`, OnPush, implementing `IDecafComponent`), the eleven helpers, `calendarTheme`, `ICalendarTheme` and every upstream type name (`CalendarWeekday`, `CalendarMonthDirection`, `CalendarEvent`, `CalendarDay`, `CalendarWeek`, `CalendarSelectionEvent`, `CalendarMonthChangeEvent`, `CalendarMonthGridOptions`, `CalendarWeekdayLabel`) from `src/calendar/public-api.ts`; no `CalendarComponent` class or `decaf-calendar` selector SHALL remain in `src/calendar/**`.
2. The folder `src/calendar/components/calendar/` SHALL contain exactly `README.md`, `calendar.component.html`, `.scss`, `.spec.ts`, `.ts`, `calendar.utils.ts`, `calendar.utils.spec.ts` and `theme.ts`; the component SHALL use `templateUrl`/`styleUrl`, no `host:` metadata, no decorator-style inputs/outputs, `imports: [CommonModule, ...]`, and its root template element SHALL carry the theme root class and the `className` input.
3. The component SHALL expose the upstream signal inputs `year`, `month`, `selectedDate`, `events`, `today`, `firstDayOfWeek`, `label`, `previousMonthLabel`, `nextMonthLabel`, `todayLabel`, `instanceId`, the outputs `dateSelected` and `monthChange`, and the `IDecafComponent` members `className`, `uid`, `locale` (model), `refreshing` (model), `enableDarkMode`, with `elementClass` joining theme and caller classes; the id prefix SHALL be `instanceId()` when set, else `uid()`.
4. Imports from the root lib SHALL use `@decaf-ts/for-angular`; before declaring any helper, constant or type the implementer SHALL search `src/lib/shared/` and reuse an existing equivalent, or flag it.

### S2: behaviour preserved from upstream (P1)

**Acceptance Criteria**

5. The 34 upstream tests (12 component, 22 helper) SHALL run under `ng test app` as Vitest with the same names, no test dropped or weakened, and the `src/calendar/**/*.spec.ts` exclusion SHALL be removed from `angular.json` and `tsconfig.spec.json`.
6. WHEN the component renders THEN it SHALL show seven weekday headers and a fixed 42-cell grid, normalise an out-of-range month into the adjacent year, mark today with `aria-current="date"`, show at most three markers plus a `+N` overflow count, keep exactly one day in the tab order (selected, else today, else first in-month day) and build each day label from the date and the event titles.
   - `month` 13 of 2026 → January 2027; `month` 0 → December of the previous year; 4 events on one date → three markers and `+1`
7. WHEN a date cell is activated THEN `dateSelected` SHALL emit with `previousDate`; WHEN the user requests another month (previous, next, today, or a keyboard move across a month boundary) THEN `monthChange` SHALL emit the normalised target and the component SHALL NOT change its own rendered month (controlled).
8. WHEN arrow keys, Home or End are pressed on a day THEN the roving tab stop and focus SHALL move by day, week or to the week edges; IF an event date is invalid THEN it SHALL be ignored.

### S3: our contracts (P1)

**Acceptance Criteria**

9. WHEN the label inputs are empty THEN the calendar SHALL show the translated defaults `component.calendar.label`, `component.calendar.previous_month`, `component.calendar.next_month` and `component.calendar.today` (AD-005); WHEN an input is set THEN it SHALL override the translation; all four keys SHALL exist in `en.json` and `pt.json`.
10. WHEN `locale` is empty THEN month and weekday names SHALL follow the current app language and update when the language changes (AD-006); WHEN `locale` is set THEN it SHALL win (BCP 47, an invalid value falls back as upstream did).
11. WHILE the app palette is dark and `enableDarkMode` is true the host SHALL carry the dark palette class; WHILE `enableDarkMode` is false the palette SHALL be ignored.
12. The `theme.ts` contract SHALL be proven through the DOM: every slot of `calendarTheme` renders with its tokens, including the day variants outside, today and selected, and the signal inputs SHALL be proven with `isSignal`.
13. The accessibility contract SHALL be proven against the rendered DOM: every control has an accessible name (translated), the grid has `role="grid"`, rows `role="row"`, headers `role="columnheader"`, cells `role="gridcell"` with `aria-selected`, and no id is dangling.

### S4: stories, docs and gates (P1)

**Acceptance Criteria**

14. `src/stories/calendar.stories.ts` SHALL exist (upstream has no story), built with `getStoryMeta`, importing from `@decaf-ts/for-angular/calendar`, title `Components/Calendar`, with `Default` driven by Controls through a controlled host so month and selection changes work, `FirstDayOfWeek` (Monday and Sunday side by side), `WithEvents` (coloured markers and the overflow count), `SelectedDate`, `Locales` (at least `en-GB`, `pt-BR`, `de-DE`), `CallerClasses`, and a closing `Dark mode` that enters in dark; every output wired with `fn()`.
15. `src/calendar/components/calendar/README.md` SHALL document the contract (60-120 lines, English) and `src/calendar/README.md` SHALL use the new names and paths.
16. The gates of the series README SHALL pass and `dist/lib` SHALL expose `./calendar` with `DcfCalendarComponent` while the root fesm contains none of it.

### S5: findings of the verification round

17. The day states today, selected and outside-month SHALL render their border, background and text colours in both palettes (Tailwind ordering: series README rule 14).
18. The upstream CSS intent SHALL be kept (rule 15): white markers on the selected day, outline offset, `forced-colors`, `prefers-reduced-motion`, the small-screen size step.
19. The region SHALL be named by `label` (translated default), not by the month title.
20. Proofs SHALL be strong (real catalog, `pt` before mount, undefined language) and every story SHALL be controlled; the README SHALL document the `locale` follow-the-app-language rule.

## Out of scope

| Excluded | Why |
| --- | --- |
| event creation, editing, drag, recurring events, week/day views | not in upstream; the calendar is presentation only |
| other entries | one spec per entry |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| `instanceId` vs `uid` | `instanceId` stays (upstream API); `uid` is the contract member; prefix = `instanceId() \|\| uid()` | alias resolved through one computed, explicit input wins | y |
| Marker colour | the dynamic `[style.background]` binding stays | the colour is host data, not a static style | y |
| Icons | the inline chevron SVGs may become `ngx-decaf-icon` if it renders the same glyph; otherwise stay inline with `aria-hidden` | reuse the lib icon when equivalent | y |
| Types | merged into `theme.ts`, names unchanged | component contract | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| selector `decaf-calendar`, class `CalendarComponent` | `ngx-decaf-calendar`, `DcfCalendarComponent` | y - AD-007 |
| label inputs default to English literals | default to translated keys, input overrides | y - AD-005 |
| `locale` default `'en-GB'` | empty default following the app language; a set value wins | y - AD-006 |
| outputs `dateSelected`, `monthChange` | unchanged (AD-008) | y - AD-008 |

## Sources

- upstream `for-angular` `src/calendar` at b61c10d (component, helpers, types, 34-test specs) - binding - behaviour to preserve
- `workdocs/ai/specs/components/upstream-112026/README.md` - binding - common contract
- `workdocs/ai/specs/STATE.md` AD-005, AD-006, AD-007
