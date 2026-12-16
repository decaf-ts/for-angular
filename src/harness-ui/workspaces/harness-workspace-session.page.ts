import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import type { AgenticSessionEvent, ProjectView, SessionSummary, WorkspaceView } from '../api/types';
import type { HarnessCostRow } from '../ai/types';
import { summarizeCostRows } from '../ai/types';
import { RunGraphMini } from '../graph/run-graph-mini/run-graph-mini.component';
import { projectWorkspaceSession } from './workspace-session-model';

type InspectorTab = 'graph' | 'files' | 'usage' | 'checks';

/**
 * @description Workspace session surface (`ngx-decaf-harness-workspace-session`).
 * @summary The `/workspaces/:workspaceId` detail: a workspace header, the
 * workspace's sessions, the selected session rendered as a read-only transcript
 * (text, reasoning, tool cards, and inline diffs), and a right inspector with
 * Run graph / Files / Usage / Checks tabs. Everything is read from the durable
 * session log (`GET /sessions/:id/events`) and the cost ledger
 * (`GET /ai/cost`); nothing is fabricated — a section with no recorded data
 * renders an explicit empty state.
 *
 * Data-testids (`workspace-session-page`, `workspace-session`, `workspace-session-tab-*`,
 * `workspace-session-changed`, `workspace-session-check`) are the verification
 * contract.
 * @class HarnessWorkspaceSessionPage
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-workspace-session',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DcfTranslatePipe, RunGraphMini],
  host: { class: 'harness-workspace-session' },
  template: `
    <section
      class="harness-workspace-session"
      data-testid="workspace-session-page"
      [attr.aria-busy]="loading() || transcriptLoading()"
    >
      <header class="harness-workspace-session__header">
        <div class="harness-workspace-session__heading">
          <a class="harness-workspace-session__back" routerLink="/workspaces" data-testid="workspace-session-back">
            ← {{ 'harness.workspaces.session.back' | translate }}
          </a>
          <h1 class="harness-workspace-session__title">
            {{ active()?.title || ('harness.workspaces.session.title' | translate) }}
          </h1>
          @if (active()?.path) {
            <p class="harness-workspace-session__path">{{ active()?.path }}</p>
          }
        </div>
        <div class="harness-workspace-session__chips">
          @for (project of projects(); track project.id) {
            <span class="harness-workspace-session__chip">
              {{ project.name }}
              @if (project.defaultBranch) {
                <span class="harness-workspace-session__chip-mono">· {{ project.defaultBranch }}</span>
              }
            </span>
          }
          @if (workspaceId()) {
            <a
              class="harness-workspace-session__chip harness-workspace-session__chip--link"
              data-testid="workspace-session-new"
              [routerLink]="['/chat']"
              [queryParams]="{ workspaceId: workspaceId() }"
            >
              {{ 'harness.workspaces.session.new' | translate }}
            </a>
          }
          @if (selectedSession(); as session) {
            @if (session.model) {
              <span class="harness-workspace-session__chip">
                <span class="harness-workspace-session__chip-mono">{{ session.model }}</span>
              </span>
            }
            <a
              class="harness-workspace-session__chip harness-workspace-session__chip--link"
              [routerLink]="['/chat', session.sessionId]"
              data-testid="workspace-session-open-chat"
            >
              {{ 'harness.workspaces.session.openChat' | translate }}
            </a>
          }
        </div>
      </header>

      @if (error()) {
        <div class="harness-workspace-session__state harness-workspace-session__state--error" role="alert">
          <p>{{ error() }}</p>
        </div>
      } @else if (loading()) {
        <p class="harness-workspace-session__state" role="status">
          {{ 'harness.workspaces.loading' | translate }}
        </p>
      } @else if (!active()) {
        <p class="harness-workspace-session__state" role="status">
          {{ 'harness.workspaces.empty' | translate }}
        </p>
      } @else {
        <div class="harness-workspace-session__layout">
          <nav
            class="harness-workspace-session__sessions"
            [attr.aria-label]="'harness.workspaces.session.sessions' | translate"
          >
            <h2 class="harness-workspace-session__section-title">
              {{ 'harness.workspaces.session.sessions' | translate }}
            </h2>
            @if (sessionsError()) {
              <div role="alert" class="harness-workspace-session__state harness-workspace-session__state--error">
                <p>{{ sessionsError() }}</p>
              </div>
            } @else if (!sessions().length) {
              <p class="harness-workspace-session__empty" role="status">
                {{ 'harness.workspaces.session.sessionsEmpty' | translate }}
              </p>
            } @else {
              <ul role="list" class="harness-workspace-session__session-list">
                @for (session of sessions(); track session.sessionId) {
                  <li>
                    <button
                      type="button"
                      class="harness-workspace-session__session"
                      [class.is-active]="session.sessionId === activeSessionId()"
                      [attr.aria-current]="session.sessionId === activeSessionId() ? 'true' : null"
                      [attr.data-testid]="'workspace-session-' + session.sessionId"
                      (click)="selectSession(session.sessionId)"
                    >
                      <span class="harness-workspace-session__session-title">{{ session.title }}</span>
                      @if (session.status) {
                        <span class="harness-workspace-session__session-meta">{{ session.status }}</span>
                      }
                    </button>
                  </li>
                }
              </ul>
            }
          </nav>

          <section
            class="harness-workspace-session__transcript"
            data-testid="workspace-session"
            role="region"
            tabindex="0"
            [attr.aria-label]="'harness.workspaces.session.transcript' | translate"
          >
            @if (!activeSessionId()) {
              <p class="harness-workspace-session__empty" role="status">
                {{ 'harness.workspaces.session.select' | translate }}
              </p>
            } @else if (transcriptError()) {
              <div role="alert" class="harness-workspace-session__state harness-workspace-session__state--error">
                <p>{{ transcriptError() }}</p>
              </div>
            } @else if (transcriptLoading()) {
              <p class="harness-workspace-session__empty" role="status">
                {{ 'harness.workspaces.session.loading' | translate }}
              </p>
            } @else if (!projection().messages.length) {
              <p class="harness-workspace-session__empty" role="status">
                {{ 'harness.workspaces.session.transcriptEmpty' | translate }}
              </p>
            } @else {
              @for (message of projection().messages; track message.id) {
                <article
                  class="harness-workspace-session__msg"
                  [class.is-user]="message.role === 'user'"
                  [attr.data-testid]="'workspace-session-msg-' + message.role"
                >
                  <header class="harness-workspace-session__msg-head">
                    <span class="harness-workspace-session__who">
                      {{
                        (message.role === 'user'
                          ? 'harness.workspaces.session.user'
                          : 'harness.workspaces.session.assistant'
                        ) | translate
                      }}
                    </span>
                    <span class="harness-workspace-session__time">{{ formatTime(message.ts) }}</span>
                  </header>
                  @for (block of message.blocks; track $index) {
                    @if (block.kind === 'text') {
                      <p class="harness-workspace-session__bubble">{{ block.text }}</p>
                    } @else if (block.kind === 'reasoning') {
                      <details class="harness-workspace-session__reasoning">
                        <summary>{{ 'harness.workspaces.session.reasoning' | translate }}</summary>
                        <p>{{ block.text }}</p>
                      </details>
                    } @else {
                      <div
                        class="harness-workspace-session__tool"
                        [class.is-error]="block.error"
                        [attr.data-testid]="'workspace-session-tool-' + block.name"
                      >
                        <div class="harness-workspace-session__tool-head">
                          <span class="harness-workspace-session__tool-name">{{ block.name }}</span>
                          <span
                            class="harness-workspace-session__pill"
                            [class.is-error]="block.error"
                            [class.is-done]="block.state === 'done'"
                          >
                            {{ 'harness.workspaces.session.tool.' + block.state | translate }}
                          </span>
                        </div>
                        @if (block.input && !block.diff) {
                          <pre
                            class="harness-workspace-session__pre"
                            role="region"
                            tabindex="0"
                            [attr.aria-label]="'harness.workspaces.session.toolInput' | translate"
                            >{{ block.input }}</pre>
                        }
                        @if (block.diff) {
                          <div
                            class="harness-workspace-session__diff"
                            data-testid="workspace-session-diff"
                            role="region"
                            tabindex="0"
                            [attr.aria-label]="'harness.workspaces.session.diff' | translate"
                          >
                            @for (row of block.diff.rows; track $index) {
                              <div
                                class="harness-workspace-session__diff-row"
                                [class.is-add]="row.type === 'add'"
                                [class.is-del]="row.type === 'del'"
                                [class.is-file]="row.type === 'file'"
                              >
                                {{ row.text }}
                              </div>
                            }
                          </div>
                        } @else if (block.output) {
                          <pre
                            class="harness-workspace-session__pre"
                            role="region"
                            tabindex="0"
                            [attr.aria-label]="'harness.workspaces.session.toolOutput' | translate"
                            >{{ block.output }}</pre>
                        }
                      </div>
                    }
                  }
                </article>
              }
              @if (projection().pending) {
                <p class="harness-workspace-session__pending" role="status">
                  {{ 'harness.workspaces.session.pending' | translate }}
                </p>
              }
            }
          </section>

          <aside
            class="harness-workspace-session__inspector"
            [attr.aria-label]="'harness.workspaces.session.inspector' | translate"
          >
            <div class="harness-workspace-session__tabs" role="tablist">
              @for (item of tabs; track item.id) {
                <button
                  type="button"
                  role="tab"
                  class="harness-workspace-session__tab"
                  [class.is-active]="tab() === item.id"
                  [attr.aria-selected]="tab() === item.id"
                  [attr.data-testid]="'workspace-session-tab-' + item.id"
                  (click)="tab.set(item.id)"
                >
                  {{ 'harness.workspaces.session.tab.' + item.id | translate }}
                </button>
              }
            </div>

            <div class="harness-workspace-session__panel" role="tabpanel">
              @switch (tab()) {
                @case ('graph') {
                  @if (projectId()) {
                    <ngx-decaf-run-graph-mini [projectId]="projectId()"></ngx-decaf-run-graph-mini>
                  } @else {
                    <p class="harness-workspace-session__empty" role="status">
                      {{ 'harness.graph.empty' | translate }}
                    </p>
                  }
                }
                @case ('files') {
                  <h3 class="harness-workspace-session__panel-title">
                    {{ 'harness.workspaces.session.changedFiles' | translate }}
                  </h3>
                  @if (!projection().changedFiles.length) {
                    <p class="harness-workspace-session__empty" role="status">
                      {{ 'harness.workspaces.session.changedFilesEmpty' | translate }}
                    </p>
                  } @else {
                    <ul role="list" class="harness-workspace-session__changed">
                      @for (file of projection().changedFiles; track file.path) {
                        <li class="harness-workspace-session__changed-row" data-testid="workspace-session-changed">
                          <span class="harness-workspace-session__changed-path">{{ file.path }}</span>
                          <span class="harness-workspace-session__count is-add">+{{ file.added }}</span>
                          <span class="harness-workspace-session__count is-del">-{{ file.removed }}</span>
                        </li>
                      }
                    </ul>
                  }
                }
                @case ('usage') {
                  <h3 class="harness-workspace-session__panel-title">
                    {{ 'harness.workspaces.session.cost' | translate }}
                  </h3>
                  @if (costError()) {
                    <p class="harness-workspace-session__empty" role="status">{{ costError() }}</p>
                  } @else if (costLoading()) {
                    <p class="harness-workspace-session__empty" role="status">
                      {{ 'harness.workspaces.loading' | translate }}
                    </p>
                  } @else if (!costRows().length) {
                    <p class="harness-workspace-session__empty" role="status">
                      {{ 'harness.workspaces.session.costEmpty' | translate }}
                    </p>
                  } @else {
                    @for (total of costTotals(); track total.currency) {
                      <div class="harness-workspace-session__cost" data-testid="workspace-session-cost">
                        <span class="harness-workspace-session__cost-label">
                          {{ 'harness.workspaces.session.sessionTotal' | translate }}
                          <span class="harness-workspace-session__cost-meta"
                            >{{ total.calls }} · {{ total.currency }}</span
                          >
                        </span>
                        <strong>{{ total.totalCost.toFixed(2) }}</strong>
                      </div>
                    }
                    <div class="harness-workspace-session__bars">
                      <div class="harness-workspace-session__bar-row">
                        <span class="harness-workspace-session__bar-name">
                          {{ 'harness.workspaces.session.tokens.input' | translate }}
                        </span>
                        <div class="harness-workspace-session__bar">
                          <span class="is-input" [style.width.%]="tokenWidth(tokenTotals().input)"></span>
                        </div>
                        <span class="harness-workspace-session__bar-value">{{ tokenTotals().input }}</span>
                      </div>
                      <div class="harness-workspace-session__bar-row">
                        <span class="harness-workspace-session__bar-name">
                          {{ 'harness.workspaces.session.tokens.output' | translate }}
                        </span>
                        <div class="harness-workspace-session__bar">
                          <span class="is-output" [style.width.%]="tokenWidth(tokenTotals().output)"></span>
                        </div>
                        <span class="harness-workspace-session__bar-value">{{ tokenTotals().output }}</span>
                      </div>
                      <div class="harness-workspace-session__bar-row">
                        <span class="harness-workspace-session__bar-name">
                          {{ 'harness.workspaces.session.tokens.reasoning' | translate }}
                        </span>
                        <div class="harness-workspace-session__bar">
                          <span class="is-reasoning" [style.width.%]="tokenWidth(tokenTotals().reasoning)"></span>
                        </div>
                        <span class="harness-workspace-session__bar-value">{{ tokenTotals().reasoning }}</span>
                      </div>
                    </div>
                  }
                }
                @case ('checks') {
                  <h3 class="harness-workspace-session__panel-title">
                    {{ 'harness.workspaces.session.checks' | translate }}
                  </h3>
                  @if (!projection().checks.length) {
                    <p class="harness-workspace-session__empty" role="status">
                      {{ 'harness.workspaces.session.checksEmpty' | translate }}
                    </p>
                  } @else {
                    <ul role="list" class="harness-workspace-session__checks">
                      @for (check of projection().checks; track check.id) {
                        <li
                          class="harness-workspace-session__pill"
                          [class.is-error]="!check.passed"
                          [class.is-done]="check.passed"
                          data-testid="workspace-session-check"
                        >
                          {{ check.label }}
                        </li>
                      }
                    </ul>
                  }
                }
              }
            </div>
          </aside>
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-workspace-session {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        height: 100%;
        padding: var(--dcf-alias-space-3, 0.75rem);
      }
      .harness-workspace-session__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--dcf-alias-space-3, 0.75rem);
        flex-wrap: wrap;
      }
      .harness-workspace-session__back {
        font-size: 0.78rem;
        color: var(--dcf-alias-brand-primary, Highlight);
        text-decoration: none;
      }
      .harness-workspace-session__back:hover {
        text-decoration: underline;
      }
      .harness-workspace-session__title {
        margin: 0.15rem 0 0;
        font-size: 1.2rem;
        font-weight: 650;
      }
      .harness-workspace-session__path {
        margin: 0.1rem 0 0;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        opacity: 0.75;
        word-break: break-all;
      }
      .harness-workspace-session__chips {
        display: flex;
        gap: 0.4rem;
        flex-wrap: wrap;
        align-items: center;
      }
      .harness-workspace-session__chip {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        padding: 0.2rem 0.55rem;
        border-radius: 999px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        background: var(--dcf-alias-surface-layer-1, Canvas);
        font-size: 0.75rem;
      }
      .harness-workspace-session__chip--link {
        color: var(--dcf-alias-brand-primary, Highlight);
        text-decoration: none;
      }
      .harness-workspace-session__chip-mono {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        opacity: 0.8;
      }
      .harness-workspace-session__layout {
        display: grid;
        grid-template-columns: minmax(180px, 240px) minmax(0, 1fr) minmax(240px, 320px);
        gap: var(--dcf-alias-space-3, 0.75rem);
        min-height: 0;
        flex: 1 1 auto;
      }
      .harness-workspace-session__sessions,
      .harness-workspace-session__transcript,
      .harness-workspace-session__inspector {
        min-width: 0;
        min-height: 0;
        overflow: auto;
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-workspace-session__sessions,
      .harness-workspace-session__inspector {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .harness-workspace-session__inspector {
        overflow: hidden;
      }
      .harness-workspace-session__section-title,
      .harness-workspace-session__panel-title {
        margin: 0;
        font-size: 0.85rem;
        font-weight: 650;
      }
      .harness-workspace-session__session-list,
      .harness-workspace-session__changed,
      .harness-workspace-session__checks {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-workspace-session__session {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.15rem;
        width: 100%;
        min-height: 36px;
        padding: 0.35rem 0.5rem;
        border: 1px solid transparent;
        border-radius: var(--dcf-alias-radius-sm, 0.5rem);
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .harness-workspace-session__session:hover {
        background: var(--dcf-alias-surface-interactive-hover, color-mix(in srgb, CanvasText 8%, transparent));
      }
      .harness-workspace-session__session.is-active {
        border-color: var(--dcf-alias-brand-primary, Highlight);
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 14%, transparent));
      }
      .harness-workspace-session__session:focus-visible,
      .harness-workspace-session__tab:focus-visible,
      .harness-workspace-session__chip--link:focus-visible,
      .harness-workspace-session__back:focus-visible,
      .harness-workspace-session__transcript:focus-visible,
      .harness-workspace-session__pre:focus-visible,
      .harness-workspace-session__diff:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-workspace-session__session-title {
        font-weight: 500;
        font-size: 0.85rem;
      }
      .harness-workspace-session__session-meta {
        font-size: 0.7rem;
        opacity: 0.7;
      }
      .harness-workspace-session__transcript {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
      .harness-workspace-session__msg {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
        padding: 0.5rem 0.6rem;
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
      }
      .harness-workspace-session__msg.is-user {
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 12%, transparent));
      }
      .harness-workspace-session__msg-head {
        display: flex;
        align-items: baseline;
        gap: 0.4rem;
      }
      .harness-workspace-session__who {
        font-size: 0.78rem;
        font-weight: 650;
      }
      .harness-workspace-session__time {
        font-size: 0.68rem;
        opacity: 0.65;
      }
      .harness-workspace-session__bubble {
        margin: 0;
        font-size: 0.85rem;
        line-height: 1.55;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .harness-workspace-session__reasoning {
        font-size: 0.8rem;
        opacity: 0.9;
      }
      .harness-workspace-session__reasoning summary {
        cursor: pointer;
        font-weight: 550;
      }
      .harness-workspace-session__tool {
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-sm, 0.5rem);
        overflow: hidden;
      }
      .harness-workspace-session__tool-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        padding: 0.35rem 0.55rem;
        background: var(--dcf-alias-surface-layer-2, Canvas);
        font-size: 0.75rem;
      }
      .harness-workspace-session__tool-name {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-weight: 600;
      }
      .harness-workspace-session__pill {
        display: inline-flex;
        align-items: center;
        padding: 0.05rem 0.45rem;
        border-radius: 999px;
        font-size: 0.68rem;
        font-weight: 600;
        background: var(--dcf-alias-surface-layer-3, color-mix(in srgb, CanvasText 10%, Canvas));
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-workspace-session__pill.is-done {
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .harness-workspace-session__pill.is-error {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .harness-workspace-session__pre {
        margin: 0;
        padding: 0.4rem 0.55rem;
        max-height: 220px;
        overflow: auto;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.72rem;
        white-space: pre-wrap;
        word-break: break-word;
        border-top: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 10%, transparent));
      }
      .harness-workspace-session__diff {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.72rem;
        max-height: 240px;
        overflow: auto;
        border-top: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 10%, transparent));
      }
      .harness-workspace-session__diff-row {
        padding: 0 0.55rem;
        white-space: pre;
      }
      .harness-workspace-session__diff-row.is-add {
        background: color-mix(in srgb, var(--dcf-alias-state-success-strong, #15803d) 16%, transparent);
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .harness-workspace-session__diff-row.is-del {
        background: color-mix(in srgb, var(--dcf-alias-state-danger-strong, #b91c1c) 16%, transparent);
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .harness-workspace-session__diff-row.is-file {
        opacity: 0.75;
        font-weight: 600;
      }
      .harness-workspace-session__pending {
        margin: 0;
        font-size: 0.78rem;
        opacity: 0.8;
      }
      .harness-workspace-session__tabs {
        display: flex;
        gap: 0.15rem;
        padding-bottom: 0.4rem;
        border-bottom: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        flex-wrap: wrap;
      }
      .harness-workspace-session__tab {
        padding: 0.25rem 0.5rem;
        border: 1px solid transparent;
        border-radius: var(--dcf-alias-radius-sm, 0.5rem);
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: 0.75rem;
        font-weight: 600;
        cursor: pointer;
      }
      .harness-workspace-session__tab.is-active {
        background: var(--dcf-alias-surface-elevated, Canvas);
        border-color: var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
      }
      .harness-workspace-session__panel {
        min-height: 0;
        overflow: auto;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .harness-workspace-session__changed-row,
      .harness-workspace-session__cost {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.78rem;
      }
      .harness-workspace-session__changed-path {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        word-break: break-all;
        flex: 1 1 auto;
      }
      .harness-workspace-session__count.is-add {
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .harness-workspace-session__count.is-del {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .harness-workspace-session__cost {
        justify-content: space-between;
      }
      .harness-workspace-session__cost-label {
        display: inline-flex;
        align-items: baseline;
        gap: 0.35rem;
        font-weight: 550;
      }
      .harness-workspace-session__cost-meta {
        font-size: 0.7rem;
        font-weight: 400;
        opacity: 0.7;
      }
      .harness-workspace-session__bars {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .harness-workspace-session__bar-row {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.72rem;
      }
      .harness-workspace-session__bar-name {
        width: 68px;
        opacity: 0.8;
      }
      .harness-workspace-session__bar {
        flex: 1 1 auto;
        height: 6px;
        border-radius: 4px;
        background: var(--dcf-alias-surface-layer-2, color-mix(in srgb, CanvasText 8%, Canvas));
        overflow: hidden;
      }
      .harness-workspace-session__bar > span {
        display: block;
        height: 100%;
        background: var(--dcf-alias-brand-primary, Highlight);
      }
      .harness-workspace-session__bar > span.is-output {
        background: var(--dcf-alias-state-success-strong, #15803d);
      }
      .harness-workspace-session__bar > span.is-reasoning {
        background: var(--dcf-alias-state-warning-strong, #b45309);
      }
      .harness-workspace-session__bar-value {
        width: 52px;
        text-align: right;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      .harness-workspace-session__checks {
        flex-direction: row;
        flex-wrap: wrap;
      }
      .harness-workspace-session__state {
        padding: var(--dcf-alias-space-3, 0.75rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        text-align: center;
      }
      .harness-workspace-session__state--error {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .harness-workspace-session__empty {
        margin: 0;
        font-size: 0.8rem;
        opacity: 0.75;
      }
      @media (max-width: 1100px) {
        .harness-workspace-session__layout {
          grid-template-columns: minmax(160px, 200px) minmax(0, 1fr);
        }
        .harness-workspace-session__inspector {
          grid-column: 1 / -1;
          max-height: 320px;
        }
      }
      @media (max-width: 640px) {
        .harness-workspace-session__layout {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
})
export class HarnessWorkspaceSessionPage {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  /** Workspace id from the `:workspaceId` route param (component input binding). */
  readonly workspaceId = input<string | null>(null);

  readonly workspaces = signal<WorkspaceView[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly active = computed<WorkspaceView | null>(
    () => this.workspaces().find((workspace) => workspace.workspaceId === this.workspaceId()) ?? null
  );

  readonly projects = signal<ProjectView[]>([]);
  readonly sessions = signal<SessionSummary[]>([]);
  readonly sessionsError = signal<string | null>(null);
  readonly activeSessionId = signal<string | null>(null);
  readonly selectedSession = computed<SessionSummary | null>(
    () => this.sessions().find((session) => session.sessionId === this.activeSessionId()) ?? null
  );

  readonly events = signal<AgenticSessionEvent[]>([]);
  readonly transcriptLoading = signal(false);
  readonly transcriptError = signal<string | null>(null);
  readonly projection = computed(() => projectWorkspaceSession(this.events()));

  readonly tab = signal<InspectorTab>('graph');
  readonly tabs: readonly { id: InspectorTab }[] = [
    { id: 'graph' },
    { id: 'files' },
    { id: 'usage' },
    { id: 'checks' },
  ];

  readonly costRows = signal<HarnessCostRow[]>([]);
  readonly costLoading = signal(false);
  readonly costError = signal<string | null>(null);
  readonly costTotals = computed(() => summarizeCostRows(this.costRows()));
  readonly tokenTotals = computed(() => {
    let input = 0;
    let output = 0;
    let reasoning = 0;
    for (const row of this.costRows()) {
      input += row.inputTokens ?? 0;
      output += row.outputTokens ?? 0;
      reasoning += row.reasoningTokens ?? 0;
    }
    return { input, output, reasoning };
  });
  private readonly maxTokens = computed(() => {
    const totals = this.tokenTotals();
    return Math.max(totals.input, totals.output, totals.reasoning, 1);
  });

  readonly projectId = computed(() => this.projects()[0]?.id ?? null);

  private resolvedFor: string | null = null;

  constructor() {
    this.loadWorkspaces();
    effect(() => {
      const id = this.workspaceId();
      const workspaces = this.workspaces();
      if (!id || !workspaces.length) return;
      const workspace = workspaces.find((item) => item.workspaceId === id);
      if (!workspace || this.resolvedFor === id) return;
      untracked(() => {
        this.resolvedFor = id;
        this.hydrate(workspace);
      });
    });
  }

  formatTime(ts: number): string {
    if (!Number.isFinite(ts)) return '';
    return new Date(ts).toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  tokenWidth(value: number): number {
    const max = this.maxTokens();
    if (!max || value <= 0) return 0;
    return Math.min(100, Math.round((value / max) * 100));
  }

  private loadWorkspaces(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .workspaces()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (workspaces) => {
          this.workspaces.set(workspaces);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  private hydrate(workspace: WorkspaceView): void {
    this.projects.set([]);
    this.sessions.set([]);
    this.sessionsError.set(null);
    this.activeSessionId.set(null);
    this.events.set([]);
    this.transcriptError.set(null);
    this.costRows.set([]);
    this.costError.set(null);
    this.loadProjects(workspace.workspaceId);
    this.loadSessions(workspace);
  }

  private loadProjects(workspaceId: string): void {
    this.api
      .workspaceProjects(workspaceId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => this.projects.set(projects),
        error: () => this.projects.set([]),
      });
  }

  private loadSessions(workspace: WorkspaceView): void {
    const ids = workspace.sessionIds ?? [];
    if (!ids.length) {
      this.sessions.set([]);
      return;
    }
    const resolve = (list: SessionSummary[]): void => {
      const byId = new Map(list.map((session) => [session.sessionId, session]));
      const ordered = ids.map((id) => byId.get(id) ?? { sessionId: id, title: id, createdAt: 0, updatedAt: 0 });
      this.sessions.set(ordered);
      const first = ordered[0];
      if (first) this.selectSession(first.sessionId);
    };
    this.api
      .sessions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: resolve,
        error: () => {
          this.sessionsError.set(null);
          resolve([]);
        },
      });
  }

  selectSession(sessionId: string): void {
    this.activeSessionId.set(sessionId);
    this.loadEvents(sessionId);
    this.loadCost(sessionId);
  }

  private loadEvents(sessionId: string): void {
    this.events.set([]);
    this.transcriptLoading.set(true);
    this.transcriptError.set(null);
    this.api
      .sessionEvents(sessionId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (events) => {
          this.events.set(events);
          this.transcriptLoading.set(false);
        },
        error: (error: unknown) => {
          this.transcriptError.set(harnessErrorMessage(error));
          this.transcriptLoading.set(false);
        },
      });
  }

  private loadCost(sessionId: string): void {
    this.costRows.set([]);
    this.costError.set(null);
    this.costLoading.set(true);
    this.api
      .aiCostRows(sessionId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => {
          this.costRows.set(rows);
          this.costLoading.set(false);
        },
        error: (error: unknown) => {
          this.costError.set(harnessErrorMessage(error));
          this.costLoading.set(false);
        },
      });
  }
}
