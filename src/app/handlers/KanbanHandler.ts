/**
 * @module app/handlers/KanbanHandler
 * @description Handler for the kanban model route: search filter, board state radio, status badge and reset.
 * @summary The rendering engine resolves handler members unbound and calls them bound to the
 * rendered component, so this class never uses `this`: the shared state and the captured component
 * instances live in static members. The `render` hook captures the board, the searchbar and the
 * radio group (recognized by their shape) and subscribes to the outputs of the last two; every
 * change is applied to the board's `model()` signals, which replaces the template bindings the
 * `kanban` page uses.
 */
import { NgxEventHandler } from 'src/lib/handlers';

/** @description Minimal task shape the search filter needs. */
interface IKanbanTitled {
  title: string;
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

/** @description Board members the handler writes. */
interface IKanbanBoard {
  taskMovedEvent: unknown;
  items: IWritable<readonly IKanbanTitled[]>;
  filter: IWritable<((task: IKanbanTitled) => boolean) | null>;
  readOnly: IWritable<boolean>;
  loading: IWritable<boolean>;
  error: IWritable<string | null>;
}

/** @description Searchbar members the handler uses. */
interface IKanbanSearchbar {
  searchEvent: IOutput<string | undefined>;
  handleClear(): void;
}

/** @description Radio group members the handler uses. */
interface IKanbanChoice {
  changeEvent: IOutput<{ value?: unknown }>;
  handleSelectOption: unknown;
  value: IWritable<unknown>;
}

/** @description Badge members the handler writes. */
interface IKanbanBadge {
  content: IWritable<string | undefined>;
}

/** @description Badge text of each state; no selection means the board is editable. */
const BADGE_LABELS: Record<string, string> = {
  read: 'Read-only On',
  loading: 'Loading',
  error: 'Error',
};
const BADGE_DEFAULT = 'Read-only Off';

/**
 * @description Applies the kanban toolbar to the board and resets it.
 * @class KanbanHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/KanbanHandler
 */
export class KanbanHandler extends NgxEventHandler {
  /** @description Board captured by the render hook. */
  static board?: IKanbanBoard;
  /** @description Searchbar captured by the render hook. */
  static searchbar?: IKanbanSearchbar;
  /** @description Radio group captured by the render hook. */
  static radio?: IKanbanChoice;
  /** @description Badge captured by the render hook. */
  static badge?: IKanbanBadge;
  /** @description Current search term. */
  static term = '';
  /** @description Selected state: `read`, `loading`, `error` or none. */
  static choice: string | undefined;

  /** @description Items the board had when it rendered, restored by {@link KanbanHandler.reset}. */
  private static initialItems: readonly IKanbanTitled[] = [];
  /** @description Components already subscribed, so a repeated render hook never subscribes twice. */
  private static readonly wired = new WeakSet<object>();

  /**
   * @description Writes the current term and state into the board and badge signals.
   * @return {void} Nothing when no board was captured yet.
   */
  static sync(): void {
    KanbanHandler.badge?.content.set(BADGE_LABELS[KanbanHandler.choice ?? ''] ?? BADGE_DEFAULT);
    const board = KanbanHandler.board;
    if (!board) return;
    const term = KanbanHandler.term.trim().toLowerCase();
    board.filter.set(term ? (task) => task.title.toLowerCase().includes(term) : null);
    board.readOnly.set(KanbanHandler.choice === 'read');
    board.loading.set(KanbanHandler.choice === 'loading');
    board.error.set(KanbanHandler.choice === 'error' ? 'error' : null);
  }

  /**
   * @description Restores the toolbar, the board state and the initial items.
   * @return {void}
   */
  static reset(): void {
    KanbanHandler.term = '';
    KanbanHandler.choice = undefined;
    KanbanHandler.board?.items.set([...KanbanHandler.initialItems]);
    KanbanHandler.searchbar?.handleClear();
    KanbanHandler.radio?.value.set(undefined);
    KanbanHandler.sync();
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
    if (KanbanHandler.wired.has(component)) return;
    KanbanHandler.wired.add(component);
    output.subscribe(fn);
  }

  /**
   * @description Captures the rendered board, searchbar, radio group or badge and wires its changes.
   * @summary Called bound to the component. The kind is read from the component's shape, not its name.
   * @param {unknown} component - Rendered component instance.
   * @return {Promise<void>} Resolves after the capture.
   */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<IKanbanBoard & IKanbanSearchbar & IKanbanChoice & IKanbanBadge>;
    if (target.taskMovedEvent && target.items) {
      KanbanHandler.board = target as IKanbanBoard;
      KanbanHandler.initialItems = [...(target.items?.() ?? [])];
      KanbanHandler.sync();
    } else if (target.searchEvent) {
      KanbanHandler.searchbar = target as IKanbanSearchbar;
      KanbanHandler.term = '';
      KanbanHandler.wire(target, target.searchEvent, (value) => {
        KanbanHandler.term = value ?? '';
        KanbanHandler.sync();
      });
    } else if (target.handleSelectOption && target.changeEvent) {
      KanbanHandler.radio = target as IKanbanChoice;
      KanbanHandler.choice = undefined;
      KanbanHandler.wire(target, target.changeEvent, (detail) => {
        KanbanHandler.choice = typeof detail?.value === 'string' ? detail.value : undefined;
        KanbanHandler.sync();
      });
    } else if (typeof target.content === 'function' && 'set' in target.content) {
      KanbanHandler.badge = target as IKanbanBadge;
      KanbanHandler.sync();
    }
  }

  /**
   * @description Resets the board when the reset button is clicked.
   * @param {unknown} _component - Component that emitted the click.
   * @param {unknown} _event - Original click event.
   * @param {unknown} prop - Property that owns the click.
   * @return {Promise<void>} Resolves after the reset.
   */
  override async handleClick(_component: unknown, _event: unknown, prop: unknown): Promise<void> {
    if (prop === 'reset') KanbanHandler.reset();
  }
}
