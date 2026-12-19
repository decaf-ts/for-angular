import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  PLATFORM_ID,
  TemplateRef,
  afterNextRender,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { CdkDropListGroup } from '@angular/cdk/drag-drop';
import { TranslateService } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  DcfButtonComponent,
  DcfCardComponent,
  DcfEmptyStateComponent,
  DcfSpinnerComponent,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import {
  DcfKanbanCardDirective,
  DcfKanbanColumnHeaderDirective,
  DcfKanbanEmptyDirective,
} from '../../directives/kanban-template.directives';
import { DcfKanbanColumnComponent } from '../kanban-column/kanban-column.component';
import type {
  KanbanCardKeyboardEvent,
  KanbanCardTemplateContext,
  KanbanColumnConfig,
  KanbanColumnDropEvent,
  KanbanColumnHeaderTemplateContext,
  KanbanConfig,
  KanbanEmptyTemplateContext,
  KanbanSelectionEvent,
  TaskMoveEvent,
  TaskMoveRejectedEvent,
  TaskReorderEvent,
} from '../../interfaces';
import type { KanbanFilter, KanbanMoveRejectionReason } from '../../types';
import { applyFilter, applyPreview, clamp, groupByStatus, resolveMoveIndices } from './kanban-board.utils';
import type { KanbanPreview } from './kanban-board.utils';
import { kanbanBoardTheme } from './theme';

/**
 * @description Controlled Kanban board backed by Angular CDK drag and drop.
 * @summary Renders configured columns and host tasks without mutating host data. The host applies
 * accepted move events; pointer actions and the keyboard move flow share the same validation.
 * @example
 * ```html
 * <ngx-decaf-kanban-board [items]="tasks()" [config]="config"
 *   (taskMovedEvent)="handleTaskMoved($event)" />
 * ```
 * @typeParam T - Host task type rendered by the board.
 * @class DcfKanbanBoardComponent
 * @memberOf module:kanban/components/kanban-board
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-kanban-board',
  standalone: true,
  imports: [
    CommonModule,
    CdkDropListGroup,
    DcfTranslatePipe,
    DcfButtonComponent,
    DcfCardComponent,
    DcfEmptyStateComponent,
    DcfSpinnerComponent,
    DcfKanbanColumnComponent,
  ],
  templateUrl: './kanban-board.component.html',
  styleUrl: './kanban-board.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfKanbanBoardComponent<T = unknown> implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly mediaService = inject(NgxMediaService);
  private readonly translateService = inject(TranslateService);

  /** Host-owned task collection. A `model()` so a host or handler holding the instance can replace it. */
  readonly items = model<readonly T[]>([]);
  /** Required id/title/status accessors and ordered column definitions. */
  readonly config = input.required<KanbanConfig<T>>();
  /** Id of the selected task, controlled by the host. */
  readonly selectedId = input<string | null>(null);
  /** Read-only mode; the public template binding remains `readonly`. */
  readonly readOnly = model(false, { alias: 'readonly' });
  /** Suppresses selection, editing and move actions. */
  readonly disabled = input(false);
  /** Replaces the columns with a translated loading state. */
  readonly loading = model(false);
  /** Error text; a truthy value replaces the board with an alert and retry action. */
  readonly error = model<string | null>(null);
  /** Optional host visibility predicate. Hidden tasks remain in the source lists. */
  readonly filter = model<KanbanFilter<T> | null>(null);
  /** Empty uses the translated accessible region name. */
  readonly label = input('');
  /** Empty uses the translated empty-state message. */
  readonly emptyMessage = input('');
  /** Empty uses the translated loading-state message. */
  readonly loadingMessage = input('');
  /** Empty uses the translated error-state message. */
  readonly errorMessage = input('');
  /** Empty uses the translated retry action label. */
  readonly retryLabel = input('');
  /** Empty uses the translated keyboard instructions. */
  readonly keyboardHelp = input('');
  /** Controls whether pointer drag handles render. */
  readonly showDragHandles = input(true);
  /** Optional prefix for board, column and help ids. */
  readonly instanceId = input('');

  /** Classes provided by the consumer. */
  readonly className = input('');
  /** Stable per-instance id fallback. */
  readonly uid = input(`dcf-kanban-${generateRandomValue()}`);
  /** Current interface locale. */
  readonly locale = model('');
  /** Whether this board is refreshing. */
  readonly refreshing = model(false);
  /** Whether this component follows the media service palette. */
  readonly enableDarkMode = input(true);
  /** Handler callbacks written by the rendering engine; a `render` hook runs from here when the board is rendered by a model. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});
  /** Event callbacks written by the rendering engine, like {@link DcfKanbanBoardComponent.handlers}. */
  readonly events = model<Record<string, UIFunctionLike>>({});

  /** Emitted when a task is accepted into another column. */
  readonly taskMovedEvent = output<TaskMoveEvent<T>>();
  /** Emitted when a task is accepted at a new position in its column. */
  readonly taskReorderedEvent = output<TaskReorderEvent<T>>();
  /** Emitted when a task is selected. */
  readonly taskSelectedEvent = output<KanbanSelectionEvent<T>>();
  /** Emitted when the host should open its task editor. */
  readonly taskEditRequestedEvent = output<KanbanSelectionEvent<T>>();
  /** Emitted when keyboard selection is cleared. */
  readonly selectionClearedEvent = output<void>();
  /** Emitted when a requested move is refused. */
  readonly taskMoveRejectedEvent = output<TaskMoveRejectedEvent<T>>();
  /** Emitted when the host activates retry. */
  readonly retryRequestedEvent = output<void>();

  private readonly keyboardSelectedId = signal<string | null>(null);
  private readonly cardDirective = contentChild<DcfKanbanCardDirective<T>>(DcfKanbanCardDirective);
  private readonly columnHeaderDirective = contentChild(DcfKanbanColumnHeaderDirective);
  private readonly emptyDirective = contentChild(DcfKanbanEmptyDirective);

  readonly elementClass = computed(() => `${kanbanBoardTheme.root} ${this.className()}`);
  readonly theme = kanbanBoardTheme;
  readonly resolvedInstanceId = computed(() => this.instanceId() || this.uid());
  readonly helpId = computed(() => `${this.resolvedInstanceId()}-keyboard-help`);
  readonly columns = computed(() => this.config().columns);
  readonly isBusy = computed(() => this.loading() || !!this.error());
  readonly isReadOnly = computed(() => this.readOnly());
  readonly dragDisabled = computed(() => this.disabled() || this.readOnly() || this.isBusy());
  readonly grouped = computed(() => groupByStatus(this.items(), this.config()));
  readonly filtered = computed(() => applyFilter(this.grouped(), this.filter()));
  readonly preview = signal<KanbanPreview<T> | null>(null);
  readonly grabbedId = signal<string | null>(null);
  readonly announcement = signal('');
  readonly visible = computed(() => applyPreview(this.filtered(), this.preview(), (item) => this.config().id(item)));
  readonly hasVisibleItems = computed(() => [...this.visible().values()].some((items) => items.length > 0));
  readonly columnViews = computed(() =>
    this.columns().map((column) => ({ column, items: this.visible().get(column.id) ?? [] }))
  );
  readonly cardTemplate = computed(
    () => (this.cardDirective()?.templateRef ?? null) as TemplateRef<KanbanCardTemplateContext<T>> | null
  );
  readonly columnHeaderTemplate = computed(
    () => (this.columnHeaderDirective()?.templateRef ?? null) as TemplateRef<KanbanColumnHeaderTemplateContext> | null
  );
  readonly emptyTemplate = computed(
    () => (this.emptyDirective()?.templateRef ?? null) as TemplateRef<KanbanEmptyTemplateContext> | null
  );
  readonly boardEmptyContext = computed<KanbanEmptyTemplateContext>(() => ({
    $implicit: null,
    column: null,
    count: 0,
    board: true,
  }));

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  taskId(item: T): string {
    return this.config().id(item);
  }

  titleOf(item: T): string {
    return this.config().title(item);
  }

  columnOf(columnId: string): KanbanColumnConfig | undefined {
    return this.columns().find((column) => column.id === columnId);
  }

  columnIdFromDropListId(dropListId: string): string | null {
    const prefix = `${this.resolvedInstanceId()}-`;
    const suffix = '-drop';
    if (!dropListId.startsWith(prefix) || !dropListId.endsWith(suffix)) return null;
    return dropListId.slice(prefix.length, dropListId.length - suffix.length);
  }

  handleCardSelected(event: KanbanSelectionEvent<T>): void {
    if (this.disabled()) return;
    this.keyboardSelectedId.set(null);
    this.taskSelectedEvent.emit(event);
  }

  handleCardEditRequested(event: KanbanSelectionEvent<T>): void {
    if (this.disabled() || this.readOnly()) return;
    this.taskEditRequestedEvent.emit(event);
  }

  handleCardAction(task: T, column: string, index: number, action: 'up' | 'down' | 'previous' | 'next'): void {
    const current = this.filtered().get(column) ?? [];
    const columnIndex = this.columns().findIndex((entry) => entry.id === column);
    const destination =
      action === 'previous' || action === 'next'
        ? this.columns()[clamp(columnIndex + (action === 'previous' ? -1 : 1), 0, this.columns().length - 1)]
        : this.columnOf(column);
    if (!destination) return;
    const targetItems = this.filtered().get(destination.id) ?? [];
    const sameColumnIndex =
      action === 'up'
        ? Math.max(0, index - 1)
        : action === 'down'
          ? Math.min(current.length, index + 1)
          : clamp(index, 0, targetItems.length);
    this.handleCardDrop({
      previousDropListId: `${this.resolvedInstanceId()}-${column}-drop`,
      dropListId: `${this.resolvedInstanceId()}-${destination.id}-drop`,
      previousIndex: index,
      currentIndex: sameColumnIndex,
      task,
    });
  }

  handleCardDrop(event: KanbanColumnDropEvent<T>): void {
    const fromColumn = this.columnIdFromDropListId(event.previousDropListId);
    const toColumn = this.columnIdFromDropListId(event.dropListId);
    if (!fromColumn || !toColumn) {
      this.reject(
        event.task,
        fromColumn ?? '',
        toColumn ?? '',
        event.previousIndex,
        event.currentIndex,
        'unknown-column'
      );
      return;
    }
    if (this.dragDisabled()) {
      this.reject(
        event.task,
        fromColumn,
        toColumn,
        event.previousIndex,
        event.currentIndex,
        this.disabled() ? 'disabled' : 'readonly'
      );
      return;
    }
    this.preview.set(null);
    this.grabbedId.set(null);
    const fullSource = this.grouped().get(fromColumn);
    const fullTarget = this.grouped().get(toColumn);
    if (!fullSource || !fullTarget) {
      this.reject(event.task, fromColumn, toColumn, event.previousIndex, event.currentIndex, 'unknown-column');
      return;
    }
    const limit = this.columnOf(toColumn)?.wipLimit;
    if (fromColumn !== toColumn && limit !== undefined && fullTarget.length >= limit) {
      this.reject(event.task, fromColumn, toColumn, event.previousIndex, event.currentIndex, 'wip-limit', limit);
      return;
    }
    const resolved = resolveMoveIndices(
      event.task,
      fromColumn,
      toColumn,
      event.previousIndex,
      event.currentIndex,
      fullSource,
      fullTarget,
      this.filtered().get(fromColumn) ?? [],
      this.filtered().get(toColumn) ?? [],
      (item) => this.config().id(item)
    );
    if (!resolved) {
      this.reject(event.task, fromColumn, toColumn, event.previousIndex, event.currentIndex, 'invalid-index');
      return;
    }
    if (fromColumn === toColumn && resolved.previousIndex === resolved.currentIndex) {
      this.reject(event.task, fromColumn, toColumn, resolved.previousIndex, resolved.currentIndex, 'unchanged');
      return;
    }
    this.commitMove(event.task, fromColumn, toColumn, resolved);
  }

  handleCardKeydown(payload: KanbanCardKeyboardEvent<T>): void {
    const { event, task, column, index } = payload;
    const isSpace = event.code === 'Space' || event.key === ' ' || event.key === 'Spacebar';
    if (this.disabled()) {
      if (isSpace) {
        event.preventDefault();
        this.reject(task, column, column, -1, index, 'disabled');
      }
      return;
    }
    const isEnter = event.key === 'Enter';
    const isEscape = event.key === 'Escape';
    const isArrow = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key);
    const grabbed = this.grabbedId() === this.config().id(task);
    if (isSpace) {
      event.preventDefault();
      if (grabbed) this.cancelPreview('cancelled');
      else this.beginGrab(task, column, index);
      return;
    }
    if (grabbed) {
      if (isEscape) {
        event.preventDefault();
        this.cancelPreview('cancelled');
      } else if (isEnter) {
        event.preventDefault();
        this.commitPreview();
      } else if (isArrow) {
        event.preventDefault();
        this.movePreview(event.key);
      }
      return;
    }
    if (isEnter) {
      event.preventDefault();
      const taskId = this.config().id(task);
      if (this.keyboardSelectedId() === taskId) {
        this.keyboardSelectedId.set(null);
        this.handleCardEditRequested({ task, column });
      } else {
        this.keyboardSelectedId.set(taskId);
        this.taskSelectedEvent.emit({ task, column });
      }
      return;
    }
    if (isEscape) {
      event.preventDefault();
      this.keyboardSelectedId.set(null);
      this.selectionClearedEvent.emit();
      return;
    }
    if (event.key === 'e' || event.key === 'E' || event.key === 'F2') {
      event.preventDefault();
      this.handleCardEditRequested({ task, column });
      return;
    }
    if (isArrow) {
      event.preventDefault();
      this.focusAdjacent(column, index, event.key);
    }
  }

  private beginGrab(task: T, columnId: string, index: number): void {
    if (this.dragDisabled()) {
      this.reject(task, columnId, columnId, -1, index, this.disabled() ? 'disabled' : 'readonly');
      return;
    }
    const full = this.grouped().get(columnId) ?? [];
    const fullIndex = full.findIndex((item) => this.config().id(item) === this.config().id(task));
    if (fullIndex < 0) {
      this.reject(task, columnId, columnId, -1, index, 'invalid-index');
      return;
    }
    if (this.preview() && this.preview()?.taskId !== this.config().id(task)) {
      this.preview.set(null);
      this.grabbedId.set(null);
    }
    this.preview.set({
      task,
      taskId: this.config().id(task),
      fromColumn: columnId,
      toColumn: columnId,
      fromVisibleIndex: index,
      toVisibleIndex: index,
    });
    this.grabbedId.set(this.config().id(task));
    this.announce('component.kanban.announcement_pickup', task, columnId, index + 1);
    this.focusTaskAfterRender(this.config().id(task));
  }

  private movePreview(key: string): void {
    const preview = this.preview();
    if (!preview) return;
    const columns = this.columns();
    const targetColumnIndex = columns.findIndex((column) => column.id === preview.toColumn);
    if (targetColumnIndex < 0) {
      this.cancelPreview('unknown-column');
      return;
    }
    const lists = this.filtered();
    const currentList = lists.get(preview.toColumn) ?? [];
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      const delta = key === 'ArrowUp' ? -1 : 1;
      const max = preview.fromColumn === preview.toColumn ? Math.max(currentList.length - 1, 0) : currentList.length;
      const next = clamp(preview.toVisibleIndex + delta, 0, max);
      if (next === preview.toVisibleIndex) return;
      this.preview.set({ ...preview, toVisibleIndex: next });
      this.announce('component.kanban.announcement_position', preview.task, preview.toColumn, next + 1);
      this.focusTaskAfterRender(preview.taskId);
      return;
    }
    const nextColumnIndex = clamp(targetColumnIndex + (key === 'ArrowLeft' ? -1 : 1), 0, columns.length - 1);
    if (nextColumnIndex === targetColumnIndex) return;
    const nextColumn = columns[nextColumnIndex];
    const limit = nextColumn.wipLimit;
    const targetCount = (this.grouped().get(nextColumn.id) ?? []).length;
    if (nextColumn.id !== preview.fromColumn && limit !== undefined && targetCount >= limit) {
      this.reject(
        preview.task,
        preview.fromColumn,
        nextColumn.id,
        -1,
        clamp(preview.toVisibleIndex, 0, targetCount),
        'wip-limit',
        limit
      );
      return;
    }
    const nextIndex = clamp(preview.toVisibleIndex, 0, (lists.get(nextColumn.id) ?? []).length);
    this.preview.set({ ...preview, toColumn: nextColumn.id, toVisibleIndex: nextIndex });
    this.announce('component.kanban.announcement_position', preview.task, nextColumn.id, nextIndex + 1);
    this.focusTaskAfterRender(preview.taskId);
  }

  private commitPreview(): void {
    const preview = this.preview();
    if (!preview) return;
    const fullSource = this.grouped().get(preview.fromColumn);
    const fullTarget = this.grouped().get(preview.toColumn);
    if (!fullSource || !fullTarget) {
      this.cancelPreview('unknown-column');
      return;
    }
    const limit = this.columnOf(preview.toColumn)?.wipLimit;
    if (preview.fromColumn !== preview.toColumn && limit !== undefined && fullTarget.length >= limit) {
      this.cancelPreview('wip-limit', limit);
      return;
    }
    const resolved = resolveMoveIndices(
      preview.task,
      preview.fromColumn,
      preview.toColumn,
      preview.fromVisibleIndex,
      preview.toVisibleIndex,
      fullSource,
      fullTarget,
      this.filtered().get(preview.fromColumn) ?? [],
      this.filtered().get(preview.toColumn) ?? [],
      (item) => this.config().id(item)
    );
    if (!resolved) {
      this.cancelPreview('invalid-index');
      return;
    }
    if (preview.fromColumn === preview.toColumn && resolved.previousIndex === resolved.currentIndex) {
      this.cancelPreview('unchanged');
      return;
    }
    this.preview.set(null);
    this.grabbedId.set(null);
    this.commitMove(preview.task, preview.fromColumn, preview.toColumn, resolved);
  }

  private commitMove(
    task: T,
    fromColumn: string,
    toColumn: string,
    resolved: { readonly previousIndex: number; readonly currentIndex: number }
  ): void {
    if (fromColumn === toColumn) {
      this.taskReorderedEvent.emit({ task, column: fromColumn, ...resolved });
    } else {
      this.taskMovedEvent.emit({ task, fromColumn, toColumn, ...resolved });
    }
    this.announce('component.kanban.announcement_moved', task, toColumn, resolved.currentIndex + 1);
    this.focusTaskAfterRender(this.config().id(task));
  }

  private cancelPreview(reason: KanbanMoveRejectionReason, wipLimit?: number): void {
    const preview = this.preview();
    if (!preview) return;
    const previousIndex = (this.grouped().get(preview.fromColumn) ?? []).findIndex(
      (item) => this.config().id(item) === preview.taskId
    );
    this.reject(
      preview.task,
      preview.fromColumn,
      preview.toColumn,
      previousIndex,
      preview.fromColumn === preview.toColumn ? previousIndex : -1,
      reason,
      wipLimit
    );
    this.preview.set(null);
    this.grabbedId.set(null);
    this.focusTaskAfterRender(preview.taskId);
  }

  private reject(
    task: T,
    fromColumn: string,
    toColumn: string,
    previousIndex: number,
    currentIndex: number,
    reason: KanbanMoveRejectionReason,
    wipLimit?: number
  ): void {
    const event: TaskMoveRejectedEvent<T> = { task, fromColumn, toColumn, previousIndex, currentIndex, reason };
    this.taskMoveRejectedEvent.emit(wipLimit === undefined ? event : { ...event, wipLimit });
    this.announce(
      `component.kanban.announcement_${reason.replace('-', '_')}`,
      task,
      toColumn,
      currentIndex + 1,
      wipLimit
    );
  }

  private focusAdjacent(columnId: string, index: number, key: string): void {
    const columns = this.columns();
    const lists = this.visible();
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      const list = lists.get(columnId) ?? [];
      if (!list.length) return;
      const next = clamp(index + (key === 'ArrowUp' ? -1 : 1), 0, list.length - 1);
      if (next !== index) this.focusTaskNow(this.config().id(list[next]));
      return;
    }
    const columnIndex = columns.findIndex((column) => column.id === columnId);
    if (columnIndex < 0) return;
    const nextColumnIndex = clamp(columnIndex + (key === 'ArrowLeft' ? -1 : 1), 0, columns.length - 1);
    if (nextColumnIndex === columnIndex) return;
    const nextColumn = columns[nextColumnIndex];
    const list = lists.get(nextColumn.id) ?? [];
    if (!list.length) {
      this.translateAnnouncement('component.kanban.announcement_empty_column', {
        taskTitle: '',
        columnTitle: nextColumn.title,
        position: 0,
        count: 0,
        limit: nextColumn.wipLimit ?? '',
      });
      return;
    }
    this.focusTaskNow(this.config().id(list[clamp(index, 0, list.length - 1)]));
  }

  private announce(key: string, task: T, columnId: string, position: number, limit?: number): void {
    const column = this.columnOf(columnId);
    this.translateAnnouncement(key, {
      taskTitle: this.titleOf(task),
      columnTitle: column?.title ?? columnId,
      position,
      count: (this.grouped().get(columnId) ?? []).length,
      limit: limit ?? column?.wipLimit ?? '',
    });
  }

  private translateAnnouncement(key: string, params: Record<string, string | number>): void {
    const translated = this.translateService.instant(key, params);
    this.announcement.set(typeof translated === 'string' ? translated : key);
  }

  private focusTaskNow(taskId: string): void {
    if (!this.isBrowser) return;
    const cards = this.host.nativeElement.querySelectorAll<HTMLElement>('[data-kanban-task-id]');
    for (const card of Array.from(cards)) {
      if (card.dataset['kanbanTaskId'] === taskId) {
        card.focus();
        return;
      }
    }
  }

  private focusTaskAfterRender(taskId: string): void {
    if (!this.isBrowser) return;
    afterNextRender(() => this.focusTaskNow(taskId), { injector: this.injector });
  }
}
