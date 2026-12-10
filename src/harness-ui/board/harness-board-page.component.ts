import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { TranslateService } from "@ngx-translate/core";
import { DcfTranslatePipe } from "@decaf-ts/for-angular";
import {
  DcfKanbanCardDirective,
  DcfKanbanBoardComponent,
  type KanbanConfig,
  type TaskMoveEvent,
  type TaskMoveRejectedEvent,
} from "@decaf-ts/for-angular/kanban";
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import type {
  BoardSourceDescriptor,
  BoardView,
  TaskStatus,
  TaskView,
} from "../api/types";

interface TransitionAction {
  readonly status: TaskStatus;
  readonly labelKey: string;
}

const NEXT_ACTIONS: Partial<Record<TaskStatus, TransitionAction[]>> = {
  backlog: [{ status: "todo", labelKey: "harness.board.action.start" }],
  todo: [{ status: "in_progress", labelKey: "harness.board.action.run" }],
  blocked: [{ status: "in_progress", labelKey: "harness.board.action.resume" }],
  in_progress: [{ status: "in_review", labelKey: "harness.board.action.review" }],
  in_review: [{ status: "done", labelKey: "harness.board.action.done" }],
};

/**
 * @description Harness board page (`ngx-decaf-harness-board-page`).
 * @summary Standalone kanban page for the harness task board. Renders the
 * project-scoped columns, a chip per registered board source that triggers an
 * external intake pull, and the guarded status-transition actions for the
 * selected task. All reads and writes go through {@link HarnessUiApi}; the
 * server owns transition validation, so a rejected move is surfaced as an
 * alert and the board reloads.
 * @class HarnessBoardPage
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-board-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe, DcfKanbanBoardComponent, DcfKanbanCardDirective],
  host: { class: "harness-board" },
  template: `
    <section class="harness-board" [attr.aria-busy]="loading()">
      <header class="harness-board__header">
        <h1 class="harness-board__title">
          {{ "harness.board.title" | translate }}
        </h1>
        @if (sources().length) {
          <div
            class="harness-board__sources"
            role="group"
            [attr.aria-label]="'harness.board.sources' | translate"
          >
            @for (source of sources(); track source.id) {
              <button
                type="button"
                class="harness-board__chip"
                [disabled]="busy()"
                (click)="intake(source.id)"
              >
                {{ "harness.board.intake" | translate }} {{ source.title }}
              </button>
            }
          </div>
        }
      </header>

      @if (actionError()) {
        <div class="harness-board__alert" role="alert">
          <span>{{ actionError() }}</span>
          <button
            type="button"
            class="harness-board__alert-close"
            (click)="actionError.set(null)"
            [attr.aria-label]="'harness.common.dismiss' | translate"
          >
            ×
          </button>
        </div>
      }

      @if (selectedTask(); as task) {
        <div
          class="harness-board__selection"
          role="region"
          [attr.aria-label]="'harness.board.selection' | translate"
        >
          <span class="harness-board__selection-title">{{ task.title }}</span>
          <span class="harness-board__status">
            {{ "harness.board.status." + task.status | translate }}
          </span>
          @for (action of nextActions(); track action.status) {
            <button
              type="button"
              class="harness-board__action"
              [disabled]="busy()"
              (click)="transition(task, action.status)"
            >
              {{ action.labelKey | translate }}
            </button>
          }
          <button
            type="button"
            class="harness-board__action harness-board__action--ghost"
            (click)="selectedId.set(null)"
          >
            {{ "harness.common.close" | translate }}
          </button>
        </div>
      }

      @if (error()) {
        <div class="harness-board__state harness-board__state--error" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-board__action" (click)="reload()">
            {{ "harness.common.retry" | translate }}
          </button>
        </div>
      } @else {
        <div class="harness-board__board">
          <ngx-decaf-kanban-board
            [items]="tasks()"
            [config]="kanbanConfig()"
            [selectedId]="selectedId()"
            [loading]="loading()"
            [disabled]="busy()"
            [emptyMessage]="'harness.board.empty' | translate"
            [loadingMessage]="'harness.board.loading' | translate"
            [label]="'harness.board.title' | translate"
            (taskSelected)="selectedId.set($event.task.id)"
            (selectionCleared)="selectedId.set(null)"
            (taskMoved)="onMoved($event)"
            (taskMoveRejected)="onMoveRejected($event)"
          >
            <ng-template ngx-decaf-kanban-card let-task>
              <div class="harness-board__card" [class.is-busy]="busy()">
                <span class="harness-board__card-title">{{ task.title }}</span>
                <span class="harness-board__card-meta">
                  <span
                    class="harness-board__priority"
                    [class.is-low]="task.priority === 'low'"
                    [class.is-medium]="task.priority === 'medium'"
                    [class.is-high]="task.priority === 'high'"
                    [class.is-critical]="task.priority === 'critical'"
                  >
                    {{ "harness.board.priority." + task.priority | translate }}
                  </span>
                  <span class="harness-board__source">{{ task.source }}</span>
                </span>
              </div>
            </ng-template>
          </ngx-decaf-kanban-board>
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-board {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        min-height: 0;
        padding: var(--dcf-alias-space-3, 0.75rem);
      }
      .harness-board__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-board__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
      }
      .harness-board__sources {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-board__chip,
      .harness-board__action {
        min-height: 36px;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      .harness-board__chip:hover:not(:disabled),
      .harness-board__action:hover:not(:disabled) {
        background: var(
          --dcf-alias-surface-interactive-hover,
          color-mix(in srgb, CanvasText 8%, transparent)
        );
      }
      .harness-board__chip:focus-visible,
      .harness-board__action:focus-visible,
      .harness-board__alert-close:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-board__chip:disabled,
      .harness-board__action:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-board__action--ghost {
        background: transparent;
      }
      .harness-board__alert {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-state-danger, ActiveText);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(
          --dcf-alias-state-danger-soft,
          color-mix(in srgb, ActiveText 12%, transparent)
        );
      }
      .harness-board__alert-close {
        border: none;
        background: transparent;
        color: inherit;
        font-size: 1.1rem;
        cursor: pointer;
      }
      .harness-board__selection {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-board__selection-title {
        font-weight: 600;
      }
      .harness-board__status {
        font-size: 0.8rem;
        opacity: 0.8;
      }
      .harness-board__state {
        padding: var(--dcf-alias-space-4, 1rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        text-align: center;
      }
      .harness-board__state--error {
        border: 1px solid var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-board__board {
        min-width: 0;
        min-height: 0;
        overflow-x: auto;
      }
      /* Our kanban columns fill the board and expose no --dcf-kanban-column-*
         width variables (dropped with the column-width inputs), so this page
         forces its fixed-ish column widths here, in its own styles, keeping
         the intended look: fixed-width columns inside the horizontal scroll.
         Scoped above the board's own max-[640px] breakpoint so the mobile
         stack (full-width columns) keeps the library behavior. */
      @media (min-width: 641px) {
        .harness-board__board ngx-decaf-kanban-column {
          flex: 1 1 16rem;
          min-width: 13rem;
          max-width: 22rem;
        }
      }
      .harness-board__card {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .harness-board__card.is-busy {
        opacity: 0.6;
      }
      .harness-board__card-title {
        font-weight: 500;
      }
      .harness-board__card-meta {
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        font-size: 0.75rem;
        opacity: 0.85;
      }
      .harness-board__priority {
        padding: 0 0.4rem;
        border-radius: 999px;
        background: color-mix(in srgb, CanvasText 10%, transparent);
      }
      .harness-board__priority.is-high {
        background: color-mix(in srgb, Orange 28%, transparent);
      }
      .harness-board__priority.is-critical {
        background: color-mix(in srgb, ActiveText 24%, transparent);
      }
      @media (max-width: 480px) {
        .harness-board {
          padding: var(--dcf-alias-space-2, 0.5rem);
        }
        .harness-board__title {
          font-size: 1.1rem;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .harness-chip,
        .harness-board__action {
          transition: none;
        }
      }
    `,
  ],
})
export class HarnessBoardPage {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  readonly projectId = input<string | null>(null);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);
  readonly busy = signal(false);
  readonly view = signal<BoardView | null>(null);
  readonly selectedId = signal<string | null>(null);

  readonly sources = computed<readonly BoardSourceDescriptor[]>(
    () => this.view()?.sources ?? []
  );

  readonly columns = computed(() => this.view()?.columns ?? []);

  readonly tasks = computed<readonly TaskView[]>(() =>
    this.columns().flatMap((column) => column.tasks)
  );

  private readonly statusToColumn = computed(() => {
    const map = new Map<TaskStatus, string>();
    for (const column of this.columns()) {
      for (const status of column.statuses) {
        map.set(status, column.id);
      }
    }
    return map;
  });

  readonly kanbanConfig = computed<KanbanConfig<TaskView>>(() => {
    const map = this.statusToColumn();
    return {
      id: (task) => task.id,
      title: (task) => task.title,
      status: (task) => map.get(task.status) ?? task.status,
      columns: this.columns().map((column) => ({
        id: column.id,
        title: column.title,
      })),
    };
  });

  readonly selectedTask = computed<TaskView | null>(
    () => this.tasks().find((task) => task.id === this.selectedId()) ?? null
  );

  readonly nextActions = computed<readonly TransitionAction[]>(() => {
    const task = this.selectedTask();
    return task ? (NEXT_ACTIONS[task.status] ?? []) : [];
  });

  constructor() {
    effect(() => {
      const projectId = this.projectId();
      this.load(projectId ?? undefined);
    });
  }

  reload(): void {
    this.load(this.projectId() ?? undefined);
  }

  load(projectId?: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .board(projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (view) => {
          this.view.set(view);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  intake(sourceId: string): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.actionError.set(null);
    this.api
      .boardIntake(sourceId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.reload();
        },
        error: (error: unknown) => {
          this.busy.set(false);
          this.actionError.set(harnessErrorMessage(error));
        },
      });
  }

  transition(task: TaskView, status: TaskStatus): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.actionError.set(null);
    this.api
      .transitionTask(task.id, status)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.reload();
        },
        error: (error: unknown) => {
          this.busy.set(false);
          this.actionError.set(harnessErrorMessage(error));
          this.reload();
        },
      });
  }

  onMoved(event: TaskMoveEvent<TaskView>): void {
    const target = this.columns().find((column) => column.id === event.toColumn);
    const status = target?.statuses[0];
    if (!status) {
      this.reload();
      return;
    }
    this.transition(event.task, status);
  }

  onMoveRejected(event: TaskMoveRejectedEvent<TaskView>): void {
    this.actionError.set(
      this.translate.instant("harness.board.moveRejected", { reason: event.reason })
    );
    this.reload();
  }
}
