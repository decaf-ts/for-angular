import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import { layoutGraph, subtreeOf, type GraphLayoutNode } from './graph-layout';
import type { CycleReport, TaskGraphView } from '../api/types';

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;
const MAX_AUTO_SCALE = 1.5;
const MAX_SCALE = 3;

/**
 * @description Task-graph canvas (`ngx-decaf-graph-canvas`).
 * @summary Renders the task DAG produced by {@link layoutGraph} as directed,
 * layered nodes and arrowed edges, validates it for cycles through
 * {@link HarnessUiApi}, and exposes keyboard navigation: arrow keys move focus
 * between nodes and layers, space picks a node, and arrow up/down reorders
 * within a layer. The canvas fills its declared viewport height, centers and
 * scales a small graph up to a capped fit, scrolls a large one, and never
 * shrinks node text below its legible floor. Node titles wrap to two lines with
 * the full title available on hover (`<title>`), keyboard focus, and the
 * accessible name. Accepts either a supplied `graph` input or loads one for a
 * `projectId`.
 * @class GraphCanvas
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-graph-canvas',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  host: { class: 'harness-graph' },
  template: `
    <section class="harness-graph" [attr.aria-busy]="loading()">
      <header class="harness-graph__header">
        <h1 class="harness-graph__title">{{ 'harness.graph.title' | translate }}</h1>
        <div class="harness-graph__actions">
          <button type="button" class="harness-graph__button" [disabled]="loading() || !layout()" (click)="validate()">
            {{ 'harness.graph.validate' | translate }}
          </button>
          <button
            type="button"
            class="harness-graph__button harness-graph__button--ghost"
            [disabled]="loading()"
            (click)="reload()"
          >
            {{ 'harness.common.retry' | translate }}
          </button>
          @if (!error() && !loading() && layout()?.nodes?.length) {
            <button
              type="button"
              class="harness-graph__button harness-graph__button--ghost"
              [attr.aria-expanded]="helpOpen()"
              aria-controls="harness-graph-help-visible"
              (click)="toggleHelp()"
            >
              {{ 'harness.graph.helpToggle' | translate }}
            </button>
          }
        </div>
      </header>

      <p class="harness-graph__sr" aria-live="polite">{{ announcement() }}</p>
      <p id="harness-graph-help" class="harness-graph__sr">
        {{ 'harness.graph.help' | translate }}
      </p>

      @if (error()) {
        <div class="harness-graph__alert" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-graph__button" (click)="reload()">
            {{ 'harness.common.retry' | translate }}
          </button>
        </div>
      } @else if (loading()) {
        <p class="harness-graph__state" role="status">
          {{ 'harness.graph.loading' | translate }}
        </p>
      } @else if (layout(); as canvas) {
        @if (!canvas.nodes.length) {
          <p class="harness-graph__state" role="status">
            {{ 'harness.graph.empty' | translate }}
          </p>
        } @else {
          @if (cycle(); as report) {
            @if (report.hasCycle) {
              <div class="harness-graph__cycle" role="alert">
                <strong>{{ 'harness.graph.cycle' | translate }}</strong>
                <span>{{ report.cycle.join(' → ') }}</span>
              </div>
            }
          }

          <div class="harness-graph__toolbar">
            <div
              class="harness-graph__legend"
              role="group"
              [attr.aria-label]="'harness.graph.legend.title' | translate"
            >
              <span class="harness-graph__legend-item">
                <span class="harness-graph__legend-line harness-graph__legend-line--solid" aria-hidden="true"></span>
                {{ 'harness.graph.legend.decomposes' | translate }}
              </span>
              <span class="harness-graph__legend-item">
                <span class="harness-graph__legend-line harness-graph__legend-line--dashed" aria-hidden="true"></span>
                {{ 'harness.graph.legend.depends' | translate }}
              </span>
            </div>
            <div class="harness-graph__zoom" role="group" [attr.aria-label]="'harness.graph.zoom.group' | translate">
              <button
                type="button"
                class="harness-graph__zoom-button"
                [disabled]="!canZoomOut()"
                [attr.aria-label]="'harness.graph.zoom.out' | translate"
                (click)="zoomOut()"
              >
                −
              </button>
              <button
                type="button"
                class="harness-graph__zoom-button harness-graph__zoom-button--value"
                [attr.aria-label]="'harness.graph.zoom.reset' | translate"
                (click)="resetZoom()"
              >
                {{ zoomLabel() }}
              </button>
              <button
                type="button"
                class="harness-graph__zoom-button"
                [disabled]="!canZoomIn()"
                [attr.aria-label]="'harness.graph.zoom.in' | translate"
                (click)="zoomIn()"
              >
                +
              </button>
            </div>
          </div>

          @if (focusedNode(); as focused) {
            @if (focused.truncated) {
              <p class="harness-graph__focus-title" role="note">
                <span class="harness-graph__focus-label">
                  {{ 'harness.graph.fullTitle' | translate }}
                </span>
                <strong>{{ focused.title }}</strong>
              </p>
            }
          }

          @if (helpOpen()) {
            <p id="harness-graph-help-visible" class="harness-graph__help">
              {{ 'harness.graph.help' | translate }}
            </p>
          }

          <div class="harness-graph__stage" [class.has-inspector]="pickedNode()">
            <div
              #viewport
              class="harness-graph__viewport"
              tabindex="0"
              role="region"
              [attr.aria-label]="'harness.graph.canvas' | translate"
              aria-describedby="harness-graph-help"
              [style.height.px]="height()"
              (keydown)="onViewportKey($event)"
            >
              <svg
                class="harness-graph__svg"
                [attr.viewBox]="'0 0 ' + canvas.width + ' ' + canvas.height"
                [style.width.px]="scaledWidth()"
                [style.height.px]="scaledHeight()"
                role="group"
                [attr.aria-label]="'harness.graph.canvas' | translate"
              >
                <defs>
                  <marker
                    id="harness-graph-arrow"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto"
                    markerUnits="userSpaceOnUse"
                  >
                    <path
                      class="harness-graph__arrow"
                      d="M0,0 L10,5 L0,10 z"
                      fill="var(--dcf-alias-text-tertiary, CanvasText)"
                    />
                  </marker>
                </defs>
                <g class="harness-graph__edges">
                  @for (edge of canvas.edges; track edge.id) {
                    <path
                      class="harness-graph__edge"
                      [class.is-depends]="edge.kind === 'depends'"
                      [class.is-decomposes]="edge.kind === 'decomposes'"
                      [attr.d]="edge.path"
                      marker-end="url(#harness-graph-arrow)"
                    />
                  }
                </g>
                <g class="harness-graph__nodes">
                  @for (node of canvas.nodes; track node.id) {
                    <g
                      class="harness-graph__node"
                      tabindex="0"
                      role="button"
                      [attr.data-graph-node]="node.id"
                      [attr.data-status]="node.status"
                      [attr.data-priority]="node.priority ?? 'none'"
                      [attr.aria-label]="nodeAriaLabel(node)"
                      [attr.aria-pressed]="pickedId() === node.id"
                      [class.is-focused]="focusedId() === node.id"
                      [class.is-picked]="pickedId() === node.id"
                      (focus)="focusedId.set(node.id)"
                      (keydown)="onKey($event, node)"
                      (click)="togglePick(node)"
                    >
                      <title>{{ node.title }} — {{ 'harness.graph.status.' + node.status | translate }}</title>
                      <rect
                        class="harness-graph__node-accent"
                        [attr.x]="node.x"
                        [attr.y]="node.y + 6"
                        width="4"
                        [attr.height]="node.height - 12"
                        rx="2"
                      />
                      <rect
                        class="harness-graph__node-box"
                        [attr.x]="node.x"
                        [attr.y]="node.y"
                        [attr.width]="node.width"
                        [attr.height]="node.height"
                        rx="10"
                      />
                      <text class="harness-graph__node-title" [attr.x]="node.x + 12" [attr.y]="node.y + 22">
                        @for (line of node.lines; track $index) {
                          <tspan [attr.x]="node.x + 12" [attr.dy]="$index === 0 ? 0 : 16">{{ line }}</tspan>
                        }
                      </text>
                      <text
                        class="harness-graph__node-status"
                        [attr.x]="node.x + 12"
                        [attr.y]="node.y + node.height - 9"
                      >
                        {{ 'harness.graph.status.' + node.status | translate }}
                      </text>
                    </g>
                  }
                </g>
              </svg>
            </div>
            @if (pickedNode(); as picked) {
              <aside
                class="harness-graph__inspector"
                role="region"
                [attr.aria-label]="'harness.graph.inspector.title' | translate"
              >
                <div class="harness-graph__inspector-head">
                  <h2 class="harness-graph__inspector-title">{{ picked.title }}</h2>
                  <button
                    type="button"
                    class="harness-graph__inspector-close"
                    [attr.aria-label]="'harness.graph.inspector.close' | translate"
                    (click)="release()"
                  >
                    ×
                  </button>
                </div>
                <dl class="harness-graph__inspector-meta">
                  <div>
                    <dt>{{ 'harness.graph.inspector.status' | translate }}</dt>
                    <dd>{{ 'harness.graph.status.' + picked.status | translate }}</dd>
                  </div>
                  @if (picked.priority) {
                    <div>
                      <dt>{{ 'harness.graph.inspector.priority' | translate }}</dt>
                      <dd [attr.data-priority]="picked.priority">
                        {{ 'harness.graph.priority.' + picked.priority | translate }}
                      </dd>
                    </div>
                  }
                  @if (picked.assignee) {
                    <div>
                      <dt>{{ 'harness.graph.inspector.owner' | translate }}</dt>
                      <dd>{{ picked.assignee }}</dd>
                    </div>
                  }
                  <div>
                    <dt>{{ 'harness.graph.inspector.layer' | translate }}</dt>
                    <dd>{{ picked.layer + 1 }}</dd>
                  </div>
                </dl>

                @if (relations().parent; as parent) {
                  <section class="harness-graph__inspector-group">
                    <h3>{{ 'harness.graph.inspector.parent' | translate }}</h3>
                    <button type="button" class="harness-graph__inspector-link" (click)="focusById(parent.id)">
                      {{ parent.title }}
                    </button>
                  </section>
                }

                @if (relations().dependsOn.length) {
                  <section class="harness-graph__inspector-group">
                    <h3>{{ 'harness.graph.inspector.dependsOn' | translate }}</h3>
                    <ul>
                      @for (item of relations().dependsOn; track item.id) {
                        <li>
                          <button type="button" class="harness-graph__inspector-link" (click)="focusById(item.id)">
                            {{ item.title }}
                          </button>
                          <span class="harness-graph__inspector-state">
                            {{ 'harness.graph.status.' + item.status | translate }}
                          </span>
                        </li>
                      }
                    </ul>
                  </section>
                }

                @if (relations().dependents.length) {
                  <section class="harness-graph__inspector-group">
                    <h3>{{ 'harness.graph.inspector.dependents' | translate }}</h3>
                    <ul>
                      @for (item of relations().dependents; track item.id) {
                        <li>
                          <button type="button" class="harness-graph__inspector-link" (click)="focusById(item.id)">
                            {{ item.title }}
                          </button>
                          <span class="harness-graph__inspector-state">
                            {{ 'harness.graph.status.' + item.status | translate }}
                          </span>
                        </li>
                      }
                    </ul>
                  </section>
                }

                @if (relations().children.length) {
                  <section class="harness-graph__inspector-group">
                    <h3>{{ 'harness.graph.inspector.children' | translate }}</h3>
                    <ul>
                      @for (item of relations().children; track item.id) {
                        <li>
                          <button type="button" class="harness-graph__inspector-link" (click)="focusById(item.id)">
                            {{ item.title }}
                          </button>
                          <span class="harness-graph__inspector-state">
                            {{ 'harness.graph.status.' + item.status | translate }}
                          </span>
                        </li>
                      }
                    </ul>
                  </section>
                }

                <p class="harness-graph__inspector-id">{{ picked.id }}</p>
              </aside>
            }
          </div>
        }
      } @else {
        <p class="harness-graph__state" role="status">
          {{ 'harness.graph.empty' | translate }}
        </p>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-graph {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
      }
      .harness-graph__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-graph__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
      }
      .harness-graph__actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-graph__button,
      .harness-graph__zoom-button {
        min-height: 36px;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        font: inherit;
        cursor: pointer;
        transition:
          background-color var(--dcf-alias-motion-fast, 120ms) var(--dcf-alias-easing-standard, ease),
          border-color var(--dcf-alias-motion-fast, 120ms) var(--dcf-alias-easing-standard, ease);
      }
      .harness-graph__button--ghost {
        background: transparent;
      }
      .harness-graph__button:focus-visible,
      .harness-graph__zoom-button:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-graph__button:disabled,
      .harness-graph__zoom-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-graph__sr {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
        border: 0;
      }
      .harness-graph__alert,
      .harness-graph__cycle {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
      }
      .harness-graph__alert,
      .harness-graph__cycle {
        border: 1px solid var(--dcf-alias-state-danger, ActiveText);
        background: var(--dcf-alias-state-danger-soft, color-mix(in srgb, ActiveText 12%, transparent));
      }
      .harness-graph__alert p {
        margin: 0;
      }
      .harness-graph__toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-graph__legend {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dcf-alias-space-3, 0.75rem);
        font-size: 0.78rem;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-graph__legend-item {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .harness-graph__legend-line {
        display: inline-block;
        width: 28px;
        height: 0;
        border-top: 2px solid var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .harness-graph__legend-line--dashed {
        border-top-style: dashed;
      }
      .harness-graph__zoom {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .harness-graph__zoom-button {
        min-width: 36px;
        padding: 0 var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-graph__zoom-button--value {
        font-variant-numeric: tabular-nums;
        min-width: 56px;
      }
      .harness-graph__focus-title {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-left: 3px solid var(--dcf-alias-brand-primary, Highlight);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        font-size: 0.85rem;
      }
      .harness-graph__focus-label {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        text-transform: uppercase;
        letter-spacing: 0.04em;
        font-size: 0.7rem;
      }
      .harness-graph__help {
        margin: 0;
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
        font-size: 0.8rem;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-graph__stage {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--dcf-alias-space-3, 0.75rem);
        align-items: stretch;
      }
      .harness-graph__stage.has-inspector {
        grid-template-columns: minmax(0, 1fr) minmax(240px, 320px);
      }
      .harness-graph__viewport {
        display: flex;
        overflow: auto;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        scroll-padding: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-graph__viewport:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: -2px;
      }
      .harness-graph__svg {
        display: block;
        flex: 0 0 auto;
        margin: auto;
      }
      .harness-graph__edge {
        fill: none;
        stroke: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 58%, Canvas));
        stroke-width: 2;
      }
      .harness-graph__edge.is-decomposes {
        stroke-dasharray: none;
      }
      .harness-graph__edge.is-depends {
        stroke-dasharray: 6 5;
      }
      .harness-graph__arrow {
        stroke: none;
      }
      .harness-graph__node {
        cursor: pointer;
        outline: none;
      }
      .harness-graph__node-accent {
        fill: transparent;
      }
      .harness-graph__node[data-priority='low'] .harness-graph__node-accent {
        fill: #6b7280;
      }
      .harness-graph__node[data-priority='medium'] .harness-graph__node-accent {
        fill: #2563eb;
      }
      .harness-graph__node[data-priority='high'] .harness-graph__node-accent {
        fill: #d97706;
      }
      .harness-graph__node[data-priority='critical'] .harness-graph__node-accent {
        fill: #dc2626;
      }
      .harness-graph__node[data-status='done'] .harness-graph__node-box {
        stroke: #16a34a;
      }
      .harness-graph__node[data-status='in_progress'] .harness-graph__node-box {
        stroke: #2563eb;
      }
      .harness-graph__node[data-status='in_review'] .harness-graph__node-box {
        stroke: #d97706;
      }
      .harness-graph__node[data-status='blocked'] .harness-graph__node-box {
        stroke: #dc2626;
      }
      .harness-graph__inspector {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        overflow: auto;
        max-height: 100%;
      }
      .harness-graph__inspector-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-graph__inspector-title {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        line-height: 1.3;
      }
      .harness-graph__inspector-close {
        flex: 0 0 auto;
        width: 32px;
        height: 32px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: transparent;
        color: inherit;
        font-size: 1.1rem;
        cursor: pointer;
      }
      .harness-graph__inspector-close:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-graph__inspector-meta {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
      }
      .harness-graph__inspector-meta dt {
        margin: 0;
        font-size: 0.68rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .harness-graph__inspector-meta dd {
        margin: 0;
        font-size: 0.85rem;
        font-weight: 600;
      }
      .harness-graph__inspector-meta dd[data-priority='critical'] {
        color: #dc2626;
      }
      .harness-graph__inspector-group h3 {
        margin: 0 0 var(--dcf-alias-space-1, 0.25rem);
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .harness-graph__inspector-group ul {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-graph__inspector-group li {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-graph__inspector-link {
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--dcf-alias-brand-primary, Highlight);
        font: inherit;
        font-size: 0.82rem;
        text-align: left;
        cursor: pointer;
      }
      .harness-graph__inspector-link:hover {
        text-decoration: underline;
      }
      .harness-graph__inspector-link:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-graph__inspector-state {
        flex: 0 0 auto;
        font-size: 0.7rem;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .harness-graph__inspector-id {
        margin: auto 0 0;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.68rem;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        word-break: break-all;
      }
      @media (max-width: 900px) {
        .harness-graph__stage.has-inspector {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      .harness-graph__node-box {
        fill: var(--dcf-alias-surface-elevated, Canvas);
        stroke: color-mix(in srgb, CanvasText 26%, transparent);
        stroke-width: 1.5;
        transition:
          fill var(--dcf-alias-motion-fast, 120ms) var(--dcf-alias-easing-standard, ease),
          stroke var(--dcf-alias-motion-fast, 120ms) var(--dcf-alias-easing-standard, ease);
      }
      .harness-graph__node-title {
        fill: var(--dcf-alias-text-primary, CanvasText);
        font-size: 13px;
        font-weight: 600;
      }
      .harness-graph__node-status {
        fill: color-mix(in srgb, CanvasText 70%, Canvas);
        font-size: 11px;
      }
      .harness-graph__node.is-focused .harness-graph__node-box,
      .harness-graph__node:focus-visible .harness-graph__node-box {
        stroke: var(--dcf-alias-border-focus, Highlight);
        stroke-width: 2.5;
      }
      .harness-graph__node.is-picked .harness-graph__node-box {
        fill: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 18%, transparent));
        stroke: var(--dcf-alias-brand-primary, Highlight);
      }
      .harness-graph__state {
        margin: 0;
        padding: var(--dcf-alias-space-4, 1rem);
        text-align: center;
        opacity: 0.85;
      }
      @media (max-width: 480px) {
        .harness-graph {
          padding: var(--dcf-alias-space-2, 0.5rem);
        }
        .harness-graph__node-title {
          font-size: 13px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .harness-graph__button,
        .harness-graph__zoom-button,
        .harness-graph__node-box {
          transition: none;
        }
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is GraphCanvas
export class GraphCanvas {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly viewportRef = viewChild<ElementRef<HTMLElement>>('viewport');

  private resizeObserver: ResizeObserver | null = null;
  private observedElement: HTMLElement | null = null;

  /** Project whose task graph is loaded when no `graph` is supplied. */
  readonly projectId = input<string | null>(null);
  /** Optional subtree root; restricts the canvas to that task's decomposition. */
  readonly rootTaskId = input<string | null>(null);
  /** Pre-supplied task graph; takes precedence over loading by `projectId`. */
  readonly graph = input<TaskGraphView | null>(null);
  /** Declared viewport height of the scrollable canvas, in pixels. */
  readonly height = input(420);
  /** Select the first laid-out node on load so the inspector opens immediately. */
  readonly autoSelect = input(false);

  readonly view = signal<TaskGraphView | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly cycle = signal<CycleReport | null>(null);
  readonly orderOverride = signal<string[] | null>(null);
  readonly focusedId = signal<string | null>(null);
  readonly pickedId = signal<string | null>(null);
  readonly announcement = signal('');
  readonly zoom = signal(1);
  readonly helpOpen = signal(false);
  readonly viewportWidth = signal(0);

  readonly effectiveView = computed<TaskGraphView | null>(() => {
    const source = this.graph() ?? this.view();
    if (!source) return null;
    return subtreeOf(source, this.rootTaskId());
  });

  readonly layout = computed(() => {
    const view = this.effectiveView();
    if (!view) return null;
    const order = this.orderOverride();
    return layoutGraph(order ? { ...view, order } : view);
  });

  readonly focusedNode = computed<GraphLayoutNode | null>(
    () => this.layout()?.nodes.find((node) => node.id === this.focusedId()) ?? null
  );

  readonly pickedNode = computed<GraphLayoutNode | null>(
    () => this.layout()?.nodes.find((node) => node.id === this.pickedId()) ?? null
  );

  readonly relations = computed<{
    parent: GraphLayoutNode | null;
    children: GraphLayoutNode[];
    dependsOn: GraphLayoutNode[];
    dependents: GraphLayoutNode[];
  }>(() => {
    const picked = this.pickedNode();
    const layout = this.layout();
    const view = this.effectiveView();
    if (!picked || !layout || !view) {
      return { parent: null, children: [], dependsOn: [], dependents: [] };
    }
    const byId = new Map(layout.nodes.map((node) => [node.id, node]));
    const children: GraphLayoutNode[] = [];
    const dependsOn: GraphLayoutNode[] = [];
    const dependents: GraphLayoutNode[] = [];
    for (const edge of view.edges) {
      if (edge.kind === 'decomposes' && edge.from === picked.id) {
        const child = byId.get(edge.to);
        if (child) children.push(child);
      }
      if (edge.kind === 'depends') {
        if (edge.from === picked.id) {
          const target = byId.get(edge.to);
          if (target) dependsOn.push(target);
        }
        if (edge.to === picked.id) {
          const source = byId.get(edge.from);
          if (source) dependents.push(source);
        }
      }
    }
    const parentId = view.nodes.find((node) => node.id === picked.id)?.parentId;
    return {
      parent: parentId ? (byId.get(parentId) ?? null) : null,
      children,
      dependsOn,
      dependents,
    };
  });

  readonly autoScale = computed(() => {
    const canvas = this.layout();
    if (!canvas || !canvas.nodes.length) return 1;
    const width = this.viewportWidth();
    const height = this.height();
    const fitW = width > 0 ? width / canvas.width : Number.POSITIVE_INFINITY;
    const fitH = height > 0 ? height / canvas.height : Number.POSITIVE_INFINITY;
    const fit = Math.min(fitW, fitH);
    if (!Number.isFinite(fit)) return 1;
    return fit >= 1 ? Math.min(fit, MAX_AUTO_SCALE) : 1;
  });

  readonly scale = computed(() => Math.min(MAX_SCALE, Math.max(MIN_ZOOM, this.autoScale() * this.zoom())));

  readonly scaledWidth = computed(() => Math.round((this.layout()?.width ?? 0) * this.scale()));

  readonly scaledHeight = computed(() => Math.round((this.layout()?.height ?? 0) * this.scale()));

  readonly zoomLabel = computed(() => `${Math.round(this.scale() * 100)}%`);

  constructor() {
    this.destroyRef.onDestroy(() => this.resizeObserver?.disconnect());
    effect(() => {
      const element = this.viewportRef()?.nativeElement ?? null;
      untracked(() => this.observeViewport(element));
    });
    effect(() => {
      const autoSelect = this.autoSelect();
      const layout = this.layout();
      if (!autoSelect || !layout || !layout.nodes.length) return;
      untracked(() => {
        const current = this.pickedId();
        if (current && layout.nodes.some((node) => node.id === current)) return;
        this.pickedId.set(layout.nodes[0].id);
      });
    });
    effect(() => {
      const supplied = this.graph();
      if (supplied) {
        untracked(() => {
          this.view.set(supplied);
          this.orderOverride.set(null);
          this.validate(supplied);
        });
        return;
      }
      const projectId = this.projectId();
      untracked(() => this.load(projectId ?? undefined));
    });
  }

  reload(): void {
    if (this.graph()) {
      this.validate(this.graph() ?? undefined);
      return;
    }
    this.load(this.projectId() ?? undefined);
  }

  load(projectId?: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .graph(projectId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (view) => {
          this.view.set(view);
          this.orderOverride.set(null);
          this.loading.set(false);
          this.validate(view);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  validate(view?: TaskGraphView | null): void {
    const current = view ?? this.effectiveView();
    if (!current) return;
    if (!current.edges.length) {
      this.cycle.set({ hasCycle: false, cycle: [] });
      return;
    }
    this.api
      .validateGraph(current.edges)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (report) => this.cycle.set(report),
        error: () => this.cycle.set(null),
      });
  }

  /**
   * @description Increase the manual zoom by one step, capped at the maximum.
   * @returns {void}
   */
  zoomIn(): void {
    this.zoom.update((value) => Math.min(MAX_ZOOM, round(value + ZOOM_STEP)));
  }

  /**
   * @description Decrease the manual zoom by one step, floored at 100%.
   * @returns {void}
   */
  zoomOut(): void {
    this.zoom.update((value) => Math.max(MIN_ZOOM, round(value - ZOOM_STEP)));
  }

  /**
   * @description Reset the manual zoom factor back to 100%.
   * @returns {void}
   */
  resetZoom(): void {
    this.zoom.set(1);
  }

  /**
   * @description Whether the zoom can be increased further.
   * @returns {boolean} `true` when below the maximum zoom.
   */
  canZoomIn(): boolean {
    return this.zoom() < MAX_ZOOM;
  }

  /**
   * @description Whether the zoom can be decreased further.
   * @returns {boolean} `true` when above the minimum zoom.
   */
  canZoomOut(): boolean {
    return this.zoom() > MIN_ZOOM;
  }

  /**
   * @description Toggle the inline keyboard/help hint visibility.
   * @returns {void}
   */
  toggleHelp(): void {
    this.helpOpen.update((value) => !value);
  }

  /**
   * @description Handle viewport-level keyboard scrolling and zoom shortcuts.
   * @summary Ignores events that did not originate on the viewport itself,
   * then scrolls by a fixed step on the arrow keys and zooms on `+`/`-`.
   * @param {KeyboardEvent} event - the keydown event on the viewport.
   * @returns {void}
   */
  onViewportKey(event: KeyboardEvent): void {
    const element = this.viewportRef()?.nativeElement;
    if (!element || event.target !== element) return;
    const step = 48;
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        element.scrollTop -= step;
        return;
      case 'ArrowDown':
        event.preventDefault();
        element.scrollTop += step;
        return;
      case 'ArrowLeft':
        event.preventDefault();
        element.scrollLeft -= step;
        return;
      case 'ArrowRight':
        event.preventDefault();
        element.scrollLeft += step;
        return;
      case '+':
      case '=':
        event.preventDefault();
        this.zoomIn();
        return;
      case '-':
      case '_':
        event.preventDefault();
        this.zoomOut();
        return;
      default:
        return;
    }
  }

  nodeAriaLabel(node: GraphLayoutNode): string {
    return this.translate.instant('harness.graph.nodeLabel', {
      title: node.title,
      status: this.translate.instant(`harness.graph.status.${node.status}`),
    });
  }

  /**
   * @description Clear the selected node and close the inspector.
   * @returns {void}
   */
  release(): void {
    this.pickedId.set(null);
    this.announcement.set('');
  }

  /**
   * @description Move keyboard focus to a related node by id.
   * @param {string} id - the target node id.
   * @returns {void}
   */
  focusById(id: string): void {
    this.focusNode(id);
  }

  togglePick(node: GraphLayoutNode): void {
    this.focusedId.set(node.id);
    if (this.pickedId() === node.id) {
      this.pickedId.set(null);
      this.announce('harness.graph.announce.released', { title: node.title });
      return;
    }
    this.pickedId.set(node.id);
    this.announce('harness.graph.announce.picked', { title: node.title });
  }

  onKey(event: KeyboardEvent, node: GraphLayoutNode): void {
    switch (event.key) {
      case ' ':
      case 'Spacebar':
        event.preventDefault();
        this.togglePick(node);
        return;
      case 'Enter':
        event.preventDefault();
        if (this.pickedId()) {
          this.pickedId.set(null);
          this.announce('harness.graph.announce.dropped', { title: node.title });
        }
        return;
      case 'ArrowUp':
      case 'ArrowDown': {
        event.preventDefault();
        const delta = event.key === 'ArrowUp' ? -1 : 1;
        if (this.pickedId() === node.id) {
          this.reorder(node, delta);
        } else {
          this.moveFocusSibling(node, delta);
        }
        return;
      }
      case 'ArrowLeft':
      case 'ArrowRight': {
        event.preventDefault();
        this.moveFocusLayer(node, event.key === 'ArrowLeft' ? -1 : 1);
        return;
      }
      default:
        return;
    }
  }

  private observeViewport(element: HTMLElement | null): void {
    if (!element) {
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
      this.observedElement = null;
      return;
    }
    if (this.observedElement === element) {
      this.measureViewport(element);
      return;
    }
    this.resizeObserver?.disconnect();
    this.observedElement = element;
    this.measureViewport(element);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.measureViewport(element));
      this.resizeObserver.observe(element);
    }
  }

  private measureViewport(element: HTMLElement): void {
    const width = Math.max(0, Math.round(element.clientWidth));
    if (width !== this.viewportWidth()) this.viewportWidth.set(width);
  }

  private reorder(node: GraphLayoutNode, delta: number): void {
    const layout = this.layout();
    if (!layout) return;
    const layer = layout.layers[node.layer] ?? [];
    const index = layer.indexOf(node.id);
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= layer.length) {
      this.announce('harness.graph.announce.edge', { title: node.title });
      return;
    }
    const neighborId = layer[targetIndex];
    const currentOrder = this.orderOverride() ?? this.effectiveView()?.order ?? [];
    const order = [...currentOrder];
    const from = order.indexOf(node.id);
    const to = order.indexOf(neighborId);
    if (from < 0 || to < 0) return;
    [order[from], order[to]] = [order[to], order[from]];
    this.orderOverride.set(order);
    this.focusedId.set(node.id);
    this.announce(delta < 0 ? 'harness.graph.announce.movedUp' : 'harness.graph.announce.movedDown', {
      title: node.title,
    });
    setTimeout(() => this.focusNode(node.id), 0);
  }

  private moveFocusSibling(node: GraphLayoutNode, delta: number): void {
    const layout = this.layout();
    if (!layout) return;
    const layer = layout.layers[node.layer] ?? [];
    const index = layer.indexOf(node.id);
    const target = layer[index + delta];
    if (target) this.focusNode(target);
  }

  private moveFocusLayer(node: GraphLayoutNode, delta: number): void {
    const layout = this.layout();
    if (!layout) return;
    const targetLayerIndex = node.layer + delta;
    const layer = layout.layers[targetLayerIndex];
    if (!layer || !layer.length) return;
    const byId = new Map(layout.nodes.map((item) => [item.id, item]));
    const current = byId.get(node.id);
    const currentY = current?.y ?? 0;
    let best = layer[0];
    let bestDelta = Number.POSITIVE_INFINITY;
    for (const id of layer) {
      const candidate = byId.get(id);
      const distance = Math.abs((candidate?.y ?? 0) - currentY);
      if (distance < bestDelta) {
        best = id;
        bestDelta = distance;
      }
    }
    this.focusNode(best);
  }

  private focusNode(id: string): void {
    const elements = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[data-graph-node]'));
    const element = elements.find((item) => item.getAttribute('data-graph-node') === id);
    this.focusedId.set(id);
    element?.focus();
  }

  private announce(key: string, params: Record<string, string> = {}): void {
    this.announcement.set(this.translate.instant(key, params));
  }
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
