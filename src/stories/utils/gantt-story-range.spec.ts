import type { DemoTask } from '../../gantt/components/gantt/gantt.stories';
import { DayScale } from '../../gantt/components/gantt/gantt.stories';
import { TODAY_ANCHORED_DAY_ARGS, ganttTodayRange } from './gantt-story-range';

describe('gantt story range', () => {
  it('anchors the day-scale story range on today so the today marker renders', () => {
    const now = new Date(2026, 11, 16, 10, 30);
    const range = ganttTodayRange(now);
    expect(range.start).toBe('2026-12-09');
    expect(range.end).toBe('2026-12-30');
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    expect(new Date(`${range.start}T00:00:00`).getTime()).toBeLessThanOrEqual(today);
    expect(new Date(`${range.end}T00:00:00`).getTime()).toBeGreaterThanOrEqual(today);
    expect(ganttTodayRange(now)).toEqual(range);
  });

  it('ships the anchored range as the DayScale story args and keeps every fixture inside it', () => {
    const args = DayScale.args as unknown as {
      start: string;
      end: string;
      viewType: string;
      items: readonly DemoTask[];
    };
    // deleting the anchor from the story (or renaming these args) fails here
    expect(args.start).toBe(TODAY_ANCHORED_DAY_ARGS.start);
    expect(args.end).toBe(TODAY_ANCHORED_DAY_ARGS.end);
    expect(args.viewType).toBe('day');
    const today = new Date();
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const start = new Date(`${args.start}T00:00:00`).getTime();
    const end = new Date(`${args.end}T00:00:00`).getTime();
    expect(start).toBeLessThanOrEqual(todayMidnight);
    expect(end).toBeGreaterThanOrEqual(todayMidnight);
    expect(args.items.length).toBeGreaterThan(0);
    for (const task of args.items) {
      expect(new Date(`${task.start}T00:00:00`).getTime()).toBeGreaterThanOrEqual(start);
      expect(new Date(`${task.end}T00:00:00`).getTime()).toBeLessThanOrEqual(end);
    }
  });
});
