import { CommonModule } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { DcfIconComponent } from '@decaf-ts/for-angular';
import {
  NgDiagramBaseNodeTemplateComponent,
  NgDiagramPortComponent,
  type NgDiagramNodeTemplate,
  type Node,
} from 'ng-diagram';
import { GraphRendererNodeData } from '../../types';
import { ghostNodeStore } from '../../execution/GhostNodeStore';
import type { IGraphGhostNodeTheme } from './theme';
import { graphGhostNodeTheme } from './theme';
/**
 * Canvas template rendering ghost/placeholder nodes created by loop and switch
 * expansion: non-deletable chrome tied to its parent via
 * {@link GraphRendererNodeData}`ghostParentId` (DECAF-50 §4.20). On the kit
 * standard the ghost is an n8n placeholder tile: a flat 56px dashed tile with
 * the plus affordance centred and a small label below. Visual classes live in
 * `theme.ts`; the stylesheet keeps only the ng-diagram wrapper neutralisation
 * and the port-dot surface fallback.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-ghost-node-template',
  standalone: true,
  imports: [CommonModule, DcfIconComponent, NgDiagramBaseNodeTemplateComponent, NgDiagramPortComponent],
  templateUrl: './graph-ghost-node-template.component.html',
  styleUrl: './graph-ghost-node-template.component.scss',
})
export class GraphGhostNodeTemplateComponent implements NgDiagramNodeTemplate<GraphRendererNodeData> {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphGhostNodeTheme = graphGhostNodeTheme;

  node = input.required<Node<GraphRendererNodeData>>();

  /**
   * R2-3(5) (round-2): when the loop already holds a real body node the ghost
   * is faded out and revealed only while the for-each loop (or the ghost itself)
   * is hovered; an empty loop keeps the ghost always visible.
   */
  readonly muted = computed(() => {
    const parent = this.node().data.ghostParentId;
    if (!parent || !ghostNodeStore.hasLoopBody(parent)) return false;
    return ghostNodeStore.hoveredLoopId() !== parent && ghostNodeStore.hoveredGhostId() !== this.node().id;
  });

  /** Marks this ghost as the hovered one so a muted ghost is revealed. */
  onHoverStart(): void {
    ghostNodeStore.hoveredGhostId.set(this.node().id);
  }

  /** Clears the hover marker when it still belongs to this ghost. */
  onHoverEnd(): void {
    if (ghostNodeStore.hoveredGhostId() === this.node().id) {
      ghostNodeStore.hoveredGhostId.set(null);
    }
  }

  /**
   * Requests the add-node palette, recording the activation pointer as the
   * pending anchor.
   * @param event - The click or keyboard activation event.
   */
  onAddNode(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const parentNodeId = this.node().data.ghostParentId;
    if (parentNodeId) {
      ghostNodeStore.requestAddNode(parentNodeId, this.anchorOf(event));
    }
  }

  /**
   * Pointer location that opened the palette. A pointer/click event carries the
   * viewport coordinates; a keyboard activation falls back to the ghost's own
   * centre so the popup still appears at the affordance, never under the
   * canvas-level button.
   */
  private anchorOf(event: Event): { x: number; y: number } | undefined {
    const pointer = event as MouseEvent;
    if (typeof pointer.clientX === 'number' && typeof pointer.clientY === 'number') {
      return { x: pointer.clientX, y: pointer.clientY };
    }
    const rect = (event.currentTarget as HTMLElement | null)?.getBoundingClientRect();
    return rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined;
  }

  /**
   * Keyboard activation (Enter or Space) mirrors the click affordance.
   * @param event - The keydown event on the ghost surface.
   */
  onAddNodeKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    this.onAddNode(event);
  }
}
