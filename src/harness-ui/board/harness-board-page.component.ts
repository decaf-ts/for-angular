import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import {
  DcfKanbanCardDirective,
  DcfKanbanBoardComponent,
  type KanbanConfig,
  type TaskMoveEvent,
  type TaskMoveRejectedEvent,
} from '@decaf-ts/for-angular/kanban';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import type { HarnessCostRow } from '../ai/types';
import type {
  AgentProfileView,
  BoardSourceDescriptor,
  BoardView,
  TaskPriority,
  TaskStatus,
  TaskView,
  WorkflowView,
} from '../api/types';

interface TransitionAction {
  readonly status: TaskStatus;
  readonly labelKey: string;
}

interface BoardActivity {
  readonly at: number;
  readonly text: string;
  readonly tone: 'done' | 'run';
}

interface SubtaskProgress {
  readonly done: number;
  readonly total: number;
  readonly percent: number;
}

interface TaskCost {
  readonly input: number;
  readonly output: number;
  readonly total: number;
  readonly currency: string;
}

const NEXT_ACTIONS: Partial<Record<TaskStatus, TransitionAction[]>> = {
  backlog: [{ status: 'todo', labelKey: 'harness.board.action.start' }],
  todo: [{ status: 'in_progress', labelKey: 'harness.board.action.run' }],
  blocked: [{ status: 'in_progress', labelKey: 'harness.board.action.resume' }],
  in_progress: [{ status: 'in_review', labelKey: 'harness.board.action.review' }],
  in_review: [{ status: 'done', labelKey: 'harness.board.action.done' }],
};

/**
 * @description Harness board page (`ngx-decaf-harness-board-page`).
 * @summary Standalone kanban page for the harness task board. Renders a page
 * toolbar (project, sources intake, new task), the project-scoped columns, and
 * a right-hand task drawer with the assigned agent, description, status
 * transition actions, activity and budget. All reads and writes go through
 * {@link HarnessUiApi}; the server owns transition validation, so a rejected
 * move is surfaced as an alert and the board reloads. Column titles follow the
 * Stage-2 proposal (Intake → Planned → In progress → Review → Blocked → Done)
 * while the underlying status ids remain the P1 board-contract values.
 * @class HarnessBoardPage
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-board-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe, DcfKanbanBoardComponent, DcfKanbanCardDirective],
  host: { class: 'harness-board' },
  template: `
    <section class="harness-board" data-testid="board-page" [attr.aria-busy]="loading()">
      <header class="harness-board__header">
        <h1 class="harness-board__title">
          {{ 'harness.board.title' | translate }}
        </h1>
        <div class="harness-board__toolbar" role="toolbar" [attr.aria-label]="'harness.board.title' | translate">
          <span class="harness-board__chip" data-testid="board-project-chip">
            {{ 'harness.board.toolbar.project' | translate }}
          </span>
          @if (sources().length) {
            <div class="harness-board__sources" role="group" [attr.aria-label]="'harness.board.sources' | translate">
              @for (source of sources(); track source.id) {
                <button
                  type="button"
                  class="harness-board__chip harness-board__chip--action"
                  [attr.data-testid]="'board-intake-' + source.id"
                  [disabled]="busy()"
                  (click)="intake(source.id)"
                >
                  {{ 'harness.board.intake' | translate }} {{ source.title }}
                </button>
              }
            </div>
          }
          <button
            type="button"
            class="harness-board__new-task"
            data-testid="board-new-task"
            [disabled]="busy()"
            (click)="newTask()"
          >
            {{ 'harness.board.toolbar.newTask' | translate }}
          </button>
        </div>
      </header>

      @if (actionError()) {
        <div class="harness-board__alert" role="alert">
          <span>{{ actionError() }}</span>
          <button
            type="button"
            class="harness-board__alert-close"
            data-testid="board-alert-dismiss"
            (click)="actionError.set(null)"
            [attr.aria-label]="'harness.common.dismiss' | translate"
          >
            ×
          </button>
        </div>
      }

      @if (error()) {
        <div class="harness-board__state harness-board__state--error" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-board__action" data-testid="board-retry" (click)="reload()">
            {{ 'harness.common.retry' | translate }}
          </button>
        </div>
      } @else {
        <div class="harness-board__workarea">
          <div class="harness-board__board" data-testid="board-columns">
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
                <div
                  class="harness-board__card"
                  [class.is-busy]="busy()"
                  [class.is-selected]="selectedId() === task.id"
                  [attr.data-testid]="'board-card-' + task.id"
                  [attr.data-task-id]="task.id"
                  [attr.data-task-status]="task.status"
                  [attr.data-task-source]="task.source"
                >
                  <div class="harness-board__card-top">
                    <span class="harness-board__card-id">
                      {{ task.externalId || shortId(task.id) }}
                    </span>
                    <span class="harness-board__priority" [attr.data-priority]="task.priority">
                      {{ priorityCode(task.priority) }}
                    </span>
                    <span class="harness-board__card-spacer"></span>
                    <span class="harness-board__source" [attr.data-source]="task.source">
                      {{ 'harness.board.source.' + task.source | translate }}
                    </span>
                  </div>
                  <span class="harness-board__card-title">{{ task.title }}</span>
                  <div class="harness-board__card-meta">{{ cardMeta(task) }}</div>
                  @if (subtaskProgress(task); as progress) {
                    <div class="harness-board__subs" data-testid="board-card-progress">
                      <span class="harness-board__bar">
                        <span [style.width.%]="progress.percent"></span>
                      </span>
                      <span>{{ progress.done }} / {{ progress.total }}</span>
                    </div>
                  }
                  <div class="harness-board__card-foot">
                    <span class="harness-board__avatar harness-board__avatar--sm" aria-hidden="true">
                      {{ initials(routeLabel(task)) }}
                    </span>
                    <span class="harness-board__card-assignee">{{ routeLabel(task) }}</span>
                    <span class="harness-board__card-spacer"></span>
                    <span class="harness-board__pill" [attr.data-tone]="statusTone(task)">
                      {{ statusLabel(task) }}
                    </span>
                    @if (costForTask(task); as cost) {
                      <span class="harness-board__pill harness-board__pill--cost">{{ cost }}</span>
                    }
                  </div>
                </div>
              </ng-template>
            </ngx-decaf-kanban-board>
          </div>

          @if (selectedTask(); as task) {
            <aside
              class="harness-board__drawer"
              data-testid="board-drawer"
              role="region"
              [attr.aria-label]="'harness.board.selection' | translate"
            >
              <div class="harness-board__drawer-head">
                <span class="harness-board__card-id">
                  {{ task.externalId || shortId(task.id) }}
                </span>
                <span class="harness-board__priority" [attr.data-priority]="task.priority">
                  {{ priorityCode(task.priority) }}
                </span>
                @if (isRunning(task)) {
                  <span class="harness-board__pill harness-board__pill--run">
                    {{ 'harness.board.card.running' | translate }}
                  </span>
                }
                <span class="harness-board__card-spacer"></span>
                <button
                  type="button"
                  class="harness-board__drawer-close"
                  data-testid="board-drawer-close"
                  (click)="selectedId.set(null)"
                  [attr.aria-label]="'harness.common.close' | translate"
                >
                  ×
                </button>
              </div>
              <h2 class="harness-board__drawer-title">{{ task.title }}</h2>
              <p class="harness-board__drawer-meta">
                <span>{{ 'harness.board.status.' + task.status | translate }}</span>
                @if (task.parentId) {
                  <span class="harness-board__dot-sep">·</span>
                  <span>{{ 'harness.board.drawer.parent' | translate }} {{ shortId(task.parentId) }}</span>
                }
                @if (task.source !== 'local' || task.externalId) {
                  <span class="harness-board__dot-sep">·</span>
                  <span
                    >{{ 'harness.board.source.' + task.source | translate }}
                    @if (task.externalId) {
                      #{{ task.externalId }}
                    }
                  </span>
                }
                @if (task.branch) {
                  <span class="harness-board__dot-sep">·</span>
                  <span class="harness-board__mono">{{ task.branch }}</span>
                }
              </p>

              <div class="harness-board__drawer-section">
                <div class="harness-board__field-label">
                  {{ 'harness.board.drawer.assignee' | translate }}
                </div>
                <div class="harness-board__assignee" data-testid="board-drawer-assignee">
                  <span class="harness-board__avatar" aria-hidden="true">
                    {{ routeLabel(task).slice(0, 2).toUpperCase() }}
                  </span>
                  <span class="harness-board__assignee-name">{{ routeLabel(task) }}</span>
                  @if (routeKind(task); as kind) {
                    <span
                      class="harness-board__route-chip"
                      [attr.data-route]="kind"
                      data-testid="board-drawer-route-kind"
                    >
                      {{ 'harness.board.drawer.route.' + kind | translate }}
                    </span>
                  }
                </div>
              </div>

              @if (drawerChildren().length) {
                <div class="harness-board__drawer-section" data-testid="board-drawer-graph">
                  <div class="harness-board__field-label">
                    {{ 'harness.board.drawer.graph' | translate }}
                  </div>
                  @for (node of drawerChildren(); track node.id) {
                    <button
                      type="button"
                      class="harness-board__graph-node"
                      [attr.data-node-status]="node.status"
                      (click)="selectedId.set(node.id)"
                    >
                      <span class="harness-board__graph-icon" [attr.data-node-status]="node.status" aria-hidden="true">
                        {{ statusGlyph(node) }}
                      </span>
                      <span class="harness-board__graph-title">{{ node.title }}</span>
                      <span class="harness-board__card-spacer"></span>
                      <span class="harness-board__mono">{{ costForTask(node) || '—' }}</span>
                    </button>
                  }
                </div>
              }

              @if (activityFor(task).length) {
                <div class="harness-board__drawer-section" data-testid="board-drawer-activity">
                  <div class="harness-board__field-label">
                    {{ 'harness.board.drawer.activity' | translate }}
                  </div>
                  <ol class="harness-board__timeline">
                    @for (entry of activityFor(task); track $index) {
                      <li class="harness-board__tl" [attr.data-tone]="entry.tone">
                        <b>{{ formatTime(entry.at) }}</b> {{ entry.text }}
                      </li>
                    }
                  </ol>
                </div>
              }

              <div class="harness-board__drawer-section" data-testid="board-drawer-cost">
                <div class="harness-board__field-label">
                  {{ 'harness.board.drawer.budget' | translate }}
                </div>
                <div class="harness-board__cost">
                  <div class="harness-board__cost-row">
                    <span>{{ 'harness.board.drawer.tokensInOut' | translate }}</span>
                    <b class="harness-board__mono">{{ tokenSummary(task) }}</b>
                  </div>
                  <div class="harness-board__cost-row">
                    <span>{{ 'harness.board.drawer.costSoFar' | translate }}</span>
                    <b>{{ costForTask(task) || '—' }}</b>
                  </div>
                  <div class="harness-board__cost-row">
                    <span>{{ 'harness.board.drawer.budgetCap' | translate }}</span>
                    <b>{{ 'harness.board.drawer.noBudget' | translate }}</b>
                  </div>
                </div>
              </div>

              <div class="harness-board__drawer-section">
                <label class="harness-board__field-label" [attr.for]="'board-agent-' + task.id">
                  {{ 'harness.board.drawer.agent' | translate }}
                </label>
                <select
                  class="harness-board__select"
                  [id]="'board-agent-' + task.id"
                  data-testid="board-drawer-agent-select"
                  [value]="routingAgentId()"
                  [disabled]="routeBusy()"
                  (change)="onAgentPick($event)"
                >
                  <option value="">
                    {{ 'harness.board.drawer.chooseAgent' | translate }}
                  </option>
                  @for (agent of agentProfiles(); track agent.id) {
                    <option [value]="agent.id">{{ agent.name }}</option>
                  }
                </select>
                <button
                  type="button"
                  class="harness-board__action harness-board__action--primary"
                  data-testid="board-route-agent"
                  [disabled]="!routingAgentId() || routeBusy()"
                  (click)="routeWithAgent(task)"
                >
                  {{ 'harness.board.drawer.runAgent' | translate }}
                </button>
              </div>

              <div class="harness-board__drawer-section">
                <label class="harness-board__field-label" [attr.for]="'board-workflow-' + task.id">
                  {{ 'harness.board.drawer.workflow' | translate }}
                </label>
                <select
                  class="harness-board__select"
                  [id]="'board-workflow-' + task.id"
                  data-testid="board-drawer-workflow-select"
                  [value]="routingWorkflowId()"
                  [disabled]="routeBusy()"
                  (change)="onWorkflowPick($event)"
                >
                  <option value="">
                    {{ 'harness.board.drawer.chooseWorkflow' | translate }}
                  </option>
                  @for (workflow of workflows(); track workflow.id) {
                    <option [value]="workflow.id">{{ workflow.name }}</option>
                  }
                </select>
                <button
                  type="button"
                  class="harness-board__action harness-board__action--primary"
                  data-testid="board-route-workflow"
                  [disabled]="!routingWorkflowId() || routeBusy()"
                  (click)="routeWithWorkflow(task)"
                >
                  {{ 'harness.board.drawer.runWorkflow' | translate }}
                </button>
              </div>

              <div class="harness-board__drawer-section">
                <div class="harness-board__field-label">
                  {{ 'harness.board.drawer.conversation' | translate }}
                </div>
                <div class="harness-board__route-actions">
                  <button
                    type="button"
                    class="harness-board__action"
                    data-testid="board-route-chat"
                    [disabled]="routeBusy()"
                    (click)="chatAboutTask(task)"
                  >
                    {{ 'harness.board.drawer.chat' | translate }}
                  </button>
                  @if (task.sessionId) {
                    <button
                      type="button"
                      class="harness-board__action harness-board__action--ghost"
                      data-testid="board-open-session"
                      (click)="openSession(task)"
                    >
                      {{ 'harness.board.drawer.openSession' | translate }}
                    </button>
                  }
                  @if (task.agentProfileId || task.workflowId) {
                    <button
                      type="button"
                      class="harness-board__action harness-board__action--ghost"
                      data-testid="board-route-clear"
                      [disabled]="routeBusy()"
                      (click)="clearRoute(task)"
                    >
                      {{ 'harness.board.drawer.clearRoute' | translate }}
                    </button>
                  }
                </div>
              </div>

              @if (routeStatus()) {
                <p class="harness-board__route-status" role="status" data-testid="board-route-status">
                  {{ routeStatus() }}
                </p>
              }
              @if (routeError()) {
                <p class="harness-board__route-error" role="alert" data-testid="board-route-error">
                  {{ routeError() }}
                </p>
              }

              <div class="harness-board__drawer-section">
                <div class="harness-board__field-label">
                  {{ 'harness.board.drawer.description' | translate }}
                </div>
                <p class="harness-board__drawer-text">
                  {{ task.description || ('harness.board.drawer.noDescription' | translate) }}
                </p>
              </div>

              <div class="harness-board__drawer-section">
                <div class="harness-board__field-label">
                  {{ 'harness.board.drawer.budget' | translate }}
                </div>
                <div class="harness-board__budget-row">
                  <span>{{ 'harness.board.drawer.budget' | translate }}</span>
                  <span class="harness-board__mono">—</span>
                </div>
              </div>

              <div class="harness-board__drawer-actions">
                @for (action of nextActions(); track action.status) {
                  <button
                    type="button"
                    class="harness-board__action harness-board__action--primary"
                    [attr.data-testid]="'board-action-' + action.status"
                    [disabled]="busy()"
                    (click)="transition(task, action.status)"
                  >
                    {{ action.labelKey | translate }}
                  </button>
                }
                <button
                  type="button"
                  class="harness-board__action harness-board__action--ghost"
                  data-testid="board-drawer-dismiss"
                  (click)="selectedId.set(null)"
                >
                  {{ 'harness.common.close' | translate }}
                </button>
              </div>
            </aside>
          }
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        min-height: 0;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-board {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        height: 100%;
        min-height: 0;
        padding: var(--dcf-alias-space-3, 0.75rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
      }
      .harness-board__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-board__title {
        margin: 0;
        font-size: 1.1rem;
        font-weight: 700;
      }
      .harness-board__toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-inline-start: auto;
      }
      .harness-board__sources {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .harness-board__chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 28px;
        padding: 0 10px;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-sm, 7px);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: var(--dcf-alias-text-secondary, GrayText);
        font: inherit;
        font-size: 11.5px;
      }
      .harness-board__chip--action {
        cursor: pointer;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-board__chip--action:hover:not(:disabled) {
        background: var(--dcf-alias-surface-interactive-hover, transparent);
      }
      .harness-board__new-task {
        display: inline-flex;
        align-items: center;
        min-height: 30px;
        padding: 0 12px;
        border: 1px solid var(--dcf-alias-brand-accent, Highlight);
        border-radius: var(--dcf-alias-radius-sm, 8px);
        background: var(--dcf-alias-brand-accent, Highlight);
        color: var(--dcf-alias-text-on-brand, #fff);
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .harness-board__chip:disabled,
      .harness-board__new-task:disabled,
      .harness-board__action:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-board__chip:focus-visible,
      .harness-board__new-task:focus-visible,
      .harness-board__action:focus-visible,
      .harness-board__alert-close:focus-visible,
      .harness-board__drawer-close:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-board__alert {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-state-danger, ActiveText);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-state-danger-soft, transparent);
      }
      .harness-board__alert-close {
        border: none;
        background: transparent;
        color: inherit;
        font-size: 1.1rem;
        cursor: pointer;
      }
      .harness-board__state {
        padding: var(--dcf-alias-space-4, 1rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        text-align: center;
      }
      .harness-board__state--error {
        border: 1px solid var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-board__workarea {
        flex: 1;
        min-height: 0;
        display: flex;
        gap: var(--dcf-alias-space-3, 0.75rem);
      }
      .harness-board__board {
        flex: 1;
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
          flex: 0 0 16.5rem;
          min-width: 15rem;
          max-width: 18rem;
        }
      }
      .harness-board__card {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .harness-board__card.is-busy {
        opacity: 0.6;
      }
      .harness-board__card-top {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .harness-board__card-id {
        font-family: var(--dcf-alias-font-mono, monospace);
        font-size: 10.5px;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-board__card-spacer {
        flex: 1;
      }
      .harness-board__priority {
        display: inline-flex;
        align-items: center;
        height: 18px;
        padding: 0 7px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, GrayText);
        color: var(--dcf-alias-text-secondary, GrayText);
        font-size: 10.5px;
        font-weight: 600;
      }
      .harness-board__priority[data-priority='high'] {
        background: var(--dcf-alias-state-warning-soft, transparent);
        color: color-mix(in srgb, var(--dcf-alias-state-warning, Mark) 58%, black);
      }
      :host-context(body[data-ds-dark-theme]) .harness-board__priority[data-priority='high'] {
        color: var(--dcf-alias-state-warning, Mark);
      }
      .harness-board__priority[data-priority='critical'] {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-danger, ActiveText) 14%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-state-danger-strong, var(--dcf-alias-text-primary, CanvasText));
      }
      .harness-board__source {
        font-size: 10.5px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-board__card-title {
        font-size: 12.5px;
        font-weight: 600;
        line-height: 1.4;
      }
      .harness-board__card-foot {
        display: flex;
        align-items: center;
        gap: 6px;
        padding-top: 8px;
        border-top: 1px solid var(--dcf-alias-border-default, transparent);
        font-size: 11px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-board__card-assignee {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 9rem;
      }
      .harness-board__card-state {
        font-weight: 600;
      }
      .harness-board__card.is-selected {
        border-color: var(--dcf-alias-brand-accent, Highlight);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--dcf-alias-brand-accent, Highlight) 26%, transparent);
      }
      .harness-board__card-meta {
        font-size: 10.5px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-board__subs {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 10.5px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-board__bar {
        flex: none;
        width: 54px;
        height: 4px;
        border-radius: 999px;
        overflow: hidden;
        background: var(--dcf-alias-surface-layer-2, GrayText);
      }
      .harness-board__bar > span {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: var(--dcf-alias-brand-accent, Highlight);
      }
      .harness-board__avatar--sm {
        width: 20px;
        height: 20px;
        font-size: 9px;
      }
      .harness-board__pill {
        display: inline-flex;
        align-items: center;
        height: 18px;
        padding: 0 7px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, GrayText);
        color: var(--dcf-alias-text-secondary, GrayText);
        font-size: 10px;
        font-weight: 600;
        white-space: nowrap;
      }
      .harness-board__pill[data-tone='success'] {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-success, LinkText) 16%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-state-success-strong, var(--dcf-alias-text-primary, CanvasText));
      }
      .harness-board__pill[data-tone='brand'] {
        background: color-mix(
          in srgb,
          var(--dcf-alias-brand-accent, Highlight) 16%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-brand-accent, Highlight);
      }
      .harness-board__pill[data-tone='danger'] {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-danger, ActiveText) 16%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-state-danger-strong, var(--dcf-alias-text-primary, CanvasText));
      }
      .harness-board__pill[data-tone='violet'] {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-info, Highlight) 16%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-state-info-strong, var(--dcf-alias-text-primary, CanvasText));
      }
      .harness-board__pill--run {
        background: color-mix(
          in srgb,
          var(--dcf-alias-brand-accent, Highlight) 16%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-brand-accent, Highlight);
      }
      .harness-board__pill--cost {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-warning, Mark) 14%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: color-mix(in srgb, var(--dcf-alias-state-warning, Mark) 70%, black);
      }
      .harness-board__source[data-source='jira'],
      .harness-board__source[data-source='github'] {
        font-weight: 600;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-board__graph-node {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        padding: 7px 9px;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-sm, 8px);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
        font-size: 11.5px;
        text-align: start;
        cursor: pointer;
      }
      .harness-board__graph-node + .harness-board__graph-node {
        margin-top: 6px;
      }
      .harness-board__graph-node[data-node-status='done'] {
        border-color: color-mix(
          in srgb,
          var(--dcf-alias-state-success, LinkText) 35%,
          var(--dcf-alias-border-default, transparent)
        );
      }
      .harness-board__graph-node[data-node-status='in_progress'] {
        border-color: var(--dcf-alias-brand-accent, Highlight);
        background: color-mix(
          in srgb,
          var(--dcf-alias-brand-accent, Highlight) 10%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
      }
      .harness-board__graph-icon {
        display: inline-grid;
        place-items: center;
        width: 18px;
        height: 18px;
        border-radius: 999px;
        font-size: 9px;
        background: var(--dcf-alias-surface-layer-2, GrayText);
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-board__graph-icon[data-node-status='done'] {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-success, LinkText) 18%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-state-success-strong, var(--dcf-alias-text-primary, CanvasText));
      }
      .harness-board__graph-icon[data-node-status='in_progress'] {
        background: color-mix(
          in srgb,
          var(--dcf-alias-brand-accent, Highlight) 18%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-brand-accent, Highlight);
      }
      .harness-board__graph-title {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .harness-board__timeline {
        list-style: none;
        margin: 0 0 0 5px;
        padding: 0 0 0 12px;
        border-inline-start: 2px solid var(--dcf-alias-border-default, transparent);
      }
      .harness-board__tl {
        position: relative;
        padding-bottom: 10px;
        font-size: 11.5px;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-board__tl::before {
        content: '';
        position: absolute;
        inset-inline-start: -18px;
        top: 4px;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--dcf-alias-text-tertiary, GrayText);
        border: 2px solid var(--dcf-alias-surface-canvas, Canvas);
      }
      .harness-board__tl[data-tone='done']::before {
        background: var(--dcf-alias-state-success, LinkText);
      }
      .harness-board__tl[data-tone='run']::before {
        background: var(--dcf-alias-brand-accent, Highlight);
      }
      .harness-board__tl b {
        color: var(--dcf-alias-text-primary, CanvasText);
        font-family: var(--dcf-alias-font-mono, monospace);
        font-weight: 600;
      }
      .harness-board__cost {
        display: flex;
        flex-direction: column;
        padding: 8px 10px;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-sm, 8px);
      }
      .harness-board__cost-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 3px 0;
        font-size: 11.5px;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-board__cost-row b {
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-board__drawer {
        width: 340px;
        flex: none;
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 14px;
        overflow-y: auto;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-lg, 12px);
        background: var(--dcf-alias-surface-canvas, Canvas);
        box-shadow: var(--dcf-alias-elevation-raised, none);
      }
      .harness-board__drawer-head {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .harness-board__drawer-close,
      .harness-board__drawer-dismiss {
        border: none;
        background: transparent;
        color: var(--dcf-alias-text-secondary, GrayText);
        font-size: 1rem;
        cursor: pointer;
      }
      .harness-board__drawer-title {
        margin: 0;
        font-size: 14px;
        font-weight: 700;
        line-height: 1.35;
      }
      .harness-board__drawer-meta {
        margin: 0;
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 11.5px;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-board__dot-sep {
        opacity: 0.6;
      }
      .harness-board__drawer-section {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .harness-board__field-label {
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-board__assignee {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 7px 9px;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-sm, 8px);
        font-size: 12px;
      }
      .harness-board__avatar {
        width: 22px;
        height: 22px;
        border-radius: var(--dcf-alias-radius-sm, 7px);
        display: grid;
        place-items: center;
        font-size: 9px;
        font-weight: 700;
        color: var(--dcf-alias-text-on-brand, #fff);
        background: color-mix(in srgb, var(--dcf-alias-brand-accent, Highlight) 78%, black);
      }
      .harness-board__assignee-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .harness-board__route-chip {
        margin-inline-start: auto;
        padding: 2px 7px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, GrayText);
        color: var(--dcf-alias-text-primary, CanvasText);
        font-size: 10px;
        font-weight: 600;
        text-transform: capitalize;
      }
      .harness-board__route-chip[data-route='agent'],
      .harness-board__route-chip[data-route='chat'] {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-info, Highlight) 14%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-state-info-strong, var(--dcf-alias-text-primary, CanvasText));
      }
      .harness-board__route-chip[data-route='workflow'] {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-success, LinkText) 14%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-state-success-strong, var(--dcf-alias-text-primary, CanvasText));
      }
      .harness-board__select {
        width: 100%;
        min-height: 32px;
        padding: 0 8px;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-sm, 8px);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
        font-size: 12px;
      }
      .harness-board__select:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-board__route-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .harness-board__route-status,
      .harness-board__route-error {
        margin: 0;
        padding: 7px 9px;
        border-radius: var(--dcf-alias-radius-sm, 8px);
        font-size: 11.5px;
      }
      .harness-board__route-status {
        border: 1px solid var(--dcf-alias-state-success, ActiveText);
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-success, LinkText) 14%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-state-success-strong, var(--dcf-alias-text-primary, CanvasText));
      }
      .harness-board__route-error {
        border: 1px solid var(--dcf-alias-state-danger, ActiveText);
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-danger, ActiveText) 14%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-state-danger-strong, var(--dcf-alias-text-primary, CanvasText));
      }
      .harness-board__drawer-text {
        margin: 0;
        font-size: 12px;
        line-height: 1.5;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-board__budget-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12px;
        padding: 7px 9px;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-sm, 8px);
      }
      .harness-board__mono {
        font-family: var(--dcf-alias-font-mono, monospace);
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-board__drawer-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: auto;
      }
      .harness-board__action {
        min-height: 32px;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-sm, 8px);
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
      .harness-board__action--primary {
        background: color-mix(in srgb, var(--dcf-alias-brand-accent, Highlight) 78%, black);
        border-color: var(--dcf-alias-brand-accent, Highlight);
        color: var(--dcf-alias-text-on-brand, #fff);
      }
      .harness-board__action--ghost {
        background: transparent;
      }
      @media (max-width: 900px) {
        .harness-board__workarea {
          flex-direction: column;
        }
        .harness-board__drawer {
          width: 100%;
          max-height: 46%;
        }
      }
      @media (max-width: 480px) {
        .harness-board {
          padding: var(--dcf-alias-space-2, 0.5rem);
        }
      }
      @media (prefers-reduced-motion: reduce) {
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
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute, { optional: true });

  readonly projectId = input<string | null>(null);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);
  readonly busy = signal(false);
  readonly view = signal<BoardView | null>(null);
  readonly selectedId = signal<string | null>(null);
  readonly costRows = signal<readonly HarnessCostRow[]>([]);

  /** Agent profiles offered by the task drawer's assignee picker. */
  readonly agentProfiles = signal<readonly AgentProfileView[]>([]);
  /** Workflows offered by the task drawer's assignee picker. */
  readonly workflows = signal<readonly WorkflowView[]>([]);
  /** Selected agent id in the drawer. */
  readonly routingAgentId = signal('');
  /** Selected workflow id in the drawer. */
  readonly routingWorkflowId = signal('');
  /** True while a route/unroute request is in flight. */
  readonly routeBusy = signal(false);
  /** Success feedback for the last route action. */
  readonly routeStatus = signal<string | null>(null);
  /** Error feedback for the last route action. */
  readonly routeError = signal<string | null>(null);

  private lastRoutedSelectionId: string | null = null;

  readonly sources = computed<readonly BoardSourceDescriptor[]>(() => this.view()?.sources ?? []);

  readonly columns = computed(() => this.view()?.columns ?? []);

  readonly tasks = computed<readonly TaskView[]>(() => this.columns().flatMap((column) => column.tasks));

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
        title: this.columnTitle(column.id, column.title),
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
    this.route?.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const taskId = params.get('taskId');
      if (taskId) this.selectedId.set(taskId);
    });
    effect(() => {
      const projectId = this.projectId();
      this.load(projectId ?? undefined);
      this.loadRoutingCatalogs(projectId ?? undefined);
    });
    effect(() => {
      const task = this.selectedTask();
      if (this.selectedId() === this.lastRoutedSelectionId) return;
      this.lastRoutedSelectionId = this.selectedId();
      this.routingAgentId.set(task?.agentProfileId ?? '');
      this.routingWorkflowId.set(task?.workflowId ?? '');
      this.routeStatus.set(null);
      this.routeError.set(null);
    });
  }

  /**
   * @description Display title for a board column.
   * @summary Maps the P1 status/column id to the Stage-2 proposal label, falling
   * back to the server-provided title when no translation exists.
   * @param {string} id - column id from the board contract.
   * @param {string} fallback - server-provided title.
   * @return {string} the display label.
   * @method
   */
  columnTitle(id: string, fallback: string): string {
    const key = `harness.board.column.${id}`;
    const value = this.translate.instant(key);
    return typeof value === 'string' && value && value !== key ? value : fallback;
  }

  columnTitleFor(status: TaskStatus): string {
    const columnId = this.statusToColumn().get(status) ?? status;
    return this.columnTitle(columnId, columnId);
  }

  shortId(id: string): string {
    return id.length > 8 ? id.slice(0, 8) : id;
  }

  /** Two-letter avatar initials for an agent/workflow/assignee label. */
  initials(label: string): string {
    const words = label
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean);
    if (!words.length) return '–';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  /** Compact P-code used by the board cards, mirroring the mockups. */
  priorityCode(priority: TaskPriority): string {
    switch (priority) {
      case 'critical':
        return 'P0';
      case 'high':
        return 'P1';
      case 'medium':
        return 'P2';
      default:
        return 'P3';
    }
  }

  /** Child tasks of a card in the same board graph. */
  childTasks(task: TaskView): readonly TaskView[] {
    return this.tasks().filter((candidate) => candidate.parentId === task.id);
  }

  subtaskProgress(task: TaskView): SubtaskProgress | null {
    const children = this.childTasks(task);
    if (!children.length) return null;
    const done = children.filter((child) => child.status === 'done').length;
    return {
      done,
      total: children.length,
      percent: Math.round((done / children.length) * 100),
    };
  }

  cardMeta(task: TaskView): string {
    const updated = `${this.translate.instant('harness.board.card.updated')} ${this.relativeTime(task.updatedAt)}`;
    const children = this.childTasks(task).length;
    if (!children) return updated;
    return `${updated} · ${children} ${this.translate.instant('harness.board.card.subtasks')}`;
  }

  relativeTime(value: number): string {
    if (!Number.isFinite(value)) return '—';
    const delta = Math.max(0, Date.now() - value);
    const minutes = Math.floor(delta / 60000);
    if (minutes < 1) return this.translate.instant('harness.board.time.now');
    if (minutes < 60) return `${minutes}${this.translate.instant('harness.board.time.minutes')}`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}${this.translate.instant('harness.board.time.hours')}`;
    const days = Math.floor(hours / 24);
    return `${days}${this.translate.instant('harness.board.time.days')}`;
  }

  formatTime(value: number): string {
    try {
      return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '—';
    }
  }

  isRunning(task: TaskView): boolean {
    return task.status === 'in_progress' && Boolean(this.routeKind(task));
  }

  statusLabel(task: TaskView): string {
    if (task.status === 'in_progress') {
      return this.translate.instant(
        this.isRunning(task) ? 'harness.board.card.running' : 'harness.board.status.in_progress'
      );
    }
    return this.translate.instant('harness.board.status.' + task.status);
  }

  statusTone(task: TaskView): 'success' | 'brand' | 'danger' | 'violet' | 'neutral' {
    switch (task.status) {
      case 'done':
        return 'success';
      case 'in_progress':
        return 'brand';
      case 'blocked':
        return 'danger';
      case 'in_review':
        return 'violet';
      default:
        return 'neutral';
    }
  }

  statusGlyph(task: TaskView): string {
    if (task.status === 'done') return '✓';
    if (task.status === 'in_progress') return '▶';
    if (task.status === 'blocked') return '!';
    return '◌';
  }

  drawerChildren(): readonly TaskView[] {
    const task = this.selectedTask();
    return task ? this.childTasks(task) : [];
  }

  /** Cost rows rolled up for a single task. */
  private taskCost(task: TaskView): TaskCost | null {
    const rows = this.costRows().filter(
      (row) =>
        row.taskId === task.id ||
        (Boolean(task.sessionId) && row.sessionId === task.sessionId) ||
        (Boolean(task.runId) && row.runId === task.runId)
    );
    if (!rows.length) return null;
    return rows.reduce<TaskCost>(
      (acc, row) => ({
        input: acc.input + (row.inputTokens ?? 0),
        output: acc.output + (row.outputTokens ?? 0),
        total: acc.total + (row.totalCost ?? 0),
        currency: row.currency || acc.currency,
      }),
      { input: 0, output: 0, total: 0, currency: 'USD' }
    );
  }

  costForTask(task: TaskView): string {
    const cost = this.taskCost(task);
    if (!cost) return '';
    try {
      return new Intl.NumberFormat([], { style: 'currency', currency: cost.currency }).format(cost.total);
    } catch {
      return `${cost.total.toFixed(2)} ${cost.currency}`;
    }
  }

  tokenSummary(task: TaskView): string {
    const cost = this.taskCost(task);
    if (!cost) return '—';
    return `${this.compactTokens(cost.input)} / ${this.compactTokens(cost.output)}`;
  }

  private compactTokens(value: number): string {
    if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
    return String(value);
  }

  activityFor(task: TaskView): readonly BoardActivity[] {
    const entries: BoardActivity[] = [
      {
        at: task.createdAt,
        text: this.translate.instant('harness.board.activity.created'),
        tone: 'done',
      },
    ];
    if (task.agentProfileId || task.workflowId) {
      entries.push({
        at: task.updatedAt,
        text: `${this.translate.instant('harness.board.activity.routed')} ${this.routeLabel(task)}`,
        tone: 'run',
      });
    }
    entries.push({
      at: task.updatedAt,
      text: `${this.translate.instant('harness.board.activity.status')}: ${this.statusLabel(task)}`,
      tone: task.status === 'done' ? 'done' : 'run',
    });
    for (const child of this.childTasks(task)) {
      entries.push({
        at: child.updatedAt,
        text: `${child.title} — ${this.statusLabel(child)}`,
        tone: child.status === 'done' ? 'done' : 'run',
      });
    }
    return entries.sort((a, b) => a.at - b.at).slice(-6);
  }

  reload(): void {
    this.load(this.projectId() ?? undefined);
  }

  load(projectId?: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.loadCosts();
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

  private loadCosts(): void {
    if (typeof this.api.aiCostRows !== 'function') {
      this.costRows.set([]);
      return;
    }
    this.api
      .aiCostRows()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => this.costRows.set(rows ?? []),
        error: () => this.costRows.set([]),
      });
  }

  private loadRoutingCatalogs(projectId?: string): void {
    this.api
      .agents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (agents) => this.agentProfiles.set(agents ?? []),
        error: () => this.agentProfiles.set([]),
      });
    this.api
      .workflows(projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (workflows) => this.workflows.set(workflows ?? []),
        error: () => this.workflows.set([]),
      });
  }

  /**
   * @description Display label for a task's current assignee.
   * @summary Resolves the routed agent or workflow name, falling back to the
   * legacy free-text assignee and then to the "unassigned" label.
   * @param {TaskView} task - the task to describe.
   * @return {string} the display label.
   * @method
   */
  routeLabel(task: TaskView): string {
    if (task.agentProfileId) {
      const agent = this.agentProfiles().find((candidate) => candidate.id === task.agentProfileId);
      return agent?.name ?? task.agentProfileId;
    }
    if (task.workflowId) {
      const workflow = this.workflows().find((candidate) => candidate.id === task.workflowId);
      return workflow?.name ?? task.workflowId;
    }
    return task.assignee || this.translate.instant('harness.board.drawer.unassigned');
  }

  /** Route kind shown as a chip in the drawer, or `null` when unassigned. */
  routeKind(task: TaskView): 'agent' | 'workflow' | 'chat' | null {
    if (task.agentProfileId) return 'agent';
    if (task.workflowId) return 'workflow';
    if (task.sessionId) return 'chat';
    return null;
  }

  onAgentPick(event: Event): void {
    this.routingAgentId.set((event.target as HTMLSelectElement).value);
  }

  onWorkflowPick(event: Event): void {
    this.routingWorkflowId.set((event.target as HTMLSelectElement).value);
  }

  /** Route the task to the selected agent and start (or reuse) its run. */
  routeWithAgent(task: TaskView): void {
    const agentProfileId = this.routingAgentId();
    if (this.routeBusy() || !agentProfileId) return;
    this.routeBusy.set(true);
    this.routeStatus.set(null);
    this.routeError.set(null);
    this.api
      .routeTask(task.id, { target: 'agent', agentProfileId })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.routeBusy.set(false);
          this.routeStatus.set(
            this.translate.instant('harness.board.route.agentDone', {
              name: this.routeLabel(result.route),
              status: result.runStatus ?? result.status,
            })
          );
          this.reload();
        },
        error: (error: unknown) => {
          this.routeBusy.set(false);
          this.routeError.set(harnessErrorMessage(error));
        },
      });
  }

  /** Route the task to the selected workflow and start (or reuse) its run. */
  routeWithWorkflow(task: TaskView): void {
    const workflowId = this.routingWorkflowId();
    if (this.routeBusy() || !workflowId) return;
    this.routeBusy.set(true);
    this.routeStatus.set(null);
    this.routeError.set(null);
    this.api
      .routeTask(task.id, { target: 'workflow', workflowId })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.routeBusy.set(false);
          this.routeStatus.set(
            this.translate.instant('harness.board.route.workflowDone', {
              name: this.routeLabel(result.route),
              status: result.runStatus ?? result.status,
            })
          );
          this.reload();
        },
        error: (error: unknown) => {
          this.routeBusy.set(false);
          this.routeError.set(harnessErrorMessage(error));
        },
      });
  }

  /**
   * @description Open (or create) the conversation linked to a task.
   * @summary Routes the task to the `chat` target, then navigates to the created
   * or reused session so the page shows the task-context-seeded conversation.
   * @param {TaskView} task - the task to discuss.
   * @return {void}
   * @method
   */
  chatAboutTask(task: TaskView): void {
    if (this.routeBusy()) return;
    this.routeBusy.set(true);
    this.routeStatus.set(null);
    this.routeError.set(null);
    this.api
      .routeTask(task.id, { target: 'chat', title: `Task: ${task.title}` })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.routeBusy.set(false);
          if (!result.sessionId) {
            this.routeError.set(this.translate.instant('harness.board.route.noSession'));
            return;
          }
          this.routeStatus.set(this.translate.instant('harness.board.route.chatDone'));
          void this.router.navigate(['/chat', result.sessionId]);
        },
        error: (error: unknown) => {
          this.routeBusy.set(false);
          this.routeError.set(harnessErrorMessage(error));
        },
      });
  }

  /** Navigate to the conversation already linked to a task. */
  openSession(task: TaskView): void {
    if (!task.sessionId) return;
    void this.router.navigate(['/chat', task.sessionId]);
  }

  /** Clear every routing link on a task without cancelling the run/session. */
  clearRoute(task: TaskView): void {
    if (this.routeBusy()) return;
    this.routeBusy.set(true);
    this.routeStatus.set(null);
    this.routeError.set(null);
    this.api
      .unrouteTask(task.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.routeBusy.set(false);
          this.routingAgentId.set('');
          this.routingWorkflowId.set('');
          this.routeStatus.set(this.translate.instant('harness.board.route.cleared'));
          this.reload();
        },
        error: (error: unknown) => {
          this.routeBusy.set(false);
          this.routeError.set(harnessErrorMessage(error));
        },
      });
  }

  newTask(): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.actionError.set(null);
    this.api
      .createTask({
        title: this.translate.instant('harness.board.toolbar.newTask'),
        status: 'backlog',
        projectId: this.projectId() ?? undefined,
      })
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

  /**
   * @description Trigger source intake for the board page's active project.
   * @summary Calls {@link HarnessUiApi.boardIntake} with the current
   * `projectId()` (or `undefined` when the page is not project-scoped), then
   * reloads the board on success. Guards concurrent actions via `busy()` and
   * surfaces failures through `actionError`.
   * @param {string} sourceId - identifier of the board source to import from.
   * @return {void}
   * @method
   */
  intake(sourceId: string): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.actionError.set(null);
    this.api
      .boardIntake(sourceId, this.projectId() ?? undefined)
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
    this.actionError.set(this.translate.instant('harness.board.moveRejected', { reason: event.reason }));
    this.reload();
  }
}
