/**
 * @module app/handlers/ScrumHandler
 * @description Handler for the scrum model route: reset, search filter, state checkboxes, sprint
 * selection, backlog/board events and the last-event badge.
 * @summary The rendering engine resolves handler members unbound and calls them bound to the
 * rendered component, so this class never uses `this`: the captured components and the demo state
 * live in static members. The `render` hook captures every control by its shape (checkboxes by
 * their `name`, the backlog and the board by their own outputs) and subscribes to the outputs the
 * page used to bind; every change is applied to the `model()` signals of the backlog, the board
 * and the selector. The model route cannot conditionally hide the board, so a cleared sprint
 * keeps the previously selected sprint on the board (reported divergence).
 */
import type {
  BacklogReorderEvent,
  BacklogReorderRejectedEvent,
  ScrumSprint,
  SprintAssignmentRejectedEvent,
  SprintAssignmentRequestedEvent,
  SprintBoardMoveEvent,
  SprintBoardMoveRejectedEvent,
  SprintBoardReorderEvent,
  SprintSelectionEvent,
} from '@decaf-ts/for-angular/scrum';
import { NgxEventHandler } from 'src/lib/handlers';

/** @description Demo task row. */
interface IDemoTask {
  id: string;
  title: string;
  status: string;
  sprintId: string | null;
  assignee: string;
}

/** @description Writable signal surface used on the captured components. */
interface IWritable<T> {
  (): T;
  set(value: T): void;
}

/** @description Output surface subscribed on the captured components. */
interface IOutput<E> {
  subscribe(fn: (event: E) => void): unknown;
}

/** @description Members the handler writes on the backlog and the board. */
interface IScrumView<T> {
  items: IWritable<readonly T[]>;
  selectedId: IWritable<string | null>;
  readonly: IWritable<boolean>;
  loading: IWritable<boolean>;
  error: IWritable<string | null>;
  filter: IWritable<((task: T) => boolean) | null>;
}

/** @description Backlog outputs the handler subscribes to. */
interface IScrumBacklog<T> extends IScrumView<T> {
  backlogReorderedEvent: IOutput<BacklogReorderEvent<T>>;
  backlogReorderRejectedEvent: IOutput<BacklogReorderRejectedEvent<T>>;
  sprintAssignmentRequestedEvent: IOutput<SprintAssignmentRequestedEvent<T>>;
  sprintAssignmentRejectedEvent: IOutput<SprintAssignmentRejectedEvent<T>>;
  taskSelectedEvent: IOutput<{ task: T }>;
  taskEditRequestedEvent: IOutput<{ task: T }>;
  selectionClearedEvent: IOutput<void>;
  retryRequestedEvent: IOutput<void>;
}

/** @description Board outputs the handler subscribes to. */
interface IScrumBoard<T> extends IScrumView<T> {
  taskMovedEvent: IOutput<SprintBoardMoveEvent<T>>;
  taskReorderedEvent: IOutput<SprintBoardReorderEvent<T>>;
  taskSelectedEvent: IOutput<{ task: T }>;
  taskEditRequestedEvent: IOutput<{ task: T }>;
  selectionClearedEvent: IOutput<void>;
  taskMoveRejectedEvent: IOutput<SprintBoardMoveRejectedEvent<T>>;
  retryRequestedEvent: IOutput<void>;
  sprintId: IWritable<string>;
}

/** @description Sprint selector members the handler uses. */
interface IScrumSelector {
  sprintSelectedEvent: IOutput<SprintSelectionEvent>;
  selectedSprintId: IWritable<string | null>;
  sprints: IWritable<readonly ScrumSprint[]>;
  disabled: IWritable<boolean>;
  loading: IWritable<boolean>;
}

/** @description Searchbar members the handler uses. */
interface IScrumSearchbar {
  searchEvent: IOutput<string | undefined>;
  handleClear(): void;
}

/** @description Checkbox members the handler uses. */
interface IScrumCheckbox {
  name: IWritable<string>;
  changeEvent: IOutput<{ value?: unknown }>;
  checked: IWritable<boolean>;
}

/** @description Badge members the handler writes. */
interface IScrumBadge {
  content: IWritable<string | undefined>;
}

/** @description Reset button members the handler uses. */
interface IScrumResetButton {
  label: IWritable<string>;
  clickEvent: IOutput<unknown>;
}

/** @description Checkbox names as `toFieldDefinition` writes them: the model property key overrides any declared `name` prop. */
const CHECKBOX_NAMES = {
  readOnly: 'readOnly',
  loading: 'loading',
  error: 'error',
} as const;

/** @description Reset button label key, used to capture the button in the render hook. */
const RESET_LABEL_KEY = 'scrumPage.reset';

/**
 * @description Owns the scrum demo state and applies every event the page used to handle.
 * @class ScrumHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/ScrumHandler
 */
export class ScrumHandler extends NgxEventHandler {
  /** @description Backlog captured by the render hook. */
  static backlog?: IScrumBacklog<IDemoTask>;
  /** @description Sprint board captured by the render hook. */
  static board?: IScrumBoard<IDemoTask>;
  /** @description Sprint selector captured by the render hook. */
  static selector?: IScrumSelector;
  /** @description Searchbar captured by the render hook. */
  static searchbar?: IScrumSearchbar;
  /** @description State checkboxes captured by the render hook, keyed by demo state. */
  static checkboxes: Partial<Record<'readOnly' | 'loading' | 'error', IScrumCheckbox>> = {};
  /** @description Last-event badge captured by the render hook. */
  static badge?: IScrumBadge;
  /** @description Current task rows. */
  static tasks: IDemoTask[] = [];
  /** @description Pristine rows captured from the backlog when it rendered; reset copies these. */
  static seed: IDemoTask[] = [];
  /** @description Selected sprint id; the board keeps the last value when the selector clears. */
  static selectedSprintId: string | null = 'sprint-1';
  /** @description Selected task id. */
  static selectedId: string | null = null;
  /** @description Current search term. */
  static search = '';

  /** @description Outputs already subscribed, so a repeated render hook never subscribes twice (keyed per output: backlog and board carry several). */
  private static readonly wired = new WeakSet<object>();

  /**
   * @description Writes an event text into the badge.
   * @param {string} text - Badge text.
   * @return {void}
   */
  static report(text: string): void {
    ScrumHandler.badge?.content.set(text);
  }

  /**
   * @description Applies the shared demo state to the backlog, the board and the selector.
   * @return {void}
   */
  static sync(): void {
    const term = ScrumHandler.search.trim().toLowerCase();
    const filter = term
      ? (task: IDemoTask) => task.title.toLowerCase().includes(term) || task.assignee.toLowerCase().includes(term)
      : null;
    for (const view of [ScrumHandler.backlog, ScrumHandler.board]) {
      if (!view) continue;
      view.items.set([...ScrumHandler.tasks]);
      view.selectedId.set(ScrumHandler.selectedId);
      view.readonly.set(ScrumHandler.checkboxes.readOnly?.checked() ?? false);
      view.loading.set(ScrumHandler.checkboxes.loading?.checked() ?? false);
      view.error.set(ScrumHandler.checkboxes.error?.checked() ? 'error' : null);
      view.filter.set(filter);
    }
    ScrumHandler.selector?.selectedSprintId.set(ScrumHandler.selectedSprintId);
    ScrumHandler.selector?.disabled.set(ScrumHandler.checkboxes.loading?.checked() ?? false);
    ScrumHandler.selector?.loading.set(ScrumHandler.checkboxes.loading?.checked() ?? false);
    if (ScrumHandler.selectedSprintId) ScrumHandler.board?.sprintId.set(ScrumHandler.selectedSprintId);
  }

  /**
   * @description Restores the demo defaults on every captured component.
   * @return {void}
   */
  static reset(): void {
    ScrumHandler.tasks = ScrumHandler.initialTasks();
    ScrumHandler.selectedSprintId = 'sprint-1';
    ScrumHandler.selectedId = null;
    ScrumHandler.search = '';
    for (const checkbox of Object.values(ScrumHandler.checkboxes)) checkbox?.checked.set(false);
    ScrumHandler.searchbar?.handleClear();
    ScrumHandler.selector?.selectedSprintId.set('sprint-1');
    ScrumHandler.sync();
    ScrumHandler.report('Scrum demo reset.');
  }

  /**
   * @description Fresh copies of the seed rows captured when the backlog rendered.
   * @return {IDemoTask[]} The reset task list.
   */
  static initialTasks(): IDemoTask[] {
    return ScrumHandler.seed.map((task) => ({ ...task }));
  }

  /**
   * @description Captures the rendered controls and wires every output.
   * @summary Called bound to the component. Controls are recognized by their shape; checkboxes by
   * their `name` input.
   * @param {unknown} component - Rendered component instance.
   * @return {Promise<void>} Resolves after the capture.
   */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<
      IScrumBacklog<IDemoTask> &
        IScrumBoard<IDemoTask> &
        IScrumSelector &
        IScrumSearchbar &
        IScrumCheckbox &
        IScrumBadge &
        IScrumResetButton
    >;
    if (
      target.backlogReorderedEvent &&
      target.backlogReorderRejectedEvent &&
      target.sprintAssignmentRequestedEvent &&
      target.sprintAssignmentRejectedEvent &&
      target.taskSelectedEvent &&
      target.taskEditRequestedEvent &&
      target.selectionClearedEvent &&
      target.retryRequestedEvent &&
      target.items
    ) {
      ScrumHandler.backlog = target as IScrumBacklog<IDemoTask>;
      ScrumHandler.seed = (target.items() ?? []).map((task) => ({ ...task }));
      ScrumHandler.tasks = [...(target.items() ?? [])];
      ScrumHandler.wire(target, target.backlogReorderedEvent, (event: BacklogReorderEvent<IDemoTask>) => {
        ScrumHandler.tasks = reorderWithin(
          ScrumHandler.tasks,
          event.task.id,
          (task) => !task.sprintId,
          event.currentIndex
        );
        ScrumHandler.sync();
        ScrumHandler.report(`backlogReordered: ${event.task.id} @ ${event.currentIndex}`);
      });
      ScrumHandler.wire(target, target.backlogReorderRejectedEvent, (event: BacklogReorderRejectedEvent<IDemoTask>) =>
        ScrumHandler.report(`backlogReorderRejected: ${event.task.id} ${event.reason}`)
      );
      ScrumHandler.wire(
        target,
        target.sprintAssignmentRequestedEvent,
        (event: SprintAssignmentRequestedEvent<IDemoTask>) => {
          ScrumHandler.tasks = ScrumHandler.tasks.map((task) =>
            task.id === event.task.id ? { ...task, sprintId: event.sprintId } : task
          );
          ScrumHandler.sync();
          ScrumHandler.report(`sprintAssignmentRequested: ${event.task.id} -> ${event.sprintId}`);
        }
      );
      ScrumHandler.wire(target, target.sprintAssignmentRejectedEvent, (event: SprintAssignmentRejectedEvent<IDemoTask>) =>
        ScrumHandler.report(`sprintAssignmentRejected: ${event.task.id} ${event.reason}`)
      );
      ScrumHandler.wireTaskEvents(target as IScrumBacklog<IDemoTask>);
    } else if (target.taskMovedEvent && target.taskReorderedEvent && target.taskMoveRejectedEvent && target.sprintId && target.items) {
      ScrumHandler.board = target as IScrumBoard<IDemoTask>;
      ScrumHandler.wire(target, target.taskMovedEvent, (event: SprintBoardMoveEvent<IDemoTask>) => {
        ScrumHandler.tasks = moveWithin(
          ScrumHandler.tasks,
          event.task.id,
          event.sprintId,
          event.toColumn,
          event.currentIndex
        );
        ScrumHandler.sync();
        ScrumHandler.report(`taskMoved: ${event.task.id} -> ${event.toColumn} @ ${event.currentIndex}`);
      });
      ScrumHandler.wire(target, target.taskReorderedEvent, (event: SprintBoardReorderEvent<IDemoTask>) => {
        ScrumHandler.tasks = reorderWithin(
          ScrumHandler.tasks,
          event.task.id,
          (task) => task.sprintId === event.sprintId && task.status === event.column,
          event.currentIndex
        );
        ScrumHandler.sync();
        ScrumHandler.report(`taskReordered: ${event.task.id} @ ${event.currentIndex}`);
      });
      ScrumHandler.wire(target, target.taskMoveRejectedEvent, (event: SprintBoardMoveRejectedEvent<IDemoTask>) =>
        ScrumHandler.report(`taskMoveRejected: ${event.task.id} ${event.reason}`)
      );
      ScrumHandler.wireTaskEvents(target as unknown as IScrumBacklog<IDemoTask>);
    } else if (target.sprintSelectedEvent && target.selectedSprintId) {
      ScrumHandler.selector = target as IScrumSelector;
      ScrumHandler.wire(target, target.sprintSelectedEvent, (event: SprintSelectionEvent) => {
        // The board cannot be hidden on a model route; keep the last sprint when cleared.
        ScrumHandler.selectedSprintId = event.sprintId ?? ScrumHandler.selectedSprintId;
        ScrumHandler.sync();
        ScrumHandler.report(`sprintSelected: ${event.sprintId ?? 'none'}`);
      });
    } else if (typeof target.label === 'function' && target.label() === RESET_LABEL_KEY && target.clickEvent) {
      const button = target as IScrumResetButton;
      ScrumHandler.wire(button as unknown as object, button.clickEvent, () => ScrumHandler.reset());
    } else if (target.searchEvent) {
      const searchEvent = target.searchEvent;
      ScrumHandler.searchbar = target as IScrumSearchbar;
      ScrumHandler.wire(target, searchEvent, (value?: string) => {
        ScrumHandler.search = value ?? '';
        ScrumHandler.sync();
      });
    } else if (
      typeof target.name === 'function' &&
      target.checked &&
      target.changeEvent &&
      (Object.values(CHECKBOX_NAMES) as string[]).includes(target.name())
    ) {
      const name = target.name();
      const key = (Object.keys(CHECKBOX_NAMES) as Array<'readOnly' | 'loading' | 'error'>).find(
        (candidate) => CHECKBOX_NAMES[candidate] === name
      );
      if (key) {
        const checkbox = target as IScrumCheckbox;
        ScrumHandler.checkboxes[key] = checkbox;
        ScrumHandler.wire(target, checkbox.changeEvent, (detail: { value?: unknown }) => {
          checkbox.checked.set(detail.value === 'true');
          ScrumHandler.sync();
          ScrumHandler.report(`${CHECKBOX_NAMES[key]}: ${checkbox.checked()}`);
        });
      }
    } else if (typeof target.content === 'function' && 'set' in target.content) {
      ScrumHandler.badge = target as IScrumBadge;
    }
  }

  /**
   * @description Wires the selection, edit, clear and retry outputs shared by backlog and board.
   * @param {IScrumBacklog<IDemoTask>} view - Component carrying the shared outputs.
   * @return {void}
   */
  private static wireTaskEvents(view: IScrumBacklog<IDemoTask>): void {
    const component = view as object;
    ScrumHandler.wire(component, view.taskSelectedEvent, (event: { task: IDemoTask }) => {
      ScrumHandler.selectedId = event.task.id;
      ScrumHandler.sync();
      ScrumHandler.report(`taskSelected: ${event.task.id}`);
    });
    ScrumHandler.wire(component, view.taskEditRequestedEvent, (event: { task: IDemoTask }) =>
      ScrumHandler.report(`taskEditRequested: ${event.task.id}`)
    );
    ScrumHandler.wire(component, view.selectionClearedEvent, () => {
      ScrumHandler.selectedId = null;
      ScrumHandler.sync();
      ScrumHandler.report('selectionCleared');
    });
    ScrumHandler.wire(component, view.retryRequestedEvent, () => {
      const checkbox = ScrumHandler.checkboxes.error;
      checkbox?.checked.set(false);
      ScrumHandler.sync();
      ScrumHandler.report('retryRequested');
    });
  }

  /**
   * @description Subscribes once to an output of a captured component.
   * @param {object} component - Component owning the output.
   * @param {IOutput<E>} output - Output to subscribe to.
   * @param {Function} fn - Listener.
   * @template E
   * @return {void}
   */
  private static wire<E>(component: object, output: IOutput<E>, fn: (event: E) => void): void {
    if (ScrumHandler.wired.has(output)) return;
    ScrumHandler.wired.add(output);
    output.subscribe(fn);
  }

  /**
   * @description Resets the demo when the reset button is clicked.
   * @param {unknown} _component - Component that emitted the click.
   * @param {unknown} _event - Original click event.
   * @param {unknown} prop - Property that owns the click.
   * @return {Promise<void>} Resolves after the reset.
   */
  override async handleClick(_component: unknown, _event: unknown, prop: unknown): Promise<void> {
    if (prop === 'reset') ScrumHandler.reset();
  }
}

/** Moves one task to another sprint and column at the requested index. */
function moveWithin(
  tasks: IDemoTask[],
  taskId: string,
  sprintId: string,
  status: string,
  currentIndex: number
): IDemoTask[] {
  const index = tasks.findIndex((task) => task.id === taskId);
  if (index < 0) {
    return tasks;
  }
  const next = tasks.slice();
  const [task] = next.splice(index, 1);
  const moved = { ...task, status };
  const matches = (candidate: IDemoTask) => candidate.sprintId === sprintId && candidate.status === status;
  return insertWithin(next, moved, matches, currentIndex);
}

/** Reorders one task within the group matched by `matches` at the requested index. */
function reorderWithin(
  tasks: IDemoTask[],
  taskId: string,
  matches: (task: IDemoTask) => boolean,
  currentIndex: number
): IDemoTask[] {
  const index = tasks.findIndex((task) => task.id === taskId);
  if (index < 0) {
    return tasks;
  }
  const next = tasks.slice();
  const [task] = next.splice(index, 1);
  return insertWithin(next, task, matches, currentIndex);
}

/** Inserts `task` before the group member at `currentIndex`, or after the group's last member. */
function insertWithin(
  tasks: IDemoTask[],
  task: IDemoTask,
  matches: (candidate: IDemoTask) => boolean,
  currentIndex: number
): IDemoTask[] {
  const group = tasks.filter(matches);
  const insertAt = Math.min(Math.max(currentIndex, 0), group.length);
  const anchor = group[insertAt];
  const targetIndex = anchor
    ? tasks.findIndex((candidate) => candidate.id === anchor.id)
    : lastMatchingIndex(tasks, matches) + 1;
  tasks.splice(targetIndex < 0 ? tasks.length : targetIndex, 0, task);
  return tasks;
}

function lastMatchingIndex(tasks: IDemoTask[], matches: (task: IDemoTask) => boolean): number {
  for (let index = tasks.length - 1; index >= 0; index -= 1) {
    if (matches(tasks[index])) {
      return index;
    }
  }
  return -1;
}
