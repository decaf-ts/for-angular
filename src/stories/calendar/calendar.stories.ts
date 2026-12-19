import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfCalendarComponent } from '@decaf-ts/for-angular/calendar';
import type {
  CalendarMonthChangeEvent,
  CalendarRangeSelectionEvent,
  CalendarSelectedRange,
  CalendarSelectionEvent,
} from '@decaf-ts/for-angular/calendar';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/calendar
 * @description Storybook examples for the controlled calendar component.
 * @summary Covers controlled navigation and selection, week starts, event markers,
 * locales, caller classes and the dark palette.
 */
const meta: Meta<DcfCalendarComponent> = {
  title: 'Libraries/Calendar',
  component: DcfCalendarComponent,
  ...getStoryMeta([DcfCalendarComponent], [], {
    args: {
      year: 2024,
      month: 3,
      selectedDate: '2024-03-15',
      selectionMode: 'single',
      selectedRange: null,
      isDateDisabled: () => false,
      minDate: null,
      maxDate: null,
      calendarEvents: [],
      today: '2024-03-15',
      locale: '',
      firstDayOfWeek: 1,
      label: '',
      previousMonthLabel: '',
      nextMonthLabel: '',
      todayLabel: '',
      instanceId: 'calendar-story',
      className: '',
      uid: 'calendar-story-uid',
      refreshing: false,
      enableDarkMode: true,
      dateSelectedEvent: fn(),
      rangeSelectedEvent: fn(),
      monthNavigateEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfCalendarComponent>;

function controlledRender(args: Story['args']) {
  const year = signal(args?.year ?? 2024);
  const month = signal(args?.month ?? 3);
  const selectedDate = signal(args?.selectedDate ?? null);
  const selectedRange = signal<CalendarSelectedRange | null>(args?.selectedRange ?? null);
  const dateSelectedEvent = (event: CalendarSelectionEvent): void => {
    args?.dateSelectedEvent?.(event);
    selectedDate.set(event.date);
  };
  const rangeSelectedEvent = (event: CalendarRangeSelectionEvent): void => {
    args?.rangeSelectedEvent?.(event);
    selectedRange.set(event);
  };
  const monthChange = (event: CalendarMonthChangeEvent): void => {
    args?.monthNavigateEvent?.(event);
    year.set(event.year);
    month.set(event.month);
  };
  return {
    props: { ...args, year, month, selectedDate, selectedRange, dateSelectedEvent, rangeSelectedEvent, monthChange },
    template: `<ngx-decaf-calendar
      [year]="year()" [month]="month()" [selectedDate]="selectedDate()"
      [selectionMode]="selectionMode" [(selectedRange)]="selectedRange"
      [isDateDisabled]="isDateDisabled" [minDate]="minDate" [maxDate]="maxDate"
      [calendarEvents]="calendarEvents" [today]="today" [locale]="locale"
      [firstDayOfWeek]="firstDayOfWeek" [label]="label"
      [previousMonthLabel]="previousMonthLabel" [nextMonthLabel]="nextMonthLabel"
      [todayLabel]="todayLabel" [instanceId]="instanceId" [uid]="uid"
      [className]="className" [refreshing]="refreshing" [enableDarkMode]="enableDarkMode"
      (dateSelectedEvent)="dateSelectedEvent($event)" (rangeSelectedEvent)="rangeSelectedEvent($event)"
      (monthNavigateEvent)="monthChange($event)" />`,
  };
}

export const Default: Story = {
  render: (args) => controlledRender(args),
};

export const FirstDayOfWeek: Story = {
  name: 'First day of week',
  render: (args) => {
    const controlled = controlledRender(args);
    return {
      props: controlled.props,
      template: `<div class="grid gap-6 md:grid-cols-2">
        <section><h3 class="mb-2 font-semibold">Monday first</h3><ngx-decaf-calendar [year]="year()" [month]="month()" [selectedDate]="selectedDate()" [calendarEvents]="calendarEvents" [today]="today" [locale]="locale" [firstDayOfWeek]="1" [instanceId]="'calendar-monday'" (dateSelectedEvent)="dateSelectedEvent($event)" (monthNavigateEvent)="monthChange($event)" /></section>
        <section><h3 class="mb-2 font-semibold">Sunday first</h3><ngx-decaf-calendar [year]="year()" [month]="month()" [selectedDate]="selectedDate()" [calendarEvents]="calendarEvents" [today]="today" [locale]="locale" [firstDayOfWeek]="0" [instanceId]="'calendar-sunday'" (dateSelectedEvent)="dateSelectedEvent($event)" (monthNavigateEvent)="monthChange($event)" /></section>
      </div>`,
    };
  },
};

export const WithEvents: Story = {
  args: {
    calendarEvents: [
      { id: 'design', date: '2024-03-12', title: 'Design review', color: '#2563eb' },
      { id: 'planning', date: '2024-03-12', title: 'Planning', color: '#16a34a' },
      { id: 'demo', date: '2024-03-12', title: 'Demo', color: '#ea580c' },
      { id: 'retro', date: '2024-03-12', title: 'Retro', color: '#9333ea' },
      { id: 'release', date: '2024-03-20', title: 'Release', color: '#dc2626' },
    ],
  },
  render: (args) => controlledRender(args),
};

export const SelectedDate: Story = {
  args: { selectedDate: '2024-03-21' },
  render: (args) => controlledRender(args),
};

export const RangeSelection: Story = {
  name: 'Range selection',
  args: {
    year: 2024,
    month: 4,
    selectionMode: 'range',
    selectedRange: { start: '2024-03-28', end: '2024-04-03' },
    minDate: '2024-03-01',
    maxDate: '2024-04-30',
    isDateDisabled: (date: string) => date === '2024-04-15',
  },
  render: (args) => controlledRender(args),
};

export const Locales: Story = {
  name: 'Locales',
  render: (args) => {
    const controlled = controlledRender(args);
    return {
      props: controlled.props,
      template: `<div class="grid gap-6 lg:grid-cols-3">
        <section><h3 class="mb-2 font-semibold">en-GB</h3><ngx-decaf-calendar [year]="year()" [month]="month()" [selectedDate]="selectedDate()" [calendarEvents]="calendarEvents" [today]="today" locale="en-GB" [firstDayOfWeek]="firstDayOfWeek" [instanceId]="'calendar-en'" (dateSelectedEvent)="dateSelectedEvent($event)" (monthNavigateEvent)="monthChange($event)" /></section>
        <section><h3 class="mb-2 font-semibold">pt-BR</h3><ngx-decaf-calendar [year]="year()" [month]="month()" [selectedDate]="selectedDate()" [calendarEvents]="calendarEvents" [today]="today" locale="pt-BR" [firstDayOfWeek]="firstDayOfWeek" [instanceId]="'calendar-pt'" (dateSelectedEvent)="dateSelectedEvent($event)" (monthNavigateEvent)="monthChange($event)" /></section>
        <section><h3 class="mb-2 font-semibold">de-DE</h3><ngx-decaf-calendar [year]="year()" [month]="month()" [selectedDate]="selectedDate()" [calendarEvents]="calendarEvents" [today]="today" locale="de-DE" [firstDayOfWeek]="firstDayOfWeek" [instanceId]="'calendar-de'" (dateSelectedEvent)="dateSelectedEvent($event)" (monthNavigateEvent)="monthChange($event)" /></section>
      </div>`,
    };
  },
};

export const CallerClasses: Story = {
  name: 'Caller classes',
  args: { className: 'max-w-xl rounded-xl border border-gray-200 p-4 dark:border-gray-700' },
  render: (args) => controlledRender(args),
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: (args) => {
    const controlled = controlledRender(args);
    return { ...darkModeTemplate(controlled.template), props: controlled.props };
  },
};
