import type { GanttGroup } from '@worktile/gantt';

/**
 * Accepted representations of a task date: an existing `Date`, an ISO/parsable
 * string, or an epoch timestamp in seconds or milliseconds.
 *
 * @category Gantt
 */
export type GanttDateInput = Date | string | number;

/**
 * Timeline scale the Gantt renders: one bar unit per day, week, month, quarter or year.
 *
 * @category Gantt
 */
export type GanttViewScale = 'day' | 'week' | 'month' | 'quarter' | 'year' | 'hour';

/**
 * All {@link GanttViewScale} values in rendering order, used by the toolbar scale picker.
 *
 * @category Gantt
 */
export const GANTT_VIEW_SCALES: readonly GanttViewScale[] = [
  'day',
  'week',
  'month',
  'quarter',
  'year',
  'hour',
];

/**
 * Finish/start dependency semantics between two tasks: `fs` (finish-to-start),
 * `ff` (finish-to-finish), `ss` (start-to-start) and `sf` (start-to-finish).
 *
 * @category Gantt
 */
export type GanttDependencyType = 'fs' | 'ff' | 'ss' | 'sf';

/**
 * All {@link GanttDependencyType} values.
 *
 * @category Gantt
 */
export const GANTT_DEPENDENCY_TYPES: readonly GanttDependencyType[] = ['fs', 'ff', 'ss', 'sf'];

/**
 * Reference to another task this task depends on.
 *
 * @property id - Id of the predecessor task.
 * @property type - Dependency semantics; defaults to `fs` when omitted.
 *
 * @category Gantt
 */
export interface GanttDependency {
  readonly id: string;
  readonly type?: GanttDependencyType;
}

/**
 * Dependency as accepted in task data: a bare predecessor id (finish-to-start)
 * or a full {@link GanttDependency}.
 *
 * @category Gantt
 */
export type GanttDependencyInput = string | GanttDependency;

/**
 * Typed configuration contract for the Gantt component.
 *
 * Accessor-based so no task shape is imposed on consumers; all accessors may
 * return `null`/`undefined` for optional projections (they render as missing).
 *
 * @property id - Stable unique identifier of a task.
 * @property title - Display title shown in the side list and bar labels.
 * @property start - Task start date; unparseable values are reported as model issues.
 * @property end - Task end date; must not precede `start`.
 * @property progress - Completion ratio between 0 and 1, when tracked.
 * @property parent - Id of the parent task for hierarchical grouping, when any.
 * @property group - Id of the labelled group the task belongs to, when any. Declaring an id
 * switches the timeline to the vendor groups mode; no id keeps the tree output unchanged.
 * @property dependencies - Predecessors of the task, when any.
 * @property milestone - Whether the task renders as a milestone marker instead of a bar.
 * @property color - Optional CSS color overriding the bar color.
 * @property editable - Whether the task may be dragged/resized; defaults to editable.
 * @property tooltip - Optional tooltip text; the default derives one from dates and progress.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export interface GanttConfig<T> {
  readonly id: (task: T) => string;
  readonly title: (task: T) => string;
  readonly start: (task: T) => GanttDateInput | null | undefined;
  readonly end: (task: T) => GanttDateInput | null | undefined;
  readonly progress?: (task: T) => number | null | undefined;
  readonly parent?: (task: T) => string | null | undefined;
  readonly group?: (task: T) => string | null | undefined;
  readonly dependencies?: (task: T) => readonly GanttDependencyInput[] | null | undefined;
  readonly milestone?: (task: T) => boolean;
  readonly color?: (task: T) => string | null | undefined;
  readonly editable?: (task: T) => boolean;
  readonly tooltip?: (task: T) => string | null | undefined;
}

/**
 * Declarative field mapping used by {@link ganttConfigFromFields} to derive a
 * {@link GanttConfig} from property names instead of accessors.
 *
 * @property id - Property holding the task id.
 * @property title - Property holding the display title.
 * @property start - Property holding the start date.
 * @property end - Property holding the end date.
 * @property progress - Property holding the completion ratio.
 * @property parent - Property holding the parent task id.
 * @property group - Property holding the labelled group id.
 * @property dependencies - Property holding the predecessor list.
 * @property milestone - Property holding the milestone flag.
 * @property color - Property holding the bar color.
 * @property editable - Property holding the editable flag.
 * @property tooltip - Property holding the tooltip text.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export interface GanttFieldMap<T> {
  readonly id: keyof T;
  readonly title: keyof T;
  readonly start: keyof T;
  readonly end: keyof T;
  readonly progress?: keyof T;
  readonly parent?: keyof T;
  readonly group?: keyof T;
  readonly dependencies?: keyof T;
  readonly milestone?: keyof T;
  readonly color?: keyof T;
  readonly editable?: keyof T;
  readonly tooltip?: keyof T;
}

/**
 * Normalized start/end of a task in both instant and `yyyy-MM-dd` form.
 *
 * @property start - Normalized start instant, or `null` when unreadable.
 * @property end - Normalized end instant, or `null` when unreadable.
 * @property startDate - Start formatted as `yyyy-MM-dd` in local time, or `null`.
 * @property endDate - End formatted as `yyyy-MM-dd` in local time, or `null`.
 *
 * @category Gantt
 */
export interface GanttTaskDateRange {
  readonly start: Date | null;
  readonly end: Date | null;
  readonly startDate: string | null;
  readonly endDate: string | null;
}

/**
 * What triggered a task date change: mouse drag, keyboard shortcut, or programmatic control.
 *
 * @category Gantt
 */
export type GanttDateChangeReason = 'drag' | 'keyboard' | 'control';

/**
 * Whether a date change moved the whole bar (`move`) or resized one of its edges (`resize`).
 *
 * @category Gantt
 */
export type GanttDateChangeMode = 'move' | 'resize';

/**
 * Reasons a requested task date change was rejected by the component before
 * being emitted as an accepted change.
 *
 * @category Gantt
 */
export type GanttDateChangeRejectionReason =
  'disabled' | 'readonly' | 'invalid-date' | 'milestone' | 'dependency-violation' | 'unknown-task' | 'unchanged';

/**
 * What triggered a task progress change: keyboard shortcut or programmatic control.
 *
 * @category Gantt
 */
export type GanttProgressChangeReason = 'keyboard' | 'control';

/**
 * Reasons a requested task progress change was rejected before being emitted as accepted.
 *
 * @category Gantt
 */
export type GanttProgressChangeRejectionReason =
  'disabled' | 'readonly' | 'invalid-progress' | 'unknown-task' | 'unchanged';

/**
 * Emitted when a task bar is selected, or an edit is requested via keyboard/`E`.
 *
 * @property task - The selected task.
 * @property taskId - Configured id of the selected task.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export interface GanttTaskSelectionEvent<T> {
  readonly task: T;
  readonly taskId: string;
}

/**
 * Emitted after a task's dates changed and the component accepted the change.
 *
 * @property task - The changed task.
 * @property taskId - Configured id of the changed task.
 * @property previous - Date range before the change.
 * @property current - Date range after the change.
 * @property reason - What triggered the change.
 * @property mode - Whether the bar was moved or resized.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export interface GanttTaskDateChangeEvent<T> {
  readonly task: T;
  readonly taskId: string;
  readonly previous: GanttTaskDateRange;
  readonly current: GanttTaskDateRange;
  readonly reason: GanttDateChangeReason;
  readonly mode: GanttDateChangeMode;
}

/**
 * Emitted when a requested date change was rejected. The component never
 * mutates host data; it reports the attempted change and why it was refused.
 *
 * @property task - The task the change was attempted for, or `null` when it could not be resolved.
 * @property taskId - Configured id of the task, empty when unknown.
 * @property previous - Date range before the change, when known.
 * @property requested - The requested date range, when it could be normalized.
 * @property reason - Why the change was refused.
 * @property mode - Whether a move or a resize was attempted.
 * @property dependencyId - Id of the dependency that was violated, when `reason` is `dependency-violation`.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export interface GanttTaskDateChangeRejectedEvent<T> {
  readonly task: T | null;
  readonly taskId: string;
  readonly previous: GanttTaskDateRange | null;
  readonly requested: GanttTaskDateRange | null;
  readonly reason: GanttDateChangeRejectionReason;
  readonly mode: GanttDateChangeMode;
  readonly dependencyId?: string;
}

/**
 * Emitted after a task's progress changed and the component accepted the change.
 *
 * @property task - The changed task.
 * @property taskId - Configured id of the changed task.
 * @property previous - Progress before the change (0-1).
 * @property current - Progress after the change (0-1).
 * @property reason - What triggered the change.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export interface GanttTaskProgressChangeEvent<T> {
  readonly task: T;
  readonly taskId: string;
  readonly previous: number;
  readonly current: number;
  readonly reason: GanttProgressChangeReason;
}

/**
 * Emitted when a requested progress change was rejected.
 *
 * @property task - The task the change was attempted for, or `null` when it could not be resolved.
 * @property taskId - Configured id of the task, empty when unknown.
 * @property previous - Progress before the change, when known.
 * @property requested - The requested progress, when it could be parsed.
 * @property reason - Why the change was refused.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export interface GanttTaskProgressChangeRejectedEvent<T> {
  readonly task: T | null;
  readonly taskId: string;
  readonly previous: number | null;
  readonly requested: number | null;
  readonly reason: GanttProgressChangeRejectionReason;
}

/**
 * Template context exposed to the `ngx-decaf-gantt-bar` template.
 *
 * @property $implicit - The task, so templates can use `let-task`.
 * @property task - The task the bar renders.
 * @property taskId - Configured id of the task.
 * @property title - Configured title of the task.
 * @property start - Normalized start instant, or `null` when unreadable.
 * @property end - Normalized end instant, or `null` when unreadable.
 * @property progress - Completion ratio (0-1), 0 when untracked.
 * @property progressPercent - Completion ratio as a percentage (0-100).
 * @property milestone - Whether the task renders as a milestone marker.
 * @property selected - Whether the bar is currently selected.
 * @property readOnly - Whether the component is in read-only mode.
 * @property tooltip - Resolved tooltip text, or `null`.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export interface GanttBarTemplateContext<T> {
  readonly $implicit: T;
  readonly task: T;
  readonly taskId: string;
  readonly title: string;
  readonly start: Date | null;
  readonly end: Date | null;
  readonly progress: number;
  readonly progressPercent: number;
  readonly milestone: boolean;
  readonly selected: boolean;
  readonly readOnly: boolean;
  readonly tooltip: string | null;
}

/**
 * Template context exposed to the `ngx-decaf-gantt-task-detail` template, rendered in
 * the side list next to each bar.
 *
 * @property $implicit - The task, so templates can use `let-task`.
 * @property task - The task the row renders.
 * @property taskId - Configured id of the task.
 * @property title - Configured title of the task.
 *
 * @typeParam T - Host task type rendered on the timeline.
 * @category Gantt
 */
export interface GanttTaskDetailTemplateContext<T> {
  readonly $implicit: T;
  readonly task: T;
  readonly taskId: string;
  readonly title: string;
}

/**
 * Template context of the `#group` (side table) and `#groupHeader` (timeline) group rows.
 *
 * The wrapper converts the vendor's internal group to its public `GanttGroup` and adds the
 * task count, so projected group content never reads vendor internals.
 *
 * @property $implicit - The group, so templates can use `let-group`.
 * @property group - The group the row renders.
 * @property title - Resolved group title (the translated fallback title for ungrouped tasks).
 * @property count - Number of tasks in the group.
 * @property expanded - Whether the group is expanded.
 *
 * @typeParam T - Origin type carried by the vendor group, when any.
 * @category Gantt
 */
export interface GanttGroupTemplateContext<T = unknown> {
  readonly $implicit: GanttGroup<T>;
  readonly group: GanttGroup<T>;
  readonly title: string;
  readonly count: number;
  readonly expanded: boolean;
}

/**
 * Machine-readable codes for problems found by {@link validateGanttModel}:
 * broken identifiers, unreadable dates, out-of-range progress, malformed
 * dependencies and parent/dependency cycles or violations.
 *
 * @category Gantt
 */
export type GanttModelIssueCode =
  | 'invalid-id'
  | 'duplicate-id'
  | 'invalid-date'
  | 'invalid-progress'
  | 'invalid-dependency-type'
  | 'unknown-parent'
  | 'parent-cycle'
  | 'unknown-dependency'
  | 'self-dependency'
  | 'dependency-cycle'
  | 'dependency-violation';

/**
 * One problem found while validating the task model.
 *
 * @property code - Machine-readable issue code.
 * @property taskId - Id of the offending task (empty for unnamed tasks).
 * @property detail - Human-readable explanation of the issue.
 *
 * @category Gantt
 */
export interface GanttModelIssue {
  readonly code: GanttModelIssueCode;
  readonly taskId: string;
  readonly detail: string;
}

/** Visual classes used by the Gantt template and its rendered states. */
export interface IGanttTheme {
  readonly root: string;
  readonly toolbar: string;
  readonly toolbarEdit: string;
  readonly title: string;
  readonly views: string;
  readonly view: string;
  readonly viewActive: string;
  readonly viewInactive: string;
  readonly state: string;
  readonly loading: string;
  readonly spinner: string;
  readonly error: string;
  readonly retry: string;
  readonly empty: string;
  readonly canvas: string;
  readonly ssrPlaceholder: string;
  readonly tableTitle: string;
  readonly tableDot: string;
  readonly tableRange: string;
  readonly tableProgress: string;
  readonly groupRow: string;
  readonly groupTitle: string;
  readonly groupCount: string;
  readonly bar: string;
  readonly barLabel: string;
  readonly barDuration: string;
  readonly barMilestone: string;
  readonly barMilestoneDiamond: string;
  readonly barMilestoneDate: string;
  readonly issues: string;
  readonly issue: string;
  readonly detail: string;
  readonly detailFields: string;
  readonly fieldError: string;
  readonly help: string;
  readonly srOnly: string;
}

/** Tailwind slots for the Gantt shell; vendor internals remain in the SCSS file. */
export const ganttTheme = {
  root: 'dcf-gantt flex min-w-0 flex-col gap-2 [color:var(--gantt-color-text-main)] [font-family:var(--dcf-font-family-base,inherit)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 forced-colors:focus-visible:outline-[Highlight]',
  toolbar:
    'dcf-gantt-toolbar flex flex-wrap items-center justify-between gap-2 max-[640px]:flex-col max-[640px]:items-start',
  toolbarEdit:
    'dcf-gantt-toolbar-edit rounded border border-gray-300 bg-white px-3 text-sm font-medium text-gray-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 forced-colors:border-[ButtonText]',
  title: 'dcf-gantt-title text-[0.95rem] font-semibold',
  views:
    'dcf-gantt-views inline-flex flex-wrap gap-0.5 rounded-[var(--dcf-border-radius,6px)] border border-[var(--gantt-color-gray-400)] bg-[var(--gantt-color-gray-100)] p-0.5',
  view: 'dcf-gantt-view min-h-(--dcf-control-height) min-w-(--dcf-control-height) cursor-pointer rounded-[calc(var(--dcf-border-radius,6px)-2px)] border-0 px-3 text-[0.8rem] [font:inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--gantt-color-primary)] disabled:cursor-not-allowed disabled:opacity-60 forced-colors:outline-[Highlight]',
  viewActive:
    'dcf-gantt-view-active [background:var(--gantt-color-primary)] [color:var(--gantt-color-text-inverse)] hover:not-disabled:[background:var(--gantt-color-primary)] hover:not-disabled:[color:var(--gantt-color-text-inverse)] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]',
  viewInactive:
    'dcf-gantt-view-inactive [background:transparent] [color:var(--gantt-color-text-muted)] hover:not-disabled:bg-[var(--gantt-color-background)] hover:not-disabled:[color:var(--gantt-color-text-main)]',
  state:
    'dcf-gantt-state flex min-h-48 flex-col items-center justify-center gap-3 rounded-[var(--dcf-border-radius,6px)] border border-dashed border-[var(--gantt-color-gray-400)] bg-[var(--gantt-color-gray-100)] p-4 text-center [&>p]:m-0 forced-colors:border-[CanvasText]',
  loading: 'dcf-gantt-state-loading text-gray-700 dark:text-gray-200',
  spinner: 'dcf-gantt-spinner motion-reduce:animate-none',
  error: 'dcf-gantt-state-error [border-color:var(--gantt-color-danger)] [color:var(--gantt-color-danger)]',
  retry:
    'dcf-gantt-retry cursor-pointer rounded-[var(--dcf-border-radius,6px)] border border-[var(--gantt-color-gray-400)] bg-[var(--gantt-color-background)] px-3 [color:inherit] [font:inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--gantt-color-primary)] hover:bg-[var(--gantt-color-gray-100)] forced-colors:border-[ButtonText]',
  empty: 'dcf-gantt-state-empty text-gray-600 dark:text-gray-300',
  canvas:
    'dcf-gantt-canvas relative h-[32rem] min-h-[20rem] min-w-0 overflow-hidden rounded-[var(--dcf-border-radius,6px)] border border-[var(--gantt-color-gray-400)] bg-[var(--gantt-color-background)] max-[640px]:h-96 forced-colors:border-[CanvasText]',
  ssrPlaceholder: 'dcf-gantt-ssr-placeholder h-full bg-[var(--gantt-color-gray-100)]',
  tableTitle: 'dcf-gantt-table-title block min-w-8 flex-1 overflow-hidden text-ellipsis whitespace-nowrap font-semibold',
  tableDot: 'dcf-gantt-table-dot inline-block size-2 shrink-0 rounded-full',
  tableRange:
    'dcf-gantt-table-range block min-w-0 max-w-[50%] shrink-0 truncate text-[0.7rem] tabular-nums [color:var(--gantt-color-text-muted)]',
  tableProgress: 'dcf-gantt-table-progress tabular-nums [color:var(--gantt-color-text-muted)]',
  groupRow:
    'dcf-gantt-group-row flex min-w-0 items-center gap-2 text-xs font-semibold [color:var(--gantt-color-text-main)]',
  groupTitle: 'dcf-gantt-group-title min-w-0 flex-1 truncate',
  groupCount:
    'dcf-gantt-group-count shrink-0 rounded-full [background:color-mix(in_srgb,var(--gantt-color-primary)_14%,var(--gantt-color-background))] px-1.5 py-0.5 text-[0.7rem] font-medium tabular-nums [color:var(--gantt-color-text-main)]',
  bar: 'dcf-gantt-bar flex min-w-0 items-center rounded',
  barLabel:
    'dcf-gantt-bar-label block max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-xs leading-none [color:var(--gantt-color-text-main)]',
  barDuration:
    'dcf-gantt-bar-duration whitespace-nowrap text-[0.7rem] tabular-nums [color:var(--gantt-color-text-muted)]',
  barMilestone: 'dcf-gantt-bar-milestone inline-flex w-max items-center gap-2 overflow-visible',
  barMilestoneDiamond:
    'dcf-gantt-bar-milestone-diamond size-3 min-w-3 rotate-45 rounded-xs forced-colors:bg-[Highlight]',
  barMilestoneDate:
    'dcf-gantt-bar-milestone-date whitespace-nowrap text-[0.7rem] tabular-nums [color:var(--gantt-color-text-muted)]',
  issues:
    'dcf-gantt-issues m-0 border-l-[3px] border-[var(--gantt-color-danger)] bg-[var(--gantt-color-gray-100)] py-2 pl-8 pr-3 text-[0.8rem] [color:var(--gantt-color-text-muted)] forced-colors:border-[CanvasText]',
  issue: 'dcf-gantt-issue my-0.5',
  detail:
    'dcf-gantt-detail flex flex-col gap-2 rounded-[var(--dcf-border-radius,6px)] border border-[var(--gantt-color-gray-400)] bg-[var(--gantt-color-background)] p-3 [color:var(--gantt-color-text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--gantt-color-primary)] forced-colors:border-[CanvasText] forced-colors:focus-visible:outline-[Highlight]',
  detailFields: 'dcf-gantt-detail-fields flex flex-col gap-3',
  fieldError: 'dcf-gantt-field-error m-0 text-sm text-error-700 dark:text-error-300 forced-colors:text-[MarkText]',
  help: 'dcf-gantt-help m-0 text-[0.8rem] [color:var(--gantt-color-text-muted)]',
  srOnly: 'dcf-gantt-sr-only sr-only',
} as const satisfies IGanttTheme;
