/**
 * @module app/handlers/CalendarHandler.spec
 * @summary Handler contract for the calendar model route.
 * @description Proves the shape-based captures of `CalendarHandler` against fake components:
 * the calendar host wiring (selection, month change, seeded events), the title/color captures,
 * the add/clear-day/reset actions and the badge writes. The engine calls handler members unbound,
 * so members are invoked with `render.call(component, component)` to mirror the binding.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import { CalendarHandler } from './CalendarHandler';
import type { CalendarEvent } from '@decaf-ts/for-angular/calendar';

function writable<T>(initial: T) {
  const state = signal<T>(initial);
  return { get: () => state(), set: (value: T) => state.set(value) };
}

function fakeHost(): Record<string, unknown> {
  return {
    selectedDate: writable<string | null>(null),
    calendarEvents: writable<readonly CalendarEvent[]>([]),
    year: writable(2026),
    month: writable(11),
    dateSelectedEvent: new Subject<{
      date: string;
      previousDate: string | null;
      year: number;
      month: number;
      day: number;
    }>(),
    monthNavigateEvent: new Subject<{
      year: number;
      month: number;
      direction: string;
      previousYear: number;
      previousMonth: number;
    }>(),
  };
}

function fakeInput(): Record<string, unknown> {
  return {
    label: () => 'calendarPage.event_title_label',
    inputEvent: new Subject<{ value: unknown; event: Event }>(),
    value: writable(''),
  };
}

function fakeSelect(): Record<string, unknown> {
  return {
    label: () => 'calendarPage.event_color_label',
    changeEvent: new Subject<{ value: unknown; event: Event }>(),
    value: writable('#2563eb'),
    handleSelectOption: vi.fn(),
  };
}

function fakeBadge(marker: string): Record<string, unknown> {
  return { className: () => `dcf-calendar-model__${marker}`, content: writable<string | undefined>('') };
}

function badgeContent(badge: Record<string, unknown>): string | undefined {
  return (badge['content'] as { get: () => string | undefined }).get();
}

describe('CalendarHandler', () => {
  const handler = new CalendarHandler();
  let host: Record<string, unknown>;
  let title: Record<string, unknown>;
  let select: Record<string, unknown>;
  let status: Record<string, unknown>;
  let date: Record<string, unknown>;
  let count: Record<string, unknown>;

  beforeEach(() => {
    vi.restoreAllMocks();
    host = fakeHost();
    title = fakeInput();
    select = fakeSelect();
    status = fakeBadge('status');
    date = fakeBadge('date');
    count = fakeBadge('count');
    void handler.render.call(host, host);
    void handler.render.call(title, title);
    void handler.render.call(select, select);
    void handler.render.call(status, status);
    void handler.render.call(date, date);
    void handler.render.call(count, count);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('captures the host once, seeds today selection and writes the badges', () => {
    expect(CalendarHandler.calendar).toBe(host);
    expect(host['selectedDate']).toBeTruthy();
    // First capture applies the demo defaults: today selected and the four seeded events.
    expect((host['selectedDate'] as { get: () => string }).get()).toBe(CalendarHandler.todayKey());
    expect((host['calendarEvents'] as { get: () => CalendarEvent[] }).get().length).toBe(4);
    expect(typeof badgeContent(date)).toBe('string');
    expect(badgeContent(date)).toBe(CalendarHandler.todayKey());
    expect(badgeContent(count)).toBe('1 event on this date');
    // Subscribing again through a second render must not duplicate listeners (wired WeakSet):
    // route re-entry re-applies the demo defaults but the seed never duplicates.
    void handler.render.call(host, host);
    const events = (host['calendarEvents'] as { get: () => CalendarEvent[] }).get();
    expect(events.length).toBe(4);
    expect(events.map((event) => event.id)).toEqual(['demo-event-1', 'demo-event-2', 'demo-event-3', 'demo-event-4']);
  });

  it('seeds four demo events relative to today on the first reset', () => {
    void handler.handleClick.call(host, host, new Event('click'), 'reset');
    const events = (host['calendarEvents'] as { get: () => CalendarEvent[] }).get();
    expect(events.length).toBe(4);
    expect(badgeContent(status)).toBe('Calendar demo reset.');
    expect(badgeContent(date)).toBe(CalendarHandler.todayKey());
  });

  it('tracks selection and month changes from the host outputs', () => {
    const selection = { date: '2026-11-25', previousDate: null, year: 2026, month: 11, day: 25 };
    (host['dateSelectedEvent'] as Subject<typeof selection>).next(selection);
    expect(CalendarHandler.calendar?.selectedDate.get?.()).toBe('2026-11-25');
    expect(badgeContent(date)).toBe('2026-11-25');
    expect(badgeContent(status)).toBe('Selected 2026-11-25');

    (
      host['monthNavigateEvent'] as Subject<{
        year: number;
        month: number;
        direction: string;
        previousYear: number;
        previousMonth: number;
      }>
    ).next({
      year: 2026,
      month: 12,
      direction: 'next',
      previousYear: 2026,
      previousMonth: 11,
    });
    expect(CalendarHandler.calendar?.year.get?.()).toBe(2026);
    expect(CalendarHandler.calendar?.month.get?.()).toBe(12);
    expect(badgeContent(status)).toBe('Month 2026-12 (next)');
  });

  it('adds an event on the selected date from the title and color captures', () => {
    void handler.handleClick.call(host, host, new Event('click'), 'reset');
    const selection = { date: '2026-11-25', previousDate: null, year: 2026, month: 11, day: 25 };
    (host['dateSelectedEvent'] as Subject<typeof selection>).next(selection);
    (title['inputEvent'] as Subject<{ value: unknown; event: Event }>).next({
      value: 'Invoice run',
      event: new Event('input'),
    });
    (select['changeEvent'] as Subject<{ value: unknown; event: Event }>).next({
      value: '#dc2626',
      event: new Event('change'),
    });

    void handler.handleClick.call(host, host, new Event('click'), 'addEvent');
    const events = (host['calendarEvents'] as { get: () => CalendarEvent[] }).get();
    const added = events.find((event) => event.title === 'Invoice run');
    expect(added?.date).toBe('2026-11-25');
    expect(added?.color).toBe('#dc2626');
    expect(badgeContent(status)).toBe('Added "Invoice run"');
    // The input value model was cleared after the add.
    expect((title['value'] as { get: () => unknown }).get()).toBe('');

    // Empty titles are ignored (no second event).
    (title['inputEvent'] as Subject<{ value: unknown; event: Event }>).next({
      value: '   ',
      event: new Event('input'),
    });
    void handler.handleClick.call(host, host, new Event('click'), 'addEvent');
    expect((host['calendarEvents'] as { get: () => CalendarEvent[] }).get().length).toBe(events.length);
  });

  it('clears every event of the selected date on clearDateEvents', () => {
    void handler.handleClick.call(host, host, new Event('click'), 'reset');
    const selection = { date: '2026-11-25', previousDate: null, year: 2026, month: 11, day: 25 };
    (host['dateSelectedEvent'] as Subject<typeof selection>).next(selection);
    (title['inputEvent'] as Subject<{ value: unknown; event: Event }>).next({
      value: 'Solo',
      event: new Event('input'),
    });
    void handler.handleClick.call(host, host, new Event('click'), 'addEvent');
    expect((host['calendarEvents'] as { get: () => CalendarEvent[] }).get().length).toBe(5);

    void handler.handleClick.call(host, host, new Event('click'), 'clearDateEvents');
    expect(
      (host['calendarEvents'] as { get: () => CalendarEvent[] }).get().every((event) => event.date !== '2026-11-25')
    ).toBe(true);
    expect(badgeContent(count)).toBe('0 events on this date');
  });

  it('writes the color through the select write path on reset', () => {
    void handler.handleClick.call(host, host, new Event('click'), 'reset');
    expect(select['handleSelectOption']).toHaveBeenCalledWith('#2563eb');
  });
});
