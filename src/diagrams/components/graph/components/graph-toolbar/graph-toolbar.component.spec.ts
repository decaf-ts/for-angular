/**
 * @module for-angular/graph/components/graph-toolbar/graph-toolbar.component.spec
 * @summary Gate-2 P0 #5 (D5) — toolbar Run gate component contract.
 * @description Proves the toolbar's Run affordance is blocked on the editor's
 * validity projection (DECAF-50 §4.22/D5, §4.24 P0 #5): when `invalid` (or
 * `canRun` false) the Run control is disabled and titled with the structured
 * issue count, the "Invalid (n)" badge renders, and `onRun()` never emits
 * `runWorkflowEvent`; a valid, available graph keeps Run enabled. Also covers
 * the current toolbar surface: Cancel/Edit/Arrange outputs, undo/redo history
 * gating, expand/collapse forwarding, the engine capability run gate, and the
 * absence of any Save affordance (Save/autosave live in the page's top row).
 */
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { GraphToolbarComponent } from './graph-toolbar.component';
import { GraphEngineCapabilityStore } from '../../capabilities/GraphEngineCapabilityStore';
import type { GraphEngineCapabilityManifest, GraphEngineDescriptor, GraphEngineFeature } from '../../capabilities';
import { GraphAutoSaveService } from '../../services/GraphAutoSaveService';
import { GraphHistoryService } from '../../services/GraphHistoryService';
import { GraphCanvasControlService } from '../graph-renderer/graph-canvas-control.service';

interface ButtonControl {
  host: HTMLElement;
  button: HTMLButtonElement;
}

/** Every kit button of the toolbar with its host element (which carries `title`). */
function controlsOf(fixture: ComponentFixture<GraphToolbarComponent>): ButtonControl[] {
  return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('ngx-decaf-button')).flatMap((host) => {
    const button = host.querySelector('button');
    return button ? [{ host: host as HTMLElement, button: button as HTMLButtonElement }] : [];
  });
}

/** Kit button whose visible label equals the given text. */
function controlNamed(fixture: ComponentFixture<GraphToolbarComponent>, text: string): ButtonControl | null {
  return controlsOf(fixture).find((control) => control.button.textContent?.trim() === text) ?? null;
}

/** Kit button whose accessible name equals the given label. */
function controlLabeled(fixture: ComponentFixture<GraphToolbarComponent>, label: string): ButtonControl | null {
  return controlsOf(fixture).find((control) => control.button.getAttribute('aria-label') === label) ?? null;
}

/** Status chip whose title equals the given text (engine label, invalid chip). */
function statusChipTitled(fixture: ComponentFixture<GraphToolbarComponent>, title: string): HTMLElement | null {
  const chips = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="status"]'));
  return chips.find((chip) => chip.getAttribute('title') === title) ?? null;
}

/** Renders the toolbar with the given inputs and returns the live fixture. */
function render(inputs: {
  canRun?: boolean;
  workflowRunnable?: boolean;
  isRunning?: boolean;
  invalid?: boolean;
  hasRun?: boolean;
  issues?: { code: string; path: string; message: string }[];
}): ComponentFixture<GraphToolbarComponent> {
  const fixture = TestBed.createComponent(GraphToolbarComponent);
  fixture.componentRef.setInput('workflowId', 'text-pipeline-workflow');
  fixture.componentRef.setInput('canRun', inputs.canRun ?? true);
  fixture.componentRef.setInput('workflowRunnable', inputs.workflowRunnable ?? true);
  fixture.componentRef.setInput('isRunning', inputs.isRunning ?? false);
  fixture.componentRef.setInput('invalid', inputs.invalid ?? false);
  fixture.componentRef.setInput('hasRun', inputs.hasRun ?? false);
  fixture.componentRef.setInput('validationIssues', inputs.issues ?? []);
  fixture.detectChanges();
  return fixture;
}

describe('GraphToolbarComponent — Run gate (D5/G3-17)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('enables Run and titles it with the start affordance when the graph is valid', () => {
    const fixture = render({ canRun: true, invalid: false });
    const run = controlNamed(fixture, 'Start') as ButtonControl;

    expect(run).not.toBeNull();
    expect(run.button.disabled).toBe(false);
    expect(run.host.getAttribute('title')).toBe('Start workflow');
    expect(run.button.getAttribute('aria-label')).toBe('Start workflow');
    expect(statusChipTitled(fixture, 'Start workflow')).toBeNull();
  });

  it('disables and titles Run, and renders the Invalid (n) badge, when the graph is invalid', () => {
    const fixture = render({
      canRun: false,
      invalid: true,
      issues: [
        { code: 'graph.edge.dangling', path: 'edges.0', message: 'Edge target is missing' },
        { code: 'graph.node.missing', path: 'nodes.1', message: 'Node kind is not registered' },
      ],
    });
    const run = controlNamed(fixture, 'Start') as ButtonControl;
    const badge = statusChipTitled(fixture, 'Fix 2 graph validation issue(s) before running') as HTMLElement;

    expect(run.button.disabled).toBe(true);
    expect(run.host.getAttribute('title')).toBe('Fix 2 graph validation issue(s) before running');
    expect(run.button.getAttribute('aria-label')).toBe('Fix 2 graph validation issue(s) before running');
    expect(badge).not.toBeNull();
    expect(badge.textContent?.trim()).toBe('Invalid (2)');
  });

  it('does not emit runWorkflow when Run is clicked on an invalid graph', () => {
    const fixture = render({
      canRun: false,
      invalid: true,
      issues: [{ code: 'c', path: 'p', message: 'm' }],
    });
    let emitted = 0;
    fixture.componentInstance.runWorkflowEvent.subscribe(() => {
      emitted += 1;
    });

    const run = controlNamed(fixture, 'Start') as ButtonControl;
    run.button.click();

    expect(emitted).toBe(0);
  });

  it('disables Run when the backend is unavailable even though the graph is not invalid', () => {
    const fixture = render({ canRun: false, invalid: false });
    const run = controlNamed(fixture, 'Start') as ButtonControl;

    expect(run.button.disabled).toBe(true);
    expect(run.host.getAttribute('title')).toBe('Start workflow');
    expect(statusChipTitled(fixture, 'Start workflow')).toBeNull();
  });

  it('emits runWorkflow when Run is clicked on a valid, available graph', () => {
    const fixture = render({ canRun: true, invalid: false });
    let emitted = 0;
    fixture.componentInstance.runWorkflowEvent.subscribe(() => {
      emitted += 1;
    });

    const run = controlNamed(fixture, 'Start') as ButtonControl;
    expect(run.button.disabled).toBe(false);
    run.button.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(emitted).toBe(1);
  });

  it('renders no Cancel affordance while no run is in flight', () => {
    const fixture = render({ canRun: true, isRunning: false });

    expect(controlNamed(fixture, 'Cancel')).toBeNull();
  });

  it('emits cancelWorkflow once when Cancel is clicked on a running workflow', () => {
    const fixture = render({ canRun: false, isRunning: true });
    let emitted = 0;
    fixture.componentInstance.cancelWorkflowEvent.subscribe(() => {
      emitted += 1;
    });

    const cancel = controlNamed(fixture, 'Cancel') as ButtonControl;
    expect(cancel).not.toBeNull();
    expect(cancel.host.getAttribute('title')).toBe('Cancel run');
    cancel.button.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(emitted).toBe(1);
  });
});

describe('GraphToolbarComponent — per-workflow runnable gate (SAA-1359 D5)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('disables Run and names the per-workflow block for a runnable:false row', () => {
    const fixture = render({
      canRun: true,
      workflowRunnable: false,
      invalid: false,
    });
    const run = controlNamed(fixture, 'Start') as ButtonControl;

    expect(run.button.disabled).toBe(true);
    expect(run.button.getAttribute('aria-label')).toBe(
      'This workflow is a read-only canonical document, not a deployed job, so it cannot be run'
    );
    expect(run.host.getAttribute('title')).toBe(
      'This workflow is a read-only canonical document, not a deployed job, so it cannot be run'
    );
    expect(run.button.getAttribute('aria-label')).not.toBe('Start workflow');
  });

  it('keeps Run enabled and named with the normal action for a runnable:true row', () => {
    const fixture = render({
      canRun: true,
      workflowRunnable: true,
      invalid: false,
    });
    const run = controlNamed(fixture, 'Start') as ButtonControl;

    expect(run.button.disabled).toBe(false);
    expect(run.button.getAttribute('aria-label')).toBe('Start workflow');
    expect(run.host.getAttribute('title')).toBe('Start workflow');
  });

  it('does not emit runWorkflow for a runnable:false row even when clicked', () => {
    const fixture = render({
      canRun: true,
      workflowRunnable: false,
      invalid: false,
    });
    let emitted = 0;
    fixture.componentInstance.runWorkflowEvent.subscribe(() => {
      emitted += 1;
    });

    fixture.componentInstance.onRun();

    expect(emitted).toBe(0);
  });
});

describe('GraphToolbarComponent — return to edit after run (R2-3(9))', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders no Edit affordance before a run has happened', () => {
    const fixture = render({ hasRun: false, isRunning: false });

    expect(controlNamed(fixture, 'Edit')).toBeNull();
  });

  it('renders the Edit affordance once a run has happened and is not running', () => {
    const fixture = render({ hasRun: true, isRunning: false });
    const edit = controlNamed(fixture, 'Edit') as ButtonControl;

    expect(edit).not.toBeNull();
    expect(edit.host.getAttribute('title')).toBe('Back to edit mode');
  });

  it('renders no Edit affordance while a run is in flight', () => {
    const fixture = render({ hasRun: true, isRunning: true });

    expect(controlNamed(fixture, 'Edit')).toBeNull();
  });

  it('emits editWorkflow once when Edit is clicked', () => {
    const fixture = render({ hasRun: true, isRunning: false });
    let emitted = 0;
    fixture.componentInstance.editWorkflowEvent.subscribe(() => {
      emitted += 1;
    });

    const edit = controlNamed(fixture, 'Edit') as ButtonControl;
    edit.button.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(emitted).toBe(1);
  });
});

describe('GraphToolbarComponent — arrange and node expansion clusters (UI7)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('emits arrangeWorkflow when Arrange is clicked outside a run', () => {
    const fixture = render({ isRunning: false });
    let emitted = 0;
    fixture.componentInstance.arrangeWorkflowEvent.subscribe(() => {
      emitted += 1;
    });

    const arrange = controlNamed(fixture, 'Arrange') as ButtonControl;
    expect(arrange).not.toBeNull();
    expect(arrange.host.getAttribute('title')).toBe('Auto-arrange graph');
    arrange.button.click();

    expect(emitted).toBe(1);
  });

  it('disables Arrange and ignores onArrange while a run is in flight', () => {
    const fixture = render({ isRunning: true });
    let emitted = 0;
    fixture.componentInstance.arrangeWorkflowEvent.subscribe(() => {
      emitted += 1;
    });

    const arrange = controlNamed(fixture, 'Arrange') as ButtonControl;
    expect(arrange.button.disabled).toBe(true);
    arrange.button.click();
    fixture.componentInstance.onArrange();

    expect(emitted).toBe(0);
  });

  it('forwards Expand all and Collapse all to the canvas control bridge', () => {
    const fixture = render({});
    const controls = TestBed.inject(GraphCanvasControlService);
    const expand = vi.spyOn(controls, 'expandAllNodes');
    const collapse = vi.spyOn(controls, 'collapseAllNodes');

    controlLabeled(fixture, 'Expand all nodes')?.button.click();
    controlLabeled(fixture, 'Collapse all nodes')?.button.click();

    expect(expand).toHaveBeenCalledTimes(1);
    expect(collapse).toHaveBeenCalledTimes(1);
  });
});

describe('GraphToolbarComponent — undo/redo history gating', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    TestBed.inject(GraphHistoryService).clearAll();
    TestBed.inject(GraphAutoSaveService).setEnabled(false);
    TestBed.resetTestingModule();
  });

  it('disables Undo and Redo without history and emits restore snapshots once history exists', () => {
    const history = TestBed.inject(GraphHistoryService);
    const snapshot = {
      document: { id: 'text-pipeline-workflow', name: 'text', inputs: [], outputs: [], nodes: [], edges: [] },
    };
    history.push('text-pipeline-workflow', snapshot as never, 'first');
    history.push('text-pipeline-workflow', snapshot as never, 'second');

    const fixture = render({});
    const restored: unknown[] = [];
    fixture.componentInstance.restoreSnapshotEvent.subscribe((value) => restored.push(value));

    const undo = controlLabeled(fixture, 'Undo') as ButtonControl;
    const redo = controlLabeled(fixture, 'Redo') as ButtonControl;
    expect(undo.button.disabled).toBe(false);
    expect(redo.button.disabled).toBe(true);

    undo.button.click();
    expect(restored).toEqual([snapshot]);
    fixture.detectChanges();

    expect(undo.button.disabled).toBe(true);
    expect(redo.button.disabled).toBe(false);
    redo.button.click();

    expect(restored).toEqual([snapshot, snapshot]);
  });

  it('disables Undo and Redo while autosave is enabled', () => {
    const history = TestBed.inject(GraphHistoryService);
    const snapshot = {
      document: { id: 'text-pipeline-workflow', name: 'text', inputs: [], outputs: [], nodes: [], edges: [] },
    };
    history.push('text-pipeline-workflow', snapshot as never, 'first');
    history.push('text-pipeline-workflow', snapshot as never, 'second');
    TestBed.inject(GraphAutoSaveService).setEnabled(true);

    const fixture = render({});

    expect((controlLabeled(fixture, 'Undo') as ButtonControl).button.disabled).toBe(true);
    expect((controlLabeled(fixture, 'Redo') as ButtonControl).button.disabled).toBe(true);
  });
});

/** Builds an engine descriptor with the given capability rows. */
function capabilityEngine(engineId: string, capabilities: GraphEngineFeature[]): GraphEngineDescriptor {
  return {
    engineId,
    displayName: `Engine ${engineId}`,
    local: true,
    pinnedEngineVersion: '1.0.0',
    capabilities,
  };
}

/** A manifest whose default engine supports workflow browsing. */
function capabilityManifest(): GraphEngineCapabilityManifest {
  return {
    engines: [capabilityEngine('engine-a', [{ feature: 'workflowList', verdict: 'SUPPORTED' }])],
    defaultEngineId: 'engine-a',
  };
}

describe('GraphToolbarComponent — engine capability affordances (SAA-198)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('hides the engine label when no manifest has landed', () => {
    const fixture = render({});

    expect(statusChipTitled(fixture, 'Engine engine-a')).toBeNull();
  });

  it('shows the engine label when the selected engine supports browsing', () => {
    const fixture = render({});
    const store = TestBed.inject(GraphEngineCapabilityStore);
    store.setManifest(capabilityManifest());
    store.setStatus('ready');
    fixture.detectChanges();

    const label = statusChipTitled(fixture, 'Engine engine-a') as HTMLElement;

    expect(label).not.toBeNull();
    expect(label.textContent?.trim()).toBe('Engine engine-a');
  });

  it('keeps the engine label when the engine cannot browse', () => {
    const fixture = render({});
    const store = TestBed.inject(GraphEngineCapabilityStore);
    store.setManifest({
      engines: [capabilityEngine('engine-a', [{ feature: 'workflowList', verdict: 'NOT_SUPPORTED' }])],
      defaultEngineId: 'engine-a',
    });
    store.setStatus('ready');
    fixture.detectChanges();

    expect(statusChipTitled(fixture, 'Engine engine-a')).not.toBeNull();
  });

  it('hides the engine label when no engine is selected', () => {
    const fixture = render({});
    const store = TestBed.inject(GraphEngineCapabilityStore);
    store.setManifest({ engines: [], defaultEngineId: 'engine-a' });
    store.setStatus('ready');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeNull();
  });

  it('renders no Browse affordance even when the engine advertises workflowList SUPPORTED (SAA-722)', () => {
    const fixture = render({});
    const store = TestBed.inject(GraphEngineCapabilityStore);
    store.setManifest(capabilityManifest());
    store.setStatus('ready');
    fixture.detectChanges();

    expect(controlsOf(fixture).some(({ button }) => /browse/i.test(button.getAttribute('aria-label') ?? ''))).toBe(false);
  });
});

/** A manifest whose single engine carries the given capability rows. */
function manifestWith(capabilities: GraphEngineFeature[]): GraphEngineCapabilityManifest {
  return {
    engines: [capabilityEngine('engine-a', capabilities)],
    defaultEngineId: 'engine-a',
  };
}

describe('GraphToolbarComponent — engine capability run gate (SAA-707)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('disables and titles Run when the engine explicitly blocks running', () => {
    const fixture = render({ canRun: true, invalid: false });
    const store = TestBed.inject(GraphEngineCapabilityStore);
    store.setManifest(manifestWith([{ feature: 'workflowRun', verdict: 'NOT_SUPPORTED' }]));
    store.setStatus('ready');
    fixture.detectChanges();

    const run = controlNamed(fixture, 'Start') as ButtonControl;

    expect(run.button.disabled).toBe(true);
    expect(run.host.getAttribute('title')).toBe('The selected engine does not support running workflows');
  });

  it('keeps Run enabled when the engine leaves running undeclared', () => {
    const fixture = render({ canRun: true, invalid: false });
    const store = TestBed.inject(GraphEngineCapabilityStore);
    store.setManifest(manifestWith([]));
    store.setStatus('ready');
    fixture.detectChanges();

    const run = controlNamed(fixture, 'Start') as ButtonControl;

    expect(run.button.disabled).toBe(false);
    expect(run.host.getAttribute('title')).toBe('Start workflow');
  });

  it('does not emit runWorkflow when the engine blocks running', () => {
    const fixture = render({ canRun: true, invalid: false });
    const store = TestBed.inject(GraphEngineCapabilityStore);
    store.setManifest(manifestWith([{ feature: 'workflowRun', verdict: 'NOT_SUPPORTED' }]));
    store.setStatus('ready');
    fixture.detectChanges();

    let emitted = 0;
    fixture.componentInstance.runWorkflowEvent.subscribe(() => {
      emitted += 1;
    });

    fixture.componentInstance.onRun();

    expect(emitted).toBe(0);
  });

  it('renders no Save affordance even when the engine blocks editing (Save moved to the page top row)', () => {
    const fixture = render({ invalid: false });
    const store = TestBed.inject(GraphEngineCapabilityStore);
    store.setManifest(manifestWith([{ feature: 'workflowUpdate', verdict: 'NOT_SUPPORTED' }]));
    store.setStatus('ready');
    fixture.detectChanges();

    const saveNamed = controlsOf(fixture).filter(({ host, button }) =>
      /save/i.test(
        [button.getAttribute('aria-label'), host.getAttribute('title'), button.textContent]
          .filter((value): value is string => Boolean(value && value.trim()))
          .join(' ')
      )
    );
    expect(saveNamed).toEqual([]);
    expect((controlNamed(fixture, 'Start') as ButtonControl).button.disabled).toBe(false);
  });
});

describe('GraphToolbarComponent — no publish/draft/version-history chrome (SAA-2878 P4-14)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders no publish, draft, or version-history control even when versioning is SUPPORTED', () => {
    const fixture = render({ invalid: false });
    const store = TestBed.inject(GraphEngineCapabilityStore);
    store.setManifest(manifestWith([{ feature: 'versioning', verdict: 'SUPPORTED' }]));
    store.setStatus('ready');
    fixture.detectChanges();

    const names = controlsOf(fixture).map(({ host, button }) =>
      [button.getAttribute('aria-label'), host.getAttribute('title'), button.textContent]
        .filter((value): value is string => Boolean(value && value.trim()))
        .join(' ')
    );

    expect(names.filter((name) => /publish|draft|version history/i.test(name))).toEqual([]);
  });
});
