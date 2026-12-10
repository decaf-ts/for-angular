/** @module scrum/interfaces */
import type {
  KanbanConfig,
  KanbanMoveRejectionReason,
  KanbanSelectionEvent,
  TaskMoveEvent,
  TaskMoveRejectedEvent,
  TaskReorderEvent,
} from '@decaf-ts/for-angular/kanban';
import type { ScrumAssignmentRejectionReason } from './types';

/** Host-owned sprint descriptor; lifecycle policy stays in the host application. */
export interface ScrumSprint {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
}

/** Scrum task accessors extend the Kanban contract with a sprint lookup. */
export interface ScrumConfig<T> extends KanbanConfig<T> {
  readonly sprint: (item: T) => string | null | undefined;
}

/** Emitted when the host-controlled sprint selection changes. */
export interface SprintSelectionEvent {
  readonly sprintId: string | null;
}

/** Emitted when a backlog task is reordered. */
export interface BacklogReorderEvent<T> {
  readonly task: T;
  readonly previousIndex: number;
  readonly currentIndex: number;
}

/** Rejection details for a refused backlog reorder. */
export interface BacklogReorderRejectedEvent<T> {
  readonly task: T;
  readonly previousIndex: number;
  readonly currentIndex: number;
  readonly reason: KanbanMoveRejectionReason;
}

/** Emitted when the host is asked to assign a backlog task to a sprint. */
export interface SprintAssignmentRequestedEvent<T> {
  readonly task: T;
  readonly sprintId: string;
  readonly previousSprintId: string | null;
}

/** Emitted when the assignment control requests a disallowed sprint change. */
export interface SprintAssignmentRejectedEvent<T> {
  readonly task: T;
  readonly sprintId: string;
  readonly previousSprintId: string | null;
  readonly reason: ScrumAssignmentRejectionReason;
}

/** Sprint-board move event scoped to the sprint being displayed. */
export interface SprintBoardMoveEvent<T> extends TaskMoveEvent<T> {
  readonly sprintId: string;
}

/** Sprint-board reorder event scoped to the sprint being displayed. */
export interface SprintBoardReorderEvent<T> extends TaskReorderEvent<T> {
  readonly sprintId: string;
}

/** Sprint-board selection event scoped to the sprint being displayed. */
export interface SprintBoardSelectionEvent<T> extends KanbanSelectionEvent<T> {
  readonly sprintId: string;
}

/** Sprint-board move rejection scoped to the sprint being displayed. */
export interface SprintBoardMoveRejectedEvent<T> extends TaskMoveRejectedEvent<T> {
  readonly sprintId: string;
}
