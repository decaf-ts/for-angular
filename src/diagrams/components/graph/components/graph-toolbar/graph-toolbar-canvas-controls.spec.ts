/**
 * @module for-angular/graph/components/graph-toolbar/graph-toolbar-canvas-controls.spec
 * @summary SAA-2857 (P4-10 / UI7) — canvas controls bridge contract.
 * @description Proves the toolbar's node-expansion controls and the separate canvas
 * control dock drive the renderer bridge:
 *
 * - the toolbar renders accessible Expand all / Collapse all nodes controls and
 *   forwards each intent to the bridge exactly once;
 * - the dock renders accessible Fit to view / Zoom in / Zoom out controls,
 *   reflects the zoom bounds (Zoom in/out disabled at the limits), and forwards
 *   each intent to the bridge exactly once.
 */
import { vi, type Mock } from 'vitest';
import { computed, signal, type Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { GraphToolbarComponent } from './graph-toolbar.component';
import { GraphCanvasDockComponent } from '../graph-canvas-dock/graph-canvas-dock.component';
import { GraphCanvasControlService } from '../graph-renderer/graph-canvas-control.service';

/** Fake canvas bridge exposing controllable signals and command spies. */
function canvasControlsFake(): {
  service: Record<string, unknown>;
  scale: ReturnType<typeof signal<number>>;
  canZoomIn: ReturnType<typeof signal<boolean>>;
  canZoomOut: ReturnType<typeof signal<boolean>>;
  nodesExpanded: ReturnType<typeof signal<boolean>>;
  zoomIn: Mock;
  zoomOut: Mock;
  fitToContent: Mock;
  expandAllNodes: Mock;
  collapseAllNodes: Mock;
} {
  const scale = signal(1.25);
  const canZoomIn = signal(true);
  const canZoomOut = signal(true);
  const nodesExpanded = signal(true);
  const zoomIn = vi.fn();
  const zoomOut = vi.fn();
  const fitToContent = vi.fn();
  const expandAllNodes = vi.fn(() => nodesExpanded.set(true));
  const collapseAllNodes = vi.fn(() => nodesExpanded.set(false));

  return {
    service: {
      connected: signal(true),
      nodesExpanded,
      scale,
      zoomPercent: computed(() => Math.round(scale() * 100)),
      canZoomIn,
      canZoomOut,
      register: vi.fn(),
      unregister: vi.fn(),
      zoomIn,
      zoomOut,
      fitToContent,
      expandAllNodes,
      collapseAllNodes,
      toggleNodesExpanded: vi.fn(),
    },
    scale,
    canZoomIn,
    canZoomOut,
    nodesExpanded,
    zoomIn,
    zoomOut,
    fitToContent,
    expandAllNodes,
    collapseAllNodes,
  };
}

/** Renders one of the canvas-control hosts against the supplied bridge. */
function render<T>(
  component: Type<T>,
  configure?: (fixture: ComponentFixture<T>) => void
): {
  fixture: ComponentFixture<T>;
  bridge: ReturnType<typeof canvasControlsFake>;
} {
  const bridge = canvasControlsFake();
  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [provideRouter([]), { provide: GraphCanvasControlService, useValue: bridge.service }],
  });
  const fixture = TestBed.createComponent(component);
  if (configure) configure(fixture);
  fixture.detectChanges();
  return { fixture, bridge };
}

/** Looks up a native control by its accessible name. */
function control(fixture: ComponentFixture<unknown>, label: string): HTMLButtonElement {
  const button = (fixture.nativeElement as HTMLElement).querySelector(
    `button[aria-label="${label}"]`
  ) as HTMLButtonElement | null;
  if (!button) throw new Error(`control '${label}' was not rendered`);
  return button;
}

describe('GraphToolbarComponent — expand/collapse all (SAA-2857 P4-10)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the node-expansion controls with accessible labels and titles', () => {
    const { fixture } = render(GraphToolbarComponent, (created) =>
      created.componentRef.setInput('workflowId', 'text-pipeline-workflow')
    );

    for (const label of ['Expand all nodes', 'Collapse all nodes']) {
      const button = control(fixture, label);
      expect(button.getAttribute('aria-label')).toBe(label);
      expect(button.closest('ngx-decaf-button')?.getAttribute('title')).toBe(label);
    }
  });

  it('forwards expand-all and collapse-all to the canvas bridge', () => {
    const { fixture, bridge } = render(GraphToolbarComponent, (created) =>
      created.componentRef.setInput('workflowId', 'text-pipeline-workflow')
    );

    control(fixture, 'Collapse all nodes').click();
    control(fixture, 'Expand all nodes').click();

    expect(bridge.collapseAllNodes).toHaveBeenCalledTimes(1);
    expect(bridge.expandAllNodes).toHaveBeenCalledTimes(1);
  });
});

describe('GraphCanvasDockComponent — zoom controls (SAA-2857 P4-10)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the zoom controls with accessible labels', () => {
    const { fixture } = render(GraphCanvasDockComponent);

    for (const label of ['Fit to view', 'Zoom in', 'Zoom out']) {
      expect(control(fixture, label).getAttribute('aria-label')).toBe(label);
    }
  });

  it('forwards zoom-in, zoom-out and fit to the canvas bridge', () => {
    const { fixture, bridge } = render(GraphCanvasDockComponent);

    control(fixture, 'Zoom out').click();
    control(fixture, 'Zoom in').click();
    control(fixture, 'Fit to view').click();

    expect(bridge.zoomOut).toHaveBeenCalledTimes(1);
    expect(bridge.zoomIn).toHaveBeenCalledTimes(1);
    expect(bridge.fitToContent).toHaveBeenCalledTimes(1);
  });

  it('disables Zoom out at the minimum zoom and Zoom in at the maximum', () => {
    const { fixture, bridge } = render(GraphCanvasDockComponent);

    bridge.canZoomOut.set(false);
    fixture.detectChanges();
    expect(control(fixture, 'Zoom out').disabled).toBe(true);
    expect(control(fixture, 'Zoom in').disabled).toBe(false);
    expect(control(fixture, 'Fit to view').disabled).toBe(false);

    bridge.canZoomIn.set(false);
    fixture.detectChanges();
    expect(control(fixture, 'Zoom in').disabled).toBe(true);
  });
});
