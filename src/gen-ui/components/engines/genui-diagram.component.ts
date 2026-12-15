import { Component, computed, inject, input } from '@angular/core';
import { layoutDiagram } from '../../diagram-layout';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GENUI_LIMITS } from '../../limits';
import type { GenuiDiagramEdge, GenuiDiagramNode, GenuiDiagramZone, GenuiNode } from '../../types';

const TYPE_STYLE: Record<string, { fill: string; stroke: string }> = {
  focal: { fill: 'var(--decaf-accent-color, #3b5bdb)', stroke: 'var(--decaf-accent-color, #3b5bdb)' },
  backend: { fill: '#e8f0fe', stroke: '#4c6ef5' },
  store: { fill: '#e6fcf5', stroke: '#0ca678' },
  external: { fill: '#fff4e6', stroke: '#e8590c' },
  input: { fill: '#f3f0ff', stroke: '#7048e8' },
  optional: { fill: '#f8f9fa', stroke: '#868e96' },
  security: { fill: '#fff5f5', stroke: '#e03131' },
};

/**
 * @description Renders an SVG architecture diagram from nodes, edges, and zones
 * @summary Delegates geometry to {@link layoutDiagram}, which fits each node to
 * its text (CJK/full-width aware), preserves explicit geometry, auto-places
 * coordinate-less nodes, and routes connectors around occupied nodes. The
 * component caps nodes/edges/zones to {@link GENUI_LIMITS}, styles categories
 * via a small palette, and draws the labeled edges and background zones from the
 * computed layout. Renders a localized empty state when there are no nodes.
 * @class GenuiDiagramComponent
 */
@Component({
  selector: 'ngx-decaf-genui-diagram',
  template: `
    <figure class="genui-diagram" [attr.data-variant]="variant()">
      @if (title()) {
        <figcaption class="genui-diagram__title">{{ title() }}</figcaption>
      }
      @if (boxes().length === 0) {
        <p class="genui-empty">{{ emptyText }}</p>
      } @else {
        <svg [attr.viewBox]="viewBox()" role="img" [attr.aria-label]="title() ?? 'diagram'">
          @for (zone of zones(); track $index) {
            <g class="genui-diagram__zone">
              <rect [attr.x]="zone.x" [attr.y]="zone.y" [attr.width]="zone.w" [attr.height]="zone.h" rx="6"></rect>
              <text [attr.x]="zone.x + 6" [attr.y]="zone.y + 12">{{ zone.label }}</text>
            </g>
          }
          @for (edge of edges(); track $index) {
            <path [attr.d]="edge.d" [attr.data-kind]="edge.kind" class="genui-diagram__edge" fill="none"></path>
            @if (edge.label) {
              <text class="genui-diagram__edge-label" [attr.x]="edge.labelX" [attr.y]="edge.labelY">
                {{ edge.label }}
              </text>
            }
          }
          @for (box of boxes(); track box.id) {
            <g class="genui-diagram__node" [attr.data-type]="box.type">
              <rect
                [attr.x]="box.x"
                [attr.y]="box.y"
                [attr.width]="box.w"
                [attr.height]="box.h"
                rx="5"
                [attr.fill]="styleFor(box.type).fill"
                [attr.stroke]="styleFor(box.type).stroke"
              ></rect>
              <text class="genui-diagram__label" [attr.x]="box.centerX" [attr.y]="box.labelTop" text-anchor="middle">
                @for (line of box.labelLines; track $index) {
                  <tspan [attr.x]="box.centerX" [attr.dy]="$index === 0 ? 0 : 13">{{ line }}</tspan>
                }
              </text>
              @if (box.subLines.length > 0) {
                <text class="genui-diagram__sub" [attr.x]="box.centerX" [attr.y]="box.subTop" text-anchor="middle">
                  @for (line of box.subLines; track $index) {
                    <tspan [attr.x]="box.centerX" [attr.dy]="$index === 0 ? 0 : 10">{{ line }}</tspan>
                  }
                </text>
              }
              @if (box.tag) {
                <text class="genui-diagram__tag" [attr.x]="box.x + 6" [attr.y]="box.y + 12">{{ box.tag }}</text>
              }
            </g>
          }
        </svg>
      }
    </figure>
  `,
  styles: [
    `
      .genui-diagram svg {
        width: 100%;
        height: auto;
        background: var(--decaf-surface-alt, #f7f8fb);
        border-radius: 8px;
      }
      .genui-diagram__zone rect {
        fill: none;
        stroke: var(--decaf-border-color, #d9dee8);
        stroke-dasharray: 4 3;
      }
      .genui-diagram__zone text {
        font-size: 9px;
        fill: var(--decaf-muted-color, #6b7280);
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .genui-diagram__edge {
        stroke: #6b7280;
        stroke-width: 1.2;
      }
      .genui-diagram__edge[data-kind='dashed'] {
        stroke-dasharray: 4 3;
      }
      .genui-diagram__edge[data-kind='accent'] {
        stroke: #e8590c;
      }
      .genui-diagram__edge[data-kind='link'] {
        stroke: #1f9ed4;
      }
      .genui-diagram__edge-label {
        font-size: 8px;
        fill: #4b5563;
        text-anchor: middle;
      }
      .genui-diagram__label {
        font-size: 11px;
        font-weight: 600;
        fill: #1f2430;
      }
      .genui-diagram__sub {
        font-size: 8px;
        fill: #4b5563;
      }
      .genui-diagram__tag {
        font-size: 7px;
        fill: #4b5563;
      }
      .genui-diagram__node[data-type='focal'] .genui-diagram__label {
        fill: #fff;
      }
    `,
  ],
  standalone: true,
})
export class GenuiDiagramComponent {
  private readonly i18n = inject(GenuiI18nService);

  /** @description Diagram node with nodes, edges, and zones. */
  readonly node = input.required<GenuiNode>();
  readonly emptyText = this.i18n.t('diagram.empty');
  readonly title = computed(() => (this.node() as unknown as { title?: string }).title);
  readonly variant = computed(() => (this.node() as unknown as { variant?: string }).variant ?? 'light');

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
