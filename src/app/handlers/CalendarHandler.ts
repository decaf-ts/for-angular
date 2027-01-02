/**
 * @module app/handlers/CalendarHandler
 * @description Handler for the calendar model route: the seeded month grid, the event editor
 * (title input, color select, add/clear-day/reset actions) and the status/date/count badges.
 * @summary State and actions that the hand-written page kept in signals live here as statics,
 * wired through `@uionrender` / `@uionclick`; the hosted calendar is driven through the
 * the calendar component models. Badge strings are plain English, following the
 * BarcodeHandler precedent for handler-driven diagnostics.
 */
import {
  CalendarEvent,
  type CalendarMonthChangeEvent,
  type CalendarSelectionEvent,
} from '@decaf-ts/for-angular/calendar';
import { NgxEventHandler } from '@decaf-ts/for-angular';

/** @description Writable model signal surface the handler drives. */
interface IWritable<T> {
  (): T;
  set(value: T): void;
}

/** @description Output reference the handler subscribes once. */
interface IOutput<E> {
  subscribe(fn: (event: E) => void): void;
}

/** @description Title input members the handler uses. */
interface ICalendarTitleInput {
  label: () => string;
  inputEvent: IOutput<{ value: unknown; event: Event }>;
  value: IWritable<unknown>;
  /**
   * Public write path of the field: updates the bound form control and the value model. The
   * engine binds fields to reactive controls, so the control is the single writer of the
   * rendered input; a bare `value.set` would not clear the visible value.
   */
  setValue?(value: unknown): void;
}

/** @description Color select members the handler uses. */
interface ICalendarColorSelect {
  label: () => string;
  changeEvent: IOutput<{ value: unknown; event: Event }>;
  value: IWritable<unknown>;
  /** Public write path of the select: updates the value model, form control and display. */
  handleSelect(value: unknown, event?: Event): void;
}

/** @description Badge members the handler writes. */
interface ICalendarBadge {
  className: () => string;
  content: IWritable<string | undefined>;
}

/** @description Calendar host members the handler drives. */
interface ICalendar {
  dateSelectedEvent: IOutput<CalendarSelectionEvent>;
  monthNavigateEvent: IOutput<CalendarMonthChangeEvent>;
  calendarEvents: IWritable<readonly CalendarEvent[]>;
  selectedDate: IWritable<string | null>;
  year: IWritable<number>;
  month: IWritable<number>;
}

/** @description Payload seed for the demo events, relative to today. */
const SEED_EVENTS = [
  { title: 'Design review', offset: 0, color: '#2563eb' },
  { title: 'Release window', offset: 2, color: '#16a34a' },
  { title: 'Team sync', offset: 5, color: '#d97706' },
  { title: 'Retrospective', offset: -3, color: '#dc2626' },
];

/** @description Color choices mirrored by the model's select options. */
const COLOR_VALUES = ['#2563eb', '#16a34a', '#d97706', '#dc2626'];

/** @description Default color of a new event. */
const DEFAULT_COLOR = COLOR_VALUES[0];

/**
 * @description Drives the calendar model route from the handler side.
 * @class CalendarHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/CalendarHandler
 */
export class CalendarHandler extends NgxEventHandler {
  /** @description Calendar captured by the render hook. */
  static calendar?: ICalendar;
  /** @description Title input captured by the render hook. */
  static titleInput?: ICalendarTitleInput;
  /** @description Color select captured by the render hook. */
  static colorSelect?: ICalendarColorSelect;
  /** @description Status badge captured by the render hook. */
  static statusBadge?: ICalendarBadge;
  /** @description Selected-date badge captured by the render hook. */
  static dateBadge?: ICalendarBadge;
  /** @description Event-count badge captured by the render hook. */
  static countBadge?: ICalendarBadge;

  /** @description Components already subscribed, so a repeated render hook never subscribes twice. */
  private static readonly wired = new WeakSet<object>();
  /** @description Current event title from the input. */
  private static title = '';
  /** @description Current color choice from the select. */
  private static color = DEFAULT_COLOR;
  /** @description Selected local date, mirrored from the host model. */
  private static selectedDate = '';
  /** @description Id counter for created demo events. */
  private static nextEventId = SEED_EVENTS.length + 1;

  /**
   * @description Builds the initial seeded events for a given today key.
   * @param {string} todayKey - Local `YYYY-MM-DD` key of today.
   * @return {CalendarEvent[]} The seeded event list.
   */
  static initialEvents(todayKey: string): CalendarEvent[] {
    const base = new Date(`${todayKey}T12:00:00`);
    return SEED_EVENTS.flatMap((seed, index) => {
      const date = new Date(base);
      date.setDate(date.getDate() + seed.offset);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      return [{ id: `demo-event-${index + 1}`, date: key, title: seed.title, color: seed.color }];
    });
  }

  /**
   * @description Captures the calendar host, the editor inputs and the badges, and wires their outputs.
   * @summary Called bound to the component. The kind is read from the component's shape; the
   * badges from their `className` discriminator.
   * @param {unknown} component - Rendered component instance.
   * @return {Promise<void>} Resolves after the capture.
   */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<ICalendar & ICalendarTitleInput & ICalendarColorSelect & ICalendarBadge>;

    if (target.className && typeof target.className === 'function') {
      const classes = target.className();
      if (classes.includes('dcf-calendar-model__status')) CalendarHandler.statusBadge = target as ICalendarBadge;
      else if (classes.includes('dcf-calendar-model__date')) {
        CalendarHandler.dateBadge = target as ICalendarBadge;
        CalendarHandler.setDateBadge();
      } else if (classes.includes('dcf-calendar-model__count')) {
        CalendarHandler.countBadge = target as ICalendarBadge;
        CalendarHandler.syncCount();
      }
      if (
        classes.includes('dcf-calendar-model__status') ||
        classes.includes('dcf-calendar-model__date') ||
        classes.includes('dcf-calendar-model__count')
      ) {
        return;
      }
    }

    if (target.monthNavigateEvent && target.dateSelectedEvent && target.calendarEvents) {
      if (CalendarHandler.wired.has(component as object)) return;
      CalendarHandler.calendar = target as ICalendar;
      // First render (or route re-entry): apply the demo defaults — today selected and the seeded
      // events — mirroring the hand-written page's constructor initialization.
      CalendarHandler.applyDefaults();
      CalendarHandler.setStatus('—');
      CalendarHandler.wire(component as object, target.dateSelectedEvent, (event) => {
        CalendarHandler.selectedDate = event.date;
        CalendarHandler.calendar?.selectedDate.set(event.date);
        CalendarHandler.setDateBadge();
        CalendarHandler.syncCount();
        CalendarHandler.setStatus(`Selected ${event.date}`);
      });
      CalendarHandler.wire(component as object, target.monthNavigateEvent, (event) => {
        CalendarHandler.calendar?.year.set(event.year);
        CalendarHandler.calendar?.month.set(event.month);
        CalendarHandler.setStatus(`Month ${event.year}-${String(event.month).padStart(2, '0')} (${event.direction})`);
      });
      CalendarHandler.setDateBadge();
      CalendarHandler.syncCount();
      return;
    }

    if (
      target.inputEvent &&
      typeof target.label === 'function' &&
      target.label() === 'calendarPage.event_title_label'
    ) {
      CalendarHandler.titleInput = target as ICalendarTitleInput;
      CalendarHandler.wire(target, target.inputEvent, (detail) => {
        const value = typeof detail.value === 'string' ? detail.value : '';
        CalendarHandler.title = value;
        CalendarHandler.titleInput?.value.set(value);
      });
      return;
    }

    if (target.changeEvent && typeof target.label === 'function') {
      if (target.label() === 'calendarPage.event_color_label') {
        CalendarHandler.colorSelect = target as ICalendarColorSelect;
        CalendarHandler.wire(target, target.changeEvent, (detail) => {
          const value = typeof detail.value === 'string' ? detail.value : '';
          if (COLOR_VALUES.includes(value)) CalendarHandler.color = value;
        });
        CalendarHandler.colorSelect.handleSelect(CalendarHandler.color);
      }
    }
  }

  /**
   * @description Runs the model-route actions: add event, clear the selected day, reset the demo.
   * @param {unknown} _component - Component that emitted the click.
   * @param {unknown} _event - Original click event.
   * @param {unknown} prop - Property that owns the click.
   * @return {Promise<void>} Resolves after the action.
   */
  override async handleClick(_component: unknown, _event: unknown, prop: unknown): Promise<void> {
    if (prop === 'addEvent') CalendarHandler.addEvent();
    else if (prop === 'clearDateEvents') CalendarHandler.clearDateEvents();
    else if (prop === 'reset') CalendarHandler.reset();
  }

  /**
   * @description Adds one event on the selected date from the current title and color.
   * @summary Empty titles or dates are ignored, mirroring the hand-written page.
   * @return {void}
   */
  static addEvent(): void {
    const title = CalendarHandler.title.trim();
    const calendar = CalendarHandler.calendar;
    if (!title || !calendar || !CalendarHandler.selectedDate) return;
    const id = `demo-event-${CalendarHandler.nextEventId++}`;
    calendar.calendarEvents.set([
      ...calendar.calendarEvents(),
      { id, date: CalendarHandler.selectedDate, title, color: CalendarHandler.color },
    ]);
    CalendarHandler.title = '';
    CalendarHandler.clearTitleInput();
    CalendarHandler.syncCount();
    CalendarHandler.setStatus(`Added "${title}"`);
  }

  /**
   * @description Removes every event of the selected date.
   * @return {void}
   */
  static clearDateEvents(): void {
    const calendar = CalendarHandler.calendar;
    if (!calendar || !CalendarHandler.selectedDate) return;
    calendar.calendarEvents.set(
      calendar.calendarEvents().filter((event) => event.date !== CalendarHandler.selectedDate)
    );
    CalendarHandler.syncCount();
    CalendarHandler.setStatus(`Cleared events on ${CalendarHandler.selectedDate}`);
  }

  /**
   * @description Restores the demo defaults: today's view, seeded events and cleared inputs.
   * @return {void}
   */
  static reset(): void {
    CalendarHandler.applyDefaults();
    CalendarHandler.setStatus('Calendar demo reset.');
  }

  /**
   * @description Applies the demo defaults to the captured calendar and the editor state:
   * today's view, seeded events, cleared title/color. Mirrors the hand-written page's
   * constructor initialization and is also the route's first-render state.
   * @return {void}
   */
  private static applyDefaults(): void {
    const calendar = CalendarHandler.calendar;
    const todayKey = CalendarHandler.todayKey();
    const now = new Date();
    if (calendar) {
      calendar.year.set(now.getFullYear());
      calendar.month.set(now.getMonth() + 1);
      calendar.selectedDate.set(todayKey);
      calendar.calendarEvents.set(CalendarHandler.initialEvents(todayKey));
    }
    CalendarHandler.selectedDate = todayKey;
    CalendarHandler.title = '';
    CalendarHandler.clearTitleInput();
    CalendarHandler.color = DEFAULT_COLOR;
    CalendarHandler.colorSelect?.handleSelect?.(DEFAULT_COLOR);
    CalendarHandler.nextEventId = SEED_EVENTS.length + 1;
    CalendarHandler.setDateBadge();
    CalendarHandler.syncCount();
  }

  /**
   * @description Clears the captured title input: writes the bound form control through the
   * field `setValue` when available (a bare value-model write does not reach the rendered
   * input), falling back to the value model for value-only inputs.
   * @return {void}
   */
  private static clearTitleInput(): void {
    const input = CalendarHandler.titleInput;
    if (!input) return;
    if (typeof input.setValue === 'function') input.setValue('');
    else input.value.set('');
  }

  /**
   * @description Computes the local `YYYY-MM-DD` key of today.
   * @return {string} The today key.
   */
  static todayKey(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  /** @description Writes the selected-date badge. */
  private static setDateBadge(): void {
    CalendarHandler.dateBadge?.content.set(CalendarHandler.selectedDate || '—');
  }

  /** @description Writes the event-count badge for the selected date. */
  private static syncCount(): void {
    const count = (CalendarHandler.calendar?.calendarEvents() ?? []).filter(
      (event) => event.date === CalendarHandler.selectedDate
    ).length;
    CalendarHandler.countBadge?.content.set(`${count} event${count === 1 ? '' : 's'} on this date`);
  }

  /**
   * @description Writes the status badge with a plain diagnostic string.
   * @param {string} text - The status text.
   * @return {void}
   */
  private static setStatus(text: string): void {
    CalendarHandler.statusBadge?.content.set(text);
  }

  /**
   * @description Subscribes one output exactly once, keyed by the output reference itself
   * (a component can carry several outputs, so the component identity is not the guard key).
   * @param {object} component - Captured component.
   * @param {IOutput<E>} output - The output reference.
   * @param {Function} fn - Listener.
   * @template E
   * @return {void}
   */
  private static wire<E>(_component: object, output: IOutput<E>, fn: (event: E) => void): void {
    if (CalendarHandler.wired.has(output as unknown as object)) return;
    CalendarHandler.wired.add(output as unknown as object);
    output.subscribe(fn);
  }
}
