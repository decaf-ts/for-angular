/**
 * @module for-angular/graph/components/graph-renderer/graph-canvas-control.service.spec
 * @summary SAA-2857 (P4-10 / UI7) — canvas control bridge contract.
 * @description Proves the root-scoped bridge that lets the projected toolbar
 * drive the renderer-owned `ng-diagram` viewport and the canvas-wide node
 * expansion state:
 *
 * - before a renderer registers it reports safe defaults (100%, zoom disabled,
 *   nodes expanded) so the controls never mislead;
 * - `zoomIn`/`zoomOut`/`fitToContent` forward exactly once to the registered
 *   controller, and the zoom readout follows the controller's reactive scale;
 * - expand/collapse-all (and the toggle) drive the `nodesExpanded` signal;
 * - unregistering a stale controller clears the connection, while a different
 *   controller's unregister never tears down the active one.
 */
import { vi } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { GraphCanvasControlService, type GraphCanvasController } from './graph-canvas-control.service';

/** Builds a controller double with sensible zoom defaults. */
function controllerOf(overrides: Partial<GraphCanvasController> = {}): GraphCanvasController {
  return {
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    fitToContent: vi.fn(),
    scale: () => 1,
    canZoomIn: () => true,
    canZoomOut: () => true,
    ...overrides,
  };
}

describe('GraphCanvasControlService — canvas controls bridge (SAA-2857 P4-10)', () => {
  let service: GraphCanvasControlService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GraphCanvasControlService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('reports safe defaults before a renderer registers', () => {
    expect(service.connected()).toBe(false);
    expect(service.scale()).toBe(1);
    expect(service.zoomPercent()).toBe(100);
    expect(service.canZoomIn()).toBe(false);
    expect(service.canZoomOut()).toBe(false);
    expect(service.nodesExpanded()).toBe(true);
  });

  it('forwards zoom and fit commands to the registered controller', () => {
    const controller = controllerOf();
    service.register(controller);

    service.zoomIn();
    service.zoomOut();
    service.fitToContent();

    expect(controller.zoomIn).toHaveBeenCalledTimes(1);
    expect(controller.zoomOut).toHaveBeenCalledTimes(1);
    expect(controller.fitToContent).toHaveBeenCalledTimes(1);
  });

  it('tracks the controller scale reactively for the zoom readout', () => {
    const scale = signal(0.5);
    service.register(
      controllerOf({
        scale: () => scale(),
        canZoomIn: () => true,
        canZoomOut: () => false,
      })
    );

    expect(service.connected()).toBe(true);
    expect(service.scale()).toBe(0.5);
    expect(service.zoomPercent()).toBe(50);
    expect(service.canZoomIn()).toBe(true);
    expect(service.canZoomOut()).toBe(false);

    scale.set(2);
    expect(service.scale()).toBe(2);
    expect(service.zoomPercent()).toBe(200);
  });

  it('drives the canvas-wide node expansion state', () => {
    expect(service.nodesExpanded()).toBe(true);

    service.collapseAllNodes();
    expect(service.nodesExpanded()).toBe(false);

    service.expandAllNodes();
    expect(service.nodesExpanded()).toBe(true);

    service.toggleNodesExpanded();
    expect(service.nodesExpanded()).toBe(false);
  });

  it('clears the connection only when the active controller unregisters', () => {
    const first = controllerOf();
    const second = controllerOf();
    service.register(first);
    service.register(second);

    service.unregister(first);
    expect(service.connected()).toBe(true);

    service.unregister(second);
    expect(service.connected()).toBe(false);
    expect(service.scale()).toBe(1);
  });
});
