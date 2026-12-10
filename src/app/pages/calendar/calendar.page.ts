/**
 * @module app/pages/calendar/calendar.page
 * @description Calendar demo page with seeded events and an event editor.
 */
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonContent } from '@ionic/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import {
  DcfCalendarComponent,
  addDaysToDateKey,
  formatMonthTitle,
  toDateKey,
  type CalendarEvent,
  type CalendarMonthChangeEvent,
  type CalendarRangeSelectionEvent,
  type CalendarSelectionEvent,
} from '../../../calendar/public-api';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';

interface EventColor {
  readonly id: string;
  readonly value: string;
  readonly labelKey: string;
}

const EVENT_COLORS: EventColor[] = [
  { id: 'blue', value: '#2563eb', labelKey: 'calendarPage.colors_blue' },
  { id: 'green', value: '#16a34a', labelKey: 'calendarPage.colors_green' },
  { id: 'amber', value: '#d97706', labelKey: 'calendarPage.colors_amber' },
  { id: 'red', value: '#dc2626', labelKey: 'calendarPage.colors_red' },
];

const SEED_EVENTS = [
  { title: 'Design review', offset: 0, color: EVENT_COLORS[0].value },
  { title: 'Release window', offset: 2, color: EVENT_COLORS[1].value },
  { title: 'Team sync', offset: 5, color: EVENT_COLORS[2].value },
  { title: 'Retrospective', offset: -3, color: EVENT_COLORS[3].value },
];

function createInitialEvents(todayKey: string): CalendarEvent[] {
  return SEED_EVENTS.flatMap((seed, index) => {
    const date = addDaysToDateKey(todayKey, seed.offset);
    return date ? [{ id: `demo-event-${index + 1}`, date, title: seed.title, color: seed.color }] : [];
  });
}

/** Calendar demo page. */
@Component({
  selector: 'app-calendar',
  imports: [
    IonContent,
    TranslatePipe,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfCalendarComponent,
  ],
  templateUrl: './calendar.page.html',
  styleUrl: './calendar.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarPage {
  private readonly translate = inject(TranslateService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly eventTitleInput = viewChild<ElementRef<HTMLInputElement>>('eventTitleInput');
  protected readonly today = new Date();
  protected readonly todayKey = toDateKey(this.today);
  protected readonly locale = signal(this.translate.currentLang || 'en');
  protected readonly year = signal(this.today.getFullYear());
  protected readonly month = signal(this.today.getMonth() + 1);
  protected readonly selectedDate = signal(this.todayKey);
  protected readonly selectedRange = signal<{ start: string; end: string | null } | null>(null);
  protected readonly events = signal<CalendarEvent[]>(createInitialEvents(this.todayKey));
  protected readonly newEventTitle = signal('');
  protected readonly newEventColor = signal(EVENT_COLORS[0].value);
  protected readonly colors = EVENT_COLORS;
  protected readonly lastEventKey = signal('calendarPage.status_none');
  protected readonly lastEventParams = signal<Record<string, unknown>>({});
  private nextEventId = SEED_EVENTS.length + 1;

  protected readonly selectedEvents = computed(() =>
    this.events().filter((event) => event.date === this.selectedDate())
  );
  protected readonly selectedEventCount = computed(() => this.selectedEvents().length);
  protected readonly canAddEvent = computed(() => this.newEventTitle().trim().length > 0);

  constructor() {
    this.translate.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ lang }) => this.locale.set(lang || 'en'));
  }

  protected handleMonthChange(event: CalendarMonthChangeEvent): void {
    this.year.set(event.year);
    this.month.set(event.month);
    this.setLastEvent('calendarPage.status_month', {
      month: formatMonthTitle(event.year, event.month, this.locale()),
      direction: this.translate.instant(`calendarPage.direction_${event.direction}`),
    });
  }

  protected handleDateSelected(event: CalendarSelectionEvent): void {
    this.selectedDate.set(event.date);
    this.setLastEvent('calendarPage.status_selected', { date: event.date });
  }

  protected handleRangeSelected(event: CalendarRangeSelectionEvent): void {
    this.selectedRange.set(event);
    this.setLastEvent('calendarPage.status_range_selected', { start: event.start, end: event.end });
  }

  protected handleEventTitleInput(event: Event): void {
    this.newEventTitle.set((event.target as HTMLInputElement).value);
  }

  protected handleEventColorChange(event: Event): void {
    this.newEventColor.set((event.target as HTMLSelectElement).value);
  }

  protected handleAddEvent(event: Event): void {
    event.preventDefault();
    const title = this.newEventTitle().trim();
    if (!title) return;
    this.events.update((events) => [
      ...events,
      { id: `demo-event-${this.nextEventId++}`, date: this.selectedDate(), title, color: this.newEventColor() },
    ]);
    this.newEventTitle.set('');
    this.setLastEvent('calendarPage.status_event_added', { title });
    afterNextRender(() => this.eventTitleInput()?.nativeElement.focus(), { injector: this.injector });
  }

  protected handleRemoveEvent(event: CalendarEvent): void {
    this.events.update((events) => events.filter((candidate) => candidate.id !== event.id));
    this.setLastEvent('calendarPage.status_event_removed', { title: event.title });
  }

  protected handleReset(): void {
    this.year.set(this.today.getFullYear());
    this.month.set(this.today.getMonth() + 1);
    this.selectedDate.set(this.todayKey);
    this.selectedRange.set(null);
    this.events.set(createInitialEvents(this.todayKey));
    this.newEventTitle.set('');
    this.newEventColor.set(EVENT_COLORS[0].value);
    this.nextEventId = SEED_EVENTS.length + 1;
    this.setLastEvent('calendarPage.status_none');
  }

  private setLastEvent(key: string, params: Record<string, unknown> = {}): void {
    this.lastEventKey.set(key);
    this.lastEventParams.set(params);
  }
}
