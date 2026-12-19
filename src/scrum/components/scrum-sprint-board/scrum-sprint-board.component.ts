/**
 * @module scrum/components/scrum-sprint-board/scrum-sprint-board.component
 * @description Sprint-scoped Kanban view.
 * @summary Composes the published Kanban board and scopes its task events to one sprint.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { DcfKanbanBoardComponent, DcfKanbanCardDirective } from '@decaf-ts/for-angular/kanban';
import type {
  KanbanFilter,
  KanbanSelectionEvent,
  TaskMoveEvent,
  TaskMoveRejectedEvent,
  TaskReorderEvent,
} from '@decaf-ts/for-angular/kanban';
import type {
  ScrumConfig,
  SprintBoardMoveEvent,
  SprintBoardMoveRejectedEvent,
  SprintBoardReorderEvent,
  SprintBoardSelectionEvent,
} from '../../interfaces';
import { scrumSprintIdOf } from '../../helpers';
import { scrumSprintBoardTheme } from './theme';

/**
 * Sprint status board composed from `/kanban`. Tasks are scoped to the selected sprint;
 * every emitted task event carries the sprint id for host-side updates.
 * @class DcfScrumSprintBoardComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-scrum-sprint-board',
  imports: [CommonModule, DcfKanbanBoardComponent, DcfKanbanCardDirective, DcfTranslatePipe],
  templateUrl: './scrum-sprint-board.component.html',
  styleUrl: './scrum-sprint-board.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfScrumSprintBoardComponent<T = unknown> implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly cardDirective = contentChild(DcfKanbanCardDirective);

  /** Writable `model()` signals: a host or an event handler holding the instance can replace them. */
  readonly items = model<readonly T[]>([]);
  /**
   * @description Accessors and ordering configuration for sprint tasks.
   * @summary Required configuration identifies task fields and ordering rules used by the
   * composed Kanban board.
   */
  readonly config = input.required<ScrumConfig<T>>();
  /**
   * @description Identifier of the sprint displayed by the board.
   * @summary A required writable model; changing it updates the sprint whose tasks are shown.
   */
  readonly sprintId = model.required<string>();
  /**
   * @description Identifier of the selected task.
   * @summary A writable model that supports two-way binding; null means no task is selected.
   */
  readonly selectedId = model<string | null>(null);
  /**
   * @description Controls whether task mutations are prevented.
   * @summary A writable model; when true, tasks cannot be moved or reordered.
   */
  readonly readonly = model(false);
  /**
   * @description Disables task interactions.
   * @summary When true, selection, editing and move actions are suppressed.
   */
  readonly disabled = input(false);
  /**
   * @description Controls the board loading state.
   * @summary A writable model; when true, the loading presentation is shown.
   */
  readonly loading = model(false);
  /**
   * @description Error state and message for the board.
   * @summary A writable model; a non-null message selects the error presentation.
   */
  readonly error = model<string | null>(null);
  /**
   * @description Optional predicate for filtering visible sprint tasks.
   * @summary Matching tasks are hidden from the rendered board but remain in the `items` model.
   */
  readonly filter = model<KanbanFilter<T> | null>(null);
  /**
   * @description Accessible name for the sprint board region.
   * @summary An empty value uses the translated default label.
   */
  readonly label = input('');
  /**
   * @description Message shown when the sprint has no visible tasks.
   * @summary An empty value uses the translated default empty-state text.
   */
  readonly emptyMessage = input('');
  /**
   * @description Message shown while sprint data is loading.
   * @summary An empty value uses the translated default loading text.
   */
  readonly loadingMessage = input('');
  /**
   * @description Message shown when sprint data cannot be displayed.
   * @summary An empty value uses the translated default error text.
   */
  readonly errorMessage = input('');
  /**
   * @description Label for the retry action.
   * @summary An empty value uses the translated default retry text.
   */
  readonly retryLabel = input('');
  /**
   * @description Controls visibility of task drag handles.
   * @summary Defaults to true and exposes the handles used for pointer and keyboard reordering.
   */
  readonly showDragHandles = input(true);
  /**
   * @description Optional prefix for generated element identifiers.
   * @summary Applied to board and help ids; an empty value falls back to `uid`.
   */
  readonly instanceId = input('');
  /**
   * @description Additional classes for the sprint board root.
   * @summary Appended to the root classes supplied by the component theme.
   */
  readonly className = input('');
  /**
   * @description Stable component id used as the fallback identifier.
   * @summary Generated when the component is created and used when `instanceId` is empty.
   */
  readonly uid = input(`dcf-scrum-sprint-board-${generateRandomValue()}`);
  /**
   * @description Locale model shared with other Decaf components.
   * @summary The component uses it to resolve its translated interface labels.
   */
  readonly locale = model('');
  /**
   * @description Refresh-state model shared with other Decaf components.
   * @summary Allows the host to bind loading/refresh state to this instance in both directions.
   */
  readonly refreshing = model(false);
  /**
   * @description Controls automatic dark-palette handling.
   * @summary Defaults to true; when enabled, the component follows the operating-system dark
   * preference through the media service.
   */
  readonly enableDarkMode = input(true);

  /**
   * @description Emits a task move between sprint-board columns.
   * @summary The payload includes the current sprint id so the host can persist the move.
   */
  readonly taskMovedEvent = output<SprintBoardMoveEvent<T>>();
  /**
   * @description Emits a task reorder within a sprint-board column.
   * @summary The payload includes the current sprint id so the host can persist the new order.
   */
  readonly taskReorderedEvent = output<SprintBoardReorderEvent<T>>();
  /**
   * @description Emits when a sprint task is selected.
   * @summary The payload includes the current sprint id and selected task details.
   */
  readonly taskSelectedEvent = output<SprintBoardSelectionEvent<T>>();
  /**
   * @description Emits when editing is requested for a sprint task.
   * @summary The payload includes the current sprint id and selected task details.
   */
  readonly taskEditRequestedEvent = output<SprintBoardSelectionEvent<T>>();
  /**
   * @description Emits when the composed board clears its current selection.
   * @summary Forwards the inner board's selection-clear event to the host.
   */
  readonly selectionClearedEvent = output<void>();
  /**
   * @description Emits a task move rejected by validation.
   * @summary The payload includes the rejection reason and current sprint id.
   */
  readonly taskMoveRejectedEvent = output<SprintBoardMoveRejectedEvent<T>>();
  /**
   * @description Emits when the composed board requests a retry.
   * @summary Forwards the inner board's retry event to the host.
   */
  readonly retryRequestedEvent = output<void>();
  /** Handler registry written by the rendering engine; a component outside `DcfBaseDirective` needs it for `render` hooks to fire. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});
  /** Event registry written by the rendering engine (see {@link handlers}). */
  readonly events = model<Record<string, UIFunctionLike>>({});

  readonly theme = scrumSprintBoardTheme;
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());
  readonly idPrefix = computed(() => this.instanceId() || this.uid());
  readonly resolvedLabel = computed(() => this.label() || 'component.scrum.sprint_board.label');
  readonly resolvedEmptyMessage = computed(() => this.emptyMessage() || 'component.scrum.sprint_board.empty');
  readonly resolvedLoadingMessage = computed(() => this.loadingMessage() || 'component.scrum.sprint_board.loading');
  readonly resolvedErrorMessage = computed(() => this.errorMessage() || 'component.scrum.sprint_board.error');
  readonly resolvedRetryLabel = computed(() => this.retryLabel() || 'component.scrum.sprint_board.retry');
  readonly cardTemplate = computed(() => this.cardDirective()?.templateRef ?? null);
  readonly scopedItems = computed(() =>
    this.items().filter((item) => scrumSprintIdOf(this.config(), item) === this.sprintId())
  );

  constructor() {
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Returns the task title for the fallback card. */
  titleOf(task: T): string {
    return this.config().title(task);
  }

  /** Adds the active sprint id to a Kanban move event. */
  handleMoved(event: TaskMoveEvent<T>): void {
    this.taskMovedEvent.emit({ ...event, sprintId: this.sprintId() });
  }

  /** Adds the active sprint id to a Kanban reorder event. */
  handleReordered(event: TaskReorderEvent<T>): void {
    this.taskReorderedEvent.emit({ ...event, sprintId: this.sprintId() });
  }

  /** Adds the active sprint id to a Kanban selection event. */
  handleSelected(event: KanbanSelectionEvent<T>): void {
    this.taskSelectedEvent.emit({ ...event, sprintId: this.sprintId() });
  }

  /** Adds the active sprint id to a Kanban edit request. */
  handleEditRequested(event: KanbanSelectionEvent<T>): void {
    this.taskEditRequestedEvent.emit({ ...event, sprintId: this.sprintId() });
  }

  /** Adds the active sprint id to a Kanban rejected move event. */
  handleRejected(event: TaskMoveRejectedEvent<T>): void {
    this.taskMoveRejectedEvent.emit({ ...event, sprintId: this.sprintId() });
  }
}
