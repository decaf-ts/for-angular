/**
 * @module scrum/components/scrum-backlog/scrum-backlog.component
 * @description Backlog view composed from the Kanban board.
 * @summary Shows unassigned tasks in one column and emits controlled reorder and assignment requests.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import {
  AngularEngineKeys,
  DcfCardComponent,
  DcfSelectComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type {
  KanbanColumnConfig,
  KanbanConfig,
  KanbanFilter,
  KanbanSelectionEvent,
  TaskMoveRejectedEvent,
  TaskReorderEvent,
} from '@decaf-ts/for-angular/kanban';
import { DcfKanbanBoardComponent, DcfKanbanCardDirective } from '@decaf-ts/for-angular/kanban';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { TranslateService } from '@ngx-translate/core';
import { SCRUM_BACKLOG_COLUMN_ID } from '../../constants';
import { scrumSprintIdOf } from '../../helpers';
import type {
  BacklogReorderEvent,
  BacklogReorderRejectedEvent,
  ScrumConfig,
  ScrumSprint,
  SprintAssignmentRejectedEvent,
  SprintAssignmentRequestedEvent,
} from '../../interfaces';
import type { ScrumAssignmentRejectionReason } from '../../types';
import { scrumBacklogTheme } from './theme';

/**
 * Ordered backlog view composed from `/kanban`. It does not mutate tasks; the host owns
 * accepted reorders and sprint assignments.
 * @class DcfScrumBacklogComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-scrum-backlog',
  imports: [CommonModule, DcfKanbanBoardComponent, DcfKanbanCardDirective, DcfSelectComponent, DcfTranslatePipe],
  providers: [DcfCardComponent],

  templateUrl: './scrum-backlog.component.html',
  styleUrl: './scrum-backlog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfScrumBacklogComponent<T = unknown> implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly translateService = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly language = signal(this.translateService.currentLang || 'en');
  private readonly cardDirective = contentChild(DcfKanbanCardDirective);

  /** Writable `model()` signals: a host or an event handler holding the instance can replace them. */
  readonly items = model<readonly T[]>([]);
  /**
   * @description Accessors and ordering configuration for Scrum tasks.
   * @summary Required configuration identifies the task fields and the ordering rules used by
   * the backlog.
   */
  readonly config = input.required<ScrumConfig<T>>();
  /**
   * @description Sprints available to task-assignment controls.
   * @summary An empty list leaves the backlog without sprint choices to assign.
   */
  readonly sprints = input<readonly ScrumSprint[]>([]);
  /**
   * @description Identifier of the selected backlog task.
   * @summary A writable model that supports two-way binding; null means no task is selected.
   */
  readonly selectedId = model<string | null>(null);

  /**
   * @description Controls whether backlog mutations are prevented.
   * @summary A writable model; when true, tasks cannot be reordered or assigned to a sprint.
   */
  readonly readonly = model(false);
  /**
   * @description Disables backlog task interactions.
   * @summary When true, selection, editing, reordering and sprint-assignment actions are
   * suppressed.
   */
  readonly disabled = input(false);
  /**
   * @description Controls the backlog loading state.
   * @summary A writable model; when true, the loading presentation is shown.
   */
  readonly loading = model(false);
  /**
   * @description Error state and message for the backlog.
   * @summary A writable model; a non-null message selects the error presentation.
   */
  readonly error = model<string | null>(null);
  /**
   * @description Optional predicate for filtering visible backlog tasks.
   * @summary Matching tasks are hidden from the rendered list but remain in the `items` model.
   */
  readonly filter = model<KanbanFilter<T> | null>(null);
  /**
   * @description Accessible name for the backlog region.
   * @summary An empty value uses the translated default label.
   */
  readonly label = input('');
  /**
   * @description Heading shown for the backlog column.
   * @summary An empty value uses the translated default title.
   */
  readonly columnTitle = input('');
  /**
   * @description Message shown when the backlog has no visible tasks.
   * @summary An empty value uses the translated default empty-state text.
   */
  readonly emptyMessage = input('');
  /**
   * @description Message shown while backlog data is loading.
   * @summary An empty value uses the translated default loading text.
   */
  readonly loadingMessage = input('');
  /**
   * @description Message shown when backlog data cannot be displayed.
   * @summary An empty value uses the translated default error text.
   */
  readonly errorMessage = input('');
  /**
   * @description Label for the retry action.
   * @summary An empty value uses the translated default retry text.
   */
  readonly retryLabel = input('');
  /**
   * @description Accessible label for the sprint-assignment control.
   * @summary An empty value uses the translated default assignment label.
   */
  readonly assignmentLabel = input('');
  /**
   * @description Placeholder shown in the sprint-assignment control.
   * @summary An empty value uses the translated default assignment placeholder.
   */
  readonly assignmentPlaceholder = input('');
  /**
   * @description Controls visibility of task drag handles.
   * @summary Defaults to true and exposes the handles used for pointer and keyboard reordering.
   */
  readonly showDragHandles = input(true);
  /**
   * @description Optional prefix for generated element identifiers.
   * @summary Applied to board and assignment-control ids; an empty value falls back to `uid`.
   */
  readonly instanceId = input('');
  /**
   * @description Additional classes for the backlog root.
   * @summary Appended to the root classes supplied by the component theme.
   */
  readonly className = input('');
  /**
   * @description Stable component id used as the fallback identifier.
   * @summary Generated when the component is created and used when `instanceId` is empty.
   */
  readonly uid = input(`dcf-scrum-backlog-${generateRandomValue()}`);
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
   * @description Emits an accepted backlog reorder.
   * @summary Carries the reordered tasks and indices to the host, which owns persistence.
   */
  readonly backlogReorderedEvent = output<BacklogReorderEvent<T>>();
  /**
   * @description Emits a backlog reorder rejected by validation.
   * @summary Carries the attempted reorder and its rejection reason to the host.
   */
  readonly backlogReorderRejectedEvent = output<BacklogReorderRejectedEvent<T>>();
  /**
   * @description Emits a request to assign a task to a sprint.
   * @summary Lets the host validate and persist the requested assignment.
   */
  readonly sprintAssignmentRequestedEvent = output<SprintAssignmentRequestedEvent<T>>();
  /**
   * @description Emits a sprint assignment rejected by validation.
   * @summary Carries the attempted assignment and its rejection reason to the host.
   */
  readonly sprintAssignmentRejectedEvent = output<SprintAssignmentRejectedEvent<T>>();
  /**
   * @description Emits when a backlog task is selected.
   * @summary Carries the task selection details to the host.
   */
  readonly taskSelectedEvent = output<KanbanSelectionEvent<T>>();
  /**
   * @description Emits when editing is requested for a backlog task.
   * @summary Carries the selected task details so the host can handle its edit flow.
   */
  readonly taskEditRequestedEvent = output<KanbanSelectionEvent<T>>();
  /**
   * @description Emits when the current task selection should be cleared.
   * @summary The host can use this event to clear selection state outside the component.
   */
  readonly selectionClearedEvent = output<void>();
  /**
   * @description Emits when the user activates the retry action.
   * @summary Lets the host reload or otherwise retry the failed backlog operation.
   */
  readonly retryRequestedEvent = output<void>();
  /** Handler registry written by the rendering engine; a component outside `DcfBaseDirective` needs it for `render` hooks to fire. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});
  /** Event registry written by the rendering engine (see {@link handlers}). */
  readonly events = model<Record<string, UIFunctionLike>>({});

  readonly theme = scrumBacklogTheme;
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());
  readonly idPrefix = computed(() => this.instanceId() || this.uid());
  readonly resolvedLabel = computed(() => this.label() || 'component.scrum.backlog.label');
  readonly resolvedColumnTitle = computed(() => {
    this.language();
    return this.translateService.instant(this.columnTitle() || 'component.scrum.backlog.column_title');
  });
  readonly resolvedEmptyMessage = computed(() => this.emptyMessage() || 'component.scrum.backlog.empty');
  readonly resolvedLoadingMessage = computed(() => this.loadingMessage() || 'component.scrum.backlog.loading');
  readonly resolvedErrorMessage = computed(() => this.errorMessage() || 'component.scrum.backlog.error');
  readonly resolvedRetryLabel = computed(() => this.retryLabel() || 'component.scrum.backlog.retry');
  readonly resolvedAssignmentLabel = computed(
    () => this.assignmentLabel() || 'component.scrum.backlog.assignment_label'
  );
  readonly resolvedAssignmentPlaceholder = computed(
    () => this.assignmentPlaceholder() || 'component.scrum.backlog.assignment_placeholder'
  );
  readonly cardTemplate = computed(() => this.cardDirective()?.templateRef ?? null);
  readonly backlogItems = computed(() => this.items().filter((item) => scrumSprintIdOf(this.config(), item) === null));
  readonly boardConfig = computed<KanbanConfig<T>>(() => {
    const config = this.config();
    const column: KanbanColumnConfig = { id: SCRUM_BACKLOG_COLUMN_ID, title: this.resolvedColumnTitle() };
    return {
      id: (item: T) => config.id(item),
      title: (item: T) => config.title(item),
      status: () => SCRUM_BACKLOG_COLUMN_ID,
      columns: [column],
    };
  });
  readonly assignmentOptions = computed(() =>
    this.sprints().map((sprint) => ({ value: sprint.id, text: sprint.title }))
  );
  readonly canAssign = computed(
    () => !this.disabled() && !this.readonly() && !this.loading() && !this.error() && this.sprints().length > 0
  );

  constructor() {
    this.translateService.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ lang }) => this.language.set(lang || 'en'));
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Returns the stable task id used to identify the projected assignment control. */
  taskIdOf(task: T): string {
    return String(this.config().id(task));
  }

  /** Returns a task's normalized sprint id or `null` for the backlog. */
  sprintIdOf(task: T): string | null {
    return scrumSprintIdOf(this.config(), task);
  }

  /** Returns a task's display title. */
  titleOf(task: T): string {
    return this.config().title(task);
  }

  /** Re-emits a Kanban reorder using the backlog event contract. */
  handleReordered(event: TaskReorderEvent<T>): void {
    this.backlogReorderedEvent.emit({
      task: event.task,
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
    });
  }

  /** Re-emits a Kanban move rejection using the backlog event contract. */
  handleRejected(event: TaskMoveRejectedEvent<T>): void {
    this.backlogReorderRejectedEvent.emit({
      task: event.task,
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
      reason: event.reason,
    });
  }

  /** Emits a controlled assignment request or its rejection and restores the displayed value. */
  handleAssignment(task: T, requestedValue: unknown, select: DcfSelectComponent): void {
    const requested = typeof requestedValue === 'string' ? requestedValue : String(requestedValue ?? '');
    const previousSprintId = scrumSprintIdOf(this.config(), task);
    select.setValue(previousSprintId ?? '');
    const reason = this.assignmentRejectionReason(requested, previousSprintId);
    if (reason) {
      this.sprintAssignmentRejectedEvent.emit({ task, sprintId: requested, previousSprintId, reason });
      return;
    }
    this.sprintAssignmentRequestedEvent.emit({ task, sprintId: requested, previousSprintId });
  }

  /** Restores a card assignment control immediately when its model value changes. */
  restoreAssignmentValue(task: T, select: DcfSelectComponent): void {
    select.setValue(scrumSprintIdOf(this.config(), task) ?? '');
  }

  /** Stops assignment-control pointer and keyboard events at the select component boundary. */
  handleStopInteractivePropagation(event: Event): void {
    event.stopPropagation();
  }

  private assignmentRejectionReason(
    requested: string,
    previousSprintId: string | null
  ): ScrumAssignmentRejectionReason | null {
    if (this.disabled()) return 'disabled';
    if (this.readonly()) return 'readonly';
    if (this.loading()) return 'loading';
    if (this.error()) return 'error';
    if (!requested || requested === previousSprintId) return 'unchanged';
    if (!this.sprints().some((sprint) => sprint.id === requested)) return 'unknown-sprint';
    return null;
  }
}
