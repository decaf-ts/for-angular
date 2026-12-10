/** @description Why a requested card move was refused. @category Kanban */
export type KanbanMoveRejectionReason =
  | 'cancelled'
  | 'disabled'
  | 'invalid-index'
  | 'readonly'
  | 'unchanged'
  | 'unknown-column'
  | 'wip-limit';

/** @description Callback a host can use to retry a failed board load. @category Kanban */
export type KanbanRetryHandler = () => void;

/**
 * @description Predicate deciding whether a task is visible on the board.
 * Tasks rejected by this predicate remain in host data and are hidden only in the view.
 * @typeParam T - Host task type rendered by the board.
 * @category Kanban
 */
export type KanbanFilter<T> = (item: T) => boolean;
