# Calendar entry point

The `@decaf-ts/for-angular/calendar` entry exports `DcfCalendarComponent` as the `ngx-decaf-calendar` controlled month-grid component, the calendar date helpers and the calendar theme and types.

The calendar is presentation only. The host supplies the year, month, selected date and events, then applies emitted `monthNavigateEvent` and `dateSelectedEvent` values as needed. The component renders a fixed six week grid with accessible keyboard navigation and up to three event markers per date.

## Import

```ts
import { DcfCalendarComponent } from '@decaf-ts/for-angular/calendar';
import type { CalendarEvent, CalendarMonthChangeEvent, CalendarSelectionEvent } from '@decaf-ts/for-angular/calendar';
```

```html
<ngx-decaf-calendar
  [year]="year()"
  [month]="month()"
  [selectedDate]="selectedDate()"
  [calendarEvents]="events"
  (dateSelectedEvent)="handleSelection($event)"
  (monthNavigateEvent)="handleMonthChange($event)"
/>
```

## Controlled view

`year`, `month` and `selectedDate` remain owned by the consuming host. Previous, next, today and keyboard boundary requests emit `monthNavigateEvent`; the calendar keeps displaying its current inputs until the host updates them. Selecting a cell emits `dateSelectedEvent` with the previous selected date.

## Inputs and outputs

The component accepts the upstream calendar inputs (`year`, `month`, `selectedDate`, `calendarEvents`, `today`, `firstDayOfWeek`, labels and `instanceId`), the selection inputs (`selectionMode`, `selectedRange`, `isDateDisabled`, `minDate`, `maxDate`) plus `className`, `uid`, `locale`, `refreshing` and `enableDarkMode` from `IDecafComponent`. Empty accessible labels use the `component.calendar.*` translations in English and Portuguese. An empty locale follows the current application language; an explicit locale takes precedence.

`dateSelectedEvent` emits `{ date, previousDate, year, month, day }`. `rangeSelectedEvent` emits `{ start, end }` when a range completes. `monthNavigateEvent` emits `{ year, month, previousYear, previousMonth, direction }`, with direction `previous`, `next` or `today`.

## Helpers

The secondary entry exports `toDateKey`, `parseDateKey`, `normalizeDateKey`, `normalizeYearMonth`, `addDaysToDateKey`, `weekdayIndexOf`, `buildMonthGrid`, `groupEventsByDate`, `formatMonthTitle`, `formatDayLabel` and `weekdayLabels`. Dates use local `YYYY-MM-DD` keys. Invalid event dates are ignored, event order is preserved, and a day renders three markers with an overflow count for additional events.

## Component details

See [`components/calendar/README.md`](components/calendar/README.md) for the complete input contract, accessibility behavior, keyboard interactions, theme slots and regression cases. The exported types and `calendarTheme` live beside the component in `components/calendar/theme.ts`.
