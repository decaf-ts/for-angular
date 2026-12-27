/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-panels
 * @summary Side-panel and inspector-dock state for the graph editor.
 * @description Holds collapse and width signals for the inputs/outputs panels, the active dock tab and the resizable right-hand inspector dock.
 */
import { signal, type WritableSignal } from '@angular/core';

const DOCK_MIN_WIDTH = 260;
const DOCK_MAX_WIDTH = 560;

/**
 * @description Tabs of the unified right-hand inspector dock (§4.1/§4.3, UI8).
 * @typedef {('parameters'|'settings'|'docs'|'output')} GraphDockTab
 */
export type GraphDockTab = 'parameters' | 'settings' | 'docs' | 'output';

/**
 * @description Dependencies injected into {@link GraphRendererPanels}.
 * @summary Supplies the dock element resolver and the canvas re-frame callback invoked after a resize drag ends.
 * @interface GraphRendererPanelsDeps
 */
export interface GraphRendererPanelsDeps {
  /** @description Resolves the dock element, when rendered. */
  dockPanel: () => HTMLElement | null;
  /** @description Called after a resize drag ends to re-frame the canvas. */
  scheduleFitToViewport: () => void;
}

/**
 * @description State and pointer handling for the graph editor's side panels and unified right-hand inspector dock (§4.1/§4.3, UI8).
 * @summary Owns panel collapse/width signals, the active dock tab and dock resize/measure behavior.
 * @class GraphRendererPanels
 */
export class GraphRendererPanels {
  /** @description Whether the workflow inputs side panel is collapsed. */
  readonly inputsPanelCollapsed: WritableSignal<boolean> = signal(false);
  /** @description Whether the workflow outputs side panel is collapsed. */
  readonly outputsPanelCollapsed: WritableSignal<boolean> = signal(false);
  /** @description Width of the workflow inputs side panel, in CSS pixels. */
  readonly inputsPanelWidth: WritableSignal<number> = signal(280);
  /** @description Width of the workflow outputs side panel, in CSS pixels. */
  readonly outputsPanelWidth: WritableSignal<number> = signal(280);
  /** @description Active workflow-scoped tab in the dock (node selection owns its own tabs). */
  readonly activeDockTab: WritableSignal<GraphDockTab> = signal<GraphDockTab>('parameters');
  /** @description Resizable width of the inspector dock, in CSS pixels. */
  readonly dockWidth: WritableSignal<number> = signal(332);

  /**
   * @description Creates the side-panel and inspector-dock controller.
   * @param deps - Dependencies for dock measurement and post-resize canvas framing.
   */
  constructor(private readonly deps: GraphRendererPanelsDeps) {}

  /** @description Collapses or expands the workflow inputs side panel. */
  toggleInputsPanel(): void {
    this.inputsPanelCollapsed.update((collapsed) => !collapsed);
  }

  /** @description Collapses or expands the workflow outputs side panel. */
  toggleOutputsPanel(): void {
    this.outputsPanelCollapsed.update((collapsed) => !collapsed);
  }

  /**
   * @description Selects the workflow-scoped tab shown in the unified inspector dock.
   * @param tab - The dock tab to activate.
   */
  setActiveDockTab(tab: GraphDockTab): void {
    this.activeDockTab.set(tab);
  }

  /**
   * @description Begins a pointer drag that resizes the inspector dock. The dock is on the right edge, so dragging left widens it (full-height resizable dock, §4.3); width is clamped to the dock bounds and the canvas is re-framed on release.
   * @param event - Primary pointer-down event starting the resize gesture.
   */
  startDockResize(event: PointerEvent): void {
    if (typeof window === 'undefined') return;
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = this.dockWidth();
    const onMove = (moveEvent: PointerEvent) => {
      const next = Math.min(DOCK_MAX_WIDTH, Math.max(DOCK_MIN_WIDTH, startWidth - (moveEvent.clientX - startX)));
      this.dockWidth.set(Math.round(next));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      this.deps.scheduleFitToViewport();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  /** @description Records the rendered width of the inspector dock (desktop only). */
  measureDock(): void {
    if (typeof window !== 'undefined' && window.innerWidth <= 1100) return;
    const width = this.deps.dockPanel()?.getBoundingClientRect().width;
    if (width && Math.abs(width - this.dockWidth()) > 1) {
      this.dockWidth.set(Math.min(DOCK_MAX_WIDTH, Math.max(DOCK_MIN_WIDTH, Math.round(width))));
    }
  }
}
