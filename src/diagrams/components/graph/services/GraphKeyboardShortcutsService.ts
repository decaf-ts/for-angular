import { Injectable, inject } from '@angular/core';
import type { GraphWorkflowSnapshot } from '@decaf-ts/as-graph/shared';
import { GraphHistoryService } from './GraphHistoryService';
import { GraphAutoSaveService } from './GraphAutoSaveService';

type GraphHistorySnapshot = GraphWorkflowSnapshot;

type RestoreCallback = (snapshot: GraphHistorySnapshot) => void;

/**
 * Editor commands the palette/keyboard surface exposes to the graph editor.
 *
 * The renderer registers these so the global shortcut service can drive the
 * trigger-first picker (`N`), focus node search (`/`), and open the command
 * palette (`Cmd/Ctrl+K`) without owning the DOM by itself.
 */
export interface GraphEditorShortcutCommands {
  /** Opens the node creation picker (`N`). */
  addNode(): void;
  /** Focuses the node picker's search field (`/`). */
  focusNodeSearch(): void;
  /** Opens the keyboard-first command palette (`Cmd/Ctrl+K`). */
  openCommandPalette(): void;
  /** Reveals the keyboard-shortcut cheat sheet (`?`). */
  showShortcuts?(): void;
}

/**
 * Keyboard shortcuts for the graph editor: binds undo/redo (and save, where
 * applicable) to the active workflow's history and autosave services, with a
 * configurable snapshot-restore callback. It also dispatches the creation
 * shortcuts (`N`, `/`, `Cmd/Ctrl+K`, `?`) to the registered editor commands.
 */
@Injectable({ providedIn: 'root' })
export class GraphKeyboardShortcutsService {
  private readonly history = inject(GraphHistoryService);
  private readonly autoSave = inject(GraphAutoSaveService);

  private workflowId: string | null = null;
  private restoreFn: RestoreCallback | null = null;
  private commands: GraphEditorShortcutCommands | null = null;
  private handler: ((event: KeyboardEvent) => void) | null = null;
  private attachCount = 0;

  configure(workflowId: string, restoreFn: RestoreCallback): void {
    this.workflowId = workflowId;
    this.restoreFn = restoreFn;
  }

  /**
   * Registers the renderer's creation/command callbacks. The callbacks are
   * replaced when a new renderer mounts and cleared by {@link clearCommands}
   * when it unmounts.
   *
   * @param commands - The command callbacks to dispatch shortcuts to.
   */
  registerCommands(commands: GraphEditorShortcutCommands): void {
    this.commands = commands;
  }

  /**
   * Clears the registered commands when they belong to the caller, so a late
   * unmount can never clear a newer renderer's handlers.
   *
   * @param commands - The command object being released.
   */
  clearCommands(commands: GraphEditorShortcutCommands): void {
    if (this.commands === commands) this.commands = null;
  }

  /** Attaches the global keydown listener (reference-counted across hosts). */
  attach(): void {
    this.attachCount += 1;
    if (this.handler) return;
    this.handler = (event: KeyboardEvent) => this.onKeyDown(event);
    window.addEventListener('keydown', this.handler);
  }

  /** Releases one attach reference; removes the listener at zero. */
  detach(): void {
    if (this.attachCount <= 0) return;
    this.attachCount -= 1;
    if (this.attachCount > 0) return;
    if (this.handler) {
      window.removeEventListener('keydown', this.handler);
      this.handler = null;
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    // A modal surface owning the keyboard (a dialog with `data-shortcut-modal`)
    // blocks every canvas shortcut: undo/redo, delete or the palette keys must
    // never act on the canvas behind the dialog.
    if (this.isModalScopeActive()) return;

    const key = event.key;
    const mod = event.ctrlKey || event.metaKey;

    // The command palette is keyboard-first: it must open even while focus sits
    // in an input (the user may be mid-search and want the command surface).
    if (mod && !event.altKey && (key === 'k' || key === 'K')) {
      if (this.commands?.openCommandPalette) {
        event.preventDefault();
        this.commands.openCommandPalette();
      }
      return;
    }

    if (mod) {
      if (key !== 'z' && key !== 'Z' && key !== 'y' && key !== 'Y') return;

      if (this.isFocusInInput()) return;
      if (this.autoSave.enabled()) return;
      if (!this.workflowId || !this.restoreFn) return;

      const isRedo = event.shiftKey || key === 'y' || key === 'Y';

      if (isRedo) {
        const entry = this.history.redo(this.workflowId);
        if (entry) {
          event.preventDefault();
          this.restoreFn(entry.snapshot);
        }
      } else {
        const entry = this.history.undo(this.workflowId);
        if (entry) {
          event.preventDefault();
          this.restoreFn(entry.snapshot);
        }
      }
      return;
    }

    if (event.altKey) return;
    if (this.isFocusInInput()) return;
    if (event.repeat) return;

    if (key === 'n' || key === 'N') {
      if (this.commands?.addNode) {
        event.preventDefault();
        this.commands.addNode();
      }
      return;
    }

    if (key === '/') {
      if (this.commands?.focusNodeSearch) {
        event.preventDefault();
        this.commands.focusNodeSearch();
      }
      return;
    }

    if (key === '?') {
      if (this.commands?.showShortcuts) {
        event.preventDefault();
        this.commands.showShortcuts();
      }
    }
  }

  private isFocusInInput(): boolean {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
    if (el.hasAttribute('contenteditable')) return true;
    if (el.closest('.cm-editor')) return true;
    return false;
  }

  /** Whether a modal surface holding the keyboard is currently open (`data-shortcut-modal`). */
  private isModalScopeActive(): boolean {
    if (typeof document === 'undefined') return false;
    return document.querySelector('[data-shortcut-modal]') !== null;
  }
}
