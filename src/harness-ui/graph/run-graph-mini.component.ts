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
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { TranslateService } from "@ngx-translate/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import { layoutGraph, subtreeOf } from "./graph-layout";
import type { TaskGraphView } from "../api/types";

/**
 * @description Compact task-graph summary (`ngx-decaf-run-graph-mini`).
 * @summary Read-only miniature of the task graph used inside run and project
 * cards. Renders the layout from a supplied `graph` input or loads one for a
 * `projectId`, and shows a translated node/edge summary line.
 * @class RunGraphMini
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-run-graph-mini",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  host: { class: "harness-run-graph" },
  template: `
    <section class="harness-run-graph" [attr.aria-busy]="loading()">
      <h2 class="harness-run-graph__title">
        {{ label() || ("harness.graph.miniTitle" | translate) }}
      </h2>

      @if (error()) {
        <p class="harness-run-graph__state harness-run-graph__state--error" role="alert">
          {{ error() }}
        </p>
      } @else if (loading()) {
        <p class="harness-run-graph__state" role="status">
          {{ "harness.graph.loading" | translate }}
        </p>
      } @else if (layout(); as canvas) {
        @if (!canvas.nodes.length) {
          <p class="harness-run-graph__state" role="status">
            {{ "harness.graph.empty" | translate }}
          </p>
        } @else {
          <div
            class="harness-run-graph__viewport"
            role="group"
            tabindex="0"
            [attr.aria-label]="label() || ('harness.graph.miniTitle' | translate)"
          >
            <svg
              class="harness-run-graph__svg"
              [attr.viewBox]="'0 0 ' + canvas.width + ' ' + canvas.height"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              [attr.aria-label]="summary()"
            >
              <g>
                @for (edge of canvas.edges; track $index) {
                  <path
                    class="harness-run-graph__edge"
                    [class.is-depends]="edge.kind === 'depends'"
                    [attr.d]="edge.path"
                  />
                }
              </g>
              <g>
                @for (node of canvas.nodes; track node.id) {
                  <g class="harness-run-graph__node">
                    <title>{{ node.title }} — {{ "harness.graph.status." + node.status | translate }}</title>
                    <rect
                      [attr.x]="node.x"
                      [attr.y]="node.y"
                      [attr.width]="node.width"
                      [attr.height]="node.height"
                      rx="8"
                    />
                    <text [attr.x]="node.x + 10" [attr.y]="node.y + 24">
                      {{ node.title.length > 18 ? node.title.slice(0, 17) + "…" : node.title }}
                    </text>
                    <text class="harness-run-graph__node-status" [attr.x]="node.x + 10" [attr.y]="node.y + 42">
                      {{ "harness.graph.status." + node.status | translate }}
                    </text>
                  </g>
                }
              </g>
            </svg>
          </div>
        }
      } @else {
        <p class="harness-run-graph__state" role="status">
          {{ "harness.graph.empty" | translate }}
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
      .harness-run-graph {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-run-graph__title {
        margin: 0;
        font-size: 0.9rem;
        font-weight: 600;
      }
      .harness-run-graph__viewport {
        overflow: auto;
        max-height: 220px;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
      }
      .harness-run-graph__viewport:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-run-graph__svg {
        display: block;
        width: 100%;
        height: auto;
      }
      .harness-run-graph__edge {
        fill: none;
        stroke: color-mix(in srgb, CanvasText 30%, transparent);
        stroke-width: 1.5;
      }
      .harness-run-graph__edge.is-depends {
        stroke-dasharray: 5 4;
      }
      .harness-run-graph__node rect {
        fill: var(--dcf-alias-surface-elevated, Canvas);
        stroke: color-mix(in srgb, CanvasText 24%, transparent);
        stroke-width: 1.25;
      }
      .harness-run-graph__node text {
        fill: var(--dcf-alias-text-primary, CanvasText);
        font-size: 11px;
      }
      .harness-run-graph__node-status {
        fill: color-mix(in srgb, CanvasText 68%, Canvas);
        font-size: 10px;
      }
      .harness-run-graph__state {
        margin: 0;
        font-size: 0.82rem;
        opacity: 0.85;
      }
      .harness-run-graph__state--error {
        color: var(--dcf-alias-state-danger, ActiveText);
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is RunGraphMini
export class RunGraphMini {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translate = inject(TranslateService);

  readonly graph = input<TaskGraphView | null>(null);
  readonly projectId = input<string | null>(null);
  readonly rootTaskId = input<string | null>(null);
  readonly label = input("");

  readonly view = signal<TaskGraphView | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly effectiveView = computed<TaskGraphView | null>(() => {
    const source = this.graph() ?? this.view();
    if (!source) return null;
    return subtreeOf(source, this.rootTaskId());
  });

  readonly layout = computed(() => {
    const view = this.effectiveView();
    return view ? layoutGraph(view) : null;
  });

  readonly summary = computed(() => {
    const layout = this.layout();
    return this.translate.instant("harness.graph.miniSummary", {
      nodes: String(layout?.nodes.length ?? 0),
      edges: String(layout?.edges.length ?? 0),
    });
  });

  constructor() {
    effect(() => {
      const supplied = this.graph();
      if (supplied) {
        untracked(() => {
          this.view.set(supplied);
          this.error.set(null);
          this.loading.set(false);
        });
        return;
      }
      const projectId = this.projectId();
      untracked(() => this.load(projectId ?? undefined));
    });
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
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }
}
