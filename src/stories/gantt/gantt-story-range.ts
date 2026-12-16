/**
 * @module stories/gantt/gantt-story-range
 * @description Deterministic "now" range for the day-scale Gantt story.
 * @summary The vendor only renders the today marker when the current date falls inside the visible
 * range, so the day story anchors its range to the day the story loads. Exported as a pure helper
 * (and as the story args) so the story spec can assert it without importing the storybook module.
 */
import type { GanttViewScale } from '@decaf-ts/for-angular/gantt';

/** Formats a date as a local `yyyy-MM-dd` string. */
function dateOnly(value: Date): string {
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${value.getFullYear()}-${month}-${day}`;
}

/**
 * Builds a day-scale range that contains today: one week before through two weeks after.
 *
 * @param now - Reference instant; defaults to the current date (injectable for the spec).
 * @returns The `[start, end]` range as `yyyy-MM-dd` strings.
 */
export function ganttTodayRange(now: Date = new Date()): { start: string; end: string } {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - 7);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  end.setDate(end.getDate() + 14);
  return { start: dateOnly(start), end: dateOnly(end) };
}

/** Args of the `Day scale` story: a day-scale range anchored to today so the marker renders. */
export const TODAY_ANCHORED_DAY_ARGS: { readonly start: string; readonly end: string; readonly viewType: GanttViewScale } =
  { ...ganttTodayRange(), viewType: 'day' };
