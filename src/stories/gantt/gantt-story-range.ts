/**
 * @module stories/gantt/gantt-story-range
 * @description Deterministic "now" range and fixtures for the day-scale Gantt story.
 * @summary The vendor only renders the today marker when the current date falls inside the visible
 * range, so the day story anchors both its range and its tasks to the day the story loads. Exported
 * as pure helpers (and as the story args) so the story spec can assert them without re-deriving the
 * window.
 */
import type { GanttViewScale } from '@decaf-ts/for-angular/gantt';

/** Task shape the day story feeds the timeline. */
export interface GanttStoryTask {
  readonly id: string;
  readonly title: string;
  readonly start: string;
  readonly end: string;
  readonly progress: number;
  readonly milestone?: boolean;
}

/** Formats a date as a local `yyyy-MM-dd` string. */
function dateOnly(value: Date): string {
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${value.getFullYear()}-${month}-${day}`;
}

/** Local midnight of the reference instant shifted by `offset` days. */
function dayOffset(now: Date, offset: number): Date {
  const value = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  value.setDate(value.getDate() + offset);
  return value;
}

/**
 * Builds a day-scale range that contains today: one week before through two weeks after.
 *
 * @param now - Reference instant; defaults to the current date (injectable for the spec).
 * @returns The `[start, end]` range as `yyyy-MM-dd` strings.
 */
export function ganttTodayRange(now: Date = new Date()): { start: string; end: string } {
  return { start: dateOnly(dayOffset(now, -7)), end: dateOnly(dayOffset(now, 14)) };
}

/**
 * Builds the day-story tasks anchored to the same window as {@link ganttTodayRange}.
 *
 * @param now - Reference instant; defaults to the current date.
 * @returns Four tasks (one complete, one in progress, one milestone, one upcoming).
 */
export function ganttTodayTasks(now: Date = new Date()): readonly GanttStoryTask[] {
  const at = (offset: number): string => dateOnly(dayOffset(now, offset));
  return [
    { id: 'today-discovery', title: 'Discovery', start: at(-5), end: at(-2), progress: 1 },
    { id: 'today-adapter', title: 'Adapter work', start: at(-2), end: at(3), progress: 0.6 },
    { id: 'today-review', title: 'Review milestone', start: at(2), end: at(2), progress: 0, milestone: true },
    { id: 'today-docs', title: 'Documentation', start: at(1), end: at(6), progress: 0.2 },
  ];
}

const NOW = new Date();

/** Args of the `Day scale` story: a day-scale range anchored to today so the marker renders. */
export const TODAY_ANCHORED_DAY_ARGS: { readonly start: string; readonly end: string; readonly viewType: GanttViewScale } =
  { ...ganttTodayRange(NOW), viewType: 'day' };

/** Task fixtures of the `Day scale` story, inside {@link TODAY_ANCHORED_DAY_ARGS}. */
export const TODAY_ANCHORED_TASKS: readonly GanttStoryTask[] = ganttTodayTasks(NOW);
