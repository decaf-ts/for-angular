/**
 * @module calendar/components/calendar/theme
 * @description Types, theme contract and locale labels of the calendar entry point.
 */

/**
 * Day of the week used as the first column of the month grid.
 *
 * `0` is Sunday and `1` is Monday, matching `Date.prototype.getDay()`.
 *
 * @category Calendar
 */
export type CalendarWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Direction of a requested month change.
 *
 * @category Calendar
 */
export type CalendarMonthDirection = 'previous' | 'next' | 'today';

/**
 * Host-owned event or marker projected onto a calendar date.
 *
 * The calendar is presentation only: it renders the supplied events and never
 * creates, edits, persists or schedules them.
 *
 * @property id - Stable unique identifier of the event within the host list.
 * @property date - Local calendar date in `YYYY-MM-DD` form.
 * @property title - Human-readable event title used for markers and accessible labels.
 * @property color - Optional CSS colour applied to the day marker.
 * @property data - Optional host payload carried through untouched.
 *
 * @typeParam T - Host payload type carried in {@link CalendarEvent.data}.
 * @category Calendar
 */
export interface CalendarEvent<T = unknown> {
  readonly id: string;
  readonly date: string;
  readonly title: string;
  readonly color?: string;
  readonly data?: T;
}

/**
 * One rendered cell of the month grid.
 *
 * @property date - Local calendar date in `YYYY-MM-DD` form.
 * @property year - Calendar year of the cell.
 * @property month - Calendar month of the cell, `1`-based.
 * @property day - Day of the month of the cell.
 * @property inMonth - Whether the cell belongs to the rendered month or is a
 * leading/trailing day from an adjacent month.
 * @property isToday - Whether the cell matches the resolved today.
 * @property isSelected - Whether the cell matches {@link DcfCalendarComponent.selectedDate}.
 * @property events - Events projected onto the cell, in host order.
 *
 * @category Calendar
 */
export interface CalendarDay {
  readonly date: string;
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly inMonth: boolean;
  readonly isToday: boolean;
  readonly isSelected: boolean;
  readonly isRangeStart: boolean;
  readonly isRangeEnd: boolean;
  readonly isInRange: boolean;
  readonly isDisabled: boolean;
  readonly events: readonly CalendarEvent[];
}

/**
 * One row of the month grid.
 *
 * @property key - Stable key for template tracking (`YYYY-MM-DD` of the first cell).
 * @property days - The seven cells of the row.
 *
 * @category Calendar
 */
export interface CalendarWeek {
  readonly key: string;
  readonly days: readonly CalendarDay[];
}

/**
 * Emitted when a date cell is activated.
 *
 * @property date - Newly selected local date in `YYYY-MM-DD` form.
 * @property previousDate - Previously selected date, or `null` when nothing was selected.
 * @property year - Calendar year of the selected date.
 * @property month - Calendar month of the selected date, `1`-based.
 * @property day - Day of the month of the selected date.
 *
 * @category Calendar
 */
export interface CalendarSelectionEvent {
  readonly date: string;
  readonly previousDate: string | null;
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

/** A controlled date range, with a null end while the user chooses its second date. */
export interface CalendarSelectedRange {
  readonly start: string;
  readonly end: string | null;
}

/** Completed range emitted after its end date is chosen. */
export interface CalendarRangeSelectionEvent {
  readonly start: string;
  readonly end: string;
}

/** Calendar selection behavior. */
export type CalendarSelectionMode = 'single' | 'range';

/**
 * Emitted when the user requests a different month.
 *
 * The component is controlled: it does not change the rendered month itself.
 * The host updates `year` and `month` after accepting the request.
 *
 * @property year - Requested calendar year.
 * @property month - Requested calendar month, `1`-based.
 * @property previousYear - Calendar year rendered before the request.
 * @property previousMonth - Calendar month rendered before the request, `1`-based.
 * @property direction - How the request was triggered.
 *
 * @category Calendar
 */
export interface CalendarMonthChangeEvent {
  readonly year: number;
  readonly month: number;
  readonly previousYear: number;
  readonly previousMonth: number;
  readonly direction: CalendarMonthDirection;
}

/**
 * Options accepted by {@link buildMonthGrid}.
 *
 * @property year - Calendar year to render.
 * @property month - Calendar month to render, `1`-based.
 * @property firstDayOfWeek - First column of the grid.
 * @property today - Local date considered today, in `YYYY-MM-DD` form.
 * @property selected - Selected local date, in `YYYY-MM-DD` form, or `null`.
 * @property events - Host events projected onto the grid.
 *
 * @category Calendar
 */
export interface CalendarMonthGridOptions {
  readonly year: number;
  readonly month: number;
  readonly firstDayOfWeek: CalendarWeekday;
  readonly today: string;
  readonly selected: string | null;
  readonly events: readonly CalendarEvent[];
  readonly selectedRange?: CalendarSelectedRange | null;
  readonly isDateDisabled?: (date: string) => boolean;
  readonly minDate?: string | null;
  readonly maxDate?: string | null;
}

/**
 * Short and full label pair of one weekday column.
 *
 * @property short - Abbreviated label rendered in the column header.
 * @property long - Full label used as the column header accessible name.
 *
 * @category Calendar
 */
export interface CalendarWeekdayLabel {
  readonly short: string;
  readonly long: string;
}

/** @description Tailwind class slots rendered by the calendar template. @category Calendar */
export interface ICalendarTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly nav: string;
  readonly today: string;
  readonly icon: string;
  readonly grid: string;
  readonly row: string;
  readonly weekdays: string;
  readonly weekday: string;
  readonly day: string;
  readonly dayDefault: string;
  readonly dayOutside: string;
  readonly dayToday: string;
  readonly daySelected: string;
  readonly dayInRange: string;
  readonly dayRangeStart: string;
  readonly dayRangeEnd: string;
  readonly dayDisabled: string;
  readonly dayNumber: string;
  readonly markers: string;
  readonly marker: string;
  readonly markerMore: string;
}

/** @description Tailwind theme contract for the calendar. @category Calendar */
export const calendarTheme = {
  root: 'dcf-calendar flex min-w-0 flex-col gap-2 text-gray-900 dark:text-white',
  header: 'dcf-calendar__header flex flex-wrap items-center gap-2',
  title:
    'dcf-calendar__title my-0 flex-1 text-center text-[1.05rem] font-bold text-gray-900 dark:text-white max-[640px]:text-base',
  nav: 'dcf-calendar__nav dcf-touch-target inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-gray-200 bg-white px-2.5 text-gray-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 motion-reduce:transition-none dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800',
  today:
    'dcf-calendar__today dcf-touch-target inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 motion-reduce:transition-none dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800',
  icon: 'dcf-calendar__icon block h-5 w-5',
  grid: 'dcf-calendar__grid flex min-w-0 flex-col gap-0.5',
  row: 'dcf-calendar__row grid grid-cols-7 gap-0.5',
  weekdays: 'dcf-calendar__weekdays',
  weekday:
    'dcf-calendar__weekday px-1 py-1.5 text-center text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 max-[640px]:text-[0.65rem]',
  day: 'dcf-calendar__day dcf-touch-target relative flex min-h-11 min-w-0 flex-col items-center justify-start gap-0.5 rounded-lg px-0.5 py-1 text-sm hover:border-gray-200 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 dark:hover:border-gray-700 dark:hover:bg-gray-800 forced-colors:outline-[Highlight] motion-reduce:transition-none max-[640px]:min-h-10',
  dayDefault: 'dcf-calendar__day--default border border-transparent bg-transparent text-gray-900 dark:text-white',
  dayOutside: 'dcf-calendar__day--outside border border-transparent bg-transparent text-gray-400 dark:text-gray-500',
  dayToday:
    'dcf-calendar__day--today border border-primary-500 bg-transparent text-gray-900 dark:text-white forced-colors:border-[CanvasText]',
  daySelected:
    'dcf-calendar__day--selected border border-primary-500 bg-primary-500 text-white hover:border-primary-500 hover:bg-primary-600 dark:bg-primary-500 dark:hover:bg-primary-600 [&_.dcf-calendar__marker]:bg-white! [&_.dcf-calendar__marker]:opacity-90 forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:border-[Highlight]',
  dayInRange:
    'dcf-calendar__day--in-range rounded-none border-transparent bg-primary-100 text-gray-900 hover:border-transparent hover:bg-primary-200 dark:bg-primary-900 dark:text-white dark:hover:bg-primary-800',
  dayRangeStart:
    'dcf-calendar__day--range-start rounded-r-none border-primary-500 bg-primary-500 text-white hover:border-primary-500 hover:bg-primary-600 dark:bg-primary-500 dark:hover:bg-primary-600',
  dayRangeEnd:
    'dcf-calendar__day--range-end rounded-l-none border-primary-500 bg-primary-500 text-white hover:border-primary-500 hover:bg-primary-600 dark:bg-primary-500 dark:hover:bg-primary-600',
  dayDisabled:
    'dcf-calendar__day--disabled cursor-not-allowed opacity-40 hover:border-transparent hover:bg-transparent dark:hover:border-transparent dark:hover:bg-transparent',
  dayNumber: 'dcf-calendar__day-number tabular-nums leading-tight',
  markers: 'dcf-calendar__markers flex min-h-1 items-center justify-center gap-0.5',
  marker: 'dcf-calendar__marker h-1 w-1 rounded-full bg-primary-500',
  markerMore: 'dcf-calendar__marker-more text-[10px] font-bold leading-none',
} as const satisfies ICalendarTheme;
