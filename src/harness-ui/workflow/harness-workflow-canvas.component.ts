import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { HarnessUiApi, type WorkflowValidationResponse } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import {
  type AgentProfileView,
  type BlockKind,
  type WorkflowBlock,
  type WorkflowDocument,
  type WorkflowRunEvent,
  type WorkflowRunView,
  type WorkflowView,
} from '../api/types';
import { HarnessBlockPalette } from './harness-block-palette.component';
import { HarnessBlockInspector } from './harness-block-inspector.component';
import { defaultDocument, deriveBlockMix, newBlock } from './block-mix';
import { buildWorkflowStage } from './workflow-stage';
import {
  applyWorkflowRunEvent,
  isWorkflowRunTerminal,
  liveRunFromView,
  mergeWorkflowRunView,
  replayWorkflowRunEvents,
  type WorkflowLiveRun,
} from './workflow-live-run';

/**
 * @description Workflow editor canvas (`ngx-decaf-harness-workflow-canvas`).
 * @summary Loads workflows and agent profiles, edits a {@link WorkflowDocument} through the palette, inspector, and edge controls, and drives validate/save/publish/run/resume against the workflow API. Derives the live {@link BlockMix} for the header badge.
 *
 * @class HarnessWorkflowCanvas
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-workflow-canvas',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DcfTranslatePipe, HarnessBlockPalette, HarnessBlockInspector],
  host: { class: 'harness-workflow' },
  template: `
    <section class="harness-workflow" data-testid="studio-workflows-page" [attr.aria-busy]="loading()">
      <header class="harness-workflow__header">
        <div class="harness-workflow__heading">
          <h1 class="harness-workflow__title">
            {{ 'harness.workflow.title' | translate }}
          </h1>
          <div class="harness-workflow__mix" [attr.data-mix]="mix().badge">
            <span class="harness-workflow__badge">
              {{ 'harness.workflow.badge.' + mix().badge | translate }}
            </span>
            <span class="harness-workflow__counts">
              {{ mix().deterministic }} / {{ mix().llm }} / {{ mix().total }}
            </span>
          </div>
          <p class="harness-workflow__meta" data-testid="workflow-meta">
            <span>{{ meta().nodes }} {{ 'harness.workflow.meta.nodes' | translate }}</span>
            <span>· {{ meta().gates }} {{ 'harness.workflow.meta.gates' | translate }}</span>
            @if (meta().cap) {
              <span data-testid="workflow-meta-cap"
                >· {{ 'harness.workflow.meta.cap' | translate }} {{ meta().cap }}
                {{ 'harness.workflow.meta.perRun' | translate }}</span
              >
            }
          </p>
        </div>
        <div class="harness-workflow__actions">
          <button type="button" class="harness-workflow__button" data-testid="workflow-new" (click)="newWorkflow()">
            {{ 'harness.workflow.action.new' | translate }}
          </button>
          <button
            type="button"
            class="harness-workflow__button"
            data-testid="workflow-save"
            [disabled]="loading()"
            (click)="save()"
          >
            {{ 'harness.workflow.action.save' | translate }}
          </button>
          <button
            type="button"
            class="harness-workflow__button"
            data-testid="workflow-validate"
            [disabled]="!selected()"
            (click)="validate()"
          >
            {{ 'harness.workflow.action.validate' | translate }}
          </button>
          <button
            type="button"
            class="harness-workflow__button harness-workflow__button--primary"
            data-testid="workflow-publish"
            [disabled]="!selected()"
            (click)="publish()"
          >
            {{ 'harness.workflow.action.publish' | translate }}
          </button>
        </div>
      </header>

      @if (error()) {
        <p class="harness-workflow__alert" role="alert">{{ error() }}</p>
      }
      @if (message()) {
        <p class="harness-workflow__status" role="status">{{ message() }}</p>
      }

      <div class="harness-workflow__list">
        @for (workflow of workflows(); track workflow.id) {
          <button
            type="button"
            class="harness-workflow__chip"
            [class.harness-workflow__chip--active]="workflow.id === selected()?.id"
            (click)="select(workflow)"
          >
            {{ workflow.name }}
            <span class="harness-workflow__chip-meta">
              v{{ workflow.publishedRevision ?? 0 }} · {{ workflow.badge }}
            </span>
          </button>
        }
      </div>

      <div class="harness-workflow__body">
        <ngx-decaf-harness-block-palette (add)="addBlock($event)" />

        <div class="harness-workflow__canvas">
          <label class="harness-workflow__field">
            <span>{{ 'harness.workflow.field.name' | translate }}</span>
            <input class="harness-workflow__input" type="text" [ngModel]="name()" (ngModelChange)="name.set($event)" />
          </label>

          <div class="harness-workflow__canvasframe">
            <div
              class="harness-workflow__stagescroll"
              tabindex="0"
              role="region"
              [attr.aria-label]="'harness.workflow.stage.label' | translate"
            >
              <div class="harness-workflow__stage" [style.width.px]="stage().width" [style.height.px]="stage().height">
                <svg
                  class="harness-workflow__wires"
                  [attr.width]="stage().width"
                  [attr.height]="stage().height"
                  aria-hidden="true"
                  focusable="false"
                >
                  @for (edge of stage().edges; track edge.id) {
                    <path
                      class="harness-workflow__wire"
                      [attr.data-branch]="edge.branch ?? null"
                      [attr.d]="edge.path"
                    ></path>
                    @if (edge.branch) {
                      <text class="harness-workflow__wire-label" [attr.x]="edge.labelX" [attr.y]="edge.labelY">
                        {{ edge.branch }}
                      </text>
                    }
                  }
                </svg>

                <ol class="harness-workflow__nodes" role="list">
                  @for (entry of stage().nodes; track entry.node.id) {
                    <li
                      class="harness-workflow__node"
                      [attr.data-block-kind]="entry.node.kind"
                      [attr.data-tone]="entry.tone"
                      [class.harness-workflow__node--active]="entry.selected"
                      [class.harness-workflow__node--held]="entry.held"
                      [style.left.px]="entry.x"
                      [style.top.px]="entry.y"
                      [style.width.px]="entry.width"
                      tabindex="0"
                      (click)="selectedNodeId.set(entry.node.id)"
                      (keydown.enter)="selectedNodeId.set(entry.node.id)"
                      (keydown.space)="selectedNodeId.set(entry.node.id); $event.preventDefault()"
                    >
                      @if (entry.hasIncoming) {
                        <span class="harness-workflow__port harness-workflow__port--in" aria-hidden="true"></span>
                      }
                      @if (entry.hasOutgoing) {
                        <span class="harness-workflow__port harness-workflow__port--out" aria-hidden="true"></span>
                      }
                      <span class="harness-workflow__node-head">
                        <span class="harness-workflow__node-kind">{{ entry.node.kind }}</span>
                        @if (entry.held) {
                          <span class="harness-workflow__node-gate">
                            {{ 'harness.workflow.stage.held' | translate }}
                          </span>
                        } @else if (entry.status) {
                          <span class="harness-workflow__node-status" [attr.data-status]="entry.status">
                            {{ entry.status }}
                          </span>
                        }
                      </span>
                      <span class="harness-workflow__node-label">{{ entry.node.label || entry.node.id }}</span>
                      <span class="harness-workflow__node-io">
                        @if (entry.cost) {
                          <span>{{ entry.cost.totalCost }} {{ entry.cost.currency }}</span>
                        } @else if (entry.node.kind === 'agent' && entry.node.agentId) {
                          <span>{{ entry.node.agentId }}</span>
                        } @else {
                          <span></span>
                        }
                        @if (entry.node.kind === 'human') {
                          <span>{{ 'harness.workflow.stage.gate' | translate }} ▸</span>
                        }
                      </span>
                    </li>
                  }
                </ol>
              </div>
            </div>
            <ul class="harness-workflow__legend" [attr.aria-label]="'harness.workflow.stage.legend' | translate">
              <li>
                <span class="harness-workflow__swatch" data-tone="llm"></span
                >{{ 'harness.workflow.stage.tone.llm' | translate }}
              </li>
              <li>
                <span class="harness-workflow__swatch" data-tone="agent"></span
                >{{ 'harness.workflow.stage.tone.agent' | translate }}
              </li>
              <li>
                <span class="harness-workflow__swatch" data-tone="human"></span
                >{{ 'harness.workflow.stage.tone.human' | translate }}
              </li>
              <li>
                <span class="harness-workflow__swatch" data-tone="deterministic"></span
                >{{ 'harness.workflow.stage.tone.deterministic' | translate }}
              </li>
              <li>
                <span class="harness-workflow__swatch" data-tone="branch"></span
                >{{ 'harness.workflow.stage.tone.branch' | translate }}
              </li>
            </ul>
          </div>

          <div class="harness-workflow__edges">
            <h3 class="harness-workflow__subtitle">
              {{ 'harness.workflow.edges.title' | translate }}
            </h3>
            <div class="harness-workflow__edge-form">
              <select
                class="harness-workflow__input"
                [attr.aria-label]="'harness.workflow.edges.from' | translate"
                [ngModel]="edgeFrom()"
                (ngModelChange)="edgeFrom.set($event)"
              >
                <option value="">{{ 'harness.workflow.edges.from' | translate }}</option>
                @for (node of doc().nodes; track node.id) {
                  <option [value]="node.id">{{ node.id }}</option>
                }
              </select>
              <select
                class="harness-workflow__input"
                [attr.aria-label]="'harness.workflow.edges.to' | translate"
                [ngModel]="edgeTo()"
                (ngModelChange)="edgeTo.set($event)"
              >
                <option value="">{{ 'harness.workflow.edges.to' | translate }}</option>
                @for (node of doc().nodes; track node.id) {
                  <option [value]="node.id">{{ node.id }}</option>
                }
              </select>
              <select
                class="harness-workflow__input"
                [attr.aria-label]="'harness.workflow.edges.always' | translate"
                [ngModel]="edgeBranch()"
                (ngModelChange)="edgeBranch.set($event)"
              >
                <option value="">{{ 'harness.workflow.edges.always' | translate }}</option>
                <option value="true">true</option>
                <option value="false">false</option>
              </select>
              <button
                type="button"
                class="harness-workflow__button"
                data-testid="workflow-add-edge"
                (click)="addEdge()"
              >
                {{ 'harness.workflow.edges.add' | translate }}
              </button>
            </div>
            <ul class="harness-workflow__edge-list" role="list">
              @for (edge of doc().edges; track $index) {
                <li class="harness-workflow__edge">
                  <code>{{ edge.from }} → {{ edge.to }}{{ edge.branch ? ' [' + edge.branch + ']' : '' }}</code>
                  <button type="button" class="harness-workflow__link" (click)="removeEdge($index)">
                    {{ 'harness.workflow.edges.remove' | translate }}
                  </button>
                </li>
              }
            </ul>
          </div>

          @if (validation(); as result) {
            <div class="harness-workflow__validation" [attr.data-valid]="result.valid">
              <strong>
                {{
                  (result.valid ? 'harness.workflow.validation.valid' : 'harness.workflow.validation.invalid')
                    | translate
                }}
              </strong>
              @if (result.issues.length) {
                <ul role="list">
                  @for (issue of result.issues; track issue.code + issue.message) {
                    <li>{{ issue.message }}</li>
                  }
                </ul>
              }
            </div>
          }

          <div class="harness-workflow__run">
            <h3 class="harness-workflow__subtitle">
              {{ 'harness.workflow.run.title' | translate }}
            </h3>
            <div class="harness-workflow__run-form">
              <input
                class="harness-workflow__input"
                type="text"
                data-testid="workflow-run-input"
                [ngModel]="runInput()"
                (ngModelChange)="runInput.set($event)"
                [placeholder]="'harness.workflow.run.input' | translate"
              />
              <button
                type="button"
                class="harness-workflow__button harness-workflow__button--primary"
                data-testid="workflow-run-start"
                [disabled]="!selected() || starting() || isActive()"
                [attr.aria-busy]="starting()"
                (click)="runWorkflow()"
              >
                {{ (starting() ? 'harness.workflow.run.starting' : 'harness.workflow.run.start') | translate }}
              </button>
              @if (canCancel()) {
                <button
                  type="button"
                  class="harness-workflow__button harness-workflow__button--danger"
                  data-testid="workflow-run-cancel"
                  [disabled]="cancelling()"
                  (click)="cancelRun()"
                >
                  {{ (cancelling() ? 'harness.workflow.run.cancelling' : 'harness.workflow.run.cancel') | translate }}
                </button>
              }
              @if (streaming()) {
                <span class="harness-workflow__live" data-testid="workflow-run-live" role="status">
                  <span class="harness-workflow__live-dot" aria-hidden="true"></span>
                  {{ 'harness.workflow.run.live' | translate }}
                </span>
              }
            </div>

            <section class="harness-workflow__runs" data-testid="workflow-runs">
              <div class="harness-workflow__runs-head">
                <h4 class="harness-workflow__subtitle">
                  {{ 'harness.workflow.runs.title' | translate }}
                </h4>
                <span class="harness-workflow__hint">
                  {{ 'harness.workflow.runs.hint' | translate }}
                </span>
                <button
                  type="button"
                  class="harness-workflow__link harness-workflow__link--neutral"
                  data-testid="workflow-runs-reload"
                  [disabled]="!selected()"
                  (click)="reloadRuns()"
                >
                  {{ 'harness.workflow.runs.load' | translate }}
                </button>
              </div>
              @if (!runs().length) {
                <p class="harness-workflow__empty" data-testid="workflow-runs-empty">
                  {{ 'harness.workflow.runs.empty' | translate }}
                </p>
              } @else {
                <ul class="harness-workflow__run-list" role="list">
                  @for (entry of runs(); track entry.id) {
                    <li>
                      <button
                        type="button"
                        class="harness-workflow__run-chip"
                        [class.harness-workflow__run-chip--active]="entry.id === run()?.id"
                        [attr.data-testid]="'workflow-run-' + entry.id"
                        [attr.data-status]="entry.status"
                        (click)="openRun(entry.id)"
                      >
                        <span class="harness-workflow__run-chip-id">{{ entry.id }}</span>
                        <span class="harness-workflow__run-chip-status" [attr.data-status]="entry.status">
                          {{ entry.status }}
                        </span>
                        <span class="harness-workflow__run-chip-cost">
                          {{ entry.totalCost }} {{ entry.currency }}
                          @if (durationOf(entry.startedAt, entry.finishedAt); as duration) {
                            · {{ duration }}
                          }
                        </span>
                      </button>
                    </li>
                  }
                </ul>
              }
            </section>

            @if (liveRun(); as live) {
              <div
                class="harness-workflow__run-result"
                data-testid="workflow-run-detail"
                [attr.data-status]="live.status"
                [attr.data-run-id]="live.runId"
                [attr.aria-busy]="isActive()"
              >
                <div class="harness-workflow__run-head">
                  <p class="harness-workflow__run-summary">
                    <code class="harness-workflow__run-id" data-testid="workflow-run-id">{{ live.runId }}</code>
                    <span
                      class="harness-workflow__state"
                      [attr.data-status]="live.status"
                      data-testid="workflow-run-status"
                    >
                      {{ live.status }}
                    </span>
                    @if (elapsedMs(); as elapsed) {
                      <span class="harness-workflow__hint" data-testid="workflow-run-elapsed">
                        {{ 'harness.workflow.run.elapsed' | translate }}: {{ formatDuration(elapsed) }}
                      </span>
                    }
                    <span>·</span>
                    <span>{{ 'harness.workflow.run.total' | translate }}:</span>
                    <strong data-testid="workflow-run-total"
                      >{{ live.totalCost ?? 0 }} {{ live.currency ?? 'USD' }}</strong
                    >
                    <span>·</span>
                    <span>{{ 'harness.workflow.run.tokens' | translate }}: {{ live.totalTokens ?? 0 }}</span>
                  </p>
                  @if (live.startedAt) {
                    <p class="harness-workflow__run-time">
                      {{ 'harness.workflow.run.started' | translate }}: {{ formatTime(live.startedAt) }}
                      @if (live.finishedAt) {
                        · {{ 'harness.workflow.run.finished' | translate }}: {{ formatTime(live.finishedAt) }}
                      }
                    </p>
                  }
                </div>

                @if (live.pendingNodeId && live.status === 'awaiting_human') {
                  <div class="harness-workflow__gate" role="group" data-testid="workflow-run-pending">
                    <span>{{ 'harness.workflow.run.gate' | translate }}: {{ live.pendingNodeId }}</span>
                    @for (option of live.pendingOptions ?? []; track option) {
                      <button
                        type="button"
                        class="harness-workflow__button"
                        [attr.data-testid]="'workflow-run-resume-' + option"
                        (click)="resume(option)"
                      >
                        {{ option }}
                      </button>
                    }
                  </div>
                }
                @if (live.error) {
                  <p class="harness-workflow__alert" data-testid="workflow-run-error">{{ live.error }}</p>
                }

                <table class="harness-workflow__costs" data-testid="workflow-run-blocks">
                  <thead>
                    <tr>
                      <th>{{ 'harness.workflow.run.block' | translate }}</th>
                      <th>{{ 'harness.workflow.run.status' | translate }}</th>
                      <th>{{ 'harness.workflow.run.duration' | translate }}</th>
                      <th>{{ 'harness.workflow.run.tokens' | translate }}</th>
                      <th>{{ 'harness.workflow.run.cost' | translate }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (block of blocks(); track block.nodeId) {
                      <tr
                        [attr.data-testid]="'workflow-block-' + block.nodeId"
                        [attr.data-status]="block.status"
                        [class.harness-workflow__costs-row--active]="block.status === 'running'"
                      >
                        <td>
                          <code>{{ block.nodeId }}</code>
                          @if (block.kind) {
                            <span class="harness-workflow__hint"> {{ block.kind }}</span>
                          }
                        </td>
                        <td>
                          <span class="harness-workflow__state" [attr.data-status]="block.status">
                            {{ block.status }}
                          </span>
                        </td>
                        <td>{{ durationOf(block.startedAt, block.endedAt) ?? '—' }}</td>
                        <td>{{ blockTokens(block.nodeId) }}</td>
                        <td>{{ blockCost(block.nodeId) }}</td>
                      </tr>
                    }
                    @if (!blocks().length) {
                      <tr>
                        <td colspan="5">
                          <span class="harness-workflow__hint">{{ 'harness.workflow.run.waiting' | translate }}</span>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>

                <section class="harness-workflow__logs" data-testid="workflow-run-logs">
                  <h4 class="harness-workflow__subtitle">
                    {{ 'harness.workflow.run.logs' | translate }}
                  </h4>
                  @if (!logEntries().length && !blocks().length) {
                    <p class="harness-workflow__empty">{{ 'harness.workflow.runs.empty' | translate }}</p>
                  }
                  @if (logEntries().length) {
                    <ol class="harness-workflow__log-list" role="list">
                      @for (entry of logEntries(); track entry.seq) {
                        <li
                          class="harness-workflow__log-entry"
                          [attr.data-testid]="'workflow-log-entry-' + entry.seq"
                          [attr.data-event]="entry.type"
                        >
                          <div class="harness-workflow__log-head">
                            <code class="harness-workflow__hint">#{{ entry.seq }}</code>
                            @if (entry.blockId) {
                              <code>{{ entry.blockId }}</code>
                            }
                            <span class="harness-workflow__log-event">{{ entry.type }}</span>
                            <span class="harness-workflow__hint">{{ formatTime(entry.ts) }}</span>
                          </div>
                          @if (entry.text) {
                            <p class="harness-workflow__log-line">{{ entry.text }}</p>
                          }
                          @if (entry.error) {
                            <p class="harness-workflow__log-line harness-workflow__log-line--error">
                              {{ entry.error }}
                            </p>
                          }
                        </li>
                      }
                    </ol>
                  }
                  @for (block of blocks(); track block.nodeId) {
                    @if (block.output || block.error) {
                      <div class="harness-workflow__log" [attr.data-testid]="'workflow-log-' + block.nodeId">
                        <div class="harness-workflow__log-head">
                          <code>{{ block.nodeId }}</code>
                          <span class="harness-workflow__state" [attr.data-status]="block.status">
                            {{ block.status }}
                          </span>
                          @if (durationOf(block.startedAt, block.endedAt); as duration) {
                            <span class="harness-workflow__hint">{{ duration }}</span>
                          }
                        </div>
                        @if (block.output) {
                          <p
                            class="harness-workflow__log-line"
                            [attr.data-testid]="'workflow-log-output-' + block.nodeId"
                          >
                            <span class="harness-workflow__hint">{{ 'harness.workflow.run.output' | translate }}:</span>
                            {{ block.output }}
                          </p>
                        }
                        @if (block.error) {
                          <p
                            class="harness-workflow__log-line harness-workflow__log-line--error"
                            [attr.data-testid]="'workflow-log-error-' + block.nodeId"
                          >
                            <span class="harness-workflow__hint">{{ 'harness.workflow.run.error' | translate }}:</span>
                            {{ block.error }}
                          </p>
                        }
                      </div>
                    }
                  }
                </section>
              </div>
            }
          </div>
        </div>

        <ngx-decaf-harness-block-inspector
          [block]="selectedNode()"
          [agents]="agents()"
          (change)="patchBlock($event)"
          (remove)="removeBlock($event)"
        />
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .harness-workflow {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        padding: 1rem;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-workflow__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.75rem;
        flex-wrap: wrap;
      }
      .harness-workflow__heading {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
      }
      .harness-workflow__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 650;
      }
      .harness-workflow__mix {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.75rem;
      }
      .harness-workflow__badge {
        padding: 0.125rem 0.5rem;
        border-radius: 999px;
        font-weight: 600;
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
      }
      .harness-workflow__mix[data-mix='mixed'] .harness-workflow__badge {
        background: var(--dcf-alias-state-warning-soft, #fef3c7);
        color: var(--dcf-alias-state-warning-strong, #92400e);
      }
      .harness-workflow__mix[data-mix='llm'] .harness-workflow__badge {
        background: var(--dcf-alias-brand-soft, #dbeafe);
        color: var(--dcf-alias-brand-strong, #1d4ed8);
      }
      .harness-workflow__counts {
        font-variant-numeric: tabular-nums;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-workflow__meta {
        display: flex;
        gap: 0.25rem;
        margin: 0.125rem 0 0;
        font-size: 0.75rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
        flex-wrap: wrap;
      }
      .harness-workflow__meta span {
        white-space: nowrap;
      }
      .harness-workflow__actions {
        display: flex;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-workflow__button {
        padding: 0.375rem 0.625rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        cursor: pointer;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-workflow__button--primary {
        background: var(--dcf-alias-brand-primary, #2563eb);
        border-color: transparent;
        color: var(--dcf-alias-text-inverse, #fff);
      }
      .harness-workflow__alert {
        margin: 0;
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .harness-workflow__status {
        margin: 0;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-workflow__list {
        display: flex;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-workflow__chip {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        padding: 0.375rem 0.625rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        cursor: pointer;
      }
      .harness-workflow__chip--active {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-workflow__chip-meta {
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-workflow__body {
        display: grid;
        grid-template-columns: minmax(8.5rem, 10rem) minmax(0, 1fr) minmax(11rem, 14rem);
        gap: 0.5rem;
        align-items: start;
      }
      .harness-workflow__canvas {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        min-width: 0;
      }
      .harness-workflow__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.8125rem;
      }
      .harness-workflow__input {
        padding: 0.375rem 0.5rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-workflow__canvasframe {
        position: relative;
        min-width: 0;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        background: var(--dcf-alias-surface-layer-1, color-mix(in srgb, CanvasText 3%, Canvas));
        overflow: hidden;
      }
      .harness-workflow__stagescroll {
        overflow: auto;
        max-height: 30rem;
        background-image: radial-gradient(
          circle at 1px 1px,
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent)) 1px,
          transparent 0
        );
        background-size: 22px 22px;
      }
      .harness-workflow__stage {
        position: relative;
      }
      .harness-workflow__wires {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .harness-workflow__wire {
        fill: none;
        stroke: var(--dcf-alias-border-strong, color-mix(in srgb, CanvasText 34%, transparent));
        stroke-width: 2;
      }
      .harness-workflow__wire[data-branch='true'] {
        stroke: var(--dcf-alias-state-success, #16a34a);
      }
      .harness-workflow__wire[data-branch='false'] {
        stroke: var(--dcf-alias-state-danger, #b91c1c);
      }
      .harness-workflow__wire-label {
        fill: var(--dcf-alias-text-secondary, #6b7280);
        font-size: 0.625rem;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      .harness-workflow__nodes {
        list-style: none;
        margin: 0;
        padding: 0;
        position: absolute;
        inset: 0;
      }
      .harness-workflow__node {
        --tone-text: color-mix(
          in srgb,
          var(--tone, var(--dcf-alias-text-primary, CanvasText)) 55%,
          var(--dcf-alias-text-primary, CanvasText)
        );
        position: absolute;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        min-height: 92px;
        box-sizing: border-box;
        padding: 0.5rem 0.625rem 0.5rem 0.75rem;
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        box-shadow: var(--dcf-alias-shadow-1, 0 1px 2px color-mix(in srgb, CanvasText 10%, transparent));
        cursor: pointer;
      }
      .harness-workflow__node::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0.5rem;
        bottom: 0.5rem;
        width: 3px;
        border-radius: 999px;
        background: var(--tone, var(--dcf-alias-border-strong, #6b7280));
      }
      .harness-workflow__node[data-tone='control'] {
        --tone: #06b6d4;
      }
      .harness-workflow__node[data-tone='llm'] {
        --tone: #8b5cf6;
      }
      .harness-workflow__node[data-tone='agent'] {
        --tone: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-workflow__node[data-tone='human'] {
        --tone: #f59e0b;
      }
      .harness-workflow__node[data-tone='deterministic'] {
        --tone: #16a34a;
      }
      .harness-workflow__node--active {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
        box-shadow:
          0 0 0 2px var(--dcf-alias-brand-soft, #dbeafe),
          var(--dcf-alias-shadow-1, 0 1px 2px);
      }
      .harness-workflow__node--held {
        border-color: #f59e0b;
        box-shadow: 0 0 0 2px var(--dcf-alias-state-warning-soft, #fef3c7);
      }
      .harness-workflow__node-head {
        display: flex;
        align-items: center;
        gap: 0.375rem;
      }
      .harness-workflow__node-kind {
        font-size: 0.625rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        font-weight: 700;
        color: var(--tone-text, var(--dcf-alias-text-secondary, #6b7280));
      }
      .harness-workflow__node-label {
        font-weight: 600;
        font-size: 0.8125rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .harness-workflow__node-io {
        display: flex;
        justify-content: space-between;
        gap: 0.5rem;
        margin-top: auto;
        font-size: 0.625rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      .harness-workflow__node-status {
        margin-left: auto;
        font-size: 0.5625rem;
        font-weight: 700;
        padding: 0 0.3125rem;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, color-mix(in srgb, CanvasText 8%, Canvas));
        text-transform: lowercase;
      }
      .harness-workflow__node-status[data-status='running'],
      .harness-workflow__node-status[data-status='pending'] {
        background: var(--dcf-alias-brand-soft, #dbeafe);
        color: var(--dcf-alias-brand-strong, #1d4ed8);
      }
      .harness-workflow__node-status[data-status='succeeded'] {
        background: var(--dcf-alias-state-success-soft, #dcfce7);
        color: var(--dcf-alias-state-success-strong, #166534);
      }
      .harness-workflow__node-status[data-status='failed'] {
        background: var(--dcf-alias-state-danger-soft, #fee2e2);
        color: var(--dcf-alias-state-danger-strong, #991b1b);
      }
      .harness-workflow__node-gate {
        margin-left: auto;
        font-size: 0.5625rem;
        font-weight: 700;
        padding: 0 0.3125rem;
        border-radius: 999px;
        background: var(--dcf-alias-state-warning-soft, #fef3c7);
        color: var(--dcf-alias-state-warning-strong, #92400e);
        text-transform: lowercase;
      }
      .harness-workflow__port {
        position: absolute;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--dcf-alias-surface-elevated, Canvas);
        border: 2px solid var(--dcf-alias-border-strong, #6b7280);
        top: 50%;
        margin-top: -4.5px;
      }
      .harness-workflow__port--in {
        left: -5px;
      }
      .harness-workflow__port--out {
        right: -5px;
      }
      .harness-workflow__node--active .harness-workflow__port {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-workflow__legend {
        list-style: none;
        display: flex;
        flex-wrap: wrap;
        gap: 0.375rem 0.875rem;
        margin: 0;
        padding: 0.5rem 0.75rem;
        border-top: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-workflow__legend li {
        display: inline-flex;
        align-items: center;
        gap: 0.3125rem;
      }
      .harness-workflow__swatch {
        width: 0.5625rem;
        height: 0.5625rem;
        border-radius: 2px;
        background: var(--tone, #6b7280);
      }
      .harness-workflow__swatch[data-tone='llm'] {
        --tone: #8b5cf6;
      }
      .harness-workflow__swatch[data-tone='agent'] {
        --tone: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-workflow__swatch[data-tone='human'] {
        --tone: #f59e0b;
      }
      .harness-workflow__swatch[data-tone='deterministic'] {
        --tone: #16a34a;
      }
      .harness-workflow__swatch[data-tone='branch'] {
        --tone: #16a34a;
      }
      .harness-workflow__subtitle {
        margin: 0;
        font-size: 0.875rem;
        font-weight: 650;
      }
      .harness-workflow__edge-form {
        display: flex;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-workflow__edge-list {
        list-style: none;
        margin: 0.375rem 0 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .harness-workflow__edge {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        font-size: 0.75rem;
      }
      .harness-workflow__link {
        background: transparent;
        border: none;
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
        cursor: pointer;
        font: inherit;
      }
      .harness-workflow__validation {
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        padding: 0.5rem 0.625rem;
        font-size: 0.8125rem;
      }
      .harness-workflow__validation[data-valid='true'] {
        background: var(--dcf-alias-state-success-soft, #dcfce7);
      }
      .harness-workflow__validation[data-valid='false'] {
        background: var(--dcf-alias-state-danger-soft, #fee2e2);
      }
      .harness-workflow__validation ul {
        margin: 0.375rem 0 0;
        padding-left: 1rem;
      }
      .harness-workflow__run {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .harness-workflow__run-form {
        display: flex;
        gap: 0.375rem;
        flex-wrap: wrap;
        align-items: center;
      }
      .harness-workflow__run-result {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        font-size: 0.8125rem;
        padding: 0.5rem 0.625rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
      }
      .harness-workflow__run-summary {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        flex-wrap: wrap;
        margin: 0;
      }
      .harness-workflow__run-time {
        margin: 0;
        color: var(--dcf-alias-text-secondary, #6b7280);
        font-size: 0.75rem;
      }
      .harness-workflow__runs {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }
      .harness-workflow__runs-head {
        display: flex;
        align-items: baseline;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .harness-workflow__empty {
        margin: 0;
        color: var(--dcf-alias-text-secondary, #6b7280);
        font-size: 0.75rem;
      }
      .harness-workflow__hint {
        color: var(--dcf-alias-text-secondary, #6b7280);
        font-size: 0.6875rem;
      }
      .harness-workflow__run-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .harness-workflow__run-chip {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto auto;
        align-items: center;
        gap: 0.5rem;
        width: 100%;
        padding: 0.375rem 0.5rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        cursor: pointer;
        text-align: left;
        font: inherit;
      }
      .harness-workflow__run-chip--active {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-workflow__run-chip-id {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .harness-workflow__run-chip-status {
        font-size: 0.6875rem;
        font-weight: 600;
      }
      .harness-workflow__run-chip-cost {
        font-size: 0.6875rem;
        font-variant-numeric: tabular-nums;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-workflow__state {
        display: inline-flex;
        align-items: center;
        padding: 0 0.375rem;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, color-mix(in srgb, CanvasText 8%, Canvas));
        font-size: 0.6875rem;
        font-weight: 600;
        text-transform: lowercase;
      }
      .harness-workflow__state[data-status='succeeded'] {
        background: var(--dcf-alias-state-success-soft, #dcfce7);
        color: var(--dcf-alias-state-success-strong, #166534);
      }
      .harness-workflow__state[data-status='failed'] {
        background: var(--dcf-alias-state-danger-soft, #fee2e2);
        color: var(--dcf-alias-state-danger-strong, #991b1b);
      }
      .harness-workflow__state[data-status='awaiting_human'] {
        background: var(--dcf-alias-state-warning-soft, #fef3c7);
        color: var(--dcf-alias-state-warning-strong, #92400e);
      }
      .harness-workflow__state[data-status='cancelled'] {
        background: var(--dcf-alias-surface-layer-2, #f3f4f6);
        color: #4b5563;
      }
      .harness-workflow__logs {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }
      .harness-workflow__log-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }
      .harness-workflow__log {
        border-left: 2px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        padding-left: 0.5rem;
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }
      .harness-workflow__log-head {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-workflow__log-line {
        margin: 0;
        white-space: pre-wrap;
        font-size: 0.75rem;
      }
      .harness-workflow__log-line--error {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .harness-workflow__gate {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-workflow__costs {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.75rem;
      }
      .harness-workflow__costs th,
      .harness-workflow__costs td {
        text-align: left;
        padding: 0.25rem 0.375rem;
        border-bottom: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
      }
      .harness-workflow__costs-row--active td {
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 10%, transparent));
      }
      .harness-workflow__button--danger {
        border-color: transparent;
        background: var(--dcf-alias-state-danger-strong, #b91c1c);
        color: var(--dcf-alias-text-inverse, #fff);
      }
      .harness-workflow__button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
      .harness-workflow__link--neutral {
        color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-workflow__link:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-workflow__run-head {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }
      .harness-workflow__run-id {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        overflow-wrap: anywhere;
      }
      .harness-workflow__live {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        font-size: 0.6875rem;
        font-weight: 600;
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .harness-workflow__live-dot {
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 999px;
        background: var(--dcf-alias-state-success, #22c55e);
        animation: harness-workflow-pulse 1.2s ease-in-out infinite;
      }
      .harness-workflow__log-entry {
        border-left: 2px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        padding-left: 0.5rem;
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }
      .harness-workflow__log-entry[data-event='workflow/run-end'] {
        border-left-color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-workflow__log-entry[data-event='workflow/cancel'] {
        border-left-color: var(--dcf-alias-state-danger, #b91c1c);
      }
      .harness-workflow__log-event {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.625rem;
        text-transform: none;
        padding: 0 0.25rem;
        border-radius: 0.25rem;
        background: var(--dcf-alias-surface-layer-2, color-mix(in srgb, CanvasText 8%, Canvas));
        overflow-wrap: anywhere;
      }
      .harness-workflow__state[data-status='running'],
      .harness-workflow__state[data-status='pending'] {
        background: var(--dcf-alias-brand-soft, #dbeafe);
        color: var(--dcf-alias-brand-strong, #1d4ed8);
      }
      .harness-workflow__state[data-status='blocked'] {
        background: var(--dcf-alias-state-warning-soft, #fef3c7);
        color: var(--dcf-alias-state-warning-strong, #92400e);
      }
      @keyframes harness-workflow-pulse {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.35;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .harness-workflow__live-dot {
          animation: none;
        }
      }
      @media (max-width: 768px) {
        .harness-workflow__body {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessWorkflowCanvas
export class HarnessWorkflowCanvas implements OnInit, OnDestroy {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute, { optional: true });

  readonly loading = signal(false);
  readonly error = signal<string | undefined>(undefined);
  readonly message = signal<string | undefined>(undefined);
  readonly workflows = signal<WorkflowView[]>([]);
  readonly agents = signal<AgentProfileView[]>([]);
  readonly selected = signal<WorkflowView | undefined>(undefined);
  readonly doc = signal<WorkflowDocument>(defaultDocument());
  readonly name = signal('Untitled workflow');
  readonly selectedNodeId = signal<string | undefined>(undefined);
  readonly validation = signal<WorkflowValidationResponse | undefined>(undefined);
  readonly run = signal<WorkflowRunView | undefined>(undefined);
  readonly live = signal<WorkflowLiveRun | undefined>(undefined);
  readonly runs = signal<WorkflowRunView[]>([]);
  readonly runInput = signal('');
  readonly starting = signal(false);
  readonly cancelling = signal(false);
  readonly streaming = signal(false);
  readonly edgeFrom = signal('');
  readonly edgeTo = signal('');
  readonly edgeBranch = signal<'' | 'true' | 'false'>('');
  private readonly requestedId = signal<string | undefined>(undefined);
  private readonly nowTick = signal(Date.now());
  private streamAbort: AbortController | undefined;
  private ticker: ReturnType<typeof setInterval> | undefined;

  readonly mix = computed(() => deriveBlockMix(this.doc()));
  readonly selectedNode = computed(() => this.doc().nodes.find((node) => node.id === this.selectedNodeId()));
  readonly stage = computed(() =>
    buildWorkflowStage(this.doc(), {
      selectedNodeId: this.selectedNodeId(),
      pendingNodeId: this.liveRun()?.pendingNodeId,
      blocks: this.blocks(),
      costByBlock: this.run()?.costByBlock,
    })
  );

  readonly meta = computed(() => {
    const nodes = this.doc().nodes;
    return {
      nodes: nodes.length,
      gates: nodes.filter((node) => node.kind === 'human').length,
      cap: this.capValue(),
    };
  });

  private capValue(): string {
    const asNumber = (value: unknown): number | undefined => {
      if (typeof value === 'number' && Number.isFinite(value)) return value;
      if (typeof value === 'string') {
        const parsed = Number(value.replace(/[^0-9.]/g, ''));
        return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
      }
      return undefined;
    };
    const variables = this.doc().variables ?? {};
    const declared = asNumber(variables['cap']) ?? asNumber(variables['perRunCap']) ?? asNumber(variables['budgetCap']);
    if (declared !== undefined) return `$${declared.toFixed(2)}`;
    const summed = this.doc().nodes.reduce((total, node) => total + (asNumber((node.config ?? {})['cap']) ?? 0), 0);
    return summed > 0 ? `$${summed.toFixed(2)}` : '';
  }

  readonly liveRun = computed(() => {
    const live = this.live();
    const view = this.run();
    if (live && view) return mergeWorkflowRunView(live, view);
    return live;
  });
  readonly blocks = computed(() => this.liveRun()?.blocks ?? []);
  readonly logEntries = computed(() => this.liveRun()?.logs ?? []);
  readonly status = computed(() => this.liveRun()?.status ?? this.run()?.status ?? 'pending');
  readonly isActive = computed(() => {
    if (!this.liveRun()) return false;
    const status = this.status();
    return status === 'running' || status === 'pending';
  });
  readonly canCancel = computed(() => {
    if (!this.liveRun()) return false;
    const status = this.status();
    return status === 'running' || status === 'pending' || status === 'awaiting_human';
  });
  readonly elapsedMs = computed(() => {
    const live = this.liveRun();
    if (!live?.startedAt) return undefined;
    const end = live.finishedAt ?? this.nowTick();
    return Math.max(0, end - live.startedAt);
  });

  ngOnInit(): void {
    this.requestedId.set(this.route?.snapshot?.paramMap?.get('workflowId') ?? undefined);
    this.loadWorkflows();
    this.loadAgents();
  }

  ngOnDestroy(): void {
    this.stopStream();
  }

  private loadWorkflows(): void {
    this.loading.set(true);
    this.api
      .workflows()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => {
          this.workflows.set(rows);
          this.loading.set(false);
          const requested = this.requestedId();
          if (requested) {
            const match = rows.find((entry) => entry.id === requested);
            if (match && this.selected()?.id !== match.id) this.select(match);
          }
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  private loadAgents(): void {
    this.api
      .agents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => this.agents.set(rows),
        error: () => this.agents.set([]),
      });
  }

  select(workflow: WorkflowView): void {
    this.stopStream();
    this.selected.set(workflow);
    this.doc.set(clone(workflow.document));
    this.name.set(workflow.name);
    this.selectedNodeId.set(undefined);
    this.validation.set(undefined);
    this.run.set(undefined);
    this.live.set(undefined);
    this.runs.set([]);
    this.starting.set(false);
    this.cancelling.set(false);
    this.error.set(undefined);
    this.message.set(undefined);
    this.loadRuns(workflow.id);
  }

  private loadRuns(id: string): void {
    this.api
      .workflowRuns(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => this.runs.set(rows ?? []),
        error: () => this.runs.set([]),
      });
  }

  reloadRuns(): void {
    const workflow = this.selected();
    if (workflow) this.loadRuns(workflow.id);
  }

  openRun(runId: string): void {
    this.error.set(undefined);
    this.stopStream();
    this.api
      .workflowRun(runId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (run) => {
          this.run.set(run);
          this.live.set(liveRunFromView(run));
          this.loadRunEvents(run);
          if (!isWorkflowRunTerminal(run.status)) this.beginLive(run.id);
        },
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  private loadRunEvents(view: WorkflowRunView): void {
    this.api
      .workflowRunEvents(view.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (events) => {
          this.live.update((live) => {
            const seed = live ?? liveRunFromView(view);
            return mergeWorkflowRunView(replayWorkflowRunEvents(seed, events ?? []), view);
          });
        },
        // A run predating the event log has no history; the run view still
        // renders its persisted block results.
        error: () => undefined,
      });
  }

  formatTime(value: number): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  }

  formatDuration(ms: number): string {
    const totalSeconds = Math.max(0, Math.round(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      return `${hours}h ${minutes % 60}m`;
    }
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  }

  durationOf(startedAt?: number, endedAt?: number): string | undefined {
    if (!startedAt) return undefined;
    const end = endedAt ?? (this.isActive() ? this.nowTick() : startedAt);
    return this.formatDuration(Math.max(0, end - startedAt));
  }

  blockTokens(nodeId: string): number {
    const cost =
      this.run()?.results?.find((result) => result.nodeId === nodeId)?.cost ?? this.run()?.costByBlock?.[nodeId];
    return (cost?.inputTokens ?? 0) + (cost?.outputTokens ?? 0);
  }

  blockCost(nodeId: string): string {
    const view = this.run();
    const result = view?.results?.find((entry) => entry.nodeId === nodeId);
    const cost = result?.cost ?? view?.costByBlock?.[nodeId];
    const currency = cost?.currency ?? view?.currency ?? 'USD';
    return `${cost?.totalCost ?? 0} ${currency}`;
  }

  newWorkflow(): void {
    this.stopStream();
    this.selected.set(undefined);
    this.doc.set(defaultDocument());
    this.name.set('Untitled workflow');
    this.selectedNodeId.set(undefined);
    this.validation.set(undefined);
    this.run.set(undefined);
    this.live.set(undefined);
    this.runs.set([]);
    this.starting.set(false);
    this.cancelling.set(false);
    this.error.set(undefined);
  }

  addBlock(kind: BlockKind): void {
    const block = newBlock(kind);
    this.doc.update((document) => ({
      ...document,
      nodes: [...document.nodes, block],
      ...(kind === 'trigger' && !document.entry ? { entry: block.id } : {}),
    }));
    this.selectedNodeId.set(block.id);
  }

  patchBlock(event: { id: string; patch: Partial<WorkflowBlock> }): void {
    this.doc.update((document) => ({
      ...document,
      nodes: document.nodes.map((node) => (node.id === event.id ? { ...node, ...event.patch } : node)),
    }));
  }

  removeBlock(id: string): void {
    this.doc.update((document) => ({
      ...document,
      nodes: document.nodes.filter((node) => node.id !== id),
      edges: document.edges.filter((edge) => edge.from !== id && edge.to !== id),
    }));
    if (this.selectedNodeId() === id) this.selectedNodeId.set(undefined);
  }

  addEdge(): void {
    const from = this.edgeFrom();
    const to = this.edgeTo();
    if (!from || !to) return;
    const branch = this.edgeBranch();
    this.doc.update((document) => ({
      ...document,
      edges: [...document.edges, { from, to, ...(branch ? { branch } : {}) }],
    }));
    this.edgeFrom.set('');
    this.edgeTo.set('');
    this.edgeBranch.set('');
  }

  removeEdge(index: number): void {
    this.doc.update((document) => ({
      ...document,
      edges: document.edges.filter((_edge, position) => position !== index),
    }));
  }

  save(): void {
    this.error.set(undefined);
    this.message.set(undefined);
    const body = { name: this.name(), document: this.doc() };
    const request = this.selected()
      ? this.api.updateWorkflow(this.selected()!.id, body)
      : this.api.createWorkflow(body);
    this.loading.set(true);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (workflow) => {
        this.loading.set(false);
        this.select(workflow);
        this.message.set('Saved');
        this.loadWorkflows();
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(harnessErrorMessage(error));
      },
    });
  }

  validate(): void {
    this.error.set(undefined);
    this.api
      .validateWorkflowDocument(this.doc())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => this.validation.set(result),
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  publish(): void {
    const workflow = this.selected();
    if (!workflow) return;
    this.error.set(undefined);
    this.api
      .publishWorkflow(workflow.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (version) => {
          this.loadWorkflows();
          this.api
            .workflow(workflow.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: (fresh) => {
                this.select(fresh);
                this.message.set(`Published v${version.revision} (${version.contentHash.slice(0, 8)})`);
              },
            });
        },
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  runWorkflow(): void {
    const workflow = this.selected();
    if (!workflow) return;
    this.error.set(undefined);
    this.message.set(undefined);
    this.stopStream();
    this.run.set(undefined);
    this.live.set(undefined);
    this.starting.set(true);
    this.api
      .runWorkflow(workflow.id, { input: this.runInput(), wait: false })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (run) => {
          this.starting.set(false);
          this.run.set(run);
          this.live.set(liveRunFromView(run));
          this.loadRuns(run.workflowId ?? workflow.id);
          if (!isWorkflowRunTerminal(run.status)) this.beginLive(run.id);
        },
        error: (error: unknown) => {
          this.starting.set(false);
          this.error.set(harnessErrorMessage(error));
        },
      });
  }

  cancelRun(): void {
    const runId = this.liveRun()?.runId ?? this.run()?.id;
    if (!runId || this.cancelling()) return;
    this.error.set(undefined);
    this.cancelling.set(true);
    this.api
      .cancelWorkflowRun(runId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.cancelling.set(false);
          this.live.update((live) =>
            live
              ? {
                  ...live,
                  status: result.status,
                  finishedAt: live.finishedAt ?? Date.now(),
                }
              : live
          );
          this.reconcileRun(runId);
        },
        error: (error: unknown) => {
          this.cancelling.set(false);
          this.error.set(harnessErrorMessage(error));
        },
      });
  }

  resume(decision: string): void {
    const runId = this.liveRun()?.runId ?? this.run()?.id;
    if (!runId) return;
    const workflowId = this.run()?.workflowId ?? this.liveRun()?.workflowId ?? '';
    this.error.set(undefined);
    this.beginLive(runId);
    this.api
      .resumeWorkflowRun(runId, decision)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (next) => {
          this.run.set(next);
          this.live.update((live) => (live ? mergeWorkflowRunView(live, next) : liveRunFromView(next)));
          this.loadRuns(next.workflowId ?? workflowId);
        },
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  private beginLive(runId: string): void {
    this.streamAbort?.abort();
    const controller = new AbortController();
    this.streamAbort = controller;
    this.streaming.set(true);
    this.startTicking();
    void Promise.resolve()
      .then(() =>
        this.api.streamWorkflowRun(runId, {
          signal: controller.signal,
          onEvent: (event) => this.onRunEvent(event),
          onOpen: () => this.streaming.set(true),
          onError: (error: unknown) => {
            this.streaming.set(false);
            if (!controller.signal.aborted) {
              this.error.set(harnessErrorMessage(error));
              this.reconcileRun(runId);
            }
          },
          onClose: () => {
            this.streaming.set(false);
            if (!controller.signal.aborted) this.reconcileRun(runId);
          },
        })
      )
      .catch((error: unknown) => {
        this.streaming.set(false);
        if (!controller.signal.aborted) {
          this.error.set(harnessErrorMessage(error));
        }
      });
  }

  private onRunEvent(event: WorkflowRunEvent): void {
    const current = this.live();
    if (!current || current.runId !== event.runId) return;
    const next = applyWorkflowRunEvent(current, event);
    this.live.set(next);
    if (isWorkflowRunTerminal(next.status)) {
      this.stopTicking();
      this.streaming.set(false);
      this.reconcileRun(event.runId);
    }
  }

  private reconcileRun(runId: string): void {
    this.api
      .workflowRun(runId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (view) => {
          this.run.set(view);
          this.live.update((live) => (live ? mergeWorkflowRunView(live, view) : liveRunFromView(view)));
          this.loadRuns(view.workflowId);
          if (isWorkflowRunTerminal(view.status)) {
            this.streaming.set(false);
            this.stopTicking();
          }
        },
        error: () => undefined,
      });
  }

  private startTicking(): void {
    this.nowTick.set(Date.now());
    if (this.ticker !== undefined) return;
    if (typeof setInterval !== 'function') return;
    this.ticker = setInterval(() => this.nowTick.set(Date.now()), 1000);
  }

  private stopTicking(): void {
    if (this.ticker !== undefined) {
      clearInterval(this.ticker);
      this.ticker = undefined;
    }
  }

  private stopStream(): void {
    this.streamAbort?.abort();
    this.streamAbort = undefined;
    this.streaming.set(false);
    this.stopTicking();
  }
}

function clone(document: WorkflowDocument): WorkflowDocument {
  return JSON.parse(JSON.stringify(document)) as WorkflowDocument;
}
