/**
 * @module for-angular/calendar/calendar.component.spec
 * @summary SAA-1484 component contract for the controlled month-grid calendar.
 * @description Proves the grid/day rendering, selection and month-change output
 * emission, host-controlled view, event markers, roving-tabindex keyboard
 * navigation and the accessible day labels of `DcfCalendarComponent`.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { OutputRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of } from 'rxjs';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type {
  CalendarEvent,
  CalendarMonthChangeEvent,
  CalendarRangeSelectionEvent,
  CalendarSelectionEvent,
} from './theme';
import { DcfCalendarComponent } from './calendar.component';
import { calendarTheme } from './theme';

interface CalendarInputs {
  year?: number;
  month?: number;
  selectedDate?: string | null;
  calendarEvents?: readonly CalendarEvent[];
  today?: string | null;
  locale?: string;
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  enableDarkMode?: boolean;
  selectionMode?: 'single' | 'range';
  selectedRange?: { start: string; end: string | null } | null;
  isDateDisabled?: ((date: string) => boolean) | null;
  minDate?: string | null;
  maxDate?: string | null;
}

function render(
  inputs: CalendarInputs = {},
  options: { currentLang?: string; translations?: Record<string, string> } = {}
): ComponentFixture<DcfCalendarComponent> {
  const langChanges = new Subject<{ lang: string }>();
  const translationChanges = new Subject<unknown>();
  const defaultLanguageChanges = new Subject<unknown>();
  const translations: Record<string, string> = {
    'component.calendar.label': 'Calendar',
    'component.calendar.previous_month': 'Previous month',
    'component.calendar.next_month': 'Next month',
    'component.calendar.today': 'Today',
    'component.calendar.range_start': 'Range start',
    'component.calendar.range_end': 'Range end',
    'component.calendar.label.pt': 'Calendário',
    'component.calendar.previous_month.pt': 'Mês anterior',
    'component.calendar.next_month.pt': 'Próximo mês',
    'component.calendar.today.pt': 'Hoje',
    ...options.translations,
  };
  const translate = {
    currentLang: Object.hasOwn(options, 'currentLang') ? options.currentLang : 'en',
    onLangChange: langChanges,
    onTranslationChange: translationChanges,
    onDefaultLangChange: defaultLanguageChanges,
    get: (key: string | string[]) =>
      of(Array.isArray(key) ? key.map((item) => translations[item] ?? item) : (translations[key] ?? key)),
    instant: (key: string | string[]) =>
      Array.isArray(key) ? key.map((item) => translations[item] ?? item) : (translations[key] ?? key),
  };
  const media = {
    isDarkModeSignal: signal(false),
    toggleClass: (element: ElementRef<HTMLElement>, className: string, enabled: boolean) => {
      element.nativeElement.classList.toggle(className, enabled);
    },
  };
  TestBed.configureTestingModule({
    imports: [DcfCalendarComponent],
    providers: [
      { provide: TranslateService, useValue: translate },
      { provide: NgxMediaService, useValue: media },
    ],
  });
  const fixture = TestBed.createComponent(DcfCalendarComponent);
  const defaults: CalendarInputs = {
    year: 2024,
    month: 3,
    selectedDate: null,
    calendarEvents: [],
    today: '2024-03-15',
    locale: 'en-GB',
    firstDayOfWeek: 1,
  };
  for (const [name, value] of Object.entries({ ...defaults, ...inputs })) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return fixture;
}

function expectSlotRendered(classes: string, root: HTMLElement): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root.querySelectorAll<HTMLElement>('*')).find((element) =>
    tokens.every((token) => element.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
  for (const token of tokens) expect(rendered?.classList.contains(token), `${classes} -> ${token}`).toBe(true);
}

function dayButton(fixture: ComponentFixture<DcfCalendarComponent>, key: string): HTMLButtonElement {
  const button = fixture.nativeElement.querySelector(`[data-calendar-date="${key}"]`) as HTMLButtonElement | null;
  if (!button) {
    throw new Error(`No day button rendered for ${key}`);
  }
  return button;
}

function press(fixture: ComponentFixture<DcfCalendarComponent>, key: string, button: HTMLButtonElement): void {
  button.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  fixture.detectChanges();
}

describe('DcfCalendarComponent', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders seven weekday headers and a fixed forty-two-cell grid', () => {
    const fixture = render();
    const host: HTMLElement = fixture.nativeElement;

    expect(host.querySelectorAll('[role="columnheader"]')).toHaveLength(7);
    expect(host.querySelectorAll('[role="gridcell"]')).toHaveLength(42);
    expect(host.querySelectorAll('.dcf-calendar__week')).toHaveLength(6);
    expect(host.querySelector('.dcf-calendar__title')?.textContent).toContain('March 2024');
    expect(host.querySelector('.dcf-calendar__title')?.getAttribute('aria-live')).toBe('polite');
    expect(host.querySelector('.dcf-calendar__grid')?.getAttribute('role')).toBe('grid');
  });

  it('normalizes an out-of-range month into the adjacent year', () => {
    const fixture = render({ year: 2024, month: 13, today: '2025-01-10' });

    expect(fixture.componentInstance.view()).toEqual({ year: 2025, month: 1 });
    expect(fixture.componentInstance.monthTitle()).toContain('January 2025');
    expect(fixture.nativeElement.querySelector('[role="gridcell"]')).not.toBeNull();
  });

  it('emits the selection with the previous date and marks the selected day', () => {
    const fixture = render({ selectedDate: '2024-03-01' });
    const emitted: CalendarSelectionEvent[] = [];
    fixture.componentInstance.dateSelectedEvent.subscribe((event) => emitted.push(event));

    expect(dayButton(fixture, '2024-03-01').getAttribute('aria-selected')).toBe('true');

    dayButton(fixture, '2024-03-05').click();

    expect(emitted).toEqual([
      {
        date: '2024-03-05',
        previousDate: '2024-03-01',
        year: 2024,
        month: 3,
        day: 5,
      },
    ]);
  });

  it('keeps single-date selection as the default and does not mark a range grid multi-selectable', () => {
    const fixture = render();
    const grid = fixture.nativeElement.querySelector('[role="grid"]');

    expect(fixture.componentInstance.selectionMode()).toBe('single');
    expect(grid.hasAttribute('aria-multiselectable')).toBe(false);
  });

  it('starts, completes, restarts and then begins a new range', () => {
    const fixture = render({ selectionMode: 'range' });
    const completed: CalendarRangeSelectionEvent[] = [];
    fixture.componentInstance.rangeSelectedEvent.subscribe((range) => completed.push(range));

    dayButton(fixture, '2024-03-12').click();
    expect(fixture.componentInstance.selectedRange()).toEqual({ start: '2024-03-12', end: null });
    dayButton(fixture, '2024-03-15').click();
    expect(fixture.componentInstance.selectedRange()).toEqual({ start: '2024-03-12', end: '2024-03-15' });
    expect(completed).toEqual([{ start: '2024-03-12', end: '2024-03-15' }]);

    dayButton(fixture, '2024-03-10').click();
    expect(fixture.componentInstance.selectedRange()).toEqual({ start: '2024-03-10', end: null });
    dayButton(fixture, '2024-03-20').click();
    dayButton(fixture, '2024-03-22').click();
    expect(fixture.componentInstance.selectedRange()).toEqual({ start: '2024-03-22', end: null });
    expect(completed).toEqual([
      { start: '2024-03-12', end: '2024-03-15' },
      { start: '2024-03-10', end: '2024-03-20' },
    ]);
  });

  it('marks every date in the range selected and announces its endpoints', () => {
    const fixture = render({
      selectionMode: 'range',
      selectedRange: { start: '2024-03-12', end: '2024-03-15' },
    });
    const grid = fixture.nativeElement.querySelector('[role="grid"]');

    expect(grid.getAttribute('aria-multiselectable')).toBe('true');
    for (const date of ['2024-03-12', '2024-03-13', '2024-03-14', '2024-03-15']) {
      expect(dayButton(fixture, date).getAttribute('aria-selected')).toBe('true');
    }
    expect(dayButton(fixture, '2024-03-12').getAttribute('aria-label')).toContain('Range start');
    expect(dayButton(fixture, '2024-03-15').getAttribute('aria-label')).toContain('Range end');
  });

  it('retains controlled range selection while the host changes months', () => {
    const fixture = render({
      selectionMode: 'range',
      selectedRange: { start: '2024-03-28', end: '2024-04-03' },
    });
    fixture.componentRef.setInput('month', 4);
    fixture.detectChanges();

    expect(dayButton(fixture, '2024-04-01').getAttribute('aria-selected')).toBe('true');
    expect(dayButton(fixture, '2024-04-03').classList.contains('dcf-calendar__day--range-end')).toBe(true);
  });

  it('disables dates outside bounds or matching the callback and skips them by keyboard', () => {
    const fixture = render({
      selectedDate: '2024-03-13',
      minDate: '2024-03-10',
      maxDate: '2024-03-20',
      isDateDisabled: (date) => date === '2024-03-14',
    });
    const emitted: CalendarSelectionEvent[] = [];
    fixture.componentInstance.dateSelectedEvent.subscribe((event) => emitted.push(event));

    expect(dayButton(fixture, '2024-03-09').disabled).toBe(true);
    expect(dayButton(fixture, '2024-03-14').getAttribute('aria-disabled')).toBe('true');
    dayButton(fixture, '2024-03-14').click();
    expect(emitted).toHaveLength(0);
    press(fixture, 'ArrowRight', dayButton(fixture, '2024-03-13'));
    expect(fixture.componentInstance.tabbableDate()).toBe('2024-03-15');
  });

  it('activates a range exactly once with Enter and Space', () => {
    const fixture = render({ selectionMode: 'range' });
    const completed: CalendarRangeSelectionEvent[] = [];
    fixture.componentInstance.rangeSelectedEvent.subscribe((range) => completed.push(range));
    const start = dayButton(fixture, '2024-03-12');
    const end = dayButton(fixture, '2024-03-15');

    press(fixture, 'Enter', start);
    start.click();
    press(fixture, ' ', end);
    end.click();

    expect(completed).toEqual([{ start: '2024-03-12', end: '2024-03-15' }]);
  });

  it('emits normalized month changes without changing the controlled view', () => {
    const fixture = render({ year: 2024, month: 1 });
    const emitted: CalendarMonthChangeEvent[] = [];
    fixture.componentInstance.monthNavigateEvent.subscribe((event) => emitted.push(event));
    const host: HTMLElement = fixture.nativeElement;

    (host.querySelector('[data-calendar-nav="previous"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(emitted.at(-1)).toEqual({
      year: 2023,
      month: 12,
      previousYear: 2024,
      previousMonth: 1,
      direction: 'previous',
    });
    expect(fixture.componentInstance.view()).toEqual({ year: 2024, month: 1 });
    expect(host.querySelector('.dcf-calendar__title')?.textContent).toContain('January 2024');

    (host.querySelector('[data-calendar-nav="next"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(emitted.at(-1)).toEqual({
      year: 2024,
      month: 2,
      previousYear: 2024,
      previousMonth: 1,
      direction: 'next',
    });
  });

  it('today requests the today month and selects the today date', () => {
    const fixture = render({ year: 2024, month: 1, today: '2024-03-15' });
    const monthEvents: CalendarMonthChangeEvent[] = [];
    const selectionEvents: CalendarSelectionEvent[] = [];
    fixture.componentInstance.monthNavigateEvent.subscribe((event) => monthEvents.push(event));
    fixture.componentInstance.dateSelectedEvent.subscribe((event) => selectionEvents.push(event));

    (fixture.nativeElement.querySelector('[data-calendar-nav="today"]') as HTMLButtonElement).click();

    expect(monthEvents.at(-1)).toEqual({
      year: 2024,
      month: 3,
      previousYear: 2024,
      previousMonth: 1,
      direction: 'today',
    });
    expect(selectionEvents.at(-1)?.date).toBe('2024-03-15');
    // The component is controlled: the host must apply the emitted month.
    expect(fixture.componentInstance.view()).toEqual({ year: 2024, month: 1 });
  });

  it('marks the today cell with aria-current', () => {
    const fixture = render({ year: 2024, month: 3, today: '2024-03-15' });

    expect(dayButton(fixture, '2024-03-15').getAttribute('aria-current')).toBe('date');
    expect(fixture.nativeElement.querySelectorAll('[role="gridcell"][aria-current="date"]')).toHaveLength(1);
  });

  it('renders at most three event markers plus an overflow count', () => {
    const events: CalendarEvent[] = [
      { id: 'one', date: '2024-03-10', title: 'One' },
      { id: 'two', date: '2024-03-10', title: 'Two' },
      { id: 'three', date: '2024-03-10', title: 'Three' },
      { id: 'four', date: '2024-03-10', title: 'Four' },
      { id: 'invalid', date: '2024-02-30', title: 'Invalid' },
    ];
    const fixture = render({ calendarEvents: events });
    const cell = dayButton(fixture, '2024-03-10');

    expect(cell.querySelectorAll('.dcf-calendar__marker')).toHaveLength(3);
    expect(cell.querySelector('.dcf-calendar__marker-more')?.textContent).toContain('+1');
    expect(cell.getAttribute('aria-label')).toContain('One, Two, Three, Four');
    expect(fixture.nativeElement.querySelectorAll('.dcf-calendar__marker')).toHaveLength(3);
  });

  it('keeps exactly one day in the tab order using the selected date', () => {
    const fixture = render({ selectedDate: '2024-03-12' });

    const tabbable = fixture.nativeElement.querySelectorAll('[role="gridcell"][tabindex="0"]');
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0].getAttribute('data-calendar-date')).toBe('2024-03-12');
    expect(fixture.nativeElement.querySelectorAll('[role="gridcell"][tabindex="-1"]')).toHaveLength(41);
  });

  it('falls back to today, then the first in-month day, for the tab stop', () => {
    const withToday = render({ today: '2024-03-15' });
    expect(
      withToday.nativeElement.querySelector('[role="gridcell"][tabindex="0"]')?.getAttribute('data-calendar-date')
    ).toBe('2024-03-15');

    withToday.componentRef.setInput('today', '2024-01-01');
    withToday.detectChanges();
    expect(
      withToday.nativeElement.querySelector('[role="gridcell"][tabindex="0"]')?.getAttribute('data-calendar-date')
    ).toBe('2024-03-01');
  });

  it('moves the roving tab stop with arrow, Home and End keys', () => {
    const fixture = render({ selectedDate: '2024-03-13' });

    press(fixture, 'ArrowRight', dayButton(fixture, '2024-03-13'));
    expect(
      fixture.nativeElement.querySelector('[role="gridcell"][tabindex="0"]')?.getAttribute('data-calendar-date')
    ).toBe('2024-03-14');

    press(fixture, 'ArrowDown', dayButton(fixture, '2024-03-14'));
    expect(fixture.componentInstance.tabbableDate()).toBe('2024-03-21');

    press(fixture, 'Home', dayButton(fixture, '2024-03-21'));
    expect(fixture.componentInstance.tabbableDate()).toBe('2024-03-18');

    press(fixture, 'End', dayButton(fixture, '2024-03-18'));
    expect(fixture.componentInstance.tabbableDate()).toBe('2024-03-24');

    press(fixture, 'ArrowUp', dayButton(fixture, '2024-03-24'));
    expect(fixture.componentInstance.tabbableDate()).toBe('2024-03-17');

    press(fixture, 'ArrowLeft', dayButton(fixture, '2024-03-17'));
    expect(fixture.componentInstance.tabbableDate()).toBe('2024-03-16');
  });

  it('requests the adjacent month when keyboard navigation crosses a boundary', () => {
    const fixture = render({ selectedDate: '2024-03-31' });
    const emitted: CalendarMonthChangeEvent[] = [];
    fixture.componentInstance.monthNavigateEvent.subscribe((event) => emitted.push(event));

    press(fixture, 'ArrowRight', dayButton(fixture, '2024-03-31'));
    expect(emitted.at(-1)).toEqual({
      year: 2024,
      month: 4,
      previousYear: 2024,
      previousMonth: 3,
      direction: 'next',
    });

    fixture.componentRef.setInput('selectedDate', '2024-03-01');
    fixture.detectChanges();
    press(fixture, 'ArrowLeft', dayButton(fixture, '2024-03-01'));
    expect(emitted.at(-1)).toEqual({
      year: 2024,
      month: 2,
      previousYear: 2024,
      previousMonth: 3,
      direction: 'previous',
    });
  });

  it('builds the accessible day label from the date and event titles', () => {
    const fixture = render({
      calendarEvents: [{ id: 'e', date: '2024-03-10', title: 'Design review' }],
    });
    const day = fixture.componentInstance
      .weeks()
      .flatMap((week) => week.days)
      .find((candidate) => candidate.date === '2024-03-10');

    expect(day).toBeDefined();
    expect(fixture.componentInstance.dayAriaLabel(day!)).toContain('10 March 2024');
    expect(fixture.componentInstance.dayAriaLabel(day!)).toContain('Design review');
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    const signalMembers = [
      'year',
      'month',
      'selectedDate',
      'selectedRange',
      'selectionMode',
      'isDateDisabled',
      'minDate',
      'maxDate',
      'calendarEvents',
      'handlers',
      'events',
      'today',
      'firstDayOfWeek',
      'label',
      'previousMonthLabel',
      'nextMonthLabel',
      'todayLabel',
      'instanceId',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ] as const;
    for (const member of signalMembers) expect(isSignal(component[member])).toBe(true);
    const dateSelected: OutputRef<CalendarSelectionEvent> = component.dateSelectedEvent;
    const rangeSelected: OutputRef<CalendarRangeSelectionEvent> = component.rangeSelectedEvent;
    const monthChange: OutputRef<CalendarMonthChangeEvent> = component.monthNavigateEvent;
    const emittedDates: CalendarSelectionEvent[] = [];
    const emittedMonths: CalendarMonthChangeEvent[] = [];
    dateSelected.subscribe((event) => emittedDates.push(event));
    monthChange.subscribe((event) => emittedMonths.push(event));
    rangeSelected.subscribe(() => undefined);
    dayButton(fixture, '2024-03-16').click();
    fixture.nativeElement.querySelector('[data-calendar-nav="next"]').click();
    expect(emittedDates.map((event) => event.date)).toEqual(['2024-03-16']);
    expect(emittedMonths.map((event) => event.direction)).toEqual(['next']);
    const decafComponent: IDecafComponent = component;
    expect(isSignal(decafComponent.className)).toBe(true);
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = render();
    fixture.componentRef.setInput('className', 'caller-calendar custom-width');
    fixture.detectChanges();
    expect(fixture.componentInstance.elementClass()).toContain(calendarTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-calendar custom-width');
    expect(fixture.nativeElement.querySelector('section').className).toContain('caller-calendar');
  });

  it('prefixes template ids with instanceId when set and with uid otherwise', () => {
    const fixture = render();
    fixture.componentRef.setInput('uid', 'calendar-uid');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h2').id).toBe('calendar-uid-title');
    fixture.componentRef.setInput('instanceId', 'calendar-instance');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h2').id).toBe('calendar-instance-title');
    expect(fixture.nativeElement.querySelector('[role="grid"]').id).toBe('calendar-instance-grid');
  });

  describe('month boundary examples', () => {
    it('rolls month 13 into January of the next year and month 0 into December of the previous year', () => {
      const fixture = render({ year: 2026, month: 13 });
      expect(fixture.componentInstance.view()).toEqual({ year: 2027, month: 1 });
      expect(fixture.componentInstance.monthTitle()).toBe('January 2027');
      fixture.componentRef.setInput('year', 2026);
      fixture.componentRef.setInput('month', 0);
      fixture.detectChanges();
      expect(fixture.componentInstance.view()).toEqual({ year: 2025, month: 12 });
      expect(fixture.componentInstance.monthTitle()).toBe('December 2025');
    });

    it('shows three markers and a +1 overflow for four events on one date', () => {
      const events = ['One', 'Two', 'Three', 'Four'].map((title, index) => ({
        id: `event-${index}`,
        date: '2024-03-10',
        title,
      }));
      const fixture = render({ calendarEvents: events });
      const cell = dayButton(fixture, '2024-03-10');
      expect(cell.querySelectorAll('.dcf-calendar__marker')).toHaveLength(3);
      expect(cell.querySelector('.dcf-calendar__marker-more')?.textContent?.trim()).toBe('+1');
    });
  });

  describe('controlled behaviour', () => {
    it('keeps the rendered month until the host changes year and month', () => {
      const fixture = render({ year: 2024, month: 3 });
      fixture.nativeElement.querySelector('[data-calendar-nav="next"]').click();
      fixture.detectChanges();
      expect(fixture.componentInstance.view()).toEqual({ year: 2024, month: 3 });
      expect(fixture.nativeElement.querySelector('h2').textContent).toContain('March 2024');
      fixture.componentRef.setInput('month', 4);
      fixture.detectChanges();
      expect(fixture.componentInstance.view()).toEqual({ year: 2024, month: 4 });
      expect(fixture.nativeElement.querySelector('h2').textContent).toContain('April 2024');
    });

    it('emits monthChange with direction previous, next and today', () => {
      const fixture = render({ year: 2024, month: 3, today: '2024-07-12' });
      const emitted: CalendarMonthChangeEvent[] = [];
      fixture.componentInstance.monthNavigateEvent.subscribe((event) => emitted.push(event));
      fixture.nativeElement.querySelector('[data-calendar-nav="previous"]').click();
      fixture.nativeElement.querySelector('[data-calendar-nav="next"]').click();
      fixture.nativeElement.querySelector('[data-calendar-nav="today"]').click();
      expect(emitted.map(({ year, month, direction }) => ({ year, month, direction }))).toEqual([
        { year: 2024, month: 2, direction: 'previous' },
        { year: 2024, month: 4, direction: 'next' },
        { year: 2024, month: 7, direction: 'today' },
      ]);
    });
  });

  describe('keyboard navigation', () => {
    it('moves focus by day and week and to the week edges', () => {
      const fixture = render({ selectedDate: '2024-03-13' });
      press(fixture, 'ArrowRight', dayButton(fixture, '2024-03-13'));
      expect(fixture.componentInstance.tabbableDate()).toBe('2024-03-14');
      press(fixture, 'ArrowDown', dayButton(fixture, '2024-03-14'));
      expect(fixture.componentInstance.tabbableDate()).toBe('2024-03-21');
      press(fixture, 'Home', dayButton(fixture, '2024-03-21'));
      expect(fixture.componentInstance.tabbableDate()).toBe('2024-03-18');
      press(fixture, 'End', dayButton(fixture, '2024-03-18'));
      expect(fixture.componentInstance.tabbableDate()).toBe('2024-03-24');
    });

    it('ignores events with an invalid date', () => {
      const fixture = render({ calendarEvents: [{ id: 'invalid', date: '2024-02-30', title: 'Invalid' }] });
      expect(fixture.nativeElement.querySelectorAll('.dcf-calendar__marker')).toHaveLength(0);
      expect(
        fixture.componentInstance
          .weeks()
          .flatMap((week) => week.days)
          .some((day) => day.events.length > 0)
      ).toBe(false);
    });
  });

  it('shows the translated default labels from a catalog that differs from the literals', () => {
    const fixture = render(
      {},
      {
        translations: {
          'component.calendar.label': '[[pt] Calendário]',
          'component.calendar.previous_month': '[[pt] Mês anterior]',
          'component.calendar.next_month': '[[pt] Próximo mês]',
          'component.calendar.today': '[[pt] Hoje]',
        },
      }
    );
    expect(fixture.nativeElement.querySelector('section').getAttribute('aria-label')).toBe('[[pt] Calendário]');
    expect(fixture.nativeElement.querySelector('[data-calendar-nav="previous"]').getAttribute('aria-label')).toBe(
      '[[pt] Mês anterior]'
    );
    expect(fixture.nativeElement.querySelector('[data-calendar-nav="next"]').getAttribute('aria-label')).toBe(
      '[[pt] Próximo mês]'
    );
    expect(fixture.nativeElement.querySelector('[data-calendar-nav="today"]').textContent.trim()).toBe('[[pt] Hoje]');
  });

  it('lets a label input override its translation', () => {
    const fixture = render();
    fixture.componentRef.setInput('label', 'Reservations');
    fixture.componentRef.setInput('previousMonthLabel', 'Back');
    fixture.componentRef.setInput('nextMonthLabel', 'Forward');
    fixture.componentRef.setInput('todayLabel', 'Current date');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('section').getAttribute('aria-label')).toBe('Reservations');
    expect(fixture.nativeElement.querySelector('[data-calendar-nav="previous"]').getAttribute('aria-label')).toBe(
      'Back'
    );
    expect(fixture.nativeElement.querySelector('[data-calendar-nav="next"]').getAttribute('aria-label')).toBe(
      'Forward'
    );
    expect(fixture.nativeElement.querySelector('[data-calendar-nav="today"]').textContent.trim()).toBe('Current date');
  });

  describe('locale', () => {
    it('follows pt when the app language is pt before mount', () => {
      const fixture = render({ locale: '' }, { currentLang: 'pt' });
      expect(fixture.componentInstance.effectiveLocale()).toBe('pt');
      expect(fixture.componentInstance.monthTitle()).toBe('março de 2024');
    });

    it('falls back to en when the app language is undefined', () => {
      const fixture = render({ locale: '' }, { currentLang: undefined });
      expect(fixture.componentInstance.effectiveLocale()).toBe('en');
      expect(fixture.componentInstance.monthTitle()).toBe('March 2024');
    });

    it('follows the app language when empty', () => {
      const fixture = render({ locale: '' });
      const service = fixture.debugElement.injector.get(TranslateService) as unknown as { currentLang: string };
      service.currentLang = 'pt';
      (fixture.debugElement.injector.get(TranslateService).onLangChange as unknown as Subject<{ lang: string }>).next({
        lang: 'pt',
      });
      fixture.detectChanges();
      expect(fixture.componentInstance.effectiveLocale()).toBe('pt');
      expect(fixture.componentInstance.monthTitle()).toBe('março de 2024');
    });

    it('updates month and weekday names when the language changes', () => {
      const fixture = render({ locale: '' });
      expect(fixture.componentInstance.monthTitle()).toBe('March 2024');
      const service = fixture.debugElement.injector.get(TranslateService) as unknown as { currentLang: string };
      service.currentLang = 'pt';
      (fixture.debugElement.injector.get(TranslateService).onLangChange as unknown as Subject<{ lang: string }>).next({
        lang: 'pt',
      });
      fixture.detectChanges();
      expect(fixture.componentInstance.monthTitle()).toBe('março de 2024');
      expect(fixture.componentInstance.weekdays()[0].long).toBe('segunda-feira');
    });

    it('uses the set locale over the app language', () => {
      const fixture = render({ locale: 'de-DE' });
      const service = fixture.debugElement.injector.get(TranslateService) as unknown as { currentLang: string };
      service.currentLang = 'pt';
      (fixture.debugElement.injector.get(TranslateService).onLangChange as unknown as Subject<{ lang: string }>).next({
        lang: 'pt',
      });
      fixture.detectChanges();
      expect(fixture.componentInstance.effectiveLocale()).toBe('de-DE');
      expect(fixture.componentInstance.monthTitle()).toBe('März 2024');
    });
  });

  it('receives the dark palette class from NgxMediaService', () => {
    const fixture = render();
    const media = fixture.debugElement.injector.get(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
  });

  it('ignores the media service color scheme when enableDarkMode is false', () => {
    const fixture = render({ enableDarkMode: false });
    const media = fixture.debugElement.injector.get(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders every theme slot', () => {
    const fixture = render({
      selectedDate: '2024-03-16',
      today: '2024-03-15',
      calendarEvents: ['One', 'Two', 'Three', 'Four'].map((title, index) => ({
        id: `slot-${index}`,
        date: '2024-03-16',
        title,
      })),
    });
    const root = fixture.nativeElement as HTMLElement;
    const rangeSlots = new Set<string>([
      calendarTheme.dayInRange,
      calendarTheme.dayRangeStart,
      calendarTheme.dayRangeEnd,
      calendarTheme.dayDisabled,
    ]);
    for (const slot of Object.values(calendarTheme)) {
      if (!rangeSlots.has(slot)) expectSlotRendered(slot, root);
    }
    fixture.componentRef.setInput('selectionMode', 'range');
    fixture.componentRef.setInput('selectedRange', { start: '2024-03-12', end: '2024-03-15' });
    fixture.componentRef.setInput('isDateDisabled', (date: string) => date === '2024-03-14');
    fixture.detectChanges();
    for (const slot of rangeSlots) expectSlotRendered(slot, root);
  });

  it('renders the day variants outside, today and selected from the theme', () => {
    const fixture = render({ selectedDate: '2024-03-16', today: '2024-03-15' });
    const root = fixture.nativeElement as HTMLElement;
    expectSlotRendered(calendarTheme.dayOutside, root);
    expectSlotRendered(calendarTheme.dayToday, root);
    expectSlotRendered(calendarTheme.daySelected, root);
  });

  describe('day states', () => {
    it('applies exactly one border, background and text colour utility per state', () => {
      const fixture = render({ selectedDate: '2024-03-16', today: '2024-03-15' });
      const states = [
        {
          date: '2024-03-14',
          colors: ['border', 'border-transparent', 'bg', 'bg-transparent', 'text', 'text-gray-900', 'dark:text-white'],
        },
        {
          date: '2024-03-15',
          colors: ['border', 'border-primary-500', 'bg', 'bg-transparent', 'text', 'text-gray-900', 'dark:text-white'],
        },
        {
          date: '2024-03-16',
          colors: ['border', 'border-primary-500', 'bg', 'bg-primary-500', 'text', 'text-white'],
        },
        {
          date: '2024-02-26',
          colors: [
            'border',
            'border-transparent',
            'bg',
            'bg-transparent',
            'text',
            'text-gray-400',
            'dark:text-gray-500',
          ],
        },
      ];
      for (const state of states) {
        const tokens = dayButton(fixture, state.date).className.split(/\s+/).filter(Boolean);
        const baseColors = tokens.filter((token) =>
          /^(border-(?:transparent|primary-500)|bg-(?:transparent|primary-500)|text-(?:gray-900|gray-400|white))$/.test(
            token
          )
        );
        const darkColors = tokens.filter((token) => /^dark:text-(?:white|gray-500)$/.test(token));
        const expected = state.colors.filter((token) => !['border', 'bg', 'text'].includes(token));
        expect([...baseColors, ...darkColors], state.date).toEqual(expected);
      }

      fixture.componentRef.setInput('selectedDate', '2024-03-15');
      fixture.componentRef.setInput('today', '2024-03-15');
      fixture.detectChanges();
      const selectedToday = dayButton(fixture, '2024-03-15');
      expect(selectedToday.classList.contains('dcf-calendar__day--selected')).toBe(true);
      expect(selectedToday.classList.contains('dcf-calendar__day--today')).toBe(false);

      fixture.componentRef.setInput('selectedDate', '2024-02-26');
      fixture.componentRef.setInput('today', '2024-03-15');
      fixture.detectChanges();
      const selectedOutside = dayButton(fixture, '2024-02-26');
      expect(selectedOutside.classList.contains('dcf-calendar__day--selected')).toBe(true);
      expect(selectedOutside.classList.contains('dcf-calendar__day--outside')).toBe(false);

      fixture.componentRef.setInput('selectedDate', null);
      fixture.componentRef.setInput('today', '2024-02-26');
      fixture.detectChanges();
      const todayOutside = dayButton(fixture, '2024-02-26');
      expect(todayOutside.classList.contains('dcf-calendar__day--today')).toBe(true);
      expect(todayOutside.classList.contains('dcf-calendar__day--outside')).toBe(false);
    });
  });

  describe('css intent', () => {
    it('keeps white markers on the selected day', () => {
      const fixture = render({
        selectedDate: '2024-03-15',
        calendarEvents: [{ id: 'selected-marker', date: '2024-03-15', title: 'Selected marker' }],
      });
      const selected = dayButton(fixture, '2024-03-15');
      expect(selected.className).toContain('[&_.dcf-calendar__marker]:bg-white!');
      expect(selected.querySelector('.dcf-calendar__marker')?.className).toContain('dcf-calendar__marker');
      expect(calendarTheme.day).toContain('focus-visible:outline-offset-2');
      expect(calendarTheme.day).toContain('forced-colors:');
      expect(calendarTheme.day).toContain('motion-reduce:');
      expect(calendarTheme.day).toContain('min-h-(--dcf-control-height)');
      expect(calendarTheme.day).not.toContain('dcf-touch-target');
      expect(calendarTheme.weekday).toContain('text-xs');
      expect(calendarTheme.weekday).not.toContain('max-[640px]:text-[0.65rem]');
      expect(calendarTheme.title).toContain('text-lg');
      expect(calendarTheme.title).not.toContain('max-[640px]:text-base');
      expect(calendarTheme.markerMore).toContain('text-xs');
    });
  });

  describe('accessibility contract', () => {
    it('names the region with the label input and the translated default', () => {
      const fixture = render();
      const region = fixture.nativeElement.querySelector('section');
      expect(region.getAttribute('aria-label')).toBe('Calendar');
      expect(region.hasAttribute('aria-labelledby')).toBe(false);
      fixture.componentRef.setInput('label', 'Bookings');
      fixture.detectChanges();
      expect(region.getAttribute('aria-label')).toBe('Bookings');
      expect(region.hasAttribute('aria-labelledby')).toBe(false);
    });

    it('names every control and exposes the grid roles', () => {
      const fixture = render();
      const root = fixture.nativeElement as HTMLElement;
      for (const button of Array.from(root.querySelectorAll('button'))) {
        expect(button.getAttribute('aria-label') || button.textContent?.trim()).toBeTruthy();
      }
      expect(root.querySelector('[role="grid"]')).toBeTruthy();
      expect(root.querySelectorAll('[role="row"]')).toHaveLength(7);
      expect(root.querySelectorAll('[role="columnheader"]')).toHaveLength(7);
      expect(root.querySelectorAll('[role="gridcell"][aria-selected]')).toHaveLength(42);
    });

    it('has no dangling id references', () => {
      const root = render().nativeElement as HTMLElement;
      const ids = new Set(Array.from(root.querySelectorAll<HTMLElement>('[id]')).map((element) => element.id));
      for (const element of Array.from(
        root.querySelectorAll<HTMLElement>('[for], [aria-describedby], [aria-labelledby]')
      )) {
        for (const attribute of ['for', 'aria-describedby', 'aria-labelledby']) {
          const value = element.getAttribute(attribute);
          if (value) for (const id of value.split(/\s+/)) expect(ids.has(id), `${attribute} -> ${id}`).toBe(true);
        }
      }
    });
  });
});
