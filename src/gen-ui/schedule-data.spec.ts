import {
  detectTimeScale,
  formatCompactDuration,
  formatCompactEventRange,
  formatShortTimestamp,
  formatTimeTick,
  ganttDurationMinutes,
  generateAxisTicks,
  inferGanttAxis,
  parseTimeValue,
  rangeBounds,
  repairSchedule,
  safeScheduleColor,
  scheduleMinutes,
  validateSchedule,
} from './schedule-data';
import type { GenuiGantt, GenuiSchedule } from './types';

describe('schedule-data time primitives', () => {
  it('detects clock, date and datetime scales and rejects anything else', () => {
    expect(detectTimeScale('09:30')).toBe('clock');
    expect(detectTimeScale('24:00')).toBe('clock');
    expect(detectTimeScale('2026-11-03')).toBe('date');
    expect(detectTimeScale('2026-11-03 09:30')).toBe('datetime');
    expect(detectTimeScale('2026-11-03T09:30')).toBe('datetime');

    expect(detectTimeScale('9:30')).toBeUndefined();
    expect(detectTimeScale('25:00')).toBeUndefined();
    expect(detectTimeScale('2026-02-30')).toBeUndefined();
    expect(detectTimeScale('0000-01-01')).toBeUndefined();
    expect(detectTimeScale(42)).toBeUndefined();
  });

  it('converts clock times to minutes and every scale to a linear coordinate', () => {
    expect(scheduleMinutes('00:00')).toBe(0);
    expect(scheduleMinutes('09:45')).toBe(585);
    expect(scheduleMinutes('24:00')).toBe(1440);

    expect(parseTimeValue('09:45', 'clock')).toBe(585);
    const day = parseTimeValue('2026-11-03', 'date');
    expect(parseTimeValue('2026-11-04', 'date') - day).toBe(1);
    expect(parseTimeValue('2026-11-03 09:00', 'datetime') - parseTimeValue('2026-11-03 08:00', 'datetime')).toBe(60);
  });

  it('formats ticks and timestamps for each scale', () => {
    expect(formatTimeTick(585, 'clock')).toBe('09:45');
    expect(formatTimeTick(parseTimeValue('2026-11-03', 'date'), 'date')).toBe('11/03');
    // A new day starts a new tick label; same-day datetime ticks stay clock-only.
    const dayStart = parseTimeValue('2026-11-03 00:00', 'datetime');
    expect(formatTimeTick(dayStart, 'datetime', 2880)).toBe('11/03');
    expect(formatTimeTick(dayStart + 60, 'datetime', 2880, dayStart)).toBe('01:00');

    expect(formatShortTimestamp('09:30', 'clock')).toBe('09:30');
    expect(formatShortTimestamp('2026-11-03', 'date')).toBe('11/03');
    expect(formatShortTimestamp('2026-11-03 09:30', 'datetime')).toBe('11/03 09:30');

    expect(formatCompactEventRange('09:00', '10:30', 'clock')).toBe('09:00–10:30');
    expect(formatCompactEventRange('2026-11-03', '2026-11-03', 'date')).toBe('11/03');
    expect(formatCompactEventRange('2026-11-03', '2026-11-04', 'date')).toBe('11/03–11/04');
    expect(formatCompactEventRange('2026-11-03 09:00', '2026-11-03 10:00', 'datetime')).toBe('09:00–10:00');
    expect(formatCompactEventRange('2026-11-03 23:00', '2026-11-04 01:00', 'datetime')).toBe('23:00–01:00 +1d');
    expect(formatCompactEventRange('2026-11-03 09:00', '2026-11-03 09:00', 'datetime', true)).toBe('11/03 09:00');
  });

  it('treats date-scale end days as inclusive', () => {
    const range = { start: '2026-11-01', end: '2026-11-03' };
    const bounds = rangeBounds(range, 'date');
    expect(bounds.span).toBe(3);
    expect(ganttDurationMinutes(range.start, range.end, 'date')).toBe(3 * 1440);
    expect(ganttDurationMinutes('09:00', '10:15', 'clock')).toBe(75);

    const days = (n: number) => `${n}d`;
    expect(formatCompactDuration(45, 'clock', days)).toBe('45m');
    expect(formatCompactDuration(60, 'clock', days)).toBe('1h');
    expect(formatCompactDuration(75, 'clock', days)).toBe('1h 15m');
    expect(formatCompactDuration(3 * 1440, 'date', days)).toBe('3d');
  });
});

describe('generateAxisTicks', () => {
  it('produces one inclusive day column per date with widths summing to 100%', () => {
    const { ticks, dayColumns } = generateAxisTicks({ start: '2026-11-01', end: '2026-11-08' }, 'date');
    expect(dayColumns).toHaveLength(8);
    expect(ticks).toHaveLength(9);
    expect(dayColumns?.reduce((sum, col) => sum + col.width, 0)).toBeCloseTo(100, 5);
    expect(dayColumns?.[0]).toMatchObject({ label: '11/01', weekend: true });
    expect(dayColumns?.[1]).toMatchObject({ label: '11/02', weekend: false });
    expect(dayColumns?.[0]?.pos).toBeCloseTo(6.25, 5);
  });

  it('emits readable clock ticks bounded by the axis', () => {
    const { ticks, dayColumns } = generateAxisTicks({ start: '08:00', end: '12:00' }, 'clock');
    expect(dayColumns).toBeUndefined();
    expect(ticks[0]).toMatchObject({ value: 480, pos: 0, label: '08:00' });
    expect(ticks.at(-1)).toMatchObject({ value: 720, pos: 100, label: '12:00' });
    expect(ticks.length).toBeGreaterThanOrEqual(3);
  });

  it('emits datetime ticks with a day label when the day changes', () => {
    const { ticks } = generateAxisTicks({ start: '2026-11-03 22:00', end: '2026-11-04 02:00' }, 'datetime');
    expect(ticks[0]).toMatchObject({ label: '11/03 22:00' });
    expect(ticks.at(-1)).toMatchObject({ label: '02:00' });
  });

  it('caps extreme date spans at the two-tick start/end fallback', () => {
    for (const axis of [
      { start: '1900-01-01', end: '2999-12-31' },
      { start: '1000-01-01', end: '9999-12-31' },
    ]) {
      const { ticks, dayColumns } = generateAxisTicks(axis, 'date');
      expect(ticks.length).toBeLessThanOrEqual(32);
      expect(ticks).toHaveLength(2);
      expect(ticks[0]).toMatchObject({ pos: 0 });
      expect(ticks.at(-1)).toMatchObject({ pos: 100 });
      expect(ticks[0]?.label).toBeTruthy();
      expect(ticks.at(-1)?.label).toBeTruthy();
      expect(dayColumns).toBeUndefined();
    }
  });

  it('caps extreme datetime spans across centuries at the two-tick fallback', () => {
    const { ticks, dayColumns } = generateAxisTicks({ start: '1900-01-01 00:00', end: '2999-12-31 23:59' }, 'datetime');
    expect(ticks.length).toBeLessThanOrEqual(32);
    expect(ticks).toHaveLength(2);
    expect(ticks[0]).toMatchObject({ pos: 0 });
    expect(ticks.at(-1)).toMatchObject({ pos: 100 });
    expect(dayColumns).toBeUndefined();
  });
});

describe('safeScheduleColor', () => {
  it('accepts allowlisted literal colours and host tokens', () => {
    const allowed = [
      '#fff',
      '#fb923c',
      '#fb923cff',
      'rgb(1, 2, 3)',
      'rgba(1, 2, 3, 0.5)',
      'hsl(210, 40%, 50%)',
      'hsla(210, 40%, 50%, 0.5)',
      'var(--dsw-static-deepseek-400)',
      'var(--dsw-static-deepseek-400, #5b6ee1)',
    ];
    for (const value of allowed) {
      expect(safeScheduleColor(value)).toBe(value);
    }
    expect(safeScheduleColor('  #fb923c  ')).toBe('#fb923c');
  });

  it('rejects unsafe, overlong and non-string values', () => {
    const rejectedStrings = [
      'url(javascript:alert(1))',
      'expression(alert(1))',
      '#fb923c; background:url(javascript:alert(1))',
      'rgb(1,2,3);x',
      'javascript:alert(1)',
      '#gggggg',
      `#${'a'.repeat(64)}`,
    ];
    for (const value of rejectedStrings) {
      expect(safeScheduleColor(value)).toBeUndefined();
    }
    for (const value of [undefined, null, 42, Number.NaN, true, {}, [], ['#fff']]) {
      expect(safeScheduleColor(value)).toBeUndefined();
    }
  });

  it('rejects envelope-shaped but invalid colours and wrong arity', () => {
    const rejected = [
      '#abcde',
      '#abcdefa',
      'rgba(1,2,3)',
      'rgb(foo)',
      'hsl(foo)',
      'var(--dsw-x, #abcde)',
      'rgba(0;background:url(https://evil.example/leak.gif)',
      'rgba(0;background-image:evil)',
      'hsl(0;background:red',
      'rgba(1, 2, 3, 0.5, 6)',
      'hsla(1, 2%, 3%)',
      'rgb(1 2)',
      'hsl(240 100%)',
      'var(--dsw-x, #abcdefa)',
      'rgb(1;2;3)',
      '#abcde;background:red',
    ];
    for (const value of rejected) {
      expect(safeScheduleColor(value)).toBeUndefined();
    }
  });

  it('accepts valid hex lengths and both comma and modern space syntax', () => {
    const accepted = [
      '#abc',
      '#abcd',
      '#aabbcc',
      '#aabbccdd',
      'rgb(1, 2, 3)',
      'rgba(1, 2, 3, 0.5)',
      'rgb(0 0 0 / 50%)',
      'rgba(0 0 0 / 0.5)',
      'hsl(240 100% 50%)',
      'hsl(240, 100%, 50%)',
      'hsla(240, 100%, 50%, 0.5)',
      'hsl(240deg 100% 50% / 50%)',
      'var(--dsw-x)',
      'var(--dsw-x, #fff)',
      'var(--dsw-x, #aabbccdd)',
    ];
    for (const value of accepted) {
      expect(safeScheduleColor(value)).toBe(value);
    }
  });

  it('accepts exactly 64 characters and rejects anything longer', () => {
    const atLimit = `var(--dsw-${'a'.repeat(53)})`;
    const overLimit = `var(--dsw-${'a'.repeat(54)})`;
    expect(atLimit).toHaveLength(64);
    expect(overLimit).toHaveLength(65);
    expect(safeScheduleColor(atLimit)).toBe(atLimit);
    expect(safeScheduleColor(overLimit)).toBeUndefined();
  });
});

describe('inferGanttAxis', () => {
  it('infers a clock axis and snaps to the nearest half hour', () => {
    const axis = inferGanttAxis([{ label: 'Task', start: '09:10', end: '11:40' }]);
    expect(axis).toEqual({ range: { start: '09:00', end: '12:00' }, scale: 'clock' });
  });

  it('infers a date axis from grouped root items', () => {
    const axis = inferGanttAxis([
      { group: 'Core', items: [{ label: 'A', start: '2026-11-02', end: '2026-11-04' }] },
      { label: 'B', start: '2026-11-03', end: '2026-11-06' },
    ]);
    expect(axis).toEqual({ range: { start: '2026-11-02', end: '2026-11-06' }, scale: 'date' });
  });

  it('returns undefined when no item has a usable timestamp', () => {
    expect(inferGanttAxis([])).toBeUndefined();
    expect(inferGanttAxis([{ label: 'no times' }])).toBeUndefined();
  });
});

describe('repairSchedule', () => {
  const rawSchedule = {
    type: 'schedule',
    title: '  Timetable  ',
    view: 'timeline',
    axis: { start: '08:00', end: '12:00' },
    rows: [
      {
        group: ' Monday ',
        items: [
          {
            label: ' Lab ',
            start: '09:00',
            end: '10:00',
            hint: 'Room 204',
            tone: 'accent',
            color: '#fb923c',
            action: 'open',
          },
          { label: 'Broken', start: '11:00', end: '13:00' },
          { label: '', start: '09:00', end: '10:00' },
          { label: 'Bad color', start: '09:30', end: '09:45', color: 'url(javascript:alert(1))' },
        ],
      },
      { label: 'Review', start: '08:00', end: '08:30', tone: 'warning' },
      { label: 'Out of axis', start: '13:00', end: '14:00' },
    ],
  };

  it('repairs a week/timeline schedule, trimming labels and dropping invalid events', () => {
    const repaired = repairSchedule(rawSchedule) as GenuiSchedule;
    expect(repaired.type).toBe('schedule');
    expect(repaired.title).toBe('Timetable');
    expect(repaired.view).toBe('timeline');
    expect(repaired.axis).toEqual({ start: '08:00', end: '12:00' });

    expect(repaired.rows).toHaveLength(2);
    const group = repaired.rows[0] as Extract<GenuiSchedule['rows'][number], { group: string }>;
    expect(group.group).toBe('Monday');
    expect(group.items).toHaveLength(2);
    expect(group.items[0]).toMatchObject({
      label: 'Lab',
      start: '09:00',
      end: '10:00',
      hint: 'Room 204',
      tone: 'accent',
      color: '#fb923c',
      action: 'open',
    });
    expect(group.items[1]).toMatchObject({ label: 'Bad color' });
    expect(group.items[1]?.color).toBeUndefined();
    expect(repaired.rows[1]).toMatchObject({ label: 'Review', tone: 'warning' });
  });

  it('rejects a schedule without a valid clock axis', () => {
    expect(repairSchedule({ type: 'schedule', rows: [] })).toBeNull();
    expect(repairSchedule({ type: 'schedule', axis: { start: '13:00', end: '12:00' }, rows: [] })).toBeNull();
    expect(repairSchedule({ type: 'schedule', axis: { start: '08:00', end: '12:00' }, rows: 'nope' })).toBeNull();
  });

  it('repairs a gantt with an explicit date axis, progress and milestones', () => {
    const repaired = repairSchedule({
      type: 'gantt',
      axis: { start: '2026-11-01', end: '2026-11-08' },
      now: '2026-11-03',
      nowLabel: ' Today ',
      rows: [
        { label: 'Build', start: '2026-11-01', end: '2026-11-04', progress: 55.55, tone: 'success' },
        { label: 'Ship', start: '2026-11-06', end: '2026-11-06', milestone: true },
        { label: 'Outside', start: '2026-11-20', end: '2026-11-21' },
      ],
    }) as GenuiGantt;
    expect(repaired.type).toBe('gantt');
    expect(repaired.axis).toEqual({ start: '2026-11-01', end: '2026-11-08' });
    expect(repaired.now).toBe('2026-11-03');
    expect(repaired.nowLabel).toBe('Today');
    expect(repaired.rows).toHaveLength(2);
    expect(repaired.rows[0]).toMatchObject({ label: 'Build', progress: 55.6 });
    expect(repaired.rows[1]).toMatchObject({ label: 'Ship', milestone: true });
  });

  it('infers the gantt axis when none is supplied and keeps a custom group axis', () => {
    const inferred = repairSchedule({
      type: 'gantt',
      rows: [{ label: 'Task', start: '09:10', end: '11:40' }],
    }) as GenuiGantt;
    expect(inferred.axis).toBeUndefined();
    expect(inferred.rows).toHaveLength(1);

    const custom = repairSchedule({
      type: 'gantt',
      rows: [
        {
          group: 'Nightly',
          axis: { start: '22:00', end: '24:00' },
          now: '23:00',
          items: [{ label: 'Run', start: '22:30', end: '24:00', progress: 30 }],
        },
      ],
    }) as GenuiGantt;
    const group = custom.rows[0] as Extract<GenuiGantt['rows'][number], { group: string }>;
    expect(group.axis).toEqual({ start: '22:00', end: '24:00' });
    expect(group.now).toBe('23:00');
    expect(group.items[0]).toMatchObject({ label: 'Run', progress: 30 });
  });
});

describe('validateSchedule', () => {
  it('reports clock range, label, color and axis-fit errors', () => {
    const errors: string[] = [];
    validateSchedule(
      {
        type: 'schedule',
        axis: { start: '08:00', end: '12:00' },
        rows: [
          { label: '', start: '09:00', end: '10:00' },
          { label: 'Outside', start: '13:00', end: '14:00' },
          { label: 'Reversed', start: '11:00', end: '10:00' },
          { label: 'Color', start: '09:00', end: '10:00', color: 'expression(alert(1))' },
        ],
      },
      'node',
      errors
    );
    expect(errors).toEqual(
      expect.arrayContaining([
        'node.rows[0].label must be a non-empty string',
        'node.rows[1] must fit within axis.start and axis.end',
        'node.rows[2].end must be after start on the same day',
        'node.rows[3].color must be a literal colour or host token',
      ])
    );
  });

  it('validates gantt progress, milestone ranges and now placement', () => {
    const errors: string[] = [];
    validateSchedule(
      {
        type: 'gantt',
        axis: { start: '2026-11-01', end: '2026-11-08' },
        now: '2026-11-20',
        rows: [
          { label: 'Bad progress', start: '2026-11-01', end: '2026-11-02', progress: 120 },
          { label: 'Mixed', start: '09:00', end: '2026-11-02' },
          { label: 'Milestone', start: '2026-11-06', milestone: true },
        ],
      },
      'node',
      errors
    );
    expect(errors).toEqual(
      expect.arrayContaining([
        'node.rows[0].progress must be a number between 0 and 100',
        'node.rows[1].start and node.rows[1].end must use the same time format',
        'node.now must fit within axis.start and axis.end',
      ])
    );
    expect(errors.some((error) => error.includes('Milestone'))).toBe(false);
  });
});
