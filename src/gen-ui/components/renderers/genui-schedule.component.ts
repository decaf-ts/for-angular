import { Component, computed, inject, input, signal } from "@angular/core";
import { GenuiI18nService } from "../../i18n/genui-i18n";
import { GENUI_LIMITS } from "../../limits";
import type { GenuiBlockState } from "../../render-context";
import { safeScheduleColor, scheduleMinutes } from "../../schedule-data";
import type { GenuiNode, GenuiSchedule, GenuiScheduleEvent, GenuiScheduleRow } from "../../types";

interface PositionedEvent {
  event: GenuiScheduleEvent;
  start: number;
  end: number;
  track: number;
  tracks: number;
}

interface RowLayout {
  group?: string;
  label: string;
  events: PositionedEvent[];
  tracks: number;
}

interface AxisLayout {
  start: number;
  end: number;
  span: number;
  ticks: number[];
  guides: number[];
}

function positionEvents(events: GenuiScheduleEvent[]): PositionedEvent[] {
  const sorted = events
    .map((event) => ({
      event,
      start: scheduleMinutes(event.start),
      end: scheduleMinutes(event.end),
      track: 0,
      tracks: 1,
    }))
    .sort((a, b) => a.start - b.start || b.end - a.end);
  const trackEnds: number[] = [];
  let clusterStart = 0;
  let clusterEnd = 0;

  function finishCluster(until: number): void {
    for (let index = clusterStart; index < until; index += 1) {
      const entry = sorted[index];
      if (entry !== undefined) entry.tracks = Math.max(1, trackEnds.length);
    }
    trackEnds.length = 0;
    clusterStart = until;
  }

  sorted.forEach((entry, index) => {
    if (entry.start >= clusterEnd) finishCluster(index);
    const freeTrack = trackEnds.findIndex((end) => end <= entry.start);
    entry.track = freeTrack === -1 ? trackEnds.length : freeTrack;
    trackEnds[entry.track] = entry.end;
    clusterEnd = Math.max(clusterEnd, entry.end);
  });
  finishCluster(sorted.length);
  return sorted;
}

function layoutRow(row: GenuiScheduleRow): RowLayout {
  const grouped = "group" in row;
  const events = positionEvents(grouped ? row.items.slice(0, GENUI_LIMITS.maxScheduleItemsPerGroup) : [row]);
  return {
    ...(grouped ? { group: row.group } : {}),
    label: grouped ? row.group : row.label,
    events,
    tracks: events.reduce((count, entry) => Math.max(count, entry.tracks), 1),
  };
}

function axisTicks(start: number, end: number, timeline: boolean): number[] {
  const step = [5, 10, 15, 30, 60, 120, 180, 240].find(
    (minutes) => (end - start) / minutes <= (timeline ? 6 : 12),
  ) ?? 240;
  const ticks = [start];
  for (let minute = Math.ceil((start + step / 2) / step) * step; minute <= end - step / 2; minute += step) {
    ticks.push(minute);
  }
  ticks.push(end);
  return ticks;
}

function clockLabel(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/**
 * @description Renders a `schedule` node
 * @summary Draws a week board (one column per row) or a shared-clock timeline
 * for a validated {@link GenuiSchedule}. Overlapping events are packed into
 * tracks, clock ticks are chosen to avoid label collisions, and a chosen event
 * either fires its GenUI action or expands its inline detail.
 * @class GenuiScheduleComponent
 */
@Component({
  selector: "ngx-decaf-genui-schedule",
  templateUrl: "./genui-schedule.component.html",
  styleUrls: ["./genui-schedule.component.scss"],
  standalone: true,
})
export class GenuiScheduleComponent {
  private readonly i18n = inject(GenuiI18nService);

  /** @description The `schedule` node to render. */
  readonly node = input.required<GenuiNode>();
  /** @description Block state used to fire event actions. */
  readonly state = input.required<GenuiBlockState>();

  /** @description Key (`row:event`) of the event whose detail is expanded. */
  readonly openEvent = signal<string | null>(null);
  /** @description Key (`row:event`) of the event currently hovered. */
  readonly hoveredEvent = signal<string | null>(null);

  /** @description The node narrowed to its {@link GenuiSchedule} shape. */
  readonly schedule = computed<GenuiSchedule>(() => this.node() as unknown as GenuiSchedule);

  /** @description Whether the timeline layout is active. */
  readonly timeline = computed(() => this.schedule().view === "timeline");

  /** @description Resolved clock axis: numeric bounds, span, ticks and guides. */
  readonly axis = computed<AxisLayout>(() => {
    const axis = this.schedule().axis;
    const start = scheduleMinutes(axis.start);
    const end = scheduleMinutes(axis.end);
    const span = Math.max(1, end - start);
    const ticks = axisTicks(start, end, this.timeline());
    return { start, end, span, ticks, guides: ticks.slice(1, -1) };
  });

  /** @description Rows with events positioned into non-overlapping tracks. */
  readonly rows = computed<RowLayout[]>(() =>
    (this.schedule().rows ?? []).slice(0, GENUI_LIMITS.maxScheduleRows).map((row) => layoutRow(row)),
  );

  /** @description CSS grid-template-columns matching each row's track count. */
  readonly columns = computed(() => {
    if (this.timeline()) return "minmax(30rem, 1fr)";
    return this.rows()
      .map((row) => `minmax(${Math.max(7, 5.5 * row.tracks)}rem, 1fr)`)
      .join(" ");
  });

  /** @description Whether there are no rows to draw. */
  readonly isEmpty = computed(() => this.rows().length === 0);

  /**
   * @description Translate a GenUI text key for the template
   * @param {string} key Localization key.
   * @param {Record<string, string|number>} [params] Interpolation values.
   * @returns {string} Localized string.
   */
  t(key: Parameters<GenuiI18nService["t"]>[0], params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  at(minutes: number): number {
    return ((minutes - this.axis().start) / this.axis().span) * 100;
  }

  tickLabel(minute: number): string {
    return clockLabel(minute);
  }

  /**
   * @description Resolve a positioned event's validated colour
   * @summary Routes model-supplied colours through {@link safeScheduleColor}
   * so only literal or host-token colours reach the template.
   * @param {PositionedEvent} entry Positioned event whose colour should be
   * resolved.
   * @returns {string|null} The safe colour, or `null` when absent or invalid.
   */
  eventColor(entry: PositionedEvent): string | null {
    return safeScheduleColor(entry.event.color) ?? null;
  }

  eventKey(rowIndex: number, eventIndex: number): string {
    return `${rowIndex}:${eventIndex}`;
  }

  startPct(entry: PositionedEvent): number {
    return this.at(entry.start);
  }

  lengthPct(entry: PositionedEvent): number {
    return this.at(entry.end) - this.at(entry.start);
  }

  trackStart(entry: PositionedEvent): number {
    return (entry.track / entry.tracks) * 100;
  }

  trackWidth(entry: PositionedEvent): number {
    return 100 / entry.tracks;
  }

  showLabel(row: RowLayout): boolean {
    return row.group !== undefined;
  }

  eventName(entry: PositionedEvent, row: RowLayout): string {
    return [entry.event.label, row.group, `${entry.event.start}–${entry.event.end}`]
      .filter((part): part is string => part !== undefined && part !== "")
      .join(", ");
  }

  isOpen(rowIndex: number, eventIndex: number): boolean {
    return this.openEvent() === this.eventKey(rowIndex, eventIndex);
  }

  isHovered(rowIndex: number, eventIndex: number): boolean {
    return this.hoveredEvent() === this.eventKey(rowIndex, eventIndex);
  }

  /**
   * @description Choose an event: fire its action, else toggle its detail
   * @param {PositionedEvent} entry Positioned event.
   * @param {RowLayout} row Owning row.
   * @param {number} rowIndex Row index.
   * @param {number} eventIndex Event index within the row.
   * @returns {void}
   */
  activate(entry: PositionedEvent, row: RowLayout, rowIndex: number, eventIndex: number): void {
    const action = entry.event.action;
    if (action !== undefined) {
      this.openEvent.set(null);
      this.state().fire(action, {
        type: "schedule",
        label: entry.event.label,
        start: entry.event.start,
        end: entry.event.end,
        ...(row.group === undefined ? {} : { group: row.group }),
      });
      return;
    }
    const key = this.eventKey(rowIndex, eventIndex);
    this.openEvent.update((current) => (current === key ? null : key));
  }

  /**
   * @description Mark an event as hovered
   * @param {number} rowIndex Row index.
   * @param {number} eventIndex Event index within the row.
   * @returns {void}
   */
  hover(rowIndex: number, eventIndex: number): void {
    this.hoveredEvent.set(this.eventKey(rowIndex, eventIndex));
  }

  /** @description Clear the hovered event. */
  clearHover(): void {
    this.hoveredEvent.set(null);
  }
}
