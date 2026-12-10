import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import {
  AngularEngineKeys,
  DcfBadgeComponent,
  DcfCardComponent,
  DcfCardTitleComponent,
  DcfEmptyStateComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type {
  KanbanCardKeyboardEvent,
  KanbanCardTemplateContext,
  KanbanColumnConfig,
  KanbanColumnDropEvent,
  KanbanColumnHeaderTemplateContext,
  KanbanConfig,
  KanbanEmptyTemplateContext,
  KanbanSelectionEvent,
} from '../../interfaces';
import { DcfKanbanCardComponent } from '../kanban-card/kanban-card.component';
import { kanbanCardTheme } from '../kanban-card/theme';
import { kanbanColumnTheme } from './theme';

/**
 * Single configured Kanban column. It renders the heading, visible cards, the CDK
 * drop list and the column empty state, while the board owns move validation.
 *
 * Usually created by {@link DcfKanbanBoardComponent}; it is also exported for
 * consumers that compose their own board layout.
 *
 * @typeParam T - Host task type rendered by the column.
 * @category Kanban
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-kanban-column',
  standalone: true,
  imports: [
    CommonModule,
    CdkDropList,
    CdkDrag,
    DcfKanbanCardComponent,
    DcfEmptyStateComponent,
    DcfTranslatePipe,
    DcfBadgeComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
  ],
  templateUrl: './kanban-column.component.html',
  styleUrl: './kanban-column.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfKanbanColumnComponent<T = unknown> implements IDecafComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly column = input.required<KanbanColumnConfig>();
  readonly config = input.required<KanbanConfig<T>>();
  readonly items = input.required<readonly T[]>();
  readonly instanceId = input.required<string>();
  readonly selectedId = input<string | null>(null);
  readonly grabbedId = input<string | null>(null);
  readonly readOnly = input(false);
  readonly disabled = input(false);
  readonly showDragHandles = input(true);
  /**
   * @description Selects the movement controls rendered for each card.
   * @summary Defaults to true and uses previous/next actions on multi-column boards. Set false
   * for a single-column board to use up/down actions instead.
   */
  readonly columnMoves = input(true);
  readonly emptyMessage = input('');
  readonly helpId = input<string | null>(null);
  readonly cardTemplate = input<import('@angular/core').TemplateRef<KanbanCardTemplateContext<T>> | null>(null);
  readonly headerTemplate = input<import('@angular/core').TemplateRef<KanbanColumnHeaderTemplateContext> | null>(null);
  readonly emptyTemplate = input<import('@angular/core').TemplateRef<KanbanEmptyTemplateContext> | null>(null);
  readonly className = input('');
  readonly uid = input(`dcf-kanban-column-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly cardSelected = output<KanbanSelectionEvent<T>>();
  readonly cardEditRequested = output<KanbanSelectionEvent<T>>();
  readonly cardKeydown = output<KanbanCardKeyboardEvent<T>>();
  readonly cardDropped = output<KanbanColumnDropEvent<T>>();
  readonly cardAction = output<{
    task: T;
    column: string;
    index: number;
    action: 'up' | 'down' | 'previous' | 'next';
  }>();
  readonly elementClass = computed(() => `${kanbanColumnTheme.root} ${this.className()}`);
  readonly theme = kanbanColumnTheme;
  readonly dragPreviewClass = kanbanCardTheme.dragPreview.split(/\s+/).filter(Boolean);
  readonly dragDisabled = computed(() => this.disabled() || this.readOnly());
  readonly headingId = computed(() => `${this.instanceId()}-${this.column().id}-heading`);
  readonly dropListId = computed(() => `${this.instanceId()}-${this.column().id}-drop`);
  readonly overLimit = computed(
    () => this.column().wipLimit !== undefined && this.items().length > (this.column().wipLimit ?? Infinity)
  );
  readonly headerContext = computed<KanbanColumnHeaderTemplateContext>(() => ({
    $implicit: this.column(),
    column: this.column(),
    count: this.items().length,
    wipLimit: this.column().wipLimit,
    readOnly: this.dragDisabled(),
  }));
  readonly emptyContext = computed<KanbanEmptyTemplateContext>(() => ({
    $implicit: this.column(),
    column: this.column(),
    count: 0,
    board: false,
  }));

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const dark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  taskId(item: T): string {
    return this.config().id(item);
  }
  handleDrop(event: CdkDragDrop<readonly T[]>): void {
    this.cardDropped.emit({
      previousDropListId: event.previousContainer.id,
      dropListId: event.container.id,
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
      task: event.item.data as T,
    });
  }
  handleCardSelected(task: T): void {
    this.cardSelected.emit({ task, column: this.column().id });
  }
  handleCardEditRequested(task: T): void {
    this.cardEditRequested.emit({ task, column: this.column().id });
  }
  handleCardKeydown(event: KanbanCardKeyboardEvent<T>): void {
    this.cardKeydown.emit(event);
  }
  handleCardAction(event: {
    task: T;
    column: string;
    index: number;
    action: 'up' | 'down' | 'previous' | 'next';
  }): void {
    this.cardAction.emit(event);
  }
}
