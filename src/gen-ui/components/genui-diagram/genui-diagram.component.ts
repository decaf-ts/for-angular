import { Component, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IGenuiDiagramTheme } from './theme';
import { genuiDiagramTheme } from './theme';
import { layoutDiagram } from '../../diagram-layout';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GENUI_LIMITS } from '../../limits';
import type { GenuiDiagramEdge, GenuiDiagramNode, GenuiDiagramZone, GenuiNode } from '../../types';

/**
 * Category fills and strokes as palette token expressions. Every value resolves
 * through the entry token chain and ends in a `--dcf-color-*` token, so no
 * literal colour is carried here.
 */
const TYPE_STYLE: Record<string, { fill: string; stroke: string }> = {
  focal: {
    fill: 'var(--dsl-g-accent, var(--decaf-accent-color, var(--dcf-color-secondary)))',
    stroke: 'var(--dsl-g-accent, var(--decaf-accent-color, var(--dcf-color-secondary)))',
  },
  backend: {
    fill: 'var(--dsl-g-tint, var(--decaf-tint-color, var(--dcf-color-secondary-tint)))',
    stroke: 'var(--dsl-g-accent, var(--decaf-accent-color, var(--dcf-color-secondary)))',
  },
  store: {
    fill: 'var(--dcf-color-success-tint)',
    stroke: 'var(--dsw-alias-state-success-primary, var(--dcf-color-success-shade))',
  },
  external: {
    fill: 'var(--dcf-color-warning-tint)',
    stroke: 'var(--dsw-alias-state-warn-primary, var(--dcf-color-warning-shade))',
  },
  input: {
    fill: 'var(--dcf-color-primary-tint)',
    stroke: 'var(--dcf-color-primary)',
  },
  optional: {
    fill: 'var(--dcf-color-gray-0)',
    stroke: 'var(--dcf-color-gray-5)',
  },
  security: {
    fill: 'var(--dcf-color-danger-tint)',
    stroke: 'var(--dsw-alias-state-error-primary, var(--dcf-color-danger))',
  },
};

/**
 * @description Renders an SVG architecture diagram from nodes, edges, and zones
 * @summary Delegates geometry to {@link layoutDiagram}, which fits each node to
 * its text (CJK/full-width aware), preserves explicit geometry, auto-places
 * coordinate-less nodes, and routes connectors around occupied nodes. The
 * component caps nodes/edges/zones to {@link GENUI_LIMITS}, styles categories
 * via a small palette token map, and draws the labeled edges and background
 * zones from the computed layout. Renders a localized empty state when there
 * are no nodes.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiDiagramTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet compiles the
 * `_genui-palette.scss` dark mixin, so the published package carries the dark
 * `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiDiagramComponent
 * @example
 * ```html
 * <ngx-decaf-genui-diagram [node]="node" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-diagram',
  templateUrl: './genui-diagram.component.html',
  styleUrl: './genui-diagram.component.scss',
  standalone: true,
})
export class GenuiDiagramComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the diagram renderer. */
  protected readonly theme: IGenuiDiagramTheme = genuiDiagramTheme;
  private readonly i18n = inject(GenuiI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** @description Diagram node with nodes, edges, and zones. */
  readonly node = input.required<GenuiNode>();

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-diagram-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  /** @description Localized empty-state text. */
  readonly emptyText = this.i18n.t('diagram.empty');
  /** @description Diagram title, when supplied. */
  readonly title = computed(() => (this.node() as unknown as { title?: string }).title);
  /** @description Diagram variant attribute, defaulting to `light`. */
  readonly variant = computed(() => (this.node() as unknown as { variant?: string }).variant ?? 'light');

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Read the node's capped nodes, edges, and zones
   * @returns {{nodes: GenuiDiagramNode[], edges: GenuiDiagramEdge[], zones: GenuiDiagramZone[]}}
   * The raw diagram payload sliced to the render limits.
   */
  private raw(): { nodes: GenuiDiagramNode[]; edges: GenuiDiagramEdge[]; zones: GenuiDiagramZone[] } {
    const node = this.node() as unknown as {
      nodes?: GenuiDiagramNode[];
      edges?: GenuiDiagramEdge[];
      zones?: GenuiDiagramZone[];
    };
    return {
      nodes: (node.nodes ?? []).slice(0, GENUI_LIMITS.maxDiagramNodes),
      edges: (node.edges ?? []).slice(0, GENUI_LIMITS.maxDiagramEdges),
      zones: (node.zones ?? []).slice(0, GENUI_LIMITS.maxDiagramZones),
    };
  }

  /** @description Positioned boxes, routed edges, and viewport from {@link layoutDiagram}. */
  readonly layout = computed(() => layoutDiagram(this.raw().nodes, this.raw().edges));

  /** @description Positioned node boxes with fitted label lines. */
  readonly boxes = computed(() => this.layout().boxes);
  /** @description Routed connectors with label anchors. */
  readonly edges = computed(() => this.layout().edges);
  /** @description SVG viewBox covering the laid-out boxes. */
  readonly viewBox = computed(() => `0 0 ${this.layout().width} ${this.layout().height}`);

  /** @description Background zones that declare an explicit position. */
  readonly zones = computed(() =>
    this.raw()
      .zones.filter((zone) => typeof zone.x === 'number' && typeof zone.y === 'number')
      .map((zone) => ({
        label: zone.label,
        x: zone.x ?? 0,
        y: zone.y ?? 0,
        w: zone.w ?? 100,
        h: zone.h ?? 60,
      }))
  );

  /**
   * @description Resolve the fill and stroke for a node category
   * @param {string} type Node type (`focal`, `backend`, `store`, ...).
   * @returns {{fill: string, stroke: string}} The palette entry, defaulting to `backend`.
   */
  styleFor(type: string): { fill: string; stroke: string } {
    return TYPE_STYLE[type] ?? TYPE_STYLE['backend']!;
  }
}
