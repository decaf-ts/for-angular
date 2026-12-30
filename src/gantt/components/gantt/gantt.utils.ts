/**
 * @module gantt/components/gantt/gantt.utils
 * @description Pure date, model-validation and field-mapping helpers for Gantt.
 */
import type {
  GanttConfig,
  GanttDateInput,
  GanttDependencyInput,
  GanttDependencyType,
  GanttFieldMap,
  GanttModelIssue,
  GanttModelIssueCode,
  GanttTaskDateRange,
  GanttViewScale,
} from './theme';
import { GANTT_DEPENDENCY_TYPES } from './theme';

/**
 * Builds a {@link GanttConfig} from property names instead of accessor functions.
 *
 * @param fields - Field mapping describing where each projection lives on the task.
 * @returns A config whose accessors read the mapped task properties; `editable` defaults to `true` when the mapped property is unset.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export function ganttConfigFromFields<T extends object>(fields: GanttFieldMap<T>): GanttConfig<T> {
  const read = <K extends keyof T>(task: T, key: K | undefined): T[K] | undefined =>
    key === undefined ? undefined : task[key];

  return {
    id: (task) => String(read(task, fields.id) ?? ''),
    title: (task) => String(read(task, fields.title) ?? ''),
    start: (task) => read(task, fields.start) as unknown as GanttDateInput | null | undefined,
    end: (task) => read(task, fields.end) as unknown as GanttDateInput | null | undefined,
    progress: (task) => read(task, fields.progress) as unknown as number | null | undefined,
    parent: (task) => read(task, fields.parent) as unknown as string | null | undefined,
    group: (task) => read(task, fields.group) as unknown as string | null | undefined,
    dependencies: (task) =>
      read(task, fields.dependencies) as unknown as readonly GanttDependencyInput[] | null | undefined,
    milestone: (task) => Boolean(read(task, fields.milestone) as unknown as boolean | undefined),
    color: (task) => read(task, fields.color) as unknown as string | null | undefined,
    editable: (task) => Boolean((read(task, fields.editable) as unknown as boolean | null | undefined) ?? true),
    tooltip: (task) => read(task, fields.tooltip) as unknown as string | null | undefined,
  };
}

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Normalizes a {@link GanttDateInput} into a `Date`.
 *
 * Accepts `Date` instances, epoch seconds or milliseconds, `yyyy-MM-dd` strings
 * (interpreted as local midnight), and other `Date`-parsable strings. Values
 * outside a `yyyy-MM-dd` calendar range (e.g. `2024-02-31`) are rejected.
 *
 * @param value - Raw date value from task data.
 * @returns The normalized date, or `null` when the value is empty or unparsable.
 *
 * @category Gantt
 */
export function normalizeGanttDate(value: GanttDateInput | null | undefined): Date | null {
  if (value === null || value === undefined) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    const millis = Math.abs(value) < 1e12 ? value * 1000 : value;
    const date = new Date(millis);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const dateOnly = DATE_ONLY_PATTERN.exec(trimmed);
    if (dateOnly) {
      const year = Number(dateOnly[1]);
      const month = Number(dateOnly[2]);
      const day = Number(dateOnly[3]);
      const date = new Date(year, month - 1, day);
      if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
        return null;
      }
      return date;
    }
    const date = new Date(trimmed);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
}

const pad = (value: number): string => String(value).padStart(2, '0');

/**
 * Formats a date as a local `yyyy-MM-dd` string.
 *
 * @param value - Date to format.
 * @returns The formatted date, or `null` when the value is empty or invalid.
 *
 * @category Gantt
 */
export function ganttDateOnly(value: Date | null | undefined): string | null {
  if (!value || Number.isNaN(value.getTime())) return null;
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

/**
 * Normalizes a start/end pair into a {@link GanttTaskDateRange}.
 *
 * @param start - Raw start value from task data.
 * @param end - Raw end value from task data.
 * @returns The normalized range; unreadable sides are `null`.
 *
 * @category Gantt
 */
export function toGanttDateRange(
  start: GanttDateInput | null | undefined,
  end: GanttDateInput | null | undefined
): GanttTaskDateRange {
  const normalizedStart = normalizeGanttDate(start);
  const normalizedEnd = normalizeGanttDate(end);
  return {
    start: normalizedStart,
    end: normalizedEnd,
    startDate: ganttDateOnly(normalizedStart),
    endDate: ganttDateOnly(normalizedEnd),
  };
}

/**
 * Formats an instant for the `@worktile/gantt` timeline and task items.
 *
 * The vendor `GanttDate` reads any number whose text has fewer than 13 characters as epoch
 * seconds, so millisecond numbers before 2001-09-09 (and negative values with fewer than 13
 * characters) land in the wrong branch. An ISO 8601 string always takes the vendor's
 * absolute-instant branch and keeps the configured time zone: it yields the same `TZDate` as a
 * 13-character millisecond number does.
 *
 * @param value - Instant to hand to the vendor component.
 * @returns The instant as an ISO 8601 UTC string.
 *
 * @category Gantt
 */
export function toGanttVendorDate(value: Date): string {
  return value.toISOString();
}

/**
 * Returns a copy of the date shifted by the given number of calendar days.
 *
 * @param value - Base date.
 * @param days - Days to add (may be negative).
 * @returns The shifted copy; the input date is not mutated.
 *
 * @category Gantt
 */
export function addGanttDays(value: Date, days: number): Date {
  const next = new Date(value.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

/**
 * Returns the local midnight instant of the date's calendar day.
 *
 * @param value - Date to truncate.
 * @returns A new date at local midnight of the same day.
 *
 * @category Gantt
 */
export function startOfGanttDay(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

/**
 * Compares two dates for exact instant equality.
 *
 * @param left - First date.
 * @param right - Second date.
 * @returns `true` when both are the same instant (or both `null`/`undefined`).
 *
 * @category Gantt
 */
export function sameGanttInstant(left: Date | null | undefined, right: Date | null | undefined): boolean {
  if (!left || !right) return left === right;
  return left.getTime() === right.getTime();
}

/**
 * Formats a task's date range for the side row.
 *
 * A task renders as `<start> – <end>` and a milestone renders its single date, both through the
 * active locale so a reader gets the same punctuation and month names as the rest of the app.
 *
 * @param start - Normalized start instant, or `null`.
 * @param end - Normalized end instant, or `null`.
 * @param localeId - Locale tag used by `Intl.DateTimeFormat` (e.g. `en-US`, `pt`).
 * @param milestone - Whether the row renders a milestone (single date only).
 * @returns The formatted range, or an empty string when the start is unknown.
 *
 * @category Gantt
 */
export function ganttRangeLabel(
  start: Date | null,
  end: Date | null,
  localeId: string,
  milestone = false
): string {
  if (!start) return '';
  const format = new Intl.DateTimeFormat(localeId, { day: 'numeric', month: 'short' });
  const startText = format.format(start);
  if (milestone || !end) return startText;
  return `${startText} – ${format.format(end)}`;
}

/**
 * Duration of a task expressed in the active timeline scale.
 *
 * The day family counts calendar days inclusively (a task from the 1st to the 3rd lasts `3 d`);
 * the hour scale counts minutes and splits them into whole hours and the remaining minutes.
 *
 * @property unit - Whether the duration is expressed in days or hours.
 * @property days - Inclusive calendar days, on the day family.
 * @property hours - Whole hours, on the hour scale.
 * @property minutes - Remaining minutes, on the hour scale.
 *
 * @category Gantt
 */
export interface GanttDurationParts {
  readonly unit: 'days' | 'hours';
  readonly days?: number;
  readonly hours?: number;
  readonly minutes?: number;
}

/**
 * Computes the {@link GanttDurationParts} of a task for the active timeline scale.
 *
 * @param start - Normalized start instant, or `null`.
 * @param end - Normalized end instant, or `null`.
 * @param scale - Timeline scale; `hour` uses the minute precision, every other scale uses days.
 * @returns The duration parts, or `null` when the range is unreadable or inverted.
 *
 * @category Gantt
 */
export function ganttDurationParts(
  start: Date | null,
  end: Date | null,
  scale: GanttViewScale
): GanttDurationParts | null {
  if (!start || !end || end.getTime() < start.getTime()) return null;
  if (scale === 'hour') {
    const totalMinutes = Math.max(1, Math.round((end.getTime() - start.getTime()) / 60_000));
    return { unit: 'hours', hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
  }
  const startDay = startOfGanttDay(start).getTime();
  const endDay = startOfGanttDay(end).getTime();
  // the local calendar subtraction absorbs DST shifts; the inclusive count keeps a one-day task at 1
  const days = Math.max(1, Math.round((endDay - startDay) / 86_400_000) + 1);
  return { unit: 'days', days };
}

/**
 * Localized fragments the bar duration tag is composed of.
 *
 * @property days - Renders the day count (`2 d`).
 * @property hours - Renders hours and minutes (`1h 30m`).
 * @property percent - Renders the progress percentage (`55%`).
 *
 * @category Gantt
 */
export interface GanttBarTagLabels {
  readonly days: (days: number) => string;
  readonly hours: (hours: number, minutes: number) => string;
  readonly percent: (value: number) => string;
}

/**
 * Builds the bar duration tag: `<duration> · <progress>%`, the duration alone when progress is
 * untracked (`2 d`), and `null` for an unreadable range.
 *
 * @param start - Normalized start instant, or `null`.
 * @param end - Normalized end instant, or `null`.
 * @param scale - Timeline scale; `hour` uses the minute precision, every other scale uses days.
 * @param progressPercent - Progress percentage (0-100), or `null` when the task tracks none.
 * @param labels - Localized fragments (see {@link GanttBarTagLabels}).
 * @returns The tag text, or `null` when there is no duration to show.
 *
 * @category Gantt
 */
export function ganttBarTag(
  start: Date | null,
  end: Date | null,
  scale: GanttViewScale,
  progressPercent: number | null,
  labels: GanttBarTagLabels
): string | null {
  const parts = ganttDurationParts(start, end, scale);
  if (!parts) return null;
  const duration =
    parts.unit === 'hours'
      ? labels.hours(parts.hours ?? 0, parts.minutes ?? 0)
      : labels.days(parts.days ?? 1);
  return progressPercent === null ? duration : `${duration} · ${labels.percent(progressPercent)}`;
}

/**
 * Picks the side of the bar the duration tag renders on.
 *
 * @param refs - Bar geometry reported by the vendor (`x` and `width`), when known.
 * @param trackWidth - Width of the visible track, in pixels.
 * @returns `left` when the bar ends in the right third of the track, `right` otherwise.
 *
 * @category Gantt
 */
export function ganttBarTagSide(
  refs: { readonly x: number; readonly width: number } | null | undefined,
  trackWidth: number
): 'left' | 'right' {
  if (!refs || !(trackWidth > 0)) return 'right';
  return refs.x + refs.width >= trackWidth * (2 / 3) ? 'left' : 'right';
}

/**
 * Normalizes a {@link GanttDependencyInput} into a resolved dependency.
 *
 * @param input - Raw dependency value from task data.
 * @returns The normalized id and type (bare strings default to `fs`), or `null` when the input is empty or has no id.
 *
 * @category Gantt
 */
export function ganttDependencyType(
  input: GanttDependencyInput | null | undefined
): { id: string; type: GanttDependencyType } | null {
  if (input === null || input === undefined) return null;
  if (typeof input === 'string') {
    const id = input.trim();
    return id ? { id, type: 'fs' } : null;
  }
  const id = String(input.id ?? '').trim();
  if (!id) return null;
  const type = input.type ?? 'fs';
  return { id, type };
}

const ISSUE_ORDER: Record<GanttModelIssueCode, number> = {
  'invalid-id': 0,
  'duplicate-id': 1,
  'invalid-date': 2,
  'invalid-progress': 3,
  'invalid-dependency-type': 4,
  'unknown-parent': 5,
  'parent-cycle': 6,
  'unknown-dependency': 7,
  'self-dependency': 8,
  'dependency-cycle': 9,
  'dependency-violation': 10,
};

/**
 * Validates a task model against its {@link GanttConfig} before rendering.
 *
 * Detects empty or duplicate ids, unreadable or inverted dates, out-of-range
 * progress, invalid dependency types, unknown parents/dependencies, parent and
 * dependency cycles, and dependency date violations. Emitted (in stable order)
 * through the component's `modelIssuesChangeEvent` output so hosts can surface them
 * without the timeline lying about broken data.
 *
 * @param tasks - Host task list to validate.
 * @param config - Configuration projecting the tasks.
 * @returns The issues found, ordered by task position then issue severity.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export function validateGanttModel<T>(tasks: readonly T[], config: GanttConfig<T>): readonly GanttModelIssue[] {
  const issues: GanttModelIssue[] = [];
  const byId = new Map<string, T>();
  const order: string[] = [];

  for (const task of tasks) {
    const id = String(config.id(task) ?? '').trim();
    if (!id) {
      issues.push({
        code: 'invalid-id',
        taskId: '',
        detail: 'A task has an empty identifier.',
      });
      continue;
    }
    if (byId.has(id)) {
      issues.push({
        code: 'duplicate-id',
        taskId: id,
        detail: `Duplicate task identifier "${id}" was ignored.`,
      });
      continue;
    }
    byId.set(id, task);
    order.push(id);
  }

  const dates = new Map<string, { start: Date; end: Date }>();

  for (const id of order) {
    const task = byId.get(id) as T;
    const start = normalizeGanttDate(config.start(task));
    const end = normalizeGanttDate(config.end(task));

    if (!start || !end) {
      issues.push({
        code: 'invalid-date',
        taskId: id,
        detail: `Task "${id}" has an unreadable start or end date.`,
      });
    } else if (end.getTime() < start.getTime()) {
      issues.push({
        code: 'invalid-date',
        taskId: id,
        detail: `Task "${id}" ends before it starts.`,
      });
    } else {
      dates.set(id, { start, end });
    }

    const progress = config.progress?.(task);
    if (progress !== null && progress !== undefined && (!Number.isFinite(progress) || progress < 0 || progress > 1)) {
      issues.push({
        code: 'invalid-progress',
        taskId: id,
        detail: `Task "${id}" progress must be between 0 and 1.`,
      });
    }

    const parent = config.parent?.(task);
    if (parent !== null && parent !== undefined) {
      const parentId = String(parent).trim();
      if (parentId) {
        if (parentId === id) {
          issues.push({
            code: 'parent-cycle',
            taskId: id,
            detail: `Task "${id}" cannot be its own parent.`,
          });
        } else if (!byId.has(parentId)) {
          issues.push({
            code: 'unknown-parent',
            taskId: id,
            detail: `Task "${id}" references missing parent "${parentId}".`,
          });
        }
      }
    }
  }

  const parentCycles = new Set<string>();
  for (const id of order) {
    const chain: string[] = [];
    const seen = new Set<string>();
    let cursor: string | undefined = id;

    while (cursor && byId.has(cursor)) {
      if (seen.has(cursor)) {
        const index = chain.indexOf(cursor);
        for (const node of chain.slice(index)) {
          if (parentCycles.has(node)) continue;
          parentCycles.add(node);
          issues.push({
            code: 'parent-cycle',
            taskId: node,
            detail: `Task "${node}" participates in a parent cycle.`,
          });
        }
        break;
      }
      seen.add(cursor);
      chain.push(cursor);
      const parent: string | null | undefined = config.parent?.(byId.get(cursor) as T);
      cursor = parent === null || parent === undefined ? undefined : String(parent).trim() || undefined;
    }
  }

  const dependencies = new Map<string, readonly { id: string; type: GanttDependencyType }[]>();

  for (const id of order) {
    const task = byId.get(id) as T;
    const raw = config.dependencies?.(task) ?? [];
    const normalized: { id: string; type: GanttDependencyType }[] = [];

    for (const entry of raw) {
      const dependency = ganttDependencyType(entry);
      if (!dependency) continue;

      if (
        typeof entry === 'object' &&
        entry !== null &&
        entry.type !== undefined &&
        !GANTT_DEPENDENCY_TYPES.includes(entry.type)
      ) {
        issues.push({
          code: 'invalid-dependency-type',
          taskId: id,
          detail: `Task "${id}" dependency "${dependency.id}" has invalid type "${String(entry.type)}".`,
        });
        continue;
      }

      if (dependency.id === id) {
        issues.push({
          code: 'self-dependency',
          taskId: id,
          detail: `Task "${id}" depends on itself.`,
        });
        continue;
      }

      if (!byId.has(dependency.id)) {
        issues.push({
          code: 'unknown-dependency',
          taskId: id,
          detail: `Task "${id}" references missing dependency "${dependency.id}".`,
        });
        continue;
      }

      normalized.push(dependency);
    }

    dependencies.set(id, normalized);
  }

  const state = new Map<string, 0 | 1 | 2>();
  const visit = (id: string): void => {
    state.set(id, 1);
    for (const dependency of dependencies.get(id) ?? []) {
      const next = dependency.id;
      const nextState = state.get(next) ?? 0;
      if (nextState === 1) {
        issues.push({
          code: 'dependency-cycle',
          taskId: id,
          detail: `Dependency cycle detected between "${dependency.id}" and "${id}".`,
        });
      } else if (nextState === 0) {
        visit(next);
      }
    }
    state.set(id, 2);
  };

  for (const id of order) {
    if ((state.get(id) ?? 0) === 0) visit(id);
  }

  for (const id of order) {
    const successor = dates.get(id);
    if (!successor) continue;
    for (const dependency of dependencies.get(id) ?? []) {
      const predecessor = dates.get(dependency.id);
      if (!predecessor) continue;
      const violation =
        (dependency.type === 'fs' && predecessor.end.getTime() > successor.start.getTime()) ||
        (dependency.type === 'ss' && predecessor.start.getTime() > successor.start.getTime()) ||
        (dependency.type === 'ff' && predecessor.end.getTime() > successor.end.getTime()) ||
        (dependency.type === 'sf' && predecessor.start.getTime() > successor.end.getTime());
      if (violation) {
        issues.push({
          code: 'dependency-violation',
          taskId: id,
          detail: `Task "${id}" violates its ${dependency.type.toUpperCase()} dependency on "${dependency.id}".`,
        });
      }
    }
  }

  const indexOf = (taskId: string): number => {
    const index = order.indexOf(taskId);
    return index === -1 ? -1 : index;
  };

  return issues.sort((left, right) => {
    const taskDelta = indexOf(left.taskId) - indexOf(right.taskId);
    if (taskDelta !== 0) return taskDelta;
    const codeDelta = ISSUE_ORDER[left.code] - ISSUE_ORDER[right.code];
    if (codeDelta !== 0) return codeDelta;
    return left.detail.localeCompare(right.detail);
  });
}
