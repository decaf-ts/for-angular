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
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { TranslateService } from "@ngx-translate/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import { layoutGraph, type GraphLayoutNode } from "./graph-layout";
import type { CycleReport, TaskGraphView } from "../api/types";

/**
 * @description Task-graph canvas (`ngx-decaf-graph-canvas`).
 * @summary Renders the task DAG produced by {@link layoutGraph} as layered
 * nodes and curved edges, validates it for cycles through {@link HarnessUiApi},
 * and exposes keyboard navigation: arrow keys move focus between nodes and
 * layers, space picks a node, and arrow up/down reorders within a layer. An
 * accessible live region announces each move. Accepts either a supplied `graph`
 * input or loads one for a `projectId`.
 * @class GraphCanvas
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-graph-canvas",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  host: { class: "harness-graph" },
  template: `
    <section class="harness-graph" [attr.aria-busy]="loading()">
      <header class="harness-graph__header">
        <h1 class="harness-graph__title">{{ "harness.graph.title" | translate }}</h1>
        <div class="harness-graph__actions">
          <button
            type="button"
            class="harness-graph__button"
            [disabled]="loading() || !layout()"
            (click)="validate()"
          >
            {{ "harness.graph.validate" | translate }}
          </button>
          <button
            type="button"
            class="harness-graph__button harness-graph__button--ghost"
            [disabled]="loading()"
            (click)="reload()"
          >
            {{ "harness.common.retry" | translate }}
          </button>
        </div>
      </header>

      <p class="harness-graph__sr" aria-live="polite">{{ announcement() }}</p>

      @if (error()) {
        <div class="harness-graph__alert" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-graph__button" (click)="reload()">
            {{ "harness.common.retry" | translate }}
          </button>
        </div>
      }

      @if (cycle(); as report) {
        @if (report.hasCycle) {
          <div class="harness-graph__cycle" role="alert">
            <strong>{{ "harness.graph.cycle" | translate }}</strong>
            <span>{{ report.cycle.join(" → ") }}</span>
          </div>
        }
      }

      @if (loading()) {
        <p class="harness-graph__state" role="status">
          {{ "harness.graph.loading" | translate }}
        </p>
      } @else if (layout(); as canvas) {
        @if (!canvas.nodes.length) {
          <p class="harness-graph__state" role="status">
            {{ "harness.graph.empty" | translate }}
          </p>
        } @else {
          <div class="harness-graph__viewport" [style.max-height.px]="height()">
            <svg
              class="harness-graph__svg"
              [attr.viewBox]="'0 0 ' + canvas.width + ' ' + canvas.height"
              [attr.width]="canvas.width"
              [attr.height]="canvas.height"
              role="group"
              [attr.aria-label]="'harness.graph.canvas' | translate"
              aria-describedby="harness-graph-help"
            >
              <g class="harness-graph__edges">
                @for (edge of canvas.edges; track $index) {
                  <path
                    class="harness-graph__edge"
                    [class.is-depends]="edge.kind === 'depends'"
                    [class.is-decomposes]="edge.kind === 'decomposes'"
                    [attr.d]="edge.path"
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
                    [attr.aria-label]="nodeAriaLabel(node)"
                    [attr.aria-pressed]="pickedId() === node.id"
                    [class.is-focused]="focusedId() === node.id"
                    [class.is-picked]="pickedId() === node.id"
                    (focus)="focusedId.set(node.id)"
                    (keydown)="onKey($event, node)"
                    (click)="togglePick(node)"
                  >
                    <rect
                      class="harness-graph__node-box"
                      [attr.x]="node.x"
                      [attr.y]="node.y"
                      [attr.width]="node.width"
                      [attr.height]="node.height"
                      rx="10"
                    />
                    <text
                      class="harness-graph__node-title"
                      [attr.x]="node.x + 12"
                      [attr.y]="node.y + 22"
                    >
                      {{ short(node.title) }}
                    </text>
                    <text
                      class="harness-graph__node-status"
                      [attr.x]="node.x + 12"
                      [attr.y]="node.y + 42"
                    >
                      {{ "harness.graph.status." + node.status | translate }}
                    </text>
                  </g>
                }
              </g>
            </svg>
          </div>
          <p id="harness-graph-help" class="harness-graph__help">
            {{ "harness.graph.help" | translate }}
          </p>
        }
      } @else {
        <p class="harness-graph__state" role="status">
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
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-graph__button {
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
      .harness-graph__button--ghost {
        background: transparent;
      }
      .harness-graph__button:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-graph__button:disabled {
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
        background: var(
          --dcf-alias-state-danger-soft,
          color-mix(in srgb, ActiveText 12%, transparent)
        );
      }
      .harness-graph__alert p {
        margin: 0;
      }
      .harness-graph__viewport {
        overflow: auto;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
      }
      .harness-graph__svg {
        display: block;
        max-width: 100%;
        height: auto;
      }
      .harness-graph__edge {
        fill: none;
        stroke: color-mix(in srgb, CanvasText 32%, transparent);
        stroke-width: 2;
      }
      .harness-graph__edge.is-depends {
        stroke-dasharray: 6 5;
        stroke: color-mix(in srgb, CanvasText 42%, transparent);
      }
      .harness-graph__node {
        cursor: pointer;
        outline: none;
      }
      .harness-graph__node-box {
        fill: var(--dcf-alias-surface-elevated, Canvas);
        stroke: color-mix(in srgb, CanvasText 26%, transparent);
        stroke-width: 1.5;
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
      .harness-graph__help {
        margin: 0;
        font-size: 0.78rem;
        opacity: 0.75;
      }
      @media (max-width: 480px) {
        .harness-graph {
          padding: var(--dcf-alias-space-2, 0.5rem);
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

  readonly projectId = input<string | null>(null);
  readonly graph = input<TaskGraphView | null>(null);
  readonly height = input(420);

  readonly view = signal<TaskGraphView | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly cycle = signal<CycleReport | null>(null);
  readonly orderOverride = signal<string[] | null>(null);
  readonly focusedId = signal<string | null>(null);
  readonly pickedId = signal<string | null>(null);
  readonly announcement = signal("");

  readonly effectiveView = computed<TaskGraphView | null>(
    () => this.graph() ?? this.view()
  );

  readonly layout = computed(() => {
    const view = this.effectiveView();
    if (!view) return null;
    const order = this.orderOverride();
    return layoutGraph(order ? { ...view, order } : view);
  });

  constructor() {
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

  short(title: string): string {
    return title.length > 22 ? `${title.slice(0, 21)}…` : title;
  }

  nodeAriaLabel(node: GraphLayoutNode): string {
    return this.translate.instant("harness.graph.nodeLabel", {
      title: node.title,
      status: this.translate.instant(`harness.graph.status.${node.status}`),
    });
  }

  togglePick(node: GraphLayoutNode): void {
    this.focusedId.set(node.id);
    if (this.pickedId() === node.id) {
      this.pickedId.set(null);
      this.announce("harness.graph.announce.released", { title: node.title });
      return;
    }
    this.pickedId.set(node.id);
    this.announce("harness.graph.announce.picked", { title: node.title });
  }

  onKey(event: KeyboardEvent, node: GraphLayoutNode): void {
    switch (event.key) {
      case " ":
      case "Spacebar":
        event.preventDefault();
        this.togglePick(node);
        return;
      case "Enter":
        event.preventDefault();
        if (this.pickedId()) {
          this.pickedId.set(null);
          this.announce("harness.graph.announce.dropped", { title: node.title });
        }
        return;
      case "ArrowUp":
      case "ArrowDown": {
        event.preventDefault();
        const delta = event.key === "ArrowUp" ? -1 : 1;
        if (this.pickedId() === node.id) {
          this.reorder(node, delta);
        } else {
          this.moveFocusSibling(node, delta);
        }
        return;
      }
      case "ArrowLeft":
      case "ArrowRight": {
        event.preventDefault();
        this.moveFocusLayer(node, event.key === "ArrowLeft" ? -1 : 1);
        return;
      }
      default:
        return;
    }
  }

  private reorder(node: GraphLayoutNode, delta: number): void {
    const layout = this.layout();
    if (!layout) return;
    const layer = layout.layers[node.layer] ?? [];
    const index = layer.indexOf(node.id);
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= layer.length) {
      this.announce("harness.graph.announce.edge", { title: node.title });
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
    this.announce(
      delta < 0 ? "harness.graph.announce.movedUp" : "harness.graph.announce.movedDown",
      { title: node.title }
    );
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
    const elements = Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>("[data-graph-node]")
    );
    const element = elements.find(
      (item) => item.getAttribute("data-graph-node") === id
    );
    this.focusedId.set(id);
    element?.focus();
  }

  private announce(key: string, params: Record<string, string> = {}): void {
    this.announcement.set(this.translate.instant(key, params));
  }
}
