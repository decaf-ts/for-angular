import { CdkDragHandle } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
  DcfButtonComponent,
  DcfIconComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import { TranslateService } from '@ngx-translate/core';
import type {
  KanbanCardKeyboardEvent,
  KanbanCardTemplateContext,
  KanbanColumnConfig,
  KanbanConfig,
  KanbanSelectionEvent,
} from '../../interfaces';
import type { KanbanMoveAction } from './theme';
import { kanbanCardTheme } from './theme';

/**
 * Single task card. It renders the host-provided card content, a decorative drag
 * handle and the built-in selection, edit and move-button interactions.
 *
 * Usually instantiated by {@link DcfKanbanColumnComponent} inside a list item.
 *
 * @typeParam T - Host task type rendered by the card.
 * @category Kanban
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-kanban-card',
  standalone: true,
  imports: [CommonModule, CdkDragHandle, DcfButtonComponent, DcfIconComponent, DcfTranslatePipe],
  templateUrl: './kanban-card.component.html',
  styleUrl: './kanban-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfKanbanCardComponent<T> implements IDecafComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly translateService = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translationLanguage = signal(this.translateService.currentLang || 'en');
  readonly task = input.required<T>();
  readonly config = input.required<KanbanConfig<T>>();
  readonly column = input.required<KanbanColumnConfig>();
  readonly index = input.required<number>();
  readonly count = input.required<number>();
  readonly selected = input(false);
  readonly grabbed = input(false);
  readonly readOnly = input(false);
  readonly disabled = input(false);
  readonly showHandle = input(true);
  /** True on multi-column boards (previous/next buttons); false on single-column boards (up/down buttons). */
  readonly columnMoves = input(true);
  readonly template = input<import('@angular/core').TemplateRef<KanbanCardTemplateContext<T>> | null>(null);
  readonly helpId = input<string | null>(null);
  readonly className = input('');
  readonly uid = input(`dcf-kanban-card-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly cardSelectedEvent = output<KanbanSelectionEvent<T>>();
  readonly cardEditRequestedEvent = output<KanbanSelectionEvent<T>>();
  readonly cardKeydownEvent = output<KanbanCardKeyboardEvent<T>>();
  readonly cardActionEvent = output<{
    task: T;
    column: string;
    index: number;
    action: KanbanMoveAction;
  }>();
  readonly moveActions = computed<readonly KanbanMoveAction[]>(() =>
    this.columnMoves() ? ['previous', 'next'] : ['up', 'down']
  );
  readonly taskId = computed(() => this.config().id(this.task()));
  readonly theme = kanbanCardTheme;
  readonly title = computed(() => this.config().title(this.task()));
  readonly isInteractive = computed(() => !this.disabled());
  readonly templateContext = computed<KanbanCardTemplateContext<T>>(() => ({
    $implicit: this.task(),
    task: this.task(),
    column: this.column(),
    index: this.index(),
    selected: this.selected(),
    readOnly: this.readOnly(),
  }));
  readonly ariaLabel = computed(() => {
    this.translationLanguage();
    return this.translateService.instant('component.kanban.card_label', {
      taskTitle: this.title(),
      columnTitle: this.column().title,
      position: this.index() + 1,
      count: this.count(),
      selected: this.selected() ? this.translateService.instant('component.kanban.selected') : '',
    });
  });
  readonly stateClass = computed(() =>
    this.disabled()
      ? kanbanCardTheme.disabled
      : this.readOnly()
        ? kanbanCardTheme.readOnly
        : this.grabbed()
          ? kanbanCardTheme.grabbed
          : this.selected()
            ? kanbanCardTheme.selected
            : kanbanCardTheme.defaultState
  );
  constructor() {
    this.translateService.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ lang }) => this.translationLanguage.set(lang || 'en'));
    effect(() => {
      const enabled = this.enableDarkMode();
      const dark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }
  handleClick(): void {
    if (!this.disabled()) this.cardSelectedEvent.emit({ task: this.task(), column: this.column().id });
  }
  handleDoubleClick(): void {
    if (!this.disabled() && !this.readOnly())
      this.cardEditRequestedEvent.emit({ task: this.task(), column: this.column().id });
  }
  /** Up and down are inert at the ends of the column; previous and next are resolved by the board. */
  isMoveDisabled(action: KanbanMoveAction): boolean {
    return (action === 'up' && this.index() === 0) || (action === 'down' && this.index() === this.count() - 1);
  }
  handleMoveAction(action: KanbanMoveAction): void {
    this.cardActionEvent.emit({ task: this.task(), column: this.column().id, index: this.index(), action });
  }
  handleMoveControlEvent(event: Event): void {
    event.stopPropagation();
  }
  handleKeydown(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget) return;
    this.cardKeydownEvent.emit({ event, task: this.task(), column: this.column().id, index: this.index() });
  }
}
