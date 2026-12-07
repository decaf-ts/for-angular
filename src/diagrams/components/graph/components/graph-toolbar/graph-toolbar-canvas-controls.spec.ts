/**
 * @module for-angular/graph/components/graph-toolbar/graph-toolbar-canvas-controls.spec
 * @summary SAA-2857 (P4-10 / UI7) — explicit canvas zoom and expand/collapse-all
 * controls in the toolbar's canvas control cluster.
 * @description Proves the toolbar renders accessible zoom (−/+/Fit) and
 * expand/collapse-all controls, reflects the live zoom percentage and zoom
 * bounds, and forwards each intent to the renderer bridge exactly once:
 *
 * - the controls carry the `aria-label`/`title` pairs required by the P5
 *   accessibility pass;
 * - the readout shows the rounded viewport percentage;
 * - − is disabled at the minimum zoom and + at the maximum, while Fit and the
 *   node-expansion controls stay available;
 * - activating each control calls the matching bridge command.
 */
import { computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GraphToolbarComponent } from './graph-toolbar.component';
import { GraphCanvasControlService } from '../graph-renderer/graph-canvas-control.service';

/** Fake canvas bridge exposing controllable signals and command spies. */
function canvasControlsFake(): {
  service: Record<string, unknown>;
  scale: ReturnType<typeof signal<number>>;
  canZoomIn: ReturnType<typeof signal<boolean>>;
  canZoomOut: ReturnType<typeof signal<boolean>>;
  nodesExpanded: ReturnType<typeof signal<boolean>>;
  zoomIn: jest.Mock;
  zoomOut: jest.Mock;
  fitToContent: jest.Mock;
  expandAllNodes: jest.Mock;
  collapseAllNodes: jest.Mock;
} {
  const scale = signal(1.25);
  const canZoomIn = signal(true);
  const canZoomOut = signal(true);
  const nodesExpanded = signal(true);
  const zoomIn = jest.fn();
  const zoomOut = jest.fn();
  const fitToContent = jest.fn();
  const expandAllNodes = jest.fn(() => nodesExpanded.set(true));
  const collapseAllNodes = jest.fn(() => nodesExpanded.set(false));

  return {
    service: {
      connected: signal(true),
      nodesExpanded,
      scale,
      zoomPercent: computed(() => Math.round(scale() * 100)),
      canZoomIn,
      canZoomOut,
      register: jest.fn(),
      unregister: jest.fn(),
      zoomIn,
      zoomOut,
      fitToContent,
      expandAllNodes,
      collapseAllNodes,
      toggleNodesExpanded: jest.fn(),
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

/** Renders the toolbar against the supplied canvas bridge. */
function render(): {
  fixture: ComponentFixture<GraphToolbarComponent>;
  bridge: ReturnType<typeof canvasControlsFake>;
} {
  const bridge = canvasControlsFake();
  TestBed.configureTestingModule({
    providers: [{ provide: GraphCanvasControlService, useValue: bridge.service }],
  });
  const fixture = TestBed.createComponent(GraphToolbarComponent);
  fixture.componentRef.setInput('workflowId', 'text-pipeline-workflow');
  fixture.detectChanges();
  return { fixture, bridge };
}

/** Looks up a control by its accessible name. */
function control(
  fixture: ComponentFixture<GraphToolbarComponent>,
  label: string,
): HTMLButtonElement {
  const button = fixture.nativeElement.querySelector(
    `button[aria-label="${label}"]`,
  ) as HTMLButtonElement | null;
  if (!button) throw new Error(`control '${label}' was not rendered`);
  return button;
}

describe('GraphToolbarComponent — canvas zoom + expand/collapse all (SAA-2857 P4-10)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the canvas controls with accessible labels', () => {
    const { fixture } = render();

    for (const label of [
      'Zoom out',
      'Zoom in',
      'Zoom to fit',
      'Expand all nodes',
      'Collapse all nodes',
    ]) {
      const button = control(fixture, label);
      expect(button.getAttribute('aria-label')).toBe(label);
      expect(button.getAttribute('title')).toBe(label);
    }
  });

  it('shows the live zoom percentage readout', () => {
    const { fixture, bridge } = render();
    const readout = fixture.nativeElement.querySelector(
      '.graph-float-zoom-level',
    ) as HTMLElement;

    expect(readout.textContent?.trim()).toBe('125%');
    expect(readout.getAttribute('title')).toBe('Zoom 125%');

    bridge.scale.set(2.5);
    fixture.detectChanges();
    expect(readout.textContent?.trim()).toBe('250%');
  });

  it('forwards zoom-in, zoom-out and fit to the canvas bridge', () => {
    const { fixture, bridge } = render();

    control(fixture, 'Zoom out').click();
    control(fixture, 'Zoom in').click();
    control(fixture, 'Zoom to fit').click();

    expect(bridge.zoomOut).toHaveBeenCalledTimes(1);
    expect(bridge.zoomIn).toHaveBeenCalledTimes(1);
    expect(bridge.fitToContent).toHaveBeenCalledTimes(1);
  });

  it('forwards expand-all and collapse-all to the canvas bridge', () => {
    const { fixture, bridge } = render();

    control(fixture, 'Collapse all nodes').click();
    control(fixture, 'Expand all nodes').click();

    expect(bridge.collapseAllNodes).toHaveBeenCalledTimes(1);
    expect(bridge.expandAllNodes).toHaveBeenCalledTimes(1);
  });

  it('disables − at the minimum zoom and + at the maximum zoom', () => {
    const { fixture, bridge } = render();

    bridge.canZoomOut.set(false);
    fixture.detectChanges();
    expect(control(fixture, 'Zoom out').disabled).toBe(true);
    expect(control(fixture, 'Zoom in').disabled).toBe(false);
    expect(control(fixture, 'Zoom to fit').disabled).toBe(false);

    bridge.canZoomIn.set(false);
    fixture.detectChanges();
    expect(control(fixture, 'Zoom in').disabled).toBe(true);
  });
});
