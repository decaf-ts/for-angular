import {
  addGanttDays,
  ganttBarTag,
  ganttBarTagSide,
  ganttConfigFromFields,
  ganttDateOnly,
  ganttDependencyType,
  ganttDurationParts,
  ganttRangeLabel,
  normalizeGanttDate,
  sameGanttInstant,
  startOfGanttDay,
  toGanttDateRange,
  validateGanttModel,
} from './gantt.utils';
import type { GanttConfig } from './theme';

describe('gantt.utils', () => {
  describe('validateGanttModel', () => {
    it('reports each of the eleven issue codes', () => {
      interface Task {
        id: string;
        start: string;
        end: string;
        progress?: number;
        parent?: string;
        dependencies?: unknown[];
      }
      const rows: Task[] = [
        { id: '', start: '2024-01-01', end: '2024-01-02' },
        { id: 'dup', start: '2024-01-01', end: '2024-01-02' },
        { id: 'dup', start: '2024-01-01', end: '2024-01-02' },
        { id: 'bad-date', start: 'bad', end: '2024-01-02' },
        { id: 'bad-progress', start: '2024-01-01', end: '2024-01-02', progress: 2 },
        { id: 'bad-type', start: '2024-01-01', end: '2024-01-02', dependencies: [{ id: 'dup', type: 'bad' }] },
        { id: 'unknown-parent', start: '2024-01-01', end: '2024-01-02', parent: 'missing' },
        { id: 'parent-a', start: '2024-01-01', end: '2024-01-02', parent: 'parent-b' },
        { id: 'parent-b', start: '2024-01-01', end: '2024-01-02', parent: 'parent-a' },
        { id: 'unknown-dep', start: '2024-01-01', end: '2024-01-02', dependencies: ['missing'] },
        { id: 'self-dep', start: '2024-01-01', end: '2024-01-02', dependencies: ['self-dep'] },
        { id: 'cycle-a', start: '2024-01-01', end: '2024-01-02', dependencies: ['cycle-b'] },
        { id: 'cycle-b', start: '2024-01-01', end: '2024-01-02', dependencies: ['cycle-a'] },
        { id: 'predecessor', start: '2024-01-01', end: '2024-01-05' },
        { id: 'successor', start: '2024-01-03', end: '2024-01-07', dependencies: ['predecessor'] },
      ];
      const config: GanttConfig<Task> = {
        id: (task) => task.id,
        title: (task) => task.id,
        start: (task) => task.start,
        end: (task) => task.end,
        progress: (task) => task.progress,
        parent: (task) => task.parent,
        dependencies: (task) => task.dependencies as never,
      };
      const codes = validateGanttModel(rows, config).map(({ code }) => code);
      expect(new Set(codes)).toEqual(
        new Set([
          'invalid-id',
          'duplicate-id',
          'invalid-date',
          'invalid-progress',
          'invalid-dependency-type',
          'unknown-parent',
          'parent-cycle',
          'unknown-dependency',
          'self-dependency',
          'dependency-cycle',
          'dependency-violation',
        ])
      );
    });
  });

  describe('normalizeGanttDate', () => {
    it('accepts dates, ISO strings and timestamps and rejects invalid input', () => {
      expect(normalizeGanttDate(new Date(2024, 0, 2))?.getDate()).toBe(2);
      expect(normalizeGanttDate('2024-02-29')?.getMonth()).toBe(1);
      expect(normalizeGanttDate('2024-02-31')).toBeNull();
      expect(normalizeGanttDate('2024-03-01T12:00:00Z')).toBeInstanceOf(Date);
      expect(normalizeGanttDate(1_700_000_000)).toBeInstanceOf(Date);
      expect(normalizeGanttDate(1_700_000_000_000)).toBeInstanceOf(Date);
      expect(normalizeGanttDate('')).toBeNull();
      expect(normalizeGanttDate(Number.NaN)).toBeNull();
    });
  });

  describe('date helpers', () => {
    it('builds ranges, adds days across month and year boundaries and compares instants', () => {
      const range = toGanttDateRange('2024-12-31', '2025-01-02');
      expect(range.startDate).toBe('2024-12-31');
      expect(range.endDate).toBe('2025-01-02');
      expect(ganttDateOnly(addGanttDays(new Date(2024, 11, 31), 1))).toBe('2025-01-01');
      expect(ganttDateOnly(addGanttDays(new Date(2024, 0, 31), 1))).toBe('2024-02-01');
      expect(startOfGanttDay(new Date(2024, 4, 8, 18)).getHours()).toBe(0);
      expect(sameGanttInstant(range.start, new Date(range.start!.getTime()))).toBe(true);
    });
  });

  describe('ganttRangeLabel', () => {
    it('formats the locale range for a task and the single date of a milestone', () => {
      const start = new Date(2024, 2, 1);
      const end = new Date(2024, 2, 3);
      const range = ganttRangeLabel(start, end, 'en-US');
      expect(range).toContain('–');
      expect(range).toContain('Mar 1');
      expect(range).toContain('Mar 3');
      expect(ganttRangeLabel(start, end, 'pt-BR')).toContain('–');
      expect(ganttRangeLabel(start, start, 'en-US', true)).toBe('Mar 1');
      expect(ganttRangeLabel(null, end, 'en-US')).toBe('');
    });
  });

  describe('ganttBarTag', () => {
    const labels = {
      days: (value: number): string => `${value} d`,
      hours: (hours: number, minutes: number): string => `${hours}h ${minutes}m`,
      percent: (value: number): string => `${value}%`,
    };

    it('renders the duration and progress, the duration alone, and the hour precision', () => {
      const start = new Date(2024, 2, 1);
      const twoDays = new Date(2024, 2, 2);
      expect(ganttBarTag(start, twoDays, 'day', 55, labels)).toBe('2 d · 55%');
      expect(ganttBarTag(start, twoDays, 'day', null, labels)).toBe('2 d');
      expect(ganttDurationParts(start, twoDays, 'week')).toEqual({ unit: 'days', days: 2 });
      expect(ganttBarTag(start, twoDays, 'month', 10, labels)).toBe('2 d · 10%');
      expect(ganttBarTag(start, null, 'day', 10, labels)).toBeNull();
      expect(ganttBarTag(start, new Date(2024, 2, 1, 1, 30), 'hour', 30, labels)).toBe('1h 30m · 30%');
      expect(ganttBarTag(start, new Date(2024, 2, 1, 2, 0), 'hour', null, labels)).toBe('2h 0m');
      expect(ganttDurationParts(start, new Date(2024, 2, 1, 2, 0), 'hour')).toEqual({
        unit: 'hours',
        hours: 2,
        minutes: 0,
      });
    });

    it('flips the tag side when the bar ends in the right third of the track', () => {
      expect(ganttBarTagSide({ x: 10, width: 40 }, 300)).toBe('right');
      expect(ganttBarTagSide({ x: 200, width: 50 }, 300)).toBe('left');
      expect(ganttBarTagSide({ x: 220, width: 80 }, 300)).toBe('left');
      expect(ganttBarTagSide(undefined, 300)).toBe('right');
      expect(ganttBarTagSide({ x: 10, width: 40 }, 0)).toBe('right');
    });
  });

  describe('ganttDependencyType', () => {
    it('resolves the four types and falls back for an unknown one', () => {
      expect(ganttDependencyType('task')).toEqual({ id: 'task', type: 'fs' });
      for (const type of ['fs', 'ff', 'ss', 'sf'] as const) {
        expect(ganttDependencyType({ id: 'task', type })).toEqual({ id: 'task', type });
      }
      expect(ganttDependencyType({ id: '' })).toBeNull();
    });
  });

  describe('ganttConfigFromFields', () => {
    it('builds accessors from a field map', () => {
      const task = { id: 7, name: 'Task', from: '2024-01-01', to: '2024-01-02', percent: 0.5, team: 'alpha' };
      const config = ganttConfigFromFields({
        id: 'id',
        title: 'name',
        start: 'from',
        end: 'to',
        progress: 'percent',
        group: 'team',
      } as const);
      expect(config.id(task)).toBe('7');
      expect(config.title(task)).toBe('Task');
      expect(config.start(task)).toBe('2024-01-01');
      expect(config.progress?.(task)).toBe(0.5);
      expect(config.group?.(task)).toBe('alpha');
      expect(config.editable?.(task)).toBe(true);
    });
  });
});
