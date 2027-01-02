/**
 * @module for-angular/graph/components/graph-logs-widget
 * @summary Chrome-console-style run log drawer docked to the canvas bottom.
 * @description Renders the streamed `GRAPH_RUN_LOG` entries plus the
 * run-lifecycle lines (created/validated/validation issues) from the
 * {@link graphRunLog} singleton store as a collapsible, filterable console the
 * user opens on demand. Level filtering follows browser devtools semantics:
 * picking a level shows that level plus everything above it. The console is
 * built on the kit standard: every visual class lives in the folder `theme.ts`,
 * controls are `ngx-decaf-button` and `ngx-decaf-icon`, and no component
 * stylesheet ships.
 */
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DcfButtonComponent, DcfIconComponent } from '@decaf-ts/for-angular';

import type { GraphRunLogEntry } from '@decaf-ts/as-graph/shared';
import {
  GRAPH_LOG_FILTER_LABELS,
  GRAPH_LOG_LEVEL_SEVERITY,
  GRAPH_RUN_LOG_LIFECYCLE_LABELS,
  graphRunLog,
  type GraphLogFilterLevel,
  type GraphRunLogLifecycleEntry,
} from '../../execution/GraphRunLogStore';
import type {
  GraphLogsLifecycleTone,
  GraphLogsTone,
  IGraphLogsWidgetTheme,
} from './theme';
import {
  GRAPH_LOGS_DEFAULT_HEIGHT,
  GRAPH_LOGS_MAX_HEIGHT,
  GRAPH_LOGS_MIN_HEIGHT,
  GRAPH_LOGS_RESIZE_STEP,
  graphLogsWidgetTheme,
} from './theme';

/**
 * Severity tone of a streamed run log line, derived from its level.
 * @param level Streamed entry level.
 * @returns `error` at severity 6+, `warn` at 5+, `info` at 4+, `debug` otherwise.
 */
function entryToneFn(level: GraphRunLogEntry['level']): GraphLogsTone {
  return GRAPH_LOG_LEVEL_SEVERITY[level] >= 6
    ? 'error'
    : GRAPH_LOG_LEVEL_SEVERITY[level] >= 5
      ? 'warn'
      : GRAPH_LOG_LEVEL_SEVERITY[level] >= 4
        ? 'info'
        : 'debug';
}

function entryLevelLabelFn(level: GraphRunLogEntry['level']): string {
  return typeof level === 'string' && level ? level.toUpperCase() : 'LOG';
}

function entryTimeFn(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

function formatValueFn(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/**
 * Tone of a run-lifecycle line based on its kind.
 * @param kind Lifecycle transition the line reports.
 * @returns `info` for created/validated, `warn` for validation issues, `error` for cancelled, `default` otherwise.
 */
function lifecycleToneFn(kind: GraphRunLogLifecycleEntry['kind']): GraphLogsLifecycleTone {
  if (kind === 'validation-issues') return 'warn';
  if (kind === 'cancelled') return 'error';
  if (kind === 'created' || kind === 'validated') return 'info';
  return 'default';
}

/**
 * Docked bottom-drawer run log console (DECAF-50 §4.22/D6). Renders the
 * streamed `GRAPH_RUN_LOG` entries and the run-lifecycle lines held by the
 * shared {@link graphRunLog} signal store, with a header bar of level presets, a
 * warnings/errors counter, and clear / collapse / dismiss actions. When closed it
 * renders an open affordance so the user can open it on demand regardless of
 * whether the run produced any entries; when open with nothing to show it renders
 * an empty state. The console sits in the canvas column (raising it pushes the
 * canvas up) and is resizable from its top edge by pointer drag or keyboard.
 * Purely presentational: it never writes to the store beyond the user actions
 * it exposes, so the store remains the single source of truth.
 */
@Component({
  selector: 'ngx-decaf-graph-logs-widget',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfIconComponent],
  templateUrl: './graph-logs-widget.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphLogsWidgetComponent {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphLogsWidgetTheme = graphLogsWidgetTheme;

  /** The shared run-log store this console projects. */
  protected get store(): typeof graphRunLog {
    return graphRunLog;
  }
  /** Whether the console body is currently raised above its docked bar. */
  protected readonly raised = computed(() => this.store.open() && !this.store.collapsed());
  /** Display labels for the console-style filter presets. */
  protected get filterLabels(): typeof GRAPH_LOG_FILTER_LABELS {
    return GRAPH_LOG_FILTER_LABELS;
  }
  /** Presets rendered as the filter buttons, broadest first. */
  protected readonly levelOptions: GraphLogFilterLevel[] = ['verbose', 'info', 'warn', 'error'];

  /** Raised console height in pixels; dragged or keyboard-resized from the top edge. */
  protected readonly panelHeight = signal<number>(GRAPH_LOGS_DEFAULT_HEIGHT);
  /** Minimum raised console height in pixels. */
  protected readonly minHeight = GRAPH_LOGS_MIN_HEIGHT;
  /** Maximum raised console height in pixels. */
  protected readonly maxHeight = GRAPH_LOGS_MAX_HEIGHT;
  /** Whether the top-edge resize handle is hovered. */
  private readonly resizeHover = signal(false);
  /** Whether the top-edge resize handle holds keyboard focus. */
  private readonly resizeFocus = signal(false);
  /** Whether a pointer drag on the top-edge resize handle is in progress. */
  private readonly resizeDragging = signal(false);
  /** Whether the top border paints the primary color (handle hovered, focused or dragged). */
  protected readonly resizeActive = computed(
    () => this.raised() && (this.resizeHover() || this.resizeFocus() || this.resizeDragging())
  );
  /** In-flight pointer drag of the top-edge resize handle. */
  private drag: { startY: number; height: number; pointerId: number } | null = null;

  /**
   * Clamps a console height to the configured bounds.
   * @param value Requested height in pixels.
   * @returns The height inside {@link GRAPH_LOGS_MIN_HEIGHT} and {@link GRAPH_LOGS_MAX_HEIGHT}.
   */
  private clampHeight(value: number): number {
    return Math.min(Math.max(Math.round(value), GRAPH_LOGS_MIN_HEIGHT), GRAPH_LOGS_MAX_HEIGHT);
  }

  /**
   * Tracks pointer hover over the top-edge resize handle.
   * @param active Whether the pointer entered or left the handle.
   */
  protected handleResizeHover(active: boolean): void {
    this.resizeHover.set(active);
  }

  /**
   * Tracks keyboard focus on the top-edge resize handle.
   * @param active Whether the handle gained or lost focus.
   */
  protected handleResizeFocus(active: boolean): void {
    this.resizeFocus.set(active);
  }

  /**
   * Starts a pointer drag on the top-edge resize handle and captures the pointer.
   * @param event Pointer down on the handle.
   */
  protected handleResizePointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.drag = { startY: event.clientY, height: this.panelHeight(), pointerId: event.pointerId };
    this.resizeDragging.set(true);
  }

  /**
   * Resizes the console while dragging: moving the top edge up grows it.
   * @param event Pointer move.
   */
  protected handleResizePointerMove(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    this.panelHeight.set(this.clampHeight(this.drag.height + (this.drag.startY - event.clientY)));
  }

  /**
   * Ends a pointer drag on the top-edge resize handle.
   * @param event Pointer up or cancel.
   */
  protected handleResizePointerUp(event: PointerEvent): void {
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
    this.drag = null;
    this.resizeDragging.set(false);
  }

  /**
   * Resizes the console from the keyboard: ArrowUp grows, ArrowDown shrinks, Home/End jump to the bounds.
   * @param event Keydown on the focused handle.
   */
  protected handleResizeKeydown(event: KeyboardEvent): void {
    let next: number;
    if (event.key === 'ArrowUp') next = this.panelHeight() + GRAPH_LOGS_RESIZE_STEP;
    else if (event.key === 'ArrowDown') next = this.panelHeight() - GRAPH_LOGS_RESIZE_STEP;
    else if (event.key === 'Home') next = GRAPH_LOGS_MIN_HEIGHT;
    else if (event.key === 'End') next = GRAPH_LOGS_MAX_HEIGHT;
    else return;
    event.preventDefault();
    this.panelHeight.set(this.clampHeight(next));
  }

  /**
   * Applies a console-style filter preset to the shared store.
   * @param filter Preset to activate (hides, never drops, non-matching lines).
   */
  protected setFilter(filter: GraphLogFilterLevel): void {
    this.store.setFilter(filter);
  }

  /** Clears all buffered entries in the shared store. */
  protected clearLogs(): void {
    this.store.clear();
  }

  /** Dismisses the console from the canvas. */
  protected closeLogs(): void {
    this.store.setOpen(false);
  }

  /** Opens the on-demand console from its docked handle (D6/G3-19). */
  protected openLogs(): void {
    this.store.setOpen(true);
  }

  /** Raises or lowers the console body while keeping its top bar docked. */
  protected toggleOpen(): void {
    if (this.store.open() && this.store.collapsed()) {
      this.store.setCollapsed(false);
      return;
    }
    this.store.setOpen(!this.store.open());
  }

  /** Uppercased severity label rendered as the line's badge. */
  protected entryLevelLabel(entry: GraphRunLogEntry): string {
    return entryLevelLabelFn(entry.level);
  }

  /**
   * Badge class list for a log line based on its severity tone.
   * @param entry Log entry to classify.
   * @returns The badge base classes plus the severity tone colors.
   */
  protected entryBadgeClass(entry: GraphRunLogEntry): string {
    return `${this.theme.badge} ${this.theme.badgeTone[entryToneFn(entry.level)]}`;
  }

  /**
   * Message class list for a log line based on its severity tone.
   * @param entry Log entry to classify.
   * @returns The message tone color classes for the entry severity.
   */
  protected entryMessageClass(entry: GraphRunLogEntry): string {
    return this.theme.messageTone[entryToneFn(entry.level)];
  }

  /** Readable label rendered as a run-lifecycle line's badge (D6/G3-21). */
  protected lifecycleLabel(line: GraphRunLogLifecycleEntry): string {
    return GRAPH_RUN_LOG_LIFECYCLE_LABELS[line.kind];
  }

  /**
   * Badge class list for a run-lifecycle line based on its kind.
   * @param line Lifecycle line to classify.
   * @returns The badge base classes plus the kind tone colors.
   */
  protected lifecycleBadgeClass(line: GraphRunLogLifecycleEntry): string {
    return `${this.theme.badge} ${this.theme.lifecycleBadgeTone[lifecycleToneFn(line.kind)]}`;
  }

  /**
   * Message class list for a run-lifecycle line based on its kind.
   * @param line Lifecycle line to classify.
   * @returns The message tone color classes for the kind.
   */
  protected lifecycleMessageClass(line: GraphRunLogLifecycleEntry): string {
    return this.theme.lifecycleMessageTone[lifecycleToneFn(line.kind)];
  }

  /** Local `HH:MM:SS` time for a log line's ISO timestamp. */
  protected entryTime(line: { timestamp: string }): string {
    return entryTimeFn(line.timestamp);
  }

  /** Stable-ish display string for arbitrary log payload values. */
  protected formatValue(value: unknown): string {
    return formatValueFn(value);
  }

  /**
   * ngFor track key for a log entry, keyed by run, timestamp and message so
   * streamed duplicates collapse without re-rendering the list.
   */
  protected trackEntry(index: number, entry: GraphRunLogEntry): string {
    return `${index}-${entry.runId}-${entry.timestamp}-${entry.message}`;
  }

  /**
   * ngFor track key for a run-lifecycle line, keyed by kind, timestamp and
   * message so repeated lifecycle lines stay distinct.
   */
  protected trackLifecycle(_: number, line: GraphRunLogLifecycleEntry): string {
    return `${line.kind}-${line.timestamp}-${line.message}`;
  }
}
