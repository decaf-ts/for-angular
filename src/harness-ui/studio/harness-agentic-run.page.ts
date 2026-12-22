import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import type {
  AgentProfileView,
  AgenticRunBudget,
  AgenticRunEventFrame,
  AgenticRunStatus,
  AgenticRunUsage,
  AgenticRunView,
  AgenticSessionMeta,
} from '../api/types';
import {
  buildDelegationTree,
  entryFromFrame,
  entryFromSessionEvent,
  flattenDelegations,
  type AgenticTranscriptEntry,
} from './harness-agentic-model';
import { readAgenticSseStream, type AgenticSseFrame } from './harness-agentic-sse';

type StreamState = 'idle' | 'connecting' | 'live' | 'closed' | 'error';

const ZERO_USAGE: AgenticRunUsage = {
  inputTokens: 0,
  outputTokens: 0,
  totalTokens: 0,
};

/**
 * @description Studio agentic "Team run" surface (`ngx-decaf-harness-agentic-run`).
 * @summary Lets the user choose an orchestrator agent, send a request, and watch
 * the run streamed from the P9-B SSE contract: the main-agent transcript, a
 * parent→child delegation tree, each child's conversation, run status/usage,
 * cancel, and explicit error states. It is contributed by the
 * `harness-studio-agents` plugin, so disabling that plugin removes the route.
 *
 * The `data-testid` selectors (`studio-agentic-page`, `agentic-orchestrator`,
 * `agentic-request`, `agentic-run`, `agentic-stop`, `agentic-status`,
 * `agentic-error`, `agentic-delegation-tree`, `agentic-delegation`,
 * `agentic-transcript`, `agentic-conversation`) are the P9-E e2e contract.
 *
 * @class HarnessAgenticRunPage
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-agentic-run',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, DcfTranslatePipe],
  host: { class: 'harness-agentic' },
  template: `
    <section class="harness-agentic" data-testid="studio-agentic-page" [attr.aria-busy]="busy()">
      <header class="harness-agentic__header">
        <div class="harness-agentic__heading">
          <h1 class="harness-agentic__title">
            {{ 'harness.studio.agentic.title' | translate }}
          </h1>
          <p class="harness-agentic__subtitle">
            {{ 'harness.studio.agentic.subtitle' | translate }}
          </p>
          @if (hierarchyName()) {
            <p class="harness-agentic__subtitle" data-testid="agentic-hierarchy">
              {{ 'harness.studio.agentic.hierarchy' | translate }}:
              <strong>{{ hierarchyName() }}</strong>
            </p>
          }
        </div>
        <a class="harness-agentic__link" routerLink="/studio/agents" data-testid="agentic-back-to-agents">
          {{ 'harness.studio.agentic.back' | translate }}
        </a>
      </header>

      <form class="harness-agentic__controls" (submit)="$event.preventDefault(); start()">
        <label class="harness-agentic__field">
          <span class="harness-agentic__label">
            {{ 'harness.studio.agentic.field.orchestrator' | translate }}
          </span>
          <select
            class="harness-agentic__input"
            name="orchestrator"
            data-testid="agentic-orchestrator"
            [ngModel]="orchestratorId()"
            (ngModelChange)="orchestratorId.set($event)"
            [disabled]="isRunning()"
          >
            <option value="" disabled>
              {{ 'harness.studio.agentic.field.orchestratorPlaceholder' | translate }}
            </option>
            @for (agent of agents(); track agent.id) {
              <option [value]="agent.id">{{ agent.name }}</option>
            }
          </select>
        </label>

        <label class="harness-agentic__field harness-agentic__field--request">
          <span class="harness-agentic__label">
            {{ 'harness.studio.agentic.field.request' | translate }}
          </span>
          <textarea
            class="harness-agentic__input harness-agentic__textarea"
            name="request"
            rows="3"
            data-testid="agentic-request"
            [ngModel]="request()"
            (ngModelChange)="request.set($event)"
            [placeholder]="'harness.studio.agentic.placeholder.request' | translate"
            [disabled]="isRunning()"
          ></textarea>
        </label>

        <div class="harness-agentic__actions">
          <button
            type="submit"
            class="harness-agentic__button harness-agentic__button--primary"
            data-testid="agentic-run"
            [disabled]="!canRun()"
          >
            {{ 'harness.studio.agentic.action.run' | translate }}
          </button>
          <button
            type="button"
            class="harness-agentic__button"
            data-testid="agentic-stop"
            [disabled]="!isRunning() || canceling()"
            (click)="stop()"
          >
            {{ 'harness.studio.agentic.action.stop' | translate }}
          </button>
        </div>
      </form>

      @if (!agents().length && !loadingAgents()) {
        <p class="harness-agentic__hint" role="status" data-testid="agentic-no-agents">
          {{ 'harness.studio.agentic.noAgents' | translate }}
        </p>
      }

      @if (displayError(); as error) {
        <p class="harness-agentic__alert" role="alert" data-testid="agentic-error">
          <strong>{{ 'harness.studio.agentic.error.title' | translate }}</strong>
          <span> — {{ error }}</span>
        </p>
      }
      @if (warning(); as warning) {
        <p class="harness-agentic__warning" role="status" data-testid="agentic-warning">
          {{ warning }}
        </p>
      }

      <div class="harness-agentic__statusbar">
        <span class="harness-agentic__chip" [attr.data-status]="status()" data-testid="agentic-status" role="status">
          {{ statusKey() | translate }}
        </span>
        <span class="harness-agentic__stream" data-testid="agentic-stream-state">
          {{ streamKey() | translate }}
        </span>
        @if (run(); as activeRun) {
          <span class="harness-agentic__usage" data-testid="agentic-usage">
            {{ 'harness.studio.agentic.usage.label' | translate }}: {{ activeRun.usage.inputTokens }}
            {{ 'harness.studio.agentic.usage.input' | translate }} · {{ activeRun.usage.outputTokens }}
            {{ 'harness.studio.agentic.usage.output' | translate }}
          </span>
        }
        @if (run()?.budgetExceeded) {
          <span class="harness-agentic__warning-inline" data-testid="agentic-budget-exceeded">
            {{ 'harness.studio.agentic.budget.exceeded' | translate }}
          </span>
        }
      </div>

      <div class="harness-agentic__body">
        <nav
          class="harness-agentic__panel harness-agentic__tree-panel"
          [attr.aria-label]="'harness.studio.agentic.tree.title' | translate"
          data-testid="agentic-delegation-tree"
        >
          <h2 class="harness-agentic__panel-title">
            {{ 'harness.studio.agentic.tree.title' | translate }}
          </h2>
          @if (delegationRows().length) {
            <ul class="harness-agentic__tree" role="tree">
              @for (row of delegationRows(); track row.sessionId) {
                <li
                  class="harness-agentic__tree-item"
                  role="treeitem"
                  [attr.aria-level]="row.level + 1"
                  [attr.aria-selected]="row.sessionId === selectedSessionId()"
                  [attr.data-depth]="row.depth"
                  [attr.data-agent-id]="row.agentId"
                  [attr.data-session-id]="row.sessionId"
                >
                  <button
                    type="button"
                    class="harness-agentic__node"
                    [class.harness-agentic__node--active]="row.sessionId === selectedSessionId()"
                    [style.padding-inline-start]="8 + row.level * 16 + 'px'"
                    data-testid="agentic-delegation"
                    [attr.data-depth]="row.depth"
                    [attr.data-agent-id]="row.agentId"
                    [attr.data-session-id]="row.sessionId"
                    (click)="selectSession(row.sessionId)"
                  >
                    <span class="harness-agentic__node-glyph" aria-hidden="true">
                      {{ row.level === 0 ? '◆' : '↳' }}
                    </span>
                    <span class="harness-agentic__node-label">{{ row.label }}</span>
                    <span class="harness-agentic__node-meta">
                      {{ row.agentId }} · {{ 'harness.studio.agentic.tree.depth' | translate }} {{ row.depth }}
                    </span>
                    @if (childStatus()[row.sessionId]; as state) {
                      <span
                        class="harness-agentic__node-state"
                        [attr.data-status]="state"
                        [attr.data-testid]="'agentic-delegation-state-' + row.sessionId"
                        >{{ state }}</span
                      >
                    }
                  </button>
                </li>
              }
            </ul>
          } @else {
            <p class="harness-agentic__empty" role="status" data-testid="agentic-idle">
              {{ 'harness.studio.agentic.tree.empty' | translate }}
            </p>
          }
        </nav>

        <section
          class="harness-agentic__panel harness-agentic__conversation"
          [attr.aria-label]="'harness.studio.agentic.conversation.title' | translate"
          data-testid="agentic-conversation"
        >
          <header class="harness-agentic__conversation-head">
            <h2 class="harness-agentic__panel-title">
              {{ 'harness.studio.agentic.conversation.title' | translate }}
            </h2>
            @if (selectedSession(); as selected) {
              <span class="harness-agentic__conversation-meta" data-testid="agentic-conversation-meta">
                {{ selected.label }} · {{ selected.agentId }} · {{ 'harness.studio.agentic.tree.depth' | translate }}
                {{ selected.depth }}
              </span>
            }
          </header>

          <div
            #transcriptEl
            class="harness-agentic__transcript"
            data-testid="agentic-transcript"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
          >
            @if (loadingConversation()) {
              <p class="harness-agentic__empty" role="status">
                {{ 'harness.studio.agentic.conversation.loading' | translate }}
              </p>
            } @else if (!transcript().length) {
              <p class="harness-agentic__empty" role="status" data-testid="agentic-transcript-empty">
                {{ 'harness.studio.agentic.conversation.empty' | translate }}
              </p>
            }
            @for (entry of transcript(); track entry.id) {
              @switch (entry.kind) {
                @case ('message') {
                  <article class="harness-agentic__message" [attr.data-role]="entry.role" data-testid="agentic-message">
                    <span class="harness-agentic__role">{{ roleKey(entry) | translate }}</span>
                    <p class="harness-agentic__text">{{ entry.text }}</p>
                  </article>
                }
                @case ('tool-call') {
                  <div class="harness-agentic__tool" data-testid="agentic-tool-call">
                    <span class="harness-agentic__role">
                      {{ 'harness.studio.agentic.tool.call' | translate }} · {{ entry.name }}
                    </span>
                    @if (entry.text) {
                      <pre class="harness-agentic__pre">{{ entry.text }}</pre>
                    }
                  </div>
                }
                @case ('tool-result') {
                  <div class="harness-agentic__tool harness-agentic__tool--result" data-testid="agentic-tool-result">
                    <span class="harness-agentic__role">
                      {{ 'harness.studio.agentic.tool.result' | translate }} · {{ entry.name }}
                    </span>
                    @if (entry.text) {
                      <pre class="harness-agentic__pre">{{ entry.text }}</pre>
                    }
                  </div>
                }
                @case ('delegation') {
                  <p class="harness-agentic__marker" data-testid="agentic-delegation-marker">
                    {{ 'harness.studio.agentic.delegation.marker' | translate }} {{ entry.text }}
                  </p>
                }
                @case ('status') {
                  <p class="harness-agentic__marker harness-agentic__marker--status" data-testid="agentic-child-status">
                    {{ 'harness.studio.agentic.child.status' | translate }}: {{ entry.text }}
                  </p>
                }
              }
            }
          </div>
        </section>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .harness-agentic {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        padding: 1rem;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-agentic__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.75rem;
        flex-wrap: wrap;
      }
      .harness-agentic__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 650;
      }
      .harness-agentic__subtitle {
        margin: 0.125rem 0 0;
        font-size: 0.8125rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agentic__link {
        font-size: 0.8125rem;
        color: var(--dcf-alias-brand-primary, #2563eb);
        text-decoration: none;
      }
      .harness-agentic__link:hover,
      .harness-agentic__link:focus-visible {
        text-decoration: underline;
      }
      .harness-agentic__controls {
        display: grid;
        grid-template-columns: minmax(12rem, 16rem) minmax(0, 1fr) auto;
        gap: 0.5rem;
        align-items: end;
      }
      .harness-agentic__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        min-width: 0;
      }
      .harness-agentic__label {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agentic__input {
        padding: 0.375rem 0.5rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-agentic__input:focus {
        border-color: var(--dcf-color-primary);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--dcf-color-primary) 20%, transparent);
        outline: 2px solid transparent;
      }
      :host-context(.dcf-palette-dark) .harness-agentic__input:focus {
        border-color: color-mix(in oklch, var(--dcf-color-primary) 50%, white);
      }
      .harness-agentic__input:disabled {
        opacity: 0.65;
      }
      .harness-agentic__textarea {
        resize: vertical;
        min-height: 2.5rem;
      }
      .harness-agentic__actions {
        display: flex;
        gap: 0.375rem;
      }
      .harness-agentic__button {
        padding: 0.375rem 0.75rem;
        cursor: pointer;
        font: inherit;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
      }
      .harness-agentic__button:disabled {
        cursor: not-allowed;
        opacity: 0.55;
      }
      .harness-agentic__button--primary {
        background: var(--dcf-alias-brand-primary, #2563eb);
        border-color: transparent;
        color: var(--dcf-alias-text-inverse, #fff);
      }
      .harness-agentic__hint {
        margin: 0;
        font-size: 0.8125rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agentic__alert {
        margin: 0;
        padding: 0.5rem 0.625rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        background: color-mix(in srgb, var(--dcf-alias-state-danger, #b91c1c) 12%, transparent);
        color: var(--dcf-alias-state-danger, #b91c1c);
        font-size: 0.8125rem;
      }
      .harness-agentic__warning {
        margin: 0;
        font-size: 0.8125rem;
        color: var(--dcf-alias-state-warning, #b45309);
      }
      .harness-agentic__warning-inline {
        color: var(--dcf-alias-state-warning, #b45309);
        font-weight: 600;
      }
      .harness-agentic__statusbar {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        flex-wrap: wrap;
        font-size: 0.75rem;
      }
      .harness-agentic__chip {
        padding: 0.125rem 0.5rem;
        border-radius: 999px;
        font-weight: 600;
        background: var(--dcf-alias-surface-muted, color-mix(in srgb, CanvasText 6%, Canvas));
      }
      .harness-agentic__chip[data-status='running'] {
        color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-agentic__chip[data-status='done'] {
        color: var(--dcf-alias-state-success, #15803d);
      }
      .harness-agentic__chip[data-status='error'] {
        color: var(--dcf-alias-state-danger, #b91c1c);
      }
      .harness-agentic__chip[data-status='cancelled'],
      .harness-agentic__chip[data-status='interrupted'] {
        color: var(--dcf-alias-state-warning, #b45309);
      }
      .harness-agentic__stream,
      .harness-agentic__usage {
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agentic__body {
        display: grid;
        grid-template-columns: minmax(14rem, 18rem) minmax(0, 1fr);
        gap: 0.75rem;
        align-items: start;
      }
      .harness-agentic__panel {
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.75rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        padding: 0.625rem;
        min-width: 0;
      }
      .harness-agentic__panel-title {
        margin: 0 0 0.375rem;
        font-size: 0.9375rem;
        font-weight: 650;
      }
      .harness-agentic__tree {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .harness-agentic__tree-item {
        margin: 0;
      }
      .harness-agentic__node {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.125rem;
        width: 100%;
        padding: 0.375rem 0.5rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid transparent;
        background: none;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .harness-agentic__node:hover,
      .harness-agentic__node:focus-visible {
        background: var(--dcf-alias-surface-muted, color-mix(in srgb, CanvasText 6%, Canvas));
      }
      .harness-agentic__node--active {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-agentic__node-glyph {
        color: var(--dcf-alias-text-tertiary, #9ca3af);
        margin-inline-end: 0.25rem;
      }
      .harness-agentic__node-label {
        font-weight: 600;
        font-size: 0.8125rem;
      }
      .harness-agentic__node-meta {
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agentic__node-state {
        font-size: 0.6875rem;
        font-weight: 600;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agentic__node-state[data-status='done'] {
        color: var(--dcf-alias-state-success, #15803d);
      }
      .harness-agentic__node-state[data-status='error'] {
        color: var(--dcf-alias-state-danger, #b91c1c);
      }
      .harness-agentic__empty {
        margin: 0;
        font-size: 0.8125rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agentic__conversation-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .harness-agentic__conversation-meta {
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agentic__transcript {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin-top: 0.375rem;
        max-height: 32rem;
        overflow-y: auto;
      }
      .harness-agentic__message {
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        padding: 0.375rem 0.5rem;
        background: var(--dcf-alias-surface-muted, color-mix(in srgb, CanvasText 5%, Canvas));
      }
      .harness-agentic__message[data-role='user'] {
        border-inline-start: 3px solid var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-agentic__message[data-role='assistant'] {
        border-inline-start: 3px solid var(--dcf-alias-state-success, #15803d);
      }
      .harness-agentic__message[data-role='system'] {
        border-inline-start: 3px solid var(--dcf-alias-text-tertiary, #9ca3af);
      }
      .harness-agentic__role {
        font-size: 0.6875rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agentic__text {
        margin: 0.125rem 0 0;
        font-size: 0.8125rem;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .harness-agentic__tool {
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        padding: 0.375rem 0.5rem;
        border: 1px dashed var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 18%, transparent));
      }
      .harness-agentic__tool--result {
        border-style: solid;
      }
      .harness-agentic__pre {
        margin: 0.25rem 0 0;
        padding: 0.375rem;
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        background: var(--dcf-alias-surface-muted, color-mix(in srgb, CanvasText 6%, Canvas));
        white-space: pre-wrap;
        word-break: break-word;
        font-size: 0.75rem;
        max-height: 12rem;
        overflow-y: auto;
      }
      .harness-agentic__marker {
        margin: 0;
        font-size: 0.75rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
        font-style: italic;
      }
      @media (max-width: 960px) {
        .harness-agentic__controls {
          grid-template-columns: 1fr;
        }
        .harness-agentic__body {
          grid-template-columns: 1fr;
        }
      }
      @media (prefers-reduced-motion: no-preference) {
        .harness-agentic__node {
          transition:
            background-color 120ms ease,
            border-color 120ms ease;
        }
      }
    `,
  ],
})
export class HarnessAgenticRunPage implements OnInit, OnDestroy {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly transcriptEl = viewChild<ElementRef<HTMLElement>>('transcriptEl');
  private abortController: AbortController | undefined;

  /** Optional run id bound from `/studio/team-run/:runId` for deep links. */
  readonly runId = input<string | undefined>(undefined);

  /** Optional session id (query `?session=`) to open a specific conversation. */
  readonly session = input<string | undefined>(undefined);

  /**
   * Optional hierarchy id bound from `?hierarchy=` when launched from the
   * Studio hierarchy builder. When present the run resolves its children and
   * per-node instructions from that persisted tree, and the orchestrator is
   * preselected to the hierarchy root.
   */
  readonly hierarchy = input<string | undefined>(undefined);

  /** Display name of the hierarchy bound through the `?hierarchy=` query. */
  readonly hierarchyName = signal<string | undefined>(undefined);

  readonly agents = signal<AgentProfileView[]>([]);
  readonly orchestratorId = signal('');
  readonly request = signal('');
  readonly run = signal<AgenticRunView | undefined>(undefined);
  readonly selectedSessionId = signal<string | undefined>(undefined);
  readonly conversations = signal<Record<string, AgenticTranscriptEntry[]>>({});
  readonly childStatus = signal<Record<string, string>>({});
  readonly loadingAgents = signal(false);
  readonly starting = signal(false);
  readonly canceling = signal(false);
  readonly loadingConversation = signal(false);
  readonly error = signal<string | undefined>(undefined);
  readonly warning = signal<string | undefined>(undefined);
  readonly streamState = signal<StreamState>('idle');

  readonly status = computed<AgenticRunStatus | 'idle'>(() => this.run()?.status ?? 'idle');
  readonly isRunning = computed(() => this.status() === 'running');
  readonly busy = computed(() => this.loadingAgents() || this.starting() || this.isRunning());
  readonly usage = computed(() => this.run()?.usage ?? ZERO_USAGE);
  readonly displayError = computed(() => this.error() ?? this.run()?.error ?? undefined);
  readonly canRun = computed(
    () => this.orchestratorId().length > 0 && this.request().trim().length > 0 && !this.isRunning() && !this.starting()
  );
  readonly delegationRows = computed(() => flattenDelegations(buildDelegationTree(this.run()?.sessions ?? [])));
  readonly selectedSession = computed(() => {
    const id = this.selectedSessionId();
    return this.run()?.sessions.find((session) => session.sessionId === id);
  });
  readonly transcript = computed(() => this.conversations()[this.selectedSessionId() ?? ''] ?? []);
  readonly statusKey = computed(() => `harness.studio.agentic.status.${this.status()}`);
  readonly streamKey = computed(() => `harness.studio.agentic.stream.${this.streamState()}`);

  constructor() {
    effect(() => {
      const count = this.transcript().length;
      if (count === 0) return;
      const element = this.transcriptEl()?.nativeElement;
      if (!element) return;
      queueMicrotask(() => {
        element.scrollTop = element.scrollHeight;
      });
    });
  }

  ngOnInit(): void {
    this.loadAgents();
    const hierarchyId = this.hierarchy();
    if (hierarchyId) this.loadHierarchyContext(hierarchyId);
    const runId = this.runId();
    if (runId) this.openRun(runId);
  }

  private loadHierarchyContext(hierarchyId: string): void {
    this.api
      .hierarchy(hierarchyId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (hierarchy) => {
          this.hierarchyName.set(hierarchy.name);
          this.orchestratorId.set(hierarchy.rootAgentId);
        },
        error: () => this.hierarchyName.set(undefined),
      });
  }

  private openRun(runId: string): void {
    this.streamState.set('connecting');
    this.api
      .agenticRun(runId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (view) => {
          this.ingestRun(view);
          const target = this.session() ?? view.rootSessionId;
          this.selectedSessionId.set(target);
          this.loadConversation(target);
          this.beginStream(view.runId);
        },
        error: (error: unknown) => {
          this.streamState.set('error');
          this.error.set(harnessErrorMessage(error));
        },
      });
  }

  ngOnDestroy(): void {
    this.abort();
  }

  private loadAgents(): void {
    this.loadingAgents.set(true);
    this.api
      .agents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (agents) => {
          this.agents.set(agents);
          this.loadingAgents.set(false);
          if (!this.orchestratorId() && agents.length) {
            this.orchestratorId.set(agents[0].id);
          }
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loadingAgents.set(false);
        },
      });
  }

  roleKey(entry: AgenticTranscriptEntry): string {
    return `harness.studio.agentic.role.${entry.role ?? 'assistant'}`;
  }

  start(): void {
    if (!this.canRun()) return;
    const rootAgentId = this.orchestratorId();
    const prompt = this.request().trim();
    this.error.set(undefined);
    this.warning.set(undefined);
    this.run.set(undefined);
    this.conversations.set({});
    this.childStatus.set({});
    this.selectedSessionId.set(undefined);
    this.streamState.set('connecting');
    this.starting.set(true);
    const hierarchyId = this.hierarchy();
    this.api
      .startAgenticRun({
        rootAgentId,
        prompt,
        ...(hierarchyId ? { hierarchyId } : {}),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (view) => {
          this.starting.set(false);
          this.ingestRun(view);
          this.selectedSessionId.set(view.rootSessionId);
          this.beginStream(view.runId);
        },
        error: (error: unknown) => {
          this.starting.set(false);
          this.streamState.set('error');
          this.error.set(harnessErrorMessage(error));
        },
      });
  }

  stop(): void {
    const run = this.run();
    if (!run || run.status !== 'running' || this.canceling()) return;
    this.canceling.set(true);
    this.api
      .cancelAgenticRun(run.runId, 'cancelled from the Studio team-run surface')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.canceling.set(false);
          this.run.update((current) => (current ? { ...current, status: 'cancelled' } : current));
        },
        error: (error: unknown) => {
          this.canceling.set(false);
          this.error.set(harnessErrorMessage(error));
        },
      });
  }

  selectSession(sessionId: string): void {
    if (!sessionId) return;
    this.selectedSessionId.set(sessionId);
    if ((this.conversations()[sessionId] ?? []).length === 0) {
      this.loadConversation(sessionId);
    }
  }

  private ingestRun(view: AgenticRunView): void {
    this.run.set(view);
    if (!this.selectedSessionId()) {
      this.selectedSessionId.set(view.rootSessionId);
    }
    if (view.error) this.error.set(view.error);
    if (view.status !== 'running') {
      this.streamState.set('closed');
      this.loadConversation(view.rootSessionId);
    }
  }

  private beginStream(runId: string): void {
    this.abort();
    const controller = new AbortController();
    this.abortController = controller;
    void readAgenticSseStream(this.api.agenticRunStreamUrl(runId), {
      signal: controller.signal,
      onOpen: () => this.streamState.set('live'),
      onFrame: (frame) => this.applyFrame(frame),
      onError: (error: unknown) => {
        this.streamState.set('error');
        this.error.set(harnessErrorMessage(error));
      },
      onClose: () => {
        const state = this.streamState();
        if (state === 'live' || state === 'connecting') {
          this.streamState.set('closed');
        }
        this.reconcile(runId);
      },
    });
  }

  private abort(): void {
    this.abortController?.abort();
    this.abortController = undefined;
  }

  private applyFrame(sse: AgenticSseFrame): void {
    this.streamState.set('live');
    const data = sse.data;
    const type = typeof data['type'] === 'string' ? data['type'] : sse.event;
    if (!type) return;
    const frame = this.toFrame(type, data);
    switch (type) {
      case 'agentic/state': {
        const view = this.toRunView(frame.payload);
        if (view) this.ingestRun(view);
        return;
      }
      case 'agentic/run-start': {
        this.run.update((current) => (current ? { ...current, status: 'running' } : current));
        return;
      }
      case 'agentic/delegate': {
        this.mergeChild(frame);
        this.appendFrameEntry(frame);
        return;
      }
      case 'agentic/child-end': {
        const childSessionId = this.stringValue(frame.payload['childSessionId']);
        const status = this.stringValue(frame.payload['status']) ?? 'done';
        if (childSessionId) this.markChild(childSessionId, status);
        this.appendFrameEntry(frame);
        return;
      }
      case 'agentic/run-end': {
        this.completeRun(frame.payload);
        this.appendFrameEntry(frame);
        this.abort();
        return;
      }
      case 'agentic/cancel': {
        this.run.update((current) => (current ? { ...current, status: 'cancelled' } : current));
        return;
      }
      case 'agentic/error': {
        const message =
          this.stringValue(frame.payload['message']) ??
          this.stringValue(frame.payload['error']) ??
          'Agentic run failed';
        this.error.set(message);
        this.streamState.set('error');
        return;
      }
      case 'agentic/warning': {
        const message = this.stringValue(frame.payload['message']);
        if (message) this.warning.set(message);
        return;
      }
      case 'agentic/session': {
        this.mergeSessionFrame(frame);
        return;
      }
      default: {
        this.appendFrameEntry(frame);
      }
    }
  }

  private toFrame(type: string, data: Record<string, unknown>): AgenticRunEventFrame {
    const payload =
      data['payload'] && typeof data['payload'] === 'object' && !Array.isArray(data['payload'])
        ? (data['payload'] as Record<string, unknown>)
        : data;
    return {
      runId: this.stringValue(data['runId']) ?? this.run()?.runId ?? '',
      sessionId: this.stringValue(data['sessionId']) ?? '',
      parentSessionId: this.stringValue(data['parentSessionId']) ?? null,
      agentId: this.stringValue(data['agentId']) ?? '',
      label: this.stringValue(data['label']) ?? this.stringValue(data['sessionId']) ?? '',
      depth: this.numberValue(data['depth']) ?? 0,
      type,
      payload,
      seq: this.numberValue(data['seq']),
      ts: this.numberValue(data['ts']) ?? Date.now(),
    };
  }

  private appendFrameEntry(frame: AgenticRunEventFrame): void {
    if (!frame.sessionId) return;
    const entry = entryFromFrame(frame);
    if (entry) this.appendEntry(frame.sessionId, entry);
  }

  private appendEntry(sessionId: string, entry: AgenticTranscriptEntry): void {
    this.conversations.update((conversations) => {
      const existing = conversations[sessionId] ?? [];
      if (existing.some((candidate) => candidate.id === entry.id)) {
        return conversations;
      }
      return { ...conversations, [sessionId]: [...existing, entry] };
    });
  }

  private mergeChild(frame: AgenticRunEventFrame): void {
    const childSessionId = this.stringValue(frame.payload['childSessionId']) ?? frame.sessionId;
    if (!childSessionId) return;
    const child: AgenticSessionMeta = {
      sessionId: childSessionId,
      parentSessionId: this.stringValue(frame.payload['parentSessionId']) ?? frame.sessionId,
      agentId: this.stringValue(frame.payload['agentId']) ?? frame.agentId,
      label: this.stringValue(frame.payload['label']) ?? childSessionId,
      depth: this.numberValue(frame.payload['depth']) ?? frame.depth + 1,
    };
    this.run.update((current) =>
      current
        ? {
            ...current,
            sessions: [...current.sessions.filter((session) => session.sessionId !== child.sessionId), child].sort(
              (a, b) => a.depth - b.depth
            ),
          }
        : current
    );
    this.markChild(child.sessionId, 'running');
  }

  private mergeSessionFrame(frame: AgenticRunEventFrame): void {
    const sessionId = this.stringValue(frame.payload['sessionId']) ?? frame.sessionId;
    if (!sessionId) return;
    this.run.update((current) =>
      current
        ? {
            ...current,
            sessions: current.sessions.some((session) => session.sessionId === sessionId)
              ? current.sessions
              : [
                  ...current.sessions,
                  {
                    sessionId,
                    parentSessionId: this.stringValue(frame.payload['parentSessionId']) ?? null,
                    agentId: this.stringValue(frame.payload['agentId']) ?? frame.agentId,
                    label: this.stringValue(frame.payload['label']) ?? sessionId,
                    depth: this.numberValue(frame.payload['depth']) ?? frame.depth,
                  },
                ],
          }
        : current
    );
  }

  private markChild(sessionId: string, status: string): void {
    this.childStatus.update((map) => ({ ...map, [sessionId]: status }));
  }

  private completeRun(payload: Record<string, unknown>): void {
    this.run.update((current) => {
      if (!current) return current;
      const sessions = Array.isArray(payload['sessions'])
        ? (payload['sessions'] as AgenticSessionMeta[])
        : current.sessions;
      return {
        ...current,
        status: (this.stringValue(payload['status']) as AgenticRunStatus) ?? 'done',
        usage: (payload['usage'] as AgenticRunUsage | undefined) ?? current.usage,
        sessions,
        budgetExceeded:
          typeof payload['budgetExceeded'] === 'boolean' ? payload['budgetExceeded'] : current.budgetExceeded,
        error: this.stringValue(payload['error']) ?? current.error,
        updatedAt: this.numberValue(payload['finishedAt']) ?? Date.now(),
      };
    });
    this.streamState.set('closed');
  }

  private toRunView(payload: Record<string, unknown>): AgenticRunView | undefined {
    const runId = this.stringValue(payload['runId']);
    if (!runId) return undefined;
    const sessions = Array.isArray(payload['sessions']) ? (payload['sessions'] as AgenticSessionMeta[]) : [];
    return {
      runId,
      rootSessionId: this.stringValue(payload['rootSessionId']) ?? '',
      rootAgentId: this.stringValue(payload['rootAgentId']) ?? '',
      status: (this.stringValue(payload['status']) as AgenticRunStatus) ?? 'running',
      hierarchyId: this.stringValue(payload['hierarchyId']),
      usage: (payload['usage'] as AgenticRunUsage | undefined) ?? ZERO_USAGE,
      budget: payload['budget'] as AgenticRunBudget,
      sessions,
      budgetExceeded: Boolean(payload['budgetExceeded']),
      createdAt: this.numberValue(payload['createdAt']) ?? Date.now(),
      updatedAt: this.numberValue(payload['updatedAt']) ?? Date.now(),
      error: this.stringValue(payload['error']),
    };
  }

  private reconcile(runId: string): void {
    if (!runId) return;
    this.api
      .agenticRun(runId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (view) => this.ingestRun(view),
        error: () => {
          // The stream already surfaced any transport failure; a reconcile
          // miss must not replace a terminal status with an error.
        },
      });
  }

  private loadConversation(sessionId: string): void {
    this.loadingConversation.set(true);
    this.api
      .sessionEvents(sessionId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (events) => {
          this.loadingConversation.set(false);
          for (const event of events) {
            const entry = entryFromSessionEvent(event);
            if (entry) this.appendEntry(sessionId, entry);
          }
        },
        error: () => this.loadingConversation.set(false),
      });
  }

  private stringValue(value: unknown): string | undefined {
    return typeof value === 'string' && value.length > 0 ? value : undefined;
  }

  private numberValue(value: unknown): number | undefined {
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
  }
}
