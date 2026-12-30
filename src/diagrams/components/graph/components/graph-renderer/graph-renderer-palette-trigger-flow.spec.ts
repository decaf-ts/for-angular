/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-palette-trigger-flow.spec
 * @summary Trigger-first creation + command palette contract (P1-09, §4.2 / UI9).
 * @description Proves the component-level picker behaviour on top of the pure
 * `graph-node-picker` helpers:
 *
 * - an empty workflow opens the picker on the first-run `trigger` surface and
 *   only lists triggers; selecting a trigger keeps it open on the `next`
 *   surface with the pending trigger remembered, and selecting an action after
 *   drilling into its category creates exactly one trigger → action edge;
 * - a non-empty workflow opens the grouped "next" category list (no triggers);
 * - the command palette surface lists/filters the editor commands and only
 *   offers "Retry node catalogue" while the catalogue is failed/degraded;
 * - `addNode` returns the created node and only closes the picker when
 *   `close !== false`;
 * - the global `N` / `Cmd+K` / `?` shortcuts reach the picker.
 *
 * The real `ng-diagram` canvas cannot mount under jsdom, so the document store
 * is stubbed and the component is exercised without its template (mirrors
 * `graph-renderer-palette-search.spec.ts` and `graph-renderer-add-node.spec.ts`).
 */
import { vi, type Mock } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal, type Signal } from '@angular/core';
import type { GraphNodeManifest } from '@decaf-ts/as-graph/shared';

import { GraphRendererComponent } from './graph-renderer.component';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { GraphWorkflowValidateClient } from '../../validation';
import { GRAPH_DEV_MODE } from '../../tokens/graph-configuration.tokens';
import { ghostNodeStore } from '../../execution/GhostNodeStore';
import { GraphKeyboardShortcutsService } from '../../services/GraphKeyboardShortcutsService';
import { isTriggerPaletteEntry } from './graph-node-picker';
import type { GraphPaletteEntry } from '../../utils';

/** Minimal stand-in workflow root (the picker projection never reads it here). */
class DummyRoot {}

const MANIFESTS = [
  {
    kind: 'core.trigger.manual',
    display: { name: 'Manual trigger', category: 'Trigger' },
    outputs: [{ id: 'event' }],
  },
  {
    kind: 'core.trigger.webhook',
    display: { name: 'Webhook trigger', category: 'Trigger' },
    outputs: [{ id: 'payload' }],
  },
  {
    kind: 'core.ai.agent',
    display: { name: 'AI Agent', category: 'AI' },
    inputs: [{ id: 'prompt' }],
    outputs: [{ id: 'result' }],
  },
  {
    kind: 'core.flow.log',
    display: { name: 'Log Results', category: 'Utility' },
    inputs: [{ id: 'value' }],
    outputs: [{ id: 'value' }],
  },
] as unknown as GraphNodeManifest[];

interface StoreStub {
  document: Mock;
  version: Mock;
  addNodeFromManifest: Mock;
  addEdge: Mock;
  addNode: Mock;
  removeEdge: Mock;
  dispatchCommand: Mock;
}

function storeStub(nodes: { id: string; kind?: string }[] = []): StoreStub {
  return {
    document: vi.fn(() => ({ id: 'wf', name: 'wf', nodes, edges: [], inputs: [], outputs: [] })),
    version: vi.fn(() => 0),
    addNodeFromManifest: vi.fn(() => ({ id: 'created-node' })),
    addEdge: vi.fn(),
    addNode: vi.fn(),
    removeEdge: vi.fn(),
    dispatchCommand: vi.fn(),
  };
}

function render(store: StoreStub, status: Signal<string> = signal('ready')): ComponentFixture<GraphRendererComponent> {
  const catalogStub = {
    status,
    failure: signal(null),
    refresh: vi.fn(async () => undefined),
    // The renderer's document-projection effect reads the manifest catalogue
    // reader once a document store is present; an empty reader keeps the
    // stubbed document inert under jsdom.
    reader: () => ({ all: () => [], get: () => undefined, resolve: () => undefined }),
    manifests: () => [],
  };

  TestBed.overrideComponent(GraphRendererComponent, {
    set: {
      providers: [
        { provide: GraphWorkflowDocumentStore, useValue: store },
        { provide: GraphWorkflowValidateClient, useValue: null },
        { provide: GRAPH_DEV_MODE, useValue: false },
      ],
      template: '',
    },
  });

  const fixture = TestBed.createComponent(GraphRendererComponent);
  fixture.componentRef.setInput('graphRoot', DummyRoot);
  fixture.componentRef.setInput('availableNodes', MANIFESTS);
  (fixture.componentInstance as unknown as { catalogService: unknown }).catalogService = catalogStub;
  fixture.detectChanges();
  return fixture;
}

function entryOf(component: GraphRendererComponent, kind: string): GraphPaletteEntry {
  const entry = component.paletteEntries().find((candidate) => candidate.kind === kind);
  if (!entry) throw new Error(`No palette entry for kind ${kind}`);
  return entry;
}

function pressKey(key: string, init: KeyboardEventInit = {}): void {
  // `N` and `?` are deliberately ignored while focus sits in an editable field
  // (that guard is proven by GraphKeyboardShortcutsService.spec.ts), unlike
  // Cmd/Ctrl+K. A focus trap left behind by an earlier spec can hold focus in an
  // editable control here — and a spec must not depend on ambient focus either
  // way — so the dispatch tests release focus first (BUG-09-12-2026-01).
  const active = document.activeElement;
  if (active instanceof HTMLElement) active.blur();
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
}

describe('GraphRendererComponent — trigger-first picker (P1-09)', () => {
  let activeFixture: ComponentFixture<GraphRendererComponent> | null = null;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    ghostNodeStore.clear();
    window.localStorage.clear();
  });

  afterEach(() => {
    activeFixture?.destroy();
    activeFixture = null;
    ghostNodeStore.clear();
    window.localStorage.clear();
    TestBed.resetTestingModule();
  });

  describe('initial view selection', () => {
    it('opens an empty workflow on the first-run trigger surface listing only triggers', () => {
      const fixture = render(storeStub());
      activeFixture = fixture;
      const component = fixture.componentInstance;

      component.openPalette('nodes');

      expect(component.paletteOpen()).toBe(true);
      expect(component.paletteMode()).toBe('nodes');
      expect(component.paletteSurface()).toBe('trigger');
      expect(component.paletteView().firstRun).toBe(true);
      expect(component.paletteHeaderText()).toBe('What triggers this workflow?');

      const triggerEntries = component.paletteTriggerEntries();
      expect(triggerEntries.length).toBe(2);
      expect(triggerEntries.every((entry) => isTriggerPaletteEntry(entry))).toBe(true);
      expect(triggerEntries.map((entry) => entry.kind)).toEqual(['core.trigger.manual', 'core.trigger.webhook']);
    });

    it('opens a non-empty workflow on the grouped next category list without triggers', () => {
      const fixture = render(storeStub([{ id: 'existing-node', kind: 'core.flow.log' }]));
      activeFixture = fixture;
      const component = fixture.componentInstance;

      component.openPalette('nodes');

      expect(component.paletteSurface()).toBe('next');
      expect(component.paletteView().firstRun).toBe(false);
      expect(component.paletteHeaderText()).toBe('What happens next?');
      expect(component.paletteCategories().map((category) => category.id)).toEqual(['ai', 'flow']);
      expect(
        component
          .paletteCategories()
          .flatMap((category) => category.entries)
          .map((entry) => entry.kind)
      ).toEqual(['core.ai.agent', 'core.flow.log']);
    });
  });

  describe('two-step trigger → action creation', () => {
    it('keeps the picker open on the next surface after a trigger is selected', () => {
      const store = storeStub();
      store.addNodeFromManifest.mockReturnValueOnce({ id: 'trigger-node' });
      const fixture = render(store);
      activeFixture = fixture;
      const component = fixture.componentInstance;
      component.openPalette('nodes');

      component.selectPaletteEntry(entryOf(component, 'core.trigger.manual'));

      expect(store.addNodeFromManifest).toHaveBeenCalledTimes(1);
      expect(store.addNodeFromManifest).toHaveBeenCalledWith(
        entryOf(component, 'core.trigger.manual').manifest,
        { x: 420, y: 200 },
        'Manual trigger'
      );
      expect(component.paletteOpen()).toBe(true);
      expect(component.paletteSurface()).toBe('next');
      expect(component.paletteView().firstRun).toBe(true);
      expect(component.paletteHeaderText()).toBe('What happens next?');

      component.openPaletteCategory('flow');
      expect(component.paletteSurface()).toBe('category');
      const actionEntries = component.paletteCategoryEntries();
      expect(actionEntries.map((entry) => entry.kind)).toEqual(['core.flow.log']);
      expect(actionEntries.every((entry) => !isTriggerPaletteEntry(entry))).toBe(true);
      // Step 1 must not create an edge on its own.
      expect(store.addEdge).not.toHaveBeenCalled();
    });

    it('creates exactly one trigger → action edge when the action is selected', () => {
      const store = storeStub();
      store.addNodeFromManifest.mockReturnValueOnce({ id: 'trigger-node' }).mockReturnValueOnce({ id: 'action-node' });
      const fixture = render(store);
      activeFixture = fixture;
      const component = fixture.componentInstance;
      component.openPalette('nodes');

      component.selectPaletteEntry(entryOf(component, 'core.trigger.manual'));
      component.openPaletteCategory('flow');
      component.selectPaletteEntry(entryOf(component, 'core.flow.log'));

      expect(store.addNodeFromManifest).toHaveBeenCalledTimes(2);
      expect(store.addEdge).toHaveBeenCalledTimes(1);
      expect(store.addEdge).toHaveBeenCalledWith({
        id: 'trigger-node:event->action-node:value',
        type: 'data',
        source: { scope: 'node', nodeId: 'trigger-node', port: 'event' },
        target: { scope: 'node', nodeId: 'action-node', port: 'value' },
        label: 'value',
      });
      expect(component.paletteOpen()).toBe(false);
    });
  });

  describe('addNode return/close signature', () => {
    it('returns the created node and closes the picker by default', () => {
      const store = storeStub();
      store.addNodeFromManifest.mockReturnValueOnce({ id: 'closed-node' });
      const fixture = render(store);
      activeFixture = fixture;
      const component = fixture.componentInstance;
      component.paletteOpen.set(true);

      const created = component.addNode(entryOf(component, 'core.flow.log'));

      expect(created).toEqual({ id: 'closed-node' });
      expect(component.paletteOpen()).toBe(false);
    });

    it('returns the created node and stays open when close is false', () => {
      const store = storeStub();
      store.addNodeFromManifest.mockReturnValueOnce({ id: 'kept-open-node' });
      const fixture = render(store);
      activeFixture = fixture;
      const component = fixture.componentInstance;
      component.paletteOpen.set(true);

      const created = component.addNode(entryOf(component, 'core.flow.log'), { close: false });

      expect(created).toEqual({ id: 'kept-open-node' });
      expect(component.paletteOpen()).toBe(true);
    });
  });

  describe('command palette surface', () => {
    it('lists the editor commands with no retry while ready', () => {
      const fixture = render(storeStub());
      activeFixture = fixture;
      const component = fixture.componentInstance;

      component.openPalette('commands');

      expect(component.paletteMode()).toBe('commands');
      expect(component.paletteHeaderText()).toBe('Command palette');
      expect(component.paletteCommands().map((command) => command.id)).toEqual([
        'add-node',
        'node-search',
        'tab-parameters',
        'tab-settings',
        'tab-docs',
        'tab-output',
        'shortcuts',
      ]);
      expect(component.filteredPaletteCommands().map((command) => command.id)).toEqual([
        'add-node',
        'node-search',
        'tab-parameters',
        'tab-settings',
        'tab-docs',
        'tab-output',
        'shortcuts',
      ]);
    });

    it('filters commands and nodes by the query', () => {
      const fixture = render(storeStub());
      activeFixture = fixture;
      const component = fixture.componentInstance;
      component.openPalette('commands');

      component.onPaletteQueryChange('shortcut');
      expect(component.filteredPaletteCommands().map((command) => command.id)).toEqual(['shortcuts']);

      component.onPaletteQueryChange('log');
      expect(component.filteredPaletteCommands()).toEqual([]);
      expect(component.filteredPaletteEntries().map((entry) => entry.title)).toEqual(['Log Results']);
    });

    it('offers the retry command only while the catalogue is failed or degraded', () => {
      const status = signal('ready');
      const fixture = render(storeStub(), status);
      activeFixture = fixture;
      const component = fixture.componentInstance;

      component.openPalette('commands');
      expect(component.paletteCommands().some((command) => command.id === 'retry-catalogue')).toBe(false);

      status.set('failed');
      expect(component.paletteCommands().some((command) => command.id === 'retry-catalogue')).toBe(true);

      status.set('degraded');
      expect(component.paletteCommands().some((command) => command.id === 'retry-catalogue')).toBe(true);

      status.set('ready');
      expect(component.paletteCommands().some((command) => command.id === 'retry-catalogue')).toBe(false);
    });

    it('runs the node-creation and retry commands through their callbacks', () => {
      const status = signal('failed');
      const store = storeStub();
      const fixture = render(store, status);
      activeFixture = fixture;
      const component = fixture.componentInstance;
      const catalog = (component as unknown as { catalogService: { refresh: Mock } }).catalogService;

      component.openPalette('commands');
      component
        .paletteCommands()
        .find((command) => command.id === 'add-node')
        ?.run();
      expect(component.paletteMode()).toBe('nodes');
      expect(component.paletteSurface()).toBe('next');
      expect(component.paletteView().firstRun).toBe(false);
      expect(component.paletteCanGoBack()).toBe(true);

      component.openPalette('commands');
      component
        .paletteCommands()
        .find((command) => command.id === 'retry-catalogue')
        ?.run();
      expect(catalog.refresh).toHaveBeenCalledTimes(1);
    });

    it('reveals the keyboard cheat sheet through showShortcuts', () => {
      const fixture = render(storeStub());
      activeFixture = fixture;
      const component = fixture.componentInstance;

      component.showShortcuts();

      expect(component.paletteOpen()).toBe(true);
      expect(component.paletteMode()).toBe('commands');
      expect(component.paletteShortcutsVisible()).toBe(true);
    });
  });

  describe('global keyboard shortcuts reach the picker', () => {
    it('Cmd/Ctrl+K opens the command palette surface', () => {
      const fixture = render(storeStub());
      activeFixture = fixture;
      TestBed.inject(GraphKeyboardShortcutsService);
      const component = fixture.componentInstance;

      pressKey('k', { ctrlKey: true });

      expect(component.paletteOpen()).toBe(true);
      expect(component.paletteMode()).toBe('commands');
    });

    it('N opens the trigger surface for an empty workflow', () => {
      const fixture = render(storeStub());
      activeFixture = fixture;
      TestBed.inject(GraphKeyboardShortcutsService);
      const component = fixture.componentInstance;

      pressKey('n');

      expect(component.paletteOpen()).toBe(true);
      expect(component.paletteSurface()).toBe('trigger');
      expect(component.paletteView().firstRun).toBe(true);
    });

    it('? reveals the cheat sheet', () => {
      const fixture = render(storeStub());
      activeFixture = fixture;
      TestBed.inject(GraphKeyboardShortcutsService);
      const component = fixture.componentInstance;

      pressKey('?');

      expect(component.paletteOpen()).toBe(true);
      expect(component.paletteShortcutsVisible()).toBe(true);
    });
  });

  describe('focus left by another spec', () => {
    it('still dispatches the plain-key shortcuts after releasing a leftover focused field', () => {
      const fixture = render(storeStub());
      activeFixture = fixture;
      TestBed.inject(GraphKeyboardShortcutsService);
      const component = fixture.componentInstance;
      const input = document.createElement('input');
      document.body.appendChild(input);
      input.focus();

      pressKey('n');

      expect(component.paletteOpen()).toBe(true);
      expect(component.paletteSurface()).toBe('trigger');
      input.remove();
    });
  });
});
