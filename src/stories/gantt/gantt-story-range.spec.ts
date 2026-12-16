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

  it('marks the story args as a day scale whose range contains today', () => {
    expect(TODAY_ANCHORED_DAY_ARGS.viewType).toBe('day');
    const today = new Date();
    const start = new Date(`${TODAY_ANCHORED_DAY_ARGS.start}T00:00:00`).getTime();
    const end = new Date(`${TODAY_ANCHORED_DAY_ARGS.end}T00:00:00`).getTime();
    const now = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    expect(start).toBeLessThanOrEqual(now);
    expect(end).toBeGreaterThanOrEqual(now);
  });
});
