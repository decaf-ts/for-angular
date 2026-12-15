/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Pure time/axis helpers shared by the `schedule` and `gantt` renderers and by
 * the server-side guard. Time formats are detected per value (`HH:mm`,
 * `YYYY-MM-DD`, `YYYY-MM-DD HH:mm`) and never mixed inside one axis. Parsing,
 * axis-tick generation, repair and validation live here so both surfaces count
 * and lay out spans identically.
 * @module gen-ui/schedule-data
 */

import { GENUI_LIMITS } from './limits';
import { BLOCK_CELL_TONES, SCHEDULE_VIEWS } from './schema';
import type {
  GenuiGantt,
  GenuiGanttEvent,
  GenuiGanttRow,
  GenuiSchedule,
  GenuiScheduleEvent,
  GenuiScheduleRange,
  GenuiScheduleRow,
} from './types';

function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function str(value: unknown, cap: number): string | undefined {
  return typeof value === 'string' ? value.slice(0, cap) : undefined;
}

const HEX_COLOR_SRC = String.raw`#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})`;
const COLOR_CHANNEL_SRC = String.raw`(?:\d{1,3}(?:\.\d+)?%?)`;
const COLOR_ALPHA_SRC = String.raw`(?:\d{1,3}(?:\.\d+)?%?|\.\d+)`;
const COLOR_HUE_SRC = String.raw`(?:\d{1,3}(?:\.\d+)?(?:deg|grad|rad|turn)?)`;
const COLOR_PCT_SRC = String.raw`(?:\d{1,3}(?:\.\d+)?%)`;
const RGB_COMMA_SRC = String.raw`rgb\(\s*${COLOR_CHANNEL_SRC}\s*,\s*${COLOR_CHANNEL_SRC}\s*,\s*${COLOR_CHANNEL_SRC}\s*(?:,\s*${COLOR_ALPHA_SRC}\s*)?\)`;
const RGBA_COMMA_SRC = String.raw`rgba\(\s*${COLOR_CHANNEL_SRC}\s*,\s*${COLOR_CHANNEL_SRC}\s*,\s*${COLOR_CHANNEL_SRC}\s*,\s*${COLOR_ALPHA_SRC}\s*\)`;
const RGB_SPACE_SRC = String.raw`rgb\(\s*${COLOR_CHANNEL_SRC}\s+${COLOR_CHANNEL_SRC}\s+${COLOR_CHANNEL_SRC}\s*(?:/\s*${COLOR_ALPHA_SRC}\s*)?\)`;
const RGBA_SPACE_SRC = String.raw`rgba\(\s*${COLOR_CHANNEL_SRC}\s+${COLOR_CHANNEL_SRC}\s+${COLOR_CHANNEL_SRC}\s*/\s*${COLOR_ALPHA_SRC}\s*\)`;
const HSL_COMMA_SRC = String.raw`hsl\(\s*${COLOR_HUE_SRC}\s*,\s*${COLOR_PCT_SRC}\s*,\s*${COLOR_PCT_SRC}\s*(?:,\s*${COLOR_ALPHA_SRC}\s*)?\)`;
const HSLA_COMMA_SRC = String.raw`hsla\(\s*${COLOR_HUE_SRC}\s*,\s*${COLOR_PCT_SRC}\s*,\s*${COLOR_PCT_SRC}\s*,\s*${COLOR_ALPHA_SRC}\s*\)`;
const HSL_SPACE_SRC = String.raw`hsl\(\s*${COLOR_HUE_SRC}\s+${COLOR_PCT_SRC}\s+${COLOR_PCT_SRC}\s*(?:/\s*${COLOR_ALPHA_SRC}\s*)?\)`;
const HSLA_SPACE_SRC = String.raw`hsla\(\s*${COLOR_HUE_SRC}\s+${COLOR_PCT_SRC}\s+${COLOR_PCT_SRC}\s*/\s*${COLOR_ALPHA_SRC}\s*\)`;
const VAR_COLOR_SRC = String.raw`var\(\s*--dsw-[\w-]+\s*(?:,\s*${HEX_COLOR_SRC}\s*)?\)`;
const SAFE_COLOR_RE = new RegExp(
  `^(?:${HEX_COLOR_SRC}|${RGB_COMMA_SRC}|${RGBA_COMMA_SRC}|${RGB_SPACE_SRC}|${RGBA_SPACE_SRC}|${HSL_COMMA_SRC}|${HSLA_COMMA_SRC}|${HSL_SPACE_SRC}|${HSLA_SPACE_SRC}|${VAR_COLOR_SRC})$`
);

/**
 * @description Validate an event colour against the allowed literal/host-token forms
 * @summary Accepts hex colours of exactly 3, 4, 6, or 8 digits and
 * `rgb`/`rgba`/`hsl`/`hsla` functions in both comma and modern space syntax:
 * numeric or percentage channels, an optional valid hue unit
 * (`deg`/`grad`/`rad`/`turn`), and the correct arity per function (`rgb` 3–4
 * arguments, `rgba` 4, `hsl` 3–4, `hsla` 4). Function interiors are restricted
 * to a strict value charset, so separators such as `;`, nested `(`, and
 * constructs like `url(` or `expression(` are rejected. `var(--dsw-*)` host
 * tokens are accepted with an optional 3/4/6/8 digit hex fallback. The whole
 * value is capped at 64 characters; everything else, including non-strings,
 * is rejected so model output cannot inject arbitrary CSS colours.
 * @param {unknown} value Candidate colour from model output.
 * @returns {string|undefined} The trimmed colour when valid, otherwise
 * `undefined`.
 * @function safeScheduleColor
 * @memberOf module:gen-ui
 */
export function safeScheduleColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim();
  return normalized.length <= 64 && SAFE_COLOR_RE.test(normalized) ? normalized : undefined;
}

function num(value: unknown, min: number, max: number): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : undefined;
}

function enu<T extends string>(value: unknown, values: readonly T[]): T | undefined {
  return typeof value === 'string' && (values as readonly string[]).includes(value) ? (value as T) : undefined;
}

function obj(value: unknown): any | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as any) : undefined;
}

function opt<K extends string, V>(key: K, value: V | undefined): Partial<Record<K, V>> {
  return value === undefined ? {} : ({ [key]: value } as Partial<Record<K, V>>);
}

/**
 * @description Time format detected for a timestamp
 * @summary `clock` is `HH:mm`, `date` is `YYYY-MM-DD`, and `datetime` is
 * `YYYY-MM-DD HH:mm`. One axis and every item on it must share a scale.
 * @typedef {("clock"|"date"|"datetime")} TimeScale
 * @memberOf module:gen-ui
 */
export type TimeScale = 'clock' | 'date' | 'datetime';

/**
 * @description A labelled tick on a gantt axis ruler
 * @typedef {Object} AxisTick
 * @property {number} value Position in the axis' linear numeric coordinate
 * (minutes from midnight for clock, UTC day number for date, or minutes for
 * datetime).
 * @property {number} pos Percentage offset from the axis start.
 * @property {string} label Rendered tick label.
 * @memberOf module:gen-ui
 */
export interface AxisTick {
  value: number;
  pos: number;
  label: string;
}

/**
 * @description A calendar-day column under a short date-range axis
 * @typedef {Object} AxisDayColumn
 * @property {number} pos Percentage centre offset of the column.
 * @property {number} width Column width as a percentage of the axis span.
 * @property {string} label Column label (`MM/DD`).
 * @property {boolean} weekend Whether the day is a Saturday or Sunday.
 * @memberOf module:gen-ui
 */
export interface AxisDayColumn {
  pos: number;
  width: number;
  label: string;
  weekend: boolean;
}

const CLOCK_RE = /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/u;
const DATETIME_RE = /^(\d{4}-\d{2}-\d{2})[ T]((?:[01]\d|2[0-3]):[0-5]\d|24:00)$/u;
const MS_PER_DAY = 86_400_000;

/** Upper bound on ticks generated for a wide axis; longer spans fall back to start/end ticks. */
const MAX_AXIS_TICKS = 32;

function isClockTime(value: unknown): value is string {
  return typeof value === 'string' && CLOCK_RE.test(value);
}

/**
 * @description Detect the time format scale used by a timestamp
 * @summary Returns `undefined` for non-strings, malformed values, `24:00` as a
 * start bound, and impossible `YYYY-MM-DD` dates.
 * @param {unknown} value Candidate timestamp.
 * @returns {TimeScale|undefined} The detected scale, or `undefined`.
 * @function detectTimeScale
 * @memberOf module:gen-ui
 */
export function detectTimeScale(value: unknown): TimeScale | undefined {
  if (typeof value !== 'string') return undefined;
  if (CLOCK_RE.test(value)) return 'clock';
  if (isIsoDate(value)) return 'date';
  const m = DATETIME_RE.exec(value);
  return m !== null && isIsoDate(m[1]) ? 'datetime' : undefined;
}

/**
 * @description Turn a validated clock time into minutes from midnight
 * @param {string} time Validated `HH:mm` or `24:00` value.
 * @returns {number} Minutes from midnight (0–1440).
 * @function scheduleMinutes
 * @memberOf module:gen-ui
 */
export function scheduleMinutes(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
}

function utcDayNumber(isoDate: string): number {
  const y = Number(isoDate.slice(0, 4));
  const m = Number(isoDate.slice(5, 7));
  const d = Number(isoDate.slice(8, 10));
  return Date.UTC(y, m - 1, d) / MS_PER_DAY;
}

/**
 * @description Parse a validated timestamp into linear numeric coordinates
 * @summary Coordinates are minutes for `clock`, UTC day numbers for `date`,
 * and minutes-since-epoch-day for `datetime`, so spans can be measured and
 * positioned arithmetically.
 * @param {string} value Validated timestamp.
 * @param {TimeScale} scale Scale the value was validated against.
 * @returns {number} Linear coordinate on that scale.
 * @function parseTimeValue
 * @memberOf module:gen-ui
 */
export function parseTimeValue(value: string, scale: TimeScale): number {
  if (scale === 'clock') return scheduleMinutes(value);
  if (scale === 'date') return utcDayNumber(value);
  return utcDayNumber(value.slice(0, 10)) * 1440 + scheduleMinutes(value.slice(11));
}

function formatClock(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function formatUtcIsoDate(dayNumber: number): string {
  return new Date(dayNumber * MS_PER_DAY).toISOString().slice(0, 10);
}

function formatTimeValue(value: number, scale: TimeScale): string {
  if (scale === 'clock') return formatClock(value);
  if (scale === 'date') return formatUtcIsoDate(value);
  const day = Math.floor(value / 1440);
  const min = value - day * 1440;
  return `${formatUtcIsoDate(day)} ${formatClock(min)}`;
}

function formatDateTick(dayNumber: number, spanDays: number): string {
  const d = new Date(dayNumber * MS_PER_DAY);
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return spanDays > 180 ? `${d.getUTCFullYear()}-${mm}` : `${mm}/${dd}`;
}

/**
 * @description Format a tick label for the axis ruler
 * @summary Clock ticks are `HH:mm`; date ticks collapse to `YYYY-MM` for spans
 * over 180 days; datetime ticks show the day label only when the day changes
 * and the time otherwise.
 * @param {number} value Tick coordinate.
 * @param {TimeScale} scale Axis scale.
 * @param {number} [span=0] Total axis span, used to choose the date format.
 * @param {number} [prevValue] Previous tick coordinate, used to detect a day
 * change for datetime labels.
 * @returns {string} Rendered label.
 * @function formatTimeTick
 * @memberOf module:gen-ui
 */
export function formatTimeTick(value: number, scale: TimeScale, span = 0, prevValue?: number): string {
  if (scale === 'clock') return formatClock(value);
  if (scale === 'date') return formatDateTick(value, span);
  const day = Math.floor(value / 1440);
  const min = value - day * 1440;
  const prevDay = prevValue === undefined ? undefined : Math.floor(prevValue / 1440);
  if (prevDay === day) return formatClock(min);
  const dayLabel = formatDateTick(day, Math.ceil(span / 1440));
  return min === 0 ? dayLabel : `${dayLabel} ${formatClock(min)}`;
}

/**
 * @description Format a concise timestamp for row sub-labels and callouts
 * @param {string} value Validated timestamp.
 * @param {TimeScale} scale Scale the value was validated against.
 * @returns {string} `HH:mm` for clock, `MM/DD` for date, `MM/DD HH:mm` for
 * datetime.
 * @function formatShortTimestamp
 * @memberOf module:gen-ui
 */
export function formatShortTimestamp(value: string, scale: TimeScale): string {
  if (scale === 'clock') return value;
  if (scale === 'date') return `${value.slice(5, 7)}/${value.slice(8, 10)}`;
  return `${value.slice(5, 7)}/${value.slice(8, 10)} ${value.slice(11)}`;
}

/**
 * @description Format a compact event time range for inline task cells
 * @summary Collapses same-day datetime ranges to their times, adds `+1d` for
 * a one-day overflow, and shows both dates for longer spans.
 * @param {string} start Validated start timestamp.
 * @param {string} end Validated end timestamp.
 * @param {TimeScale} scale Scale both values were validated against.
 * @param {boolean} [milestone] When `true`, render only the start timestamp.
 * @returns {string} Compact range label.
 * @function formatCompactEventRange
 * @memberOf module:gen-ui
 */
export function formatCompactEventRange(start: string, end: string, scale: TimeScale, milestone?: boolean): string {
  if (milestone === true) return formatShortTimestamp(start, scale);
  if (scale === 'clock') return `${start}–${end}`;
  if (scale === 'date') {
    const s = formatShortTimestamp(start, 'date');
    return start === end ? s : `${s}–${formatShortTimestamp(end, 'date')}`;
  }
  const dayDiff = utcDayNumber(end.slice(0, 10)) - utcDayNumber(start.slice(0, 10));
  if (dayDiff === 0) return `${start.slice(11)}–${end.slice(11)}`;
  if (dayDiff === 1) return `${start.slice(11)}–${end.slice(11)} +1d`;
  return `${formatShortTimestamp(start, 'date')}–${formatShortTimestamp(end, 'date')}`;
}

function isClockRange(value: any | undefined): value is any & GenuiScheduleRange {
  return (
    value !== undefined && isClockTime(value['start']) && isClockTime(value['end']) && value['start'] < value['end']
  );
}

function isStartBound24(value: string, scale: TimeScale): boolean {
  if (scale === 'clock') return value === '24:00';
  if (scale === 'datetime') return value.slice(11) === '24:00';
  return false;
}

function isValidRangeForScale(start: string, end: string, scale: TimeScale, allowEqual: boolean): boolean {
  if (detectTimeScale(start) !== scale || detectTimeScale(end) !== scale) return false;
  if (isStartBound24(start, scale)) return false;
  const s = parseTimeValue(start, scale);
  const e = parseTimeValue(end, scale);
  if (scale === 'date') return s <= e;
  return allowEqual ? s <= e : s < e;
}

/**
 * @description Resolve a range to numeric bounds and total span
 * @summary For the date scale the end is extended to the end of the inclusive
 * calendar day, so a one-day range has a full-day span.
 * @param {GenuiScheduleRange} range Validated range.
 * @param {TimeScale} scale Scale both endpoints were validated against.
 * @returns {{start: number, end: number, span: number}} Numeric start, end and
 * span in the scale's coordinate unit.
 * @function rangeBounds
 * @memberOf module:gen-ui
 */
export function rangeBounds(range: GenuiScheduleRange, scale: TimeScale): { start: number; end: number; span: number } {
  const start = parseTimeValue(range.start, scale);
  const rawEnd = parseTimeValue(range.end, scale);
  const end = scale === 'date' ? rawEnd + 1 : rawEnd;
  return { start, end, span: end - start };
}

/**
 * @description Duration in minutes for any scale
 * @summary The date scale counts inclusive calendar days, so
 * `2026-11-01`→`2026-11-01` is one day (1440 minutes).
 * @param {string} start Validated start timestamp.
 * @param {string} end Validated end timestamp.
 * @param {TimeScale} scale Scale both values were validated against.
 * @returns {number} Duration in minutes.
 * @function ganttDurationMinutes
 * @memberOf module:gen-ui
 */
export function ganttDurationMinutes(start: string, end: string, scale: TimeScale): number {
  const s = parseTimeValue(start, scale);
  const e = parseTimeValue(end, scale);
  if (scale === 'date') return (e - s + 1) * 1440;
  return e - s;
}

/**
 * @description Format a duration consistently across bars, tooltips and headers
 * @param {number} minutes Duration in minutes.
 * @param {TimeScale} scale Axis scale; the date scale renders whole days.
 * @param {function(number): string} dayLabel Localizer for the day count on
 * the date scale.
 * @returns {string} `30m`, `1h 15m`, `3d`, or the localized day label.
 * @function formatCompactDuration
 * @memberOf module:gen-ui
 */
export function formatCompactDuration(minutes: number, scale: TimeScale, dayLabel: (days: number) => string): string {
  if (scale === 'date') return dayLabel(Math.max(1, Math.round(minutes / 1440)));
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/**
 * @description Generate clean, non-colliding axis ticks and day columns
 * @summary Picks a step from a small ladder so at most about six ticks fit,
 * always pins the first and last values, and adds per-day columns for short
 * date ranges. Loops stop at {@link MAX_AXIS_TICKS} to bound work on extreme
 * date/datetime spans; when that cap is reached the axis falls back to a
 * two-tick start/end ruler instead of overflowing.
 * @param {GenuiScheduleRange} axis Validated axis range.
 * @param {TimeScale} scale Axis scale.
 * @returns {{ticks: AxisTick[], dayColumns: AxisDayColumn[]|undefined}} Ruler
 * ticks (at most {@link MAX_AXIS_TICKS}), plus day columns only for date ranges
 * of eight days or fewer.
 * @function generateAxisTicks
 * @memberOf module:gen-ui
 */
export function generateAxisTicks(
  axis: GenuiScheduleRange,
  scale: TimeScale
): {
  ticks: AxisTick[];
  dayColumns?: AxisDayColumn[];
} {
  const { start, end, span } = rangeBounds(axis, scale);
  const at = (v: number): number => (span <= 0 ? 0 : ((v - start) / span) * 100);

  if (scale === 'date') {
    if (span <= 8) {
      const ticks: AxisTick[] = [];
      const dayColumns: AxisDayColumn[] = [];
      for (let i = 0; i <= span; i++) {
        ticks.push({ value: start + i, pos: at(start + i), label: '' });
      }
      for (let i = 0; i < span; i++) {
        const day = start + i;
        const dow = new Date(day * MS_PER_DAY).getUTCDay();
        dayColumns.push({
          pos: ((i + 0.5) / span) * 100,
          width: 100 / span,
          label: formatDateTick(day, span),
          weekend: dow === 0 || dow === 6,
        });
      }
      return { ticks, dayColumns };
    }
    const step = [2, 3, 5, 7, 14, 30, 60].find((days) => span / days <= 6) ?? 60;
    const values = [start];
    let overflow = false;
    for (let v = start + step; v <= end - step * 0.45; v += step) {
      if (values.length >= MAX_AXIS_TICKS - 1) {
        overflow = true;
        break;
      }
      values.push(v);
    }
    if (overflow) {
      return {
        ticks: [
          { value: start, pos: 0, label: formatDateTick(start, span) },
          { value: end, pos: 100, label: formatDateTick(end - 1, span) },
        ],
      };
    }
    values.push(end);
    const ticks = values.map((v, i) => ({
      value: v,
      pos: at(v),
      label: formatDateTick(i === values.length - 1 ? v - 1 : v, span),
    }));
    return { ticks };
  }

  const candidates =
    scale === 'clock' ? [5, 10, 15, 30, 60, 120, 180, 240, 360] : [30, 60, 120, 180, 240, 360, 720, 1440, 2880];
  const step = candidates.find((s) => span / s <= 6) ?? candidates[candidates.length - 1]!;
  const values = [start];
  let overflow = false;
  for (let v = Math.ceil((start + step * 0.45) / step) * step; v <= end - step * 0.45; v += step) {
    if (values.length >= MAX_AXIS_TICKS - 1) {
      overflow = true;
      break;
    }
    values.push(v);
  }
  if (overflow) {
    return {
      ticks: [
        { value: start, pos: 0, label: formatTimeTick(start, scale, span) },
        { value: end, pos: 100, label: formatTimeTick(end, scale, span, start) },
      ],
    };
  }
  values.push(end);
  const ticks: AxisTick[] = values.map((v, i) => ({
    value: v,
    pos: at(v),
    label: formatTimeTick(v, scale, span, i === 0 ? undefined : values[i - 1]),
  }));
  return { ticks };
}

function inAxisScale(event: GenuiScheduleRange, axis: GenuiScheduleRange, scale: TimeScale): boolean {
  return (
    parseTimeValue(event.start, scale) >= parseTimeValue(axis.start, scale) &&
    parseTimeValue(event.end, scale) <= parseTimeValue(axis.end, scale)
  );
}

function repairRange(value: unknown): GenuiScheduleRange | undefined {
  const range = obj(value);
  return isClockRange(range) ? { start: range.start, end: range.end } : undefined;
}

function repairScaledRange(value: unknown): { range: GenuiScheduleRange; scale: TimeScale } | undefined {
  const range = obj(value);
  if (range === undefined) return undefined;
  const scale = detectTimeScale(range.start);
  if (scale === undefined || typeof range.start !== 'string' || typeof range.end !== 'string') return undefined;
  if (!isValidRangeForScale(range.start, range.end, scale, false)) return undefined;
  return { range: { start: range.start, end: range.end }, scale };
}

function nonBlank(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function trimmed(value: string, cap: number = GENUI_LIMITS.maxString): string {
  return value.trim().slice(0, cap).trimEnd();
}

function repairEvent(value: unknown, axis: GenuiScheduleRange): GenuiScheduleEvent[] {
  const v = obj(value);
  if (!isClockRange(v) || v.start < axis.start || v.end > axis.end || !nonBlank(v.label)) return [];
  return [
    {
      label: trimmed(v.label),
      start: v.start,
      end: v.end,
      ...opt('hint', str(v.hint, GENUI_LIMITS.maxString)),
      ...opt('tone', enu(v.tone, BLOCK_CELL_TONES)),
      ...opt('color', safeScheduleColor(v.color)),
      ...opt('action', nonBlank(v.action) ? trimmed(v.action, 200) : undefined),
    },
  ];
}

function repairGanttEvent(value: unknown, axis: GenuiScheduleRange, scale: TimeScale): GenuiGanttEvent[] {
  const v = obj(value);
  if (v === undefined || !nonBlank(v.label)) return [];
  if (detectTimeScale(v.start) !== scale || typeof v.start !== 'string') return [];
  const milestone = v.milestone === true;
  const rawEnd = typeof v.end === 'string' ? v.end : milestone ? v.start : undefined;
  if (rawEnd === undefined || !isValidRangeForScale(v.start, rawEnd, scale, milestone)) return [];
  if (!inAxisScale({ start: v.start, end: rawEnd }, axis, scale)) return [];
  const rawProgress = num(v.progress, 0, 100);
  const progress = rawProgress === undefined ? undefined : Math.round(rawProgress * 10) / 10;
  return [
    {
      label: trimmed(v.label),
      start: v.start,
      end: rawEnd,
      ...opt('hint', str(v.hint, GENUI_LIMITS.maxString)),
      ...opt('tone', enu(v.tone, BLOCK_CELL_TONES)),
      ...opt('color', safeScheduleColor(v.color)),
      ...opt('action', nonBlank(v.action) ? trimmed(v.action, 200) : undefined),
      ...opt('progress', progress),
      ...(milestone ? { milestone: true } : {}),
    },
  ];
}

function collectRootGanttItems(rows: readonly unknown[]): any[] {
  const items: any[] = [];
  for (const entry of rows.slice(0, GENUI_LIMITS.maxScheduleRows)) {
    const row = obj(entry);
    if (row === undefined) continue;
    if (row.group === undefined && row.items === undefined) {
      items.push(row);
    } else if (row.axis === undefined && Array.isArray(row.items)) {
      for (const child of row.items.slice(0, GENUI_LIMITS.maxScheduleItemsPerGroup)) {
        const item = obj(child);
        if (item !== undefined) items.push(item);
      }
    }
  }
  return items;
}

/**
 * @description Infer a gantt axis from the rows when no root axis is supplied
 * @summary Detects the scale from the first valid item, then widens to the
 * earliest start and latest end (clock/datetime rounded to 30/60-minute steps
 * with a small margin). Returns `undefined` when no item yields a usable
 * range.
 * @param {readonly unknown[]} rows Raw gantt rows (groups are flattened).
 * @returns {{range: GenuiScheduleRange, scale: TimeScale}|undefined} Inferred
 * axis, or `undefined` when it cannot be derived.
 * @function inferGanttAxis
 * @memberOf module:gen-ui
 */
export function inferGanttAxis(rows: readonly unknown[]): { range: GenuiScheduleRange; scale: TimeScale } | undefined {
  const items = collectRootGanttItems(rows);
  let scale: TimeScale | undefined;
  for (const item of items) {
    scale = detectTimeScale(item.start);
    if (scale !== undefined) break;
  }
  if (scale === undefined) return undefined;

  let minS = Number.POSITIVE_INFINITY;
  let maxE = Number.NEGATIVE_INFINITY;
  for (const item of items) {
    if (!nonBlank(item.label) || detectTimeScale(item.start) !== scale || typeof item.start !== 'string') continue;
    const milestone = item.milestone === true;
    const end = typeof item.end === 'string' ? item.end : milestone ? item.start : undefined;
    if (end === undefined || !isValidRangeForScale(item.start, end, scale, milestone)) continue;
    minS = Math.min(minS, parseTimeValue(item.start, scale));
    maxE = Math.max(maxE, parseTimeValue(end, scale));
  }
  if (!Number.isFinite(minS) || !Number.isFinite(maxE)) return undefined;

  if (scale === 'clock') {
    if (minS === maxE) {
      let s = Math.max(0, Math.floor((minS - 60) / 60) * 60);
      let e = Math.min(1440, Math.ceil((maxE + 60) / 60) * 60);
      if (s >= e) {
        s = 0;
        e = 1440;
      }
      return { range: { start: formatTimeValue(s, 'clock'), end: formatTimeValue(e, 'clock') }, scale };
    }
    const step = maxE - minS <= 120 ? 30 : 60;
    const s = Math.floor(minS / step) * step;
    const e = Math.min(1440, Math.ceil(maxE / step) * step);
    return { range: { start: formatTimeValue(s, 'clock'), end: formatTimeValue(e, 'clock') }, scale };
  }
  if (scale === 'datetime') {
    const s = minS === maxE ? Math.floor((minS - 60) / 60) * 60 : Math.floor(minS / 60) * 60;
    const e = minS === maxE ? Math.ceil((maxE + 60) / 60) * 60 : Math.ceil(maxE / 60) * 60;
    return { range: { start: formatTimeValue(s, 'datetime'), end: formatTimeValue(e, 'datetime') }, scale };
  }
  return { range: { start: formatTimeValue(minS, 'date'), end: formatTimeValue(maxE, 'date') }, scale };
}

function repairNow(value: unknown, axis: GenuiScheduleRange, scale: TimeScale): string | undefined {
  if (typeof value !== 'string' || detectTimeScale(value) !== scale) return undefined;
  const v = parseTimeValue(value, scale);
  const s = parseTimeValue(axis.start, scale);
  const e = parseTimeValue(axis.end, scale);
  return v >= s && v <= e ? value : undefined;
}

/**
 * @description Coerce a raw schedule/gantt payload into a safe typed node
 * @summary Clamps rows/labels/colours to the renderer limits, validates time
 * semantics, drops malformed events and groups, and infers a gantt axis when
 * one is missing. Returns `null` when the payload cannot be repaired; the
 * caller then renders the unsupported-component fallback.
 * @param {any} value Raw node payload (already schema-checked upstream).
 * @returns {GenuiSchedule|GenuiGantt|null} Repaired node, or `null`.
 * @function repairSchedule
 * @memberOf module:gen-ui
 */
export function repairSchedule(value: any): GenuiSchedule | GenuiGantt | null {
  if (!Array.isArray(value.rows)) return null;
  const gantt = value.type === 'gantt';
  const title = opt('title', nonBlank(value.title) ? trimmed(value.title) : undefined);

  if (!gantt) {
    const axis = repairRange(value.axis);
    if (axis === undefined) return null;
    const rows = value.rows.slice(0, GENUI_LIMITS.maxScheduleRows).flatMap((entry: unknown): GenuiScheduleRow[] => {
      const row = obj(entry);
      if (row === undefined) return [];
      if (row.group === undefined && row.items === undefined) return repairEvent(row, axis);
      if (!nonBlank(row.group) || !Array.isArray(row.items)) return [];
      return [
        {
          group: trimmed(row.group),
          items: row.items
            .slice(0, GENUI_LIMITS.maxScheduleItemsPerGroup)
            .flatMap((item: unknown) => repairEvent(item, axis)),
        },
      ];
    });
    return {
      type: 'schedule',
      axis,
      rows,
      ...title,
      ...opt('view', enu(value.view, SCHEDULE_VIEWS)),
    };
  }

  let rootAxis = value.axis !== undefined ? repairScaledRange(value.axis) : inferGanttAxis(value.rows);
  if (value.axis !== undefined && rootAxis === undefined) return null;
  if (rootAxis === undefined) {
    const hasCustomAxisGroup = value.rows.some((entry: unknown) => {
      const row = obj(entry);
      return (
        row !== undefined &&
        nonBlank(row.group) &&
        Array.isArray(row.items) &&
        repairScaledRange(row.axis) !== undefined
      );
    });
    if (!hasCustomAxisGroup && value.rows.length > 0) return null;
    rootAxis = { range: { start: '00:00', end: '24:00' }, scale: 'clock' };
  }

  const rows = value.rows.slice(0, GENUI_LIMITS.maxScheduleRows).flatMap((entry: unknown): GenuiGanttRow[] => {
    const row = obj(entry);
    if (row === undefined) return [];
    if (row.group === undefined && row.items === undefined) {
      return repairGanttEvent(row, rootAxis.range, rootAxis.scale);
    }
    if (!nonBlank(row.group) || !Array.isArray(row.items)) return [];
    const groupAxis = row.axis !== undefined ? repairScaledRange(row.axis) : undefined;
    if (row.axis !== undefined && groupAxis === undefined) return [];
    const effective = groupAxis ?? rootAxis;
    const groupNow = groupAxis !== undefined ? repairNow(row.now, effective.range, effective.scale) : undefined;
    const groupNowLabel = groupNow !== undefined && nonBlank(row.nowLabel) ? trimmed(row.nowLabel, 40) : undefined;
    return [
      {
        group: trimmed(row.group),
        items: row.items
          .slice(0, GENUI_LIMITS.maxScheduleItemsPerGroup)
          .flatMap((item: unknown) => repairGanttEvent(item, effective.range, effective.scale)),
        ...opt('axis', groupAxis?.range),
        ...opt('now', groupNow),
        ...opt('nowLabel', groupNowLabel),
      },
    ];
  });

  const rootNow = repairNow(value.now, rootAxis.range, rootAxis.scale);
  const rootNowLabel = rootNow !== undefined && nonBlank(value.nowLabel) ? trimmed(value.nowLabel, 40) : undefined;
  return {
    type: 'gantt',
    ...(value.axis !== undefined ? { axis: rootAxis.range } : {}),
    ...opt('now', rootNow),
    ...opt('nowLabel', rootNowLabel),
    rows,
    ...title,
  };
}

function validateClockRange(value: any, at: string, errors: string[]): void {
  if (!isClockTime(value.start) || value.start === '24:00')
    errors.push(`${at}.start must be a 24-hour clock time (HH:mm)`);
  if (!isClockTime(value.end)) errors.push(`${at}.end must be a 24-hour clock time (HH:mm or 24:00)`);
  if (isClockTime(value.start) && isClockTime(value.end) && value.end <= value.start) {
    errors.push(`${at}.end must be after start on the same day`);
  }
}

function validateScaledRange(
  value: any,
  at: string,
  errors: string[]
): { range: GenuiScheduleRange; scale: TimeScale } | undefined {
  const startScale = detectTimeScale(value.start);
  const endScale = detectTimeScale(value.end);
  if (startScale === undefined || isStartBound24(String(value.start), startScale)) {
    errors.push(`${at}.start must be HH:mm, YYYY-MM-DD, or YYYY-MM-DD HH:mm`);
    return undefined;
  }
  if (endScale === undefined) {
    errors.push(`${at}.end must be HH:mm, YYYY-MM-DD, or YYYY-MM-DD HH:mm`);
    return undefined;
  }
  if (startScale !== endScale) {
    errors.push(`${at}.start and ${at}.end must use the same time format`);
    return undefined;
  }
  if (!isValidRangeForScale(value.start as string, value.end as string, startScale, false)) {
    errors.push(`${at}.end must be after start`);
    return undefined;
  }
  return { range: { start: value.start as string, end: value.end as string }, scale: startScale };
}

function validateEvent(value: unknown, axis: GenuiScheduleRange | undefined, at: string, errors: string[]): void {
  const v = obj(value);
  if (v === undefined) return;
  if (!nonBlank(v.label)) errors.push(`${at}.label must be a non-empty string`);
  validateClockRange(v, at, errors);
  if (axis !== undefined && isClockRange(v) && (v.start < axis.start || v.end > axis.end)) {
    errors.push(`${at} must fit within axis.start and axis.end`);
  }
  if (v.color !== undefined && safeScheduleColor(v.color) === undefined)
    errors.push(`${at}.color must be a literal colour or host token`);
  if (v.action !== undefined && !nonBlank(v.action)) errors.push(`${at}.action must be a non-empty string`);
}

function validateGanttEvent(
  value: unknown,
  axis: { range: GenuiScheduleRange; scale: TimeScale } | undefined,
  at: string,
  errors: string[]
): void {
  const v = obj(value);
  if (v === undefined) return;
  if (!nonBlank(v.label)) errors.push(`${at}.label must be a non-empty string`);
  const milestone = v.milestone === true;
  if (v.milestone !== undefined && typeof v.milestone !== 'boolean') {
    errors.push(`${at}.milestone must be a boolean`);
  }
  const startScale = detectTimeScale(v.start);
  if (startScale === undefined || isStartBound24(String(v.start), startScale)) {
    errors.push(`${at}.start must be HH:mm, YYYY-MM-DD, or YYYY-MM-DD HH:mm`);
  }
  const rawEnd = v.end === undefined && milestone ? v.start : v.end;
  const endScale = detectTimeScale(rawEnd);
  if (rawEnd === undefined || endScale === undefined) {
    errors.push(`${at}.end must be HH:mm, YYYY-MM-DD, or YYYY-MM-DD HH:mm`);
  } else if (startScale !== undefined && startScale !== endScale) {
    errors.push(`${at}.start and ${at}.end must use the same time format`);
  } else if (
    startScale !== undefined &&
    !isValidRangeForScale(v.start as string, rawEnd as string, startScale, milestone)
  ) {
    errors.push(`${at}.end must be after start`);
  } else if (axis !== undefined && startScale !== undefined) {
    if (startScale !== axis.scale) {
      errors.push(`${at} must match axis time format`);
    } else if (!inAxisScale({ start: v.start as string, end: rawEnd as string }, axis.range, axis.scale)) {
      errors.push(`${at} must fit within axis.start and axis.end`);
    }
  }
  if (
    v.progress !== undefined &&
    (typeof v.progress !== 'number' || !Number.isFinite(v.progress) || v.progress < 0 || v.progress > 100)
  ) {
    errors.push(`${at}.progress must be a number between 0 and 100`);
  }
  if (v.color !== undefined && safeScheduleColor(v.color) === undefined)
    errors.push(`${at}.color must be a literal colour or host token`);
  if (v.action !== undefined && !nonBlank(v.action)) errors.push(`${at}.action must be a non-empty string`);
}

function validateNowField(
  now: unknown,
  axis: { range: GenuiScheduleRange; scale: TimeScale } | undefined,
  at: string,
  errors: string[]
): void {
  if (now === undefined) return;
  const scale = detectTimeScale(now);
  if (scale === undefined) {
    errors.push(`${at}.now must be HH:mm, YYYY-MM-DD, or YYYY-MM-DD HH:mm`);
    return;
  }
  if (axis !== undefined) {
    if (scale !== axis.scale) {
      errors.push(`${at}.now must match axis time format`);
    } else if (repairNow(now, axis.range, axis.scale) === undefined) {
      errors.push(`${at}.now must fit within axis.start and axis.end`);
    }
  }
}

/**
 * @description Validate schedule/gantt time semantics
 * @summary Adds the format, ordering and axis-containment checks the generic
 * field registry cannot express. Every problem is appended to `errors` as a
 * path-qualified message rather than thrown.
 * @param {any} value Raw node payload.
 * @param {string} at Path prefix used in error messages.
 * @param {string[]} errors Collector the messages are appended to.
 * @returns {void}
 * @function validateSchedule
 * @memberOf module:gen-ui
 */
export function validateSchedule(value: any, at: string, errors: string[]): void {
  const gantt = value.type === 'gantt';
  const axisObj = obj(value.axis);

  if (!gantt) {
    if (axisObj !== undefined) validateClockRange(axisObj, `${at}.axis`, errors);
    const range = isClockRange(axisObj) ? axisObj : undefined;
    if (!Array.isArray(value.rows)) return;
    value.rows.forEach((entry: unknown, index: number) => {
      const row = obj(entry);
      if (row === undefined) return;
      const path = `${at}.rows[${index}]`;
      if (row.group === undefined && row.items === undefined) {
        validateEvent(row, range, path, errors);
        return;
      }
      if (!nonBlank(row.group)) errors.push(`${path}.group must be a non-empty string`);
      if (!Array.isArray(row.items)) {
        errors.push(`${path}.items must be an array of schedule events`);
        return;
      }
      row.items.forEach((event: unknown, i: number) => validateEvent(event, range, `${path}.items[${i}]`, errors));
    });
    return;
  }

  let rootAxis: { range: GenuiScheduleRange; scale: TimeScale } | undefined;
  if (axisObj !== undefined) {
    rootAxis = validateScaledRange(axisObj, `${at}.axis`, errors);
  } else if (Array.isArray(value.rows)) {
    rootAxis = inferGanttAxis(value.rows);
  }
  validateNowField(value.now, rootAxis, at, errors);

  if (!Array.isArray(value.rows)) return;
  value.rows.forEach((entry: unknown, index: number) => {
    const row = obj(entry);
    if (row === undefined) return;
    const path = `${at}.rows[${index}]`;
    const hasGroupAxis = row.axis !== undefined;
    if (row.group === undefined && row.items === undefined) {
      if (hasGroupAxis) errors.push(`${path}.axis belongs on a gantt group`);
      validateGanttEvent(row, rootAxis, path, errors);
      return;
    }
    if (!nonBlank(row.group)) errors.push(`${path}.group must be a non-empty string`);
    if (!Array.isArray(row.items)) {
      errors.push(`${path}.items must be an array of schedule events`);
      return;
    }
    const groupAxisObj = hasGroupAxis ? obj(row.axis) : undefined;
    const groupAxis = groupAxisObj !== undefined ? validateScaledRange(groupAxisObj, `${path}.axis`, errors) : rootAxis;
    if (row.now !== undefined && !hasGroupAxis) {
      errors.push(`${path}.now requires a group axis`);
    } else {
      validateNowField(row.now, groupAxis, path, errors);
    }
    row.items.forEach((event: unknown, i: number) =>
      validateGanttEvent(event, groupAxis, `${path}.items[${i}]`, errors)
    );
  });
}
