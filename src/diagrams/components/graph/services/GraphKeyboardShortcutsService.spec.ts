/**
 * @module for-angular/graph/services/GraphKeyboardShortcutsService.spec
 * @summary Global editor shortcut contract (P1-09, report 09 §4.2 / UI9).
 * @description Proves the keyboard-first editor surface:
 *
 * - `N` → add node, `/` → focus node search, `Cmd/Ctrl+K` → command palette
 *   (even while focus sits in an input), `?` → cheat sheet;
 * - the plain-key shortcuts are suppressed while focus is in an editable field;
 * - the existing undo/redo bindings keep working (and stay gated by autosave);
 * - `attach`/`detach` are reference-counted and only remove the window listener
 *   at zero;
 * - `registerCommands`/`clearCommands` ownership means a stale unmount cannot
 *   clear a newer renderer's commands.
 */
import { vi, type MockInstance, type MockedObject } from 'vitest';
import { TestBed } from '@angular/core/testing';
import type { GraphWorkflowSnapshot } from '@decaf-ts/as-graph/shared';

import { GraphEditorShortcutCommands, GraphKeyboardShortcutsService } from './GraphKeyboardShortcutsService';
import { GraphHistoryService } from './GraphHistoryService';
import { GraphAutoSaveService } from './GraphAutoSaveService';
import { GraphSaveService } from './GraphSaveService';
import { GRAPH_AUTOSAVE_DEBOUNCE_MS, GRAPH_HISTORY_LIMIT } from '../tokens/graph-configuration.tokens';

function makeSnapshot(id: string): GraphWorkflowSnapshot {
  return {
    document: {
      id,
      name: id,
      inputs: [],
      outputs: [],
      nodes: [{ id, kind: 'core.flow.log', parameters: {} }],
      edges: [],
    },
  };
}

function makeCommands(): MockedObject<Required<GraphEditorShortcutCommands>> {
  return {
    addNode: vi.fn(),
    focusNodeSearch: vi.fn(),
    openCommandPalette: vi.fn(),
    showShortcuts: vi.fn(),
  };
}

function press(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  window.dispatchEvent(event);
  return event;
}

function focusInput(): HTMLInputElement {
  const input = document.createElement('input');
  document.body.appendChild(input);
  input.focus();
  return input;
}

describe('GraphKeyboardShortcutsService', () => {
  let service: GraphKeyboardShortcutsService;
  let history: GraphHistoryService;
  let autoSave: GraphAutoSaveService;
  let addListener: MockInstance;
  let removeListener: MockInstance;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        GraphKeyboardShortcutsService,
        GraphHistoryService,
        GraphAutoSaveService,
        GraphSaveService,
        { provide: GRAPH_HISTORY_LIMIT, useValue: 10 },
        { provide: GRAPH_AUTOSAVE_DEBOUNCE_MS, useValue: 100 },
      ],
    });
    service = TestBed.inject(GraphKeyboardShortcutsService);
    history = TestBed.inject(GraphHistoryService);
    autoSave = TestBed.inject(GraphAutoSaveService);
    addListener = vi.spyOn(window, 'addEventListener');
    removeListener = vi.spyOn(window, 'removeEventListener');
  });

  afterEach(() => {
    service.detach();
    document.body.innerHTML = '';
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  describe('creation shortcuts', () => {
    it('dispatches `N` to addNode', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();

      const event = press('n');

      expect(commands.addNode).toHaveBeenCalledTimes(1);
      expect(event.defaultPrevented).toBe(true);
    });

    it('dispatches `/` to focusNodeSearch', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();

      const event = press('/');

      expect(commands.focusNodeSearch).toHaveBeenCalledTimes(1);
      expect(event.defaultPrevented).toBe(true);
    });

    it('dispatches `?` to showShortcuts', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();

      const event = press('?');

      expect(commands.showShortcuts).toHaveBeenCalledTimes(1);
      expect(event.defaultPrevented).toBe(true);
    });

    it('does nothing when no commands are registered', () => {
      service.attach();

      expect(() => press('n')).not.toThrow();
    });

    it('ignores auto-repeat for the plain-key shortcuts', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();

      press('n', { repeat: true });

      expect(commands.addNode).not.toHaveBeenCalled();
    });
  });

  describe('command palette shortcut', () => {
    it('dispatches Ctrl+K to openCommandPalette', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();

      const event = press('k', { ctrlKey: true });

      expect(commands.openCommandPalette).toHaveBeenCalledTimes(1);
      expect(event.defaultPrevented).toBe(true);
    });

    it('dispatches Cmd+K (metaKey) to openCommandPalette', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();

      press('K', { metaKey: true });

      expect(commands.openCommandPalette).toHaveBeenCalledTimes(1);
    });

    it('still opens the palette while focus sits in an input', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();
      focusInput();

      press('k', { ctrlKey: true });

      expect(commands.openCommandPalette).toHaveBeenCalledTimes(1);
    });
  });

  describe('editable-field suppression', () => {
    it('suppresses every canvas shortcut while a modal shortcut scope is open', () => {
      const restore = vi.fn();
      const commands = makeCommands();
      service.configure('wf1', restore);
      service.registerCommands(commands);
      service.attach();
      history.push('wf1', makeSnapshot('a'), 'first');
      history.push('wf1', makeSnapshot('b'), 'second');
      const dialog = document.createElement('div');
      dialog.setAttribute('data-shortcut-modal', 'graph-node-view');
      document.body.appendChild(dialog);

      press('n');
      press('/');
      press('?');
      press('k', { ctrlKey: true });
      press('z', { ctrlKey: true });

      expect(commands.addNode).not.toHaveBeenCalled();
      expect(commands.focusNodeSearch).not.toHaveBeenCalled();
      expect(commands.showShortcuts).not.toHaveBeenCalled();
      expect(commands.openCommandPalette).not.toHaveBeenCalled();
      expect(restore).not.toHaveBeenCalled();
    });

    it('suppresses N, / and ? while focus is in an input', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();
      focusInput();

      press('n');
      press('/');
      press('?');

      expect(commands.addNode).not.toHaveBeenCalled();
      expect(commands.focusNodeSearch).not.toHaveBeenCalled();
      expect(commands.showShortcuts).not.toHaveBeenCalled();
    });

    it('suppresses shortcuts while focus is in a textarea', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();
      const textarea = document.createElement('textarea');
      document.body.appendChild(textarea);
      textarea.focus();

      press('n');

      expect(commands.addNode).not.toHaveBeenCalled();
    });

    it('suppresses shortcuts while focus is in a contenteditable', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();
      const editable = document.createElement('div');
      editable.setAttribute('contenteditable', 'true');
      document.body.appendChild(editable);
      editable.focus();

      press('n');

      expect(commands.addNode).not.toHaveBeenCalled();
    });
  });

  describe('undo/redo bindings', () => {
    it('restores the previous snapshot on Ctrl+Z', () => {
      const restore = vi.fn();
      service.configure('wf1', restore);
      service.attach();
      history.push('wf1', makeSnapshot('a'), 'first');
      history.push('wf1', makeSnapshot('b'), 'second');

      const event = press('z', { ctrlKey: true });

      expect(restore).toHaveBeenCalledTimes(1);
      expect(restore).toHaveBeenCalledWith(makeSnapshot('a'));
      expect(event.defaultPrevented).toBe(true);
    });

    it('re-applies the undone snapshot on Ctrl+Shift+Z', () => {
      const restore = vi.fn();
      service.configure('wf1', restore);
      service.attach();
      history.push('wf1', makeSnapshot('a'), 'first');
      history.push('wf1', makeSnapshot('b'), 'second');
      history.undo('wf1');

      press('z', { ctrlKey: true, shiftKey: true });

      expect(restore).toHaveBeenCalledWith(makeSnapshot('b'));
    });

    it('does not restore when there is nothing to undo', () => {
      const restore = vi.fn();
      service.configure('wf1', restore);
      service.attach();
      history.push('wf1', makeSnapshot('a'), 'only');

      press('z', { ctrlKey: true });

      expect(restore).not.toHaveBeenCalled();
    });

    it('does not restore while autosave owns the history', () => {
      const restore = vi.fn();
      service.configure('wf1', restore);
      service.attach();
      history.push('wf1', makeSnapshot('a'), 'first');
      history.push('wf1', makeSnapshot('b'), 'second');
      autoSave.setEnabled(true);

      press('z', { ctrlKey: true });

      expect(restore).not.toHaveBeenCalled();
    });
  });

  describe('attach/detach reference counting', () => {
    it('adds the window listener once for multiple attaches', () => {
      service.attach();
      service.attach();

      expect(addListener).toHaveBeenCalledTimes(1);
      expect(addListener).toHaveBeenCalledWith('keydown', expect.any(Function));
    });

    it('removes the listener only when the last reference detaches', () => {
      service.attach();
      service.attach();
      addListener.mockClear();
      removeListener.mockClear();

      service.detach();
      expect(removeListener).not.toHaveBeenCalled();

      service.detach();
      expect(removeListener).toHaveBeenCalledTimes(1);
      expect(removeListener).toHaveBeenCalledWith('keydown', expect.any(Function));
    });

    it('ignores a detach when nothing is attached', () => {
      expect(() => service.detach()).not.toThrow();
      expect(removeListener).not.toHaveBeenCalled();
    });

    it('stops dispatching after the final detach', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();
      press('n');
      expect(commands.addNode).toHaveBeenCalledTimes(1);

      service.detach();
      press('n');

      expect(commands.addNode).toHaveBeenCalledTimes(1);
    });
  });

  describe('registerCommands/clearCommands ownership', () => {
    it('clears the registered commands when the owner releases them', () => {
      const commands = makeCommands();
      service.registerCommands(commands);
      service.attach();

      service.clearCommands(commands);
      press('n');

      expect(commands.addNode).not.toHaveBeenCalled();
    });

    it('a stale owner cannot clear a newer renderer’s commands', () => {
      const stale = makeCommands();
      const current = makeCommands();
      service.registerCommands(stale);
      service.registerCommands(current);
      service.attach();

      service.clearCommands(stale);
      press('n');

      expect(current.addNode).toHaveBeenCalledTimes(1);
      expect(stale.addNode).not.toHaveBeenCalled();
    });
  });
});
