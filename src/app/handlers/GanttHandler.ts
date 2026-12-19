/**
 * @module app/handlers/GanttHandler
 * @description Handler for the gantt model route: view-scale select, selection/date/progress
 * commits and the last-event badge.
 * @summary The rendering engine resolves handler members unbound and calls them bound to the
 * rendered component, so this class never uses `this`: the captured components, the task rows and
 * the selection live in static members. The `render` hook captures the select (by its label key),
 * the chart (by its outputs) and the badge, subscribing to the outputs the page used to bind; the
 * chart's `model()` signals (`items`, `selectedId`, `viewType`) replace the page's template
 * bindings, and `viewTypeChange` (the model's two-way output) feeds back into the select.
 */
import type {
  GanttTaskDateChangeEvent,
  GanttTaskProgressChangeEvent,
  GanttTaskSelectionEvent,
  GanttViewScale,
} from '@decaf-ts/for-angular/gantt';
import { NgxEventHandler } from 'src/lib/handlers';

/** @description Writable signal surface used on the captured components. */
interface IWritable<T> {
  (): T;
  set(value: T): void;
}

/** @description Output surface subscribed on the captured components. */
interface IOutput<E> {
  subscribe(fn: (event: E) => void): unknown;
}

/** @description Select members the handler uses. */
interface IGanttSelect {
  label: IWritable<string>;
  changeEvent: IOutput<{ value?: unknown }>;
  value: IWritable<unknown>;
  handleSelect(value: unknown, event?: Event): void;
}

/** @description Chart members the handler writes and subscribes to. */
interface IGanttChart {
  taskSelectedEvent: IOutput<GanttTaskSelectionEvent<IGanttDemoTask>>;
  taskDateChangedEvent: IOutput<GanttTaskDateChangeEvent<IGanttDemoTask>>;
  taskProgressChangedEvent: IOutput<GanttTaskProgressChangeEvent<IGanttDemoTask>>;
  items: IWritable<readonly IGanttDemoTask[]>;
  selectedId: IWritable<string | null>;
  viewType: IWritable<GanttViewScale>;
}

/** @description Badge members the handler writes. */
interface IGanttBadge {
  content: IWritable<string | undefined>;
}

/** @description Demo task row. */
interface IGanttDemoTask {
  id: string;
  title: string;
  start: string;
  end: string;
  progress: number;
}

/** @description Select label key that identifies the captured select. */
const VIEW_SCALE_LABEL_KEY = 'ganttPage.viewScale';

/**
 * @description Owns the gantt demo state and applies every event the page used to handle.
 * @class GanttHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/GanttHandler
 */
export class GanttHandler extends NgxEventHandler {
  /** @description View-scale select captured by the render hook. */
  static select?: IGanttSelect;
  /** @description Chart captured by the render hook. */
  static chart?: IGanttChart;
  /** @description Last-event badge captured by the render hook. */
  static badge?: IGanttBadge;
  /** @description Task rows the chart renders; date and progress commits replace them. */
  static tasks: IGanttDemoTask[] = [];

  /** @description Outputs already subscribed, so a repeated render hook never subscribes twice (keyed per output: one component carries several). */
  private static readonly wired = new WeakSet<object>();

  /**
   * @description Writes an event text into the badge.
   * @param {string} text - Badge text.
   * @return {void}
   */
  static report(text: string): void {
    GanttHandler.badge?.content.set(text);
  }

  /**
   * @description Applies a view scale to the chart and the select.
   * @param {GanttViewScale} scale - Scale to apply.
   * @return {void}
   */
  static applyViewScale(scale: GanttViewScale): void {
    GanttHandler.chart?.viewType.set(scale);
    GanttHandler.report(`View: ${scale}`);
  }

  /**
   * @description Replaces the stored start/end dates of one task after a drag or resize.
   * @param {GanttTaskDateChangeEvent<IGanttDemoTask>} event - Date change reported by the chart.
   * @return {void}
   */
  static commitDates(event: GanttTaskDateChangeEvent<IGanttDemoTask>): void {
    GanttHandler.tasks = GanttHandler.tasks.map((task) =>
      task.id === event.taskId
        ? { ...task, start: event.current.startDate ?? task.start, end: event.current.endDate ?? task.end }
        : task
    );
    GanttHandler.chart?.items.set([...GanttHandler.tasks]);
    GanttHandler.report(`Moved ${event.taskId}`);
  }

  /**
   * @description Replaces the stored progress of one task.
   * @param {GanttTaskProgressChangeEvent<IGanttDemoTask>} event - Progress change reported by the chart.
   * @return {void}
   */
  static commitProgress(event: GanttTaskProgressChangeEvent<IGanttDemoTask>): void {
    GanttHandler.tasks = GanttHandler.tasks.map((task) =>
      task.id === event.taskId ? { ...task, progress: event.current } : task
    );
    GanttHandler.chart?.items.set([...GanttHandler.tasks]);
    GanttHandler.report(`Progress ${event.taskId} → ${Math.round(event.current * 100)}%`);
  }

  /**
   * @description Captures the select, the chart and the badge and wires their outputs.
   * @summary Called bound to the component. The select is recognized by its label key, the chart
   * by its task outputs and writable items.
   * @param {unknown} component - Rendered component instance.
   * @return {Promise<void>} Resolves after the capture.
   */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<IGanttSelect & IGanttChart & IGanttBadge>;
    if (target.changeEvent && typeof target.label === 'function' && target.label() === VIEW_SCALE_LABEL_KEY) {
      GanttHandler.select = target as IGanttSelect;
      GanttHandler.wire(target, target.changeEvent, (detail: { value?: unknown }) => {
        if (typeof detail.value === 'string') GanttHandler.applyViewScale(detail.value as GanttViewScale);
      });
    } else if (target.taskSelectedEvent && target.taskDateChangedEvent && target.taskProgressChangedEvent && target.items) {
      GanttHandler.chart = target as IGanttChart;
      GanttHandler.tasks = [...(target.items() ?? [])];
      GanttHandler.wire(target, target.taskSelectedEvent, (event: GanttTaskSelectionEvent<IGanttDemoTask>) => {
        GanttHandler.chart?.selectedId.set(event.taskId);
        GanttHandler.report(`Selected ${event.taskId}`);
      });
      GanttHandler.wire(target, target.taskDateChangedEvent, (event: GanttTaskDateChangeEvent<IGanttDemoTask>) =>
        GanttHandler.commitDates(event)
      );
      GanttHandler.wire(target, target.taskProgressChangedEvent, (event: GanttTaskProgressChangeEvent<IGanttDemoTask>) =>
        GanttHandler.commitProgress(event)
      );
    } else if (typeof target.content === 'function' && 'set' in target.content) {
      GanttHandler.badge = target as IGanttBadge;
    }
  }

  /**
   * @description Subscribes once to an output of a captured component.
   * @param {object} component - Component owning the output.
   * @param {IOutput<E>} output - Output to subscribe to.
   * @param {Function} fn - Listener.
   * @template E
   * @return {void}
   */
  private static wire<E>(_component: object, output: IOutput<E>, fn: (event: E) => void): void {
    if (GanttHandler.wired.has(output)) return;
    GanttHandler.wired.add(output);
    output.subscribe(fn);
  }
}
