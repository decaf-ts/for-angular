import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GENUI_LIMITS } from '../../limits';
import type { GenuiBlockState } from '../../render-context';
import {
  detectTimeScale,
  formatCompactDuration,
  formatCompactEventRange,
  formatShortTimestamp,
  ganttDurationMinutes,
  generateAxisTicks,
  inferGanttAxis,
  parseTimeValue,
  rangeBounds,
  safeScheduleColor,
  type AxisDayColumn,
  type AxisTick,
  type TimeScale,
} from '../../schedule-data';
import type { GenuiGantt, GenuiGanttEvent, GenuiGanttRow, GenuiNode, GenuiScheduleRange } from '../../types';
import type { IGenuiGanttTheme } from './theme';
import { genuiGanttTheme } from './theme';

interface ResolvedAxis {
  range: GenuiScheduleRange;
  scale: TimeScale;
  start: number;
  span: number;
  at: (timestamp: string) => number;
  ticks: AxisTick[];
  dayColumns?: AxisDayColumn[];
}

interface NowPos {
  pos: number;
  day?: number;
  label: string;
}

interface TaskView {
  event: GenuiGanttEvent;
  axis: ResolvedAxis;
  group?: string;
  now?: NowPos;
  key: string;
  inGroup: boolean;
}

interface SummaryBracket {
  startPct: number;
  lengthPct: number;
  title: string;
}

interface GroupView {
  group: string;
  index: number;
  axis: ResolvedAxis;
  now?: NowPos;
  nowLabel?: string;
  hasCustomAxis: boolean;
  collapsed: boolean;
  items: TaskView[];
  summary?: SummaryBracket;
}

type RowView = { kind: 'task'; task: TaskView } | { kind: 'group'; group: GroupView };

interface HeaderView {
  taskCount: number;
  sharedAxis: boolean;
  range?: string;
  now?: NowPos;
}

interface GanttView {
  header: HeaderView;
  rows: RowView[];
  maxTicks: number;
  hasDatetime: boolean;
}

function resolveAxis(range: GenuiScheduleRange): ResolvedAxis {
  const scale = detectTimeScale(range.start) ?? 'clock';
  const { start, span } = rangeBounds(range, scale);
  const { ticks, dayColumns } = generateAxisTicks(range, scale);
  const at = (timestamp: string): number => {
    if (span <= 0) return 0;
    return ((parseTimeValue(timestamp, scale) - start) / span) * 100;
  };
  return { range, scale, start, span, at, ticks, ...(dayColumns === undefined ? {} : { dayColumns }) };
}

function resolveNowPos(now: string | undefined, axis: ResolvedAxis): NowPos | undefined {
  if (now === undefined) return undefined;
  const scale = detectTimeScale(now);
  if (scale !== axis.scale) return undefined;
  const value = parseTimeValue(now, scale);
  const endBound = axis.start + (axis.scale === 'date' ? axis.span - 1 : axis.span);
  if (value < axis.start || value > endBound) return undefined;
  const offsetVal = axis.scale === 'date' ? value + 0.5 : value;
  const pos = axis.span <= 0 ? 0 : ((offsetVal - axis.start) / axis.span) * 100;
  return { pos, ...(axis.scale === 'date' ? { day: value } : {}), label: formatShortTimestamp(now, scale) };
}

function eventEndPct(event: GenuiGanttEvent, axis: ResolvedAxis): number {
  if (event.milestone) return axis.at(event.start);
  if (axis.scale === 'date') {
    return ((parseTimeValue(event.end, 'date') + 1 - axis.start) / axis.span) * 100;
  }
  return axis.at(event.end);
}

/**
 * @description Pick the palette ink that stays readable on a task bar
 * @summary Computes the WCAG relative luminance of a literal `#rgb`/`#rrggbb`
 * fill and returns the library contrast token above the unchanged `0.179`
 * threshold. Non-literal fills (tokens, functions) get no ink override and keep
 * the stylesheet's `--bar-ink` default.
 * @param {string|undefined} fill Task fill colour as supplied by the model.
 * @returns {string|undefined} `var(--dcf-color-contrast-black)`,
 * `var(--dcf-color-contrast-white)`, or `undefined` when the fill is not a hex.
 */
function readableOn(fill: string | undefined): string | undefined {
  const value = (fill ?? '').trim();
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (match === null) return undefined;
  let hex = match[1] ?? '';
  if (hex.length === 3)
    hex = hex
      .split('')
      .map((char) => char + char)
      .join('');
  const channels = [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const channel = (raw: number): number => (raw <= 0.04045 ? raw / 12.92 : ((raw + 0.055) / 1.055) ** 2.4);
  const luminance =
    0.2126 * channel(channels[0] ?? 0) + 0.7152 * channel(channels[1] ?? 0) + 0.0722 * channel(channels[2] ?? 0);
  return luminance > 0.179 ? 'var(--dcf-color-contrast-black)' : 'var(--dcf-color-contrast-white)';
}

function isGroup(row: GenuiGanttRow): row is Extract<GenuiGanttRow, { group: string }> {
  return 'group' in row;
}

/**
 * @description Renders a `gantt` node
 * @summary Draws clock, date or datetime bars from a validated
 * {@link GenuiGantt}, including progress overlays, milestones, collapsible
 * groups with optional per-group axes, and an optional "now" marker. A chosen
 * task either fires its GenUI action or expands its detail.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiGanttTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. Model-supplied bar colours get
 * their ink from the `--dcf-color-contrast-*` palette tokens. The stylesheet
 * compiles the `_genui-palette.scss` dark mixin, so the published package
 * carries the dark `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiGanttComponent
 * @example
 * ```html
 * <ngx-decaf-genui-gantt [node]="node" [state]="state" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-gantt',
  templateUrl: './genui-gantt.component.html',
  styleUrl: './genui-gantt.component.scss',
  imports: [NgTemplateOutlet],
  standalone: true,
})
export class GenuiGanttComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the gantt renderer. */
  protected readonly theme: IGenuiGanttTheme = genuiGanttTheme;
  private readonly i18n = inject(GenuiI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** @description The `gantt` node to render. */
  readonly node = input.required<GenuiNode>();
  /** @description Block state used to fire task actions. */
  readonly state = input.required<GenuiBlockState>();

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-gantt-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** @description Collapsed state keyed by group row index. */
  readonly collapsed = signal<Record<number, boolean>>({});
  /** @description Whether the chart has been horizontally scrolled. */
  readonly scrolled = signal(false);
  /** @description Key of the task whose detail is expanded. */
  readonly openTask = signal<string | null>(null);
  /** @description Key of the task currently hovered. */
  readonly hoveredTask = signal<string | null>(null);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** @description The node narrowed to its {@link GenuiGantt} shape. */
  readonly gantt = computed<GenuiGantt>(() => this.node() as unknown as GenuiGantt);

  /** @description Rows to draw, defaulting to empty. */
  readonly rows = computed<GenuiGanttRow[]>(() => this.gantt().rows ?? []);

  /** @description Root axis, inferred from the rows when none is supplied. */
  readonly rootAxis = computed<ResolvedAxis>(() => {
    const gantt = this.gantt();
    const fallback = gantt.axis ?? inferGanttAxis(gantt.rows)?.range ?? { start: '00:00', end: '24:00' };
    return resolveAxis(fallback);
  });

  /** @description Resolved root "now" marker position, when supplied. */
  readonly rootNow = computed<NowPos | undefined>(() => resolveNowPos(this.gantt().now, this.rootAxis()));

  /** @description Whether at least one row uses the shared root axis. */
  readonly sharedAxis = computed(() => this.rows().some((row) => !isGroup(row) || row.axis === undefined));

  /** @description Fully resolved view model consumed by the template. */
  readonly view = computed<GanttView>(() => {
    const axis = this.rootAxis();
    const now = this.rootNow();
    const collapsed = this.collapsed();
    const rows: RowView[] = [];
    let maxTicks = this.sharedAxis() ? Math.max(4, axis.dayColumns?.length ?? axis.ticks.length) : 4;
    let hasDatetime = this.sharedAxis() && axis.scale === 'datetime';
    let taskCount = 0;

    this.rows()
      .slice(0, GENUI_LIMITS.maxScheduleRows)
      .forEach((row, index) => {
        if (!isGroup(row)) {
          taskCount += 1;
          rows.push({ kind: 'task', task: { event: row, axis, now, key: `task-${index}`, inGroup: false } });
          return;
        }
        const hasCustomAxis = row.axis !== undefined;
        const localAxis = hasCustomAxis ? resolveAxis(row.axis as GenuiScheduleRange) : axis;
        const localNow = hasCustomAxis ? resolveNowPos(row.now, localAxis) : now;
        const isCollapsed = collapsed[index] === true;
        const rowItems = row.items.slice(0, GENUI_LIMITS.maxScheduleItemsPerGroup);
        taskCount += rowItems.length;
        maxTicks = Math.max(maxTicks, localAxis.dayColumns?.length ?? localAxis.ticks.length);
        if (localAxis.scale === 'datetime') hasDatetime = true;

        const items: TaskView[] = rowItems.map((event, itemIndex) => ({
          event,
          axis: localAxis,
          group: row.group,
          now: localNow,
          key: `item-${index}-${itemIndex}`,
          inGroup: true,
        }));

        let summary: SummaryBracket | undefined;
        if (!hasCustomAxis && rowItems.length > 0 && (rowItems.length >= 2 || isCollapsed)) {
          let minStart = Number.POSITIVE_INFINITY;
          let maxEnd = Number.NEGATIVE_INFINITY;
          let minTs = rowItems[0]?.start;
          let maxTs = rowItems[0]?.end;
          for (const item of rowItems) {
            const s = localAxis.at(item.start);
            const e = eventEndPct(item, localAxis);
            if (s < minStart) {
              minStart = s;
              minTs = item.start;
            }
            if (e > maxEnd) {
              maxEnd = e;
              maxTs = item.end;
            }
          }
          if (Number.isFinite(minStart) && Number.isFinite(maxEnd) && minTs !== undefined && maxTs !== undefined) {
            summary = {
              startPct: minStart,
              lengthPct: Math.max(0, maxEnd - minStart),
              title: `${formatShortTimestamp(minTs, localAxis.scale)}–${formatShortTimestamp(maxTs, localAxis.scale)}`,
            };
          }
        }

        rows.push({
          kind: 'group',
          group: {
            group: row.group,
            index,
            axis: localAxis,
            now: localNow,
            ...(row.nowLabel === undefined ? {} : { nowLabel: row.nowLabel }),
            hasCustomAxis,
            collapsed: isCollapsed,
            items,
            ...(summary === undefined ? {} : { summary }),
          },
        });
      });

    return {
      header: {
        taskCount,
        sharedAxis: this.sharedAxis(),
        ...(this.sharedAxis() ? { range: this.formatAxisRange(axis) } : {}),
        ...(now === undefined ? {} : { now }),
      },
      rows,
      maxTicks,
      hasDatetime,
    };
  });

  t(key: Parameters<GenuiI18nService['t']>[0], params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  formatAxisRange(axis: ResolvedAxis): string {
    return `${formatShortTimestamp(axis.range.start, axis.scale)}–${formatShortTimestamp(axis.range.end, axis.scale)}`;
  }

  startPct(event: GenuiGanttEvent, axis: ResolvedAxis): number {
    return axis.at(event.start);
  }

  endPct(event: GenuiGanttEvent, axis: ResolvedAxis): number {
    return eventEndPct(event, axis);
  }

  lengthPct(event: GenuiGanttEvent, axis: ResolvedAxis): number {
    return Math.max(0, eventEndPct(event, axis) - axis.at(event.start));
  }

  timeText(event: GenuiGanttEvent, axis: ResolvedAxis): string {
    return formatCompactEventRange(event.start, event.end, axis.scale, event.milestone);
  }

  durationText(event: GenuiGanttEvent, axis: ResolvedAxis): string {
    return formatCompactDuration(
      event.milestone ? 0 : ganttDurationMinutes(event.start, event.end, axis.scale),
      axis.scale,
      (days) => this.t('block.gantt.days', { days })
    );
  }

  fullDurationText(event: GenuiGanttEvent, axis: ResolvedAxis): string {
    if (event.milestone) return this.t('block.gantt.milestone');
    const minutes = ganttDurationMinutes(event.start, event.end, axis.scale);
    if (axis.scale !== 'date' && minutes >= 60 && minutes % 60 !== 0) {
      return `${formatCompactDuration(minutes, axis.scale, (days) => this.t('block.gantt.days', { days }))} (${this.t('block.gantt.duration', { minutes })})`;
    }
    return this.t('block.gantt.duration', { minutes });
  }

  barTag(event: GenuiGanttEvent, axis: ResolvedAxis): string {
    const compact = this.durationText(event, axis);
    const progress = event.progress;
    if (progress === 100) return `✓ ${compact}`;
    if (progress !== undefined && progress < 100) return `${compact} · ${progress}%`;
    return compact;
  }

  nearEnd(event: GenuiGanttEvent, axis: ResolvedAxis): boolean {
    return event.milestone ? this.startPct(event, axis) > 82 : this.endPct(event, axis) > 88;
  }

  canFitProgressInside(event: GenuiGanttEvent, axis: ResolvedAxis): boolean {
    const progress = event.progress;
    return (
      progress !== undefined && progress < 100 && progress >= 40 && (this.lengthPct(event, axis) * progress) / 100 >= 18
    );
  }

  /**
   * @description Resolve a task's validated bar colour
   * @summary Routes model-supplied colours through {@link safeScheduleColor}
   * so only literal or host-token colours reach the template.
   * @param {GenuiGanttEvent} event Task whose colour should be resolved.
   * @returns {string|null} The safe colour, or `null` when absent or invalid.
   */
  eventColor(event: GenuiGanttEvent): string | null {
    return safeScheduleColor(event.color) ?? null;
  }

  /**
   * @description Pick a readable ink colour for a task bar
   * @param {GenuiGanttEvent} event Task whose fill the ink must contrast with.
   * @returns {string|undefined} A `--dcf-color-contrast-*` palette token, or
   * `undefined` when no safe fill colour is available.
   */
  ink(event: GenuiGanttEvent): string | undefined {
    return readableOn(this.eventColor(event) ?? undefined);
  }

  ariaLabel(task: TaskView): string {
    return [
      task.event.label,
      task.group,
      this.timeText(task.event, task.axis),
      this.fullDurationText(task.event, task.axis),
      task.event.progress === undefined ? undefined : this.t('block.gantt.progress', { percent: task.event.progress }),
    ]
      .filter((part): part is string => part !== undefined && part !== '')
      .join(', ');
  }

  taskKey(task: TaskView): string {
    return task.key;
  }

  isOpen(task: TaskView): boolean {
    return this.openTask() === task.key;
  }

  isHovered(task: TaskView): boolean {
    return this.hoveredTask() === task.key;
  }

  activate(task: TaskView): void {
    if (task.event.action !== undefined) {
      this.openTask.set(null);
      this.state().fire(task.event.action, {
        type: 'gantt',
        label: task.event.label,
        start: task.event.start,
        end: task.event.end,
        ...(task.group === undefined ? {} : { group: task.group }),
      });
      return;
    }
    this.openTask.update((current) => (current === task.key ? null : task.key));
  }

  hover(task: TaskView): void {
    this.hoveredTask.set(task.key);
  }

  clearHover(): void {
    this.hoveredTask.set(null);
  }

  toggleGroup(index: number): void {
    this.collapsed.update((current) => ({ ...current, [index]: current[index] !== true }));
  }

  onScroll(event: Event): void {
    this.scrolled.set((event.target as HTMLElement).scrollLeft > 1);
  }

  isToday(axis: ResolvedAxis, now: NowPos | undefined, columnIndex: number): boolean {
    return now?.day !== undefined && axis.start + columnIndex === now.day;
  }

  dayColumnStyle(column: AxisDayColumn): string {
    return `--pos:${column.pos}%;--width:${column.width}%`;
  }

  tickStyle(tick: AxisTick): string {
    return `--pos:${tick.pos}%`;
  }

  nowStyle(now: NowPos): string {
    return `--pos:${now.pos}%`;
  }

  /**
   * @description Build the inline CSS custom properties for a task bar
   * @summary Returns a CSS custom-property map (`--start`, `--length`, and,
   * when present, `--event-color`, `--progress`, and `--bar-ink`) for the
   * template to bind through `[style]`, adding `--event-color` only when
   * {@link eventColor} validates the task colour. Keeping each value as a
   * separate map entry is defense-in-depth: values are applied per property
   * and never concatenated into a single string and split on `;`.
   * @param {TaskView} task Positioned task to style.
   * @returns {Record<string, string>} Map of CSS custom-property names to
   * values, bound via `[style]`.
   */
  taskStyle(task: TaskView): Record<string, string> {
    const style: Record<string, string> = {
      '--start': `${this.startPct(task.event, task.axis)}%`,
      '--length': `${this.lengthPct(task.event, task.axis)}%`,
    };
    const color = this.eventColor(task.event);
    if (color !== null) style['--event-color'] = color;
    if (task.event.progress !== undefined) style['--progress'] = `${task.event.progress}%`;
    const ink = this.ink(task.event);
    if (ink !== undefined) style['--bar-ink'] = ink;
    return style;
  }

  summaryStyle(summary: SummaryBracket): string {
    return `--start:${summary.startPct}%;--length:${summary.lengthPct}%`;
  }

  rowKey(row: RowView): string {
    if (row.kind === 'task') return row.task.key;
    return `group-${row.group.index}`;
  }
}
