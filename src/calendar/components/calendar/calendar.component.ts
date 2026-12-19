/**
 * @module calendar/components/calendar/calendar.component
 * @description Month-grid calendar component module.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import type {
  CalendarDay,
  CalendarEvent,
  CalendarMonthChangeEvent,
  CalendarMonthDirection,
  CalendarRangeSelectionEvent,
  CalendarSelectedRange,
  CalendarSelectionMode,
  CalendarSelectionEvent,
  CalendarWeekday,
} from './theme';
import { calendarTheme } from './theme';
import type { ICalendarTheme } from './theme';
import {
  addDaysToDateKey,
  buildMonthGrid,
  compareDateKeys,
  formatDayLabel,
  formatMonthTitle,
  normalizeDateKey,
  normalizeYearMonth,
  parseDateKey,
  toDateKey,
  weekdayIndexOf,
  weekdayLabels,
} from './calendar.utils';

/**
 * @description Controlled month-grid calendar with host-owned selection and events.
 * @summary Renders a fixed six-week grid, selection, event markers and month navigation.
 * @example
 * ```html
 * <ngx-decaf-calendar [year]="year()" [month]="month()"
 *   [selectedDate]="selectedDate()" (dateSelectedEvent)="selectedDate.set($event.date)"
 *   (monthNavigateEvent)="year.set($event.year); month.set($event.month)" />
 * ```
 * @category Calendar
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-calendar',
  standalone: true,
  imports: [CommonModule, DcfTranslatePipe],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCalendarComponent implements IDecafComponent {
  readonly theme: ICalendarTheme = calendarTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly mediaService = inject(NgxMediaService);
  private readonly translateService = inject(TranslateService);
  private readonly appLanguage = signal(this.translateService.currentLang || 'en');
  private readonly focusDate = signal<string | null>(null);

  /** Resolved handler callbacks written by the rendering engine. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});
  /** Resolved event callbacks written by the rendering engine. */
  readonly events = model<Record<string, UIFunctionLike>>({});

  /** Calendar year to render. */
  readonly year = model<number>(new Date().getFullYear());
  /** Calendar month to render, `1`-based. Out-of-range values roll into adjacent years. */
  readonly month = model<number>(new Date().getMonth() + 1);
  /** Selected local date in `YYYY-MM-DD` form, or `null` when nothing is selected. */
  readonly selectedDate = model<string | null>(null);
  /** Range selection state, retained while the host changes month inputs. */
  readonly selectedRange = model<CalendarSelectedRange | null>(null);
  /** Select one date or a start/end range. */
  readonly selectionMode = input<CalendarSelectionMode>('single');
  /** Optional predicate that disables a date key. */
  readonly isDateDisabled = input<((date: string) => boolean) | null>(null);
  /** Earliest selectable local date key. */
  readonly minDate = input<string | null>(null);
  /** Latest selectable local date key. */
  readonly maxDate = input<string | null>(null);
  /** Events and markers projected onto dates. Invalid dates are ignored. */
  readonly calendarEvents = model<readonly CalendarEvent[]>([]);
  /** Local date considered today, in `YYYY-MM-DD` form. Defaults to the host's clock. */
  readonly today = input<string | null>(null);
  /** BCP 47 locale used for month and weekday names; empty follows the app language. */
  readonly locale = model<string>('');
  /** First column of the week grid (`0` Sunday, `1` Monday). */
  readonly firstDayOfWeek = input<CalendarWeekday>(1);
  /** Accessible name of the calendar region; empty uses the translated default. */
  readonly label = input('');
  /** Accessible name of the previous-month button; empty uses the translated default. */
  readonly previousMonthLabel = input('');
  /** Accessible name of the next-month button; empty uses the translated default. */
  readonly nextMonthLabel = input('');
  /** Label of the today button; empty uses the translated default. */
  readonly todayLabel = input('');
  /** Optional prefix for template ids. */
  readonly instanceId = input('');
  /** Caller-provided CSS classes joined with the root theme slot. */
  readonly className = input('');
  /** Per-instance id used when `instanceId` is empty. */
  readonly uid = input(`dcf-calendar-${generateRandomValue()}`);
  /** Whether the calendar is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);
  /** Emitted when a date cell is activated. */
  readonly dateSelectedEvent = output<CalendarSelectionEvent>();
  /** Emitted after the range end is chosen. */
  readonly rangeSelectedEvent = output<CalendarRangeSelectionEvent>();
  /** Emitted when the user requests a different month; the view updates when the host writes back. */
  readonly monthNavigateEvent = output<CalendarMonthChangeEvent>();

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${calendarTheme.root} ${this.className()}`);
  /** Prefix used for template ids. */
  readonly resolvedInstanceId = computed(() => this.instanceId() || this.uid());
  /** Active locale: explicit input, app language, then English. */
  readonly effectiveLocale = computed(() => this.locale() || this.appLanguage() || 'en');
  /** Resolved `today` key, preferring the deterministic input override. */
  readonly todayKey = computed(() => normalizeDateKey(this.today()) ?? toDateKey(new Date()));
  /** Requested year/month, normalized so navigation never renders an invalid grid. */
  readonly view = computed(() => {
    const now = new Date();
    const year = Number.isFinite(this.year()) ? this.year() : now.getFullYear();
    const month = Number.isFinite(this.month()) ? this.month() : now.getMonth() + 1;
    return normalizeYearMonth(year, month);
  });
  /** Localized month and year heading. */
  readonly monthTitle = computed(() => formatMonthTitle(this.view().year, this.view().month, this.effectiveLocale()));
  /** Localized weekday labels in grid order. */
  readonly weekdays = computed(() => weekdayLabels(this.firstDayOfWeek(), this.effectiveLocale()));
  /** Six weeks of day cells for the rendered month. */
  readonly weeks = computed(() =>
    buildMonthGrid({
      year: this.view().year,
      month: this.view().month,
      firstDayOfWeek: this.firstDayOfWeek(),
      today: this.todayKey(),
      selected: this.selectionMode() === 'single' ? normalizeDateKey(this.selectedDate()) : null,
      selectedRange: this.selectionMode() === 'range' ? this.normalizedRange() : null,
      isDateDisabled: this.isDateDisabled() ?? undefined,
      minDate: this.minDate(),
      maxDate: this.maxDate(),
      events: this.calendarEvents(),
    })
  );
  /** Date that participates in the tab order; every other day is `tabindex=-1`. */
  readonly tabbableDate = computed(() => {
    const days = this.weeks().flatMap((week) => week.days);
    const enabled = (key: string | null): boolean => !!key && days.some((day) => day.date === key && !day.isDisabled);
    const focus = this.focusDate();
    if (enabled(focus)) return focus;
    const selected =
      this.selectionMode() === 'range'
        ? (this.normalizedRange()?.start ?? null)
        : normalizeDateKey(this.selectedDate());
    if (enabled(selected)) return selected;
    const today = this.todayKey();
    if (enabled(today)) return today;
    return (
      days.find((day) => day.inMonth && !day.isDisabled)?.date ?? days.find((day) => !day.isDisabled)?.date ?? null
    );
  });

  constructor() {
    this.translateService.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ lang }) => this.appLanguage.set(lang || 'en'));
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Builds an accessible day name from its localized date and event titles. */
  dayAriaLabel(day: CalendarDay): string {
    const label = formatDayLabel(day.date, this.effectiveLocale());
    const titles = day.events.map((event) => event.title).filter(Boolean);
    const rangeLabels = [
      day.isRangeStart ? this.translateService.instant('component.calendar.range_start') : '',
      day.isRangeEnd ? this.translateService.instant('component.calendar.range_end') : '',
    ].filter(Boolean);
    const parts = [label, ...rangeLabels, titles.length ? titles.join(', ') : ''].filter(Boolean);
    return parts.join(': ');
  }
  /** Requests the previous month without changing the controlled view. */
  handlePreviousMonth(): void {
    const view = this.view();
    this.emitMonthChange(view.year, view.month - 1, 'previous');
  }
  /** Requests the next month without changing the controlled view. */
  handleNextMonth(): void {
    const view = this.view();
    this.emitMonthChange(view.year, view.month + 1, 'next');
  }
  /** Requests today's month and selects today. */
  handleGoToToday(): void {
    const today = this.todayKey();
    const date = parseDateKey(today);
    if (!date || this.isDateUnavailable(today)) return;
    this.focusDate.set(today);
    this.emitMonthChange(date.getFullYear(), date.getMonth() + 1, 'today');
    const todayDay = this.weeks()
      .flatMap((week) => week.days)
      .find((day) => day.date === today);
    if (todayDay) {
      this.handleSelect(todayDay);
    } else {
      this.emitDateSelected(today);
      this.selectRangeDate(today);
    }
    this.focusAfterRender(today);
  }
  /** Selects the supplied day and emits its selection payload. */
  handleSelect(day: CalendarDay): void {
    if (day.isDisabled) return;
    this.focusDate.set(day.date);
    this.emitDateSelected(day.date);
    this.selectRangeDate(day.date);
  }
  private selectRangeDate(key: string): void {
    if (this.selectionMode() !== 'range') return;
    const range = this.normalizedRange();
    if (!range || range.end) {
      this.selectedRange.set({ start: key, end: null });
      return;
    }
    if (compareDateKeys(key, range.start) < 0) {
      this.selectedRange.set({ start: key, end: null });
      return;
    }
    const completed = { start: range.start, end: key };
    this.selectedRange.set(completed);
    this.rangeSelectedEvent.emit(completed);
  }
  /** Handles arrow and week-edge keyboard navigation. */
  handleDayKeydown(event: KeyboardEvent, day: CalendarDay): void {
    let offset: number | null = null;
    switch (event.key) {
      case 'ArrowLeft':
        offset = -1;
        break;
      case 'ArrowRight':
        offset = 1;
        break;
      case 'ArrowUp':
        offset = -7;
        break;
      case 'ArrowDown':
        offset = 7;
        break;
      case 'Home':
        offset = -weekdayIndexOf(day.date, this.firstDayOfWeek());
        break;
      case 'End':
        offset = 6 - weekdayIndexOf(day.date, this.firstDayOfWeek());
        break;
      default:
        return;
    }
    event.preventDefault();
    let target = addDaysToDateKey(day.date, offset);
    let attempts = 0;
    const step = Math.sign(offset);
    while (target && step !== 0 && this.isDateUnavailable(target) && attempts < 42) {
      target = addDaysToDateKey(target, step);
      attempts += 1;
    }
    if (!target) return;
    if (this.isDateUnavailable(target)) return;
    this.focusDate.set(target);
    const targetDate = parseDateKey(target);
    const view = this.view();
    if (targetDate && (targetDate.getFullYear() !== view.year || targetDate.getMonth() + 1 !== view.month)) {
      const direction: CalendarMonthDirection =
        targetDate.getFullYear() < view.year ||
        (targetDate.getFullYear() === view.year && targetDate.getMonth() + 1 < view.month)
          ? 'previous'
          : 'next';
      this.emitMonthChange(targetDate.getFullYear(), targetDate.getMonth() + 1, direction);
    }
    this.focusAfterRender(target);
  }
  private emitDateSelected(key: string): void {
    const date = parseDateKey(key);
    if (!date) return;
    this.dateSelectedEvent.emit({
      date: key,
      previousDate: normalizeDateKey(this.selectedDate()),
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    });
  }
  private normalizedRange(): CalendarSelectedRange | null {
    const range = this.selectedRange();
    const start = normalizeDateKey(range?.start);
    if (!start) return null;
    return { start, end: normalizeDateKey(range?.end) };
  }
  private isDateUnavailable(key: string): boolean {
    const minDate = normalizeDateKey(this.minDate());
    const maxDate = normalizeDateKey(this.maxDate());
    return (!!minDate && key < minDate) || (!!maxDate && key > maxDate) || (this.isDateDisabled()?.(key) ?? false);
  }
  private emitMonthChange(year: number, month: number, direction: CalendarMonthDirection): void {
    const view = this.view();
    const target = normalizeYearMonth(year, month);
    this.monthNavigateEvent.emit({
      year: target.year,
      month: target.month,
      previousYear: view.year,
      previousMonth: view.month,
      direction,
    });
  }
  private focusAfterRender(key: string): void {
    afterNextRender(() => this.focusDay(key), { injector: this.injector });
  }
  private focusDay(key: string): void {
    this.host.nativeElement.querySelector<HTMLElement>(`[data-calendar-date="${key}"]`)?.focus();
  }
}
