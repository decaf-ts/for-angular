# Calendar component

`DcfCalendarComponent` renders a controlled month grid with host supplied event markers. It supports single-date selection by default and optional range selection. It is exported from `@decaf-ts/for-angular/calendar` as `ngx-decaf-calendar`.

## Usage

```ts
import { DcfCalendarComponent } from '@decaf-ts/for-angular/calendar';
import type { CalendarEvent } from '@decaf-ts/for-angular/calendar';

readonly events: CalendarEvent[] = [];
```

```html
<ngx-decaf-calendar
  [year]="year()"
  [month]="month()"
  [selectedDate]="selectedDate()"
  [calendarEvents]="events"
  (dateSelectedEvent)="selectedDate.set($event.date)"
  (monthNavigateEvent)="year.set($event.year); month.set($event.month)"
/>
```

Range selection is opt-in. Host owns the range and writes changes back through `selectedRange`:

```html
<ngx-decaf-calendar
  selectionMode="range"
  [(selectedRange)]="selectedRange"
  (rangeSelectedEvent)="saveRange($event)"
/>
```

The first activation sets the start. A second activation on or after the start completes the range. An earlier date restarts it. After completion, the next activation begins a fresh range. Range state remains while the host changes the displayed month.

## Controlled state

The host owns `year`, `month`, `selectedDate`, `selectedRange`, and `calendarEvents`, and decides whether to apply emitted changes. The component does not change its rendered month after navigation. `monthNavigateEvent` reports the normalized target, the prior rendered month and the direction (`previous`, `next` or `today`). `dateSelectedEvent` reports every activated date and the previous single selection. In range mode, the host updates `selectedRange`; `rangeSelectedEvent` emits only when a range end is selected.

## Inputs

| Input                | Default           | Contract                                                                                                                                                                                                                        |
| -------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `year`               | Current year      | Calendar year.                                                                                                                                                                                                                  |
| `month`              | Current month     | One based; values outside 1–12 roll into adjacent years.                                                                                                                                                                        |
| `selectedDate`       | `null`            | Selected local date key (`YYYY-MM-DD`) in single mode.                                                                                                                                                                          |
| `selectionMode`      | `'single'`        | `'single'` preserves the existing one-date interaction; `'range'` enables interval selection.                                                                                                                                   |
| `selectedRange`      | `null`            | Controlled `{ start, end }` date keys. `end` stays `null` while the range is being chosen.                                                                                                                                      |
| `calendarEvents`     | `[]`              | Host owned events; invalid date keys are ignored.                                                                                                                                                                               |
| `isDateDisabled`     | No dates disabled | Callback returning `true` disables that local date key. Disabled dates cannot start or complete a range and are skipped by keyboard date movement.                                                                              |
| `minDate`            | `null`            | Optional inclusive earliest selectable local date key.                                                                                                                                                                          |
| `maxDate`            | `null`            | Optional inclusive latest selectable local date key.                                                                                                                                                                            |
| `today`              | Host clock        | Optional local date key for deterministic rendering.                                                                                                                                                                            |
| `locale`             | Empty             | Follows the app language while empty; a supplied BCP 47 locale wins. With two-way binding `[(locale)]`, writing a value back sets an explicit locale and stops following later app language changes until the value is cleared. |
| `firstDayOfWeek`     | `1`               | First grid column (`0` Sunday, `1` Monday).                                                                                                                                                                                     |
| `label`              | Translated        | Accessible name of the calendar region.                                                                                                                                                                                         |
| `previousMonthLabel` | Translated        | Accessible name of the previous month control.                                                                                                                                                                                  |
| `nextMonthLabel`     | Translated        | Accessible name of the next month control.                                                                                                                                                                                      |
| `todayLabel`         | Translated        | Visible label of the today control.                                                                                                                                                                                             |
| `instanceId`         | `''`              | Optional prefix for rendered IDs; otherwise `uid` is used.                                                                                                                                                                      |
| `className`          | `''`              | Extra classes joined to the theme root.                                                                                                                                                                                         |
| `uid`                | Generated         | Component instance ID fallback.                                                                                                                                                                                                 |
| `refreshing`         | `false`           | `IDecafComponent` refresh model.                                                                                                                                                                                                |
| `enableDarkMode`     | `true`            | Follows `NgxMediaService` palette when enabled.                                                                                                                                                                                 |

## Outputs

| Output          | Payload                                                             |
| --------------- | ------------------------------------------------------------------- |
| `dateSelectedEvent`  | `{ date, previousDate, year, month, day }` for each activated date. |
| `rangeSelectedEvent` | `{ start, end }` when the user completes a range.                   |
| `monthNavigateEvent` | `{ year, month, previousYear, previousMonth, direction }`           |

## Grid and event behavior

The grid always contains six rows of seven days. Leading and trailing dates remain selectable unless disabled by `isDateDisabled`, `minDate` or `maxDate`. A day shows at most three event markers and a `+N` overflow count; event order follows the host list. Event titles are appended to the localized day accessible name.

Exactly one enabled day participates in the tab order: the focused date, selected date, today, or first in-month date in that order. Arrow keys move by one day or one week; Home and End move to the week edges. Disabled dates are skipped by keyboard movement. Crossing a month boundary emits a request while preserving the controlled view. Range endpoints and interior dates are exposed as selected, and the accessible day name identifies range starts and ends.

## Theme and accessibility

`calendarTheme` in `theme.ts` defines the class slots used by the template, including range and disabled-day states. Outside-month day numbers use `text-gray-600` (`dark:text-gray-400`), which meets WCAG AA contrast in both palettes, including the `hover:bg-gray-100` cell hover. The nav button and the today/day cells size from `--dcf-control-height` (36px desktop / 44px narrow/touch; no `.dcf-touch-target`), the title reads `text-lg` and the weekday/marker labels `text-xs` from the derived scale. Tailwind utilities include light and dark palette variants; caller classes are added through `className`. Native buttons expose translated accessible names. The grid uses `grid`, `row`, `columnheader` and `gridcell` roles; range mode exposes multi-selection, selected dates use `aria-selected`, and today uses `aria-current="date"`. IDs are prefixed per instance and all label references resolve.

## Date helpers and tests

The public date helpers in `calendar.utils.ts` preserve local date semantics and reject impossible keys. Their contracts and the component behavior are covered in `calendar.utils.spec.ts` and `calendar.component.spec.ts`, including invalid event dates, month rollovers, single and range selection, disabled dates, locale changes, palette reaction and theme slots.

## Do not regress

- Keep month navigation controlled by the host.
- Keep default single-date mode and its existing `selectedDate` / `dateSelectedEvent` contract.
- Keep range state while navigating between months.
- Keep the 42 cell grid and roving keyboard tab stop.
- Keep invalid date events out of the rendered grid.
- Keep translated empty label defaults and app language locale behavior.
- Keep both upstream helper and component specs enabled in `ng test for-angular-app`.
