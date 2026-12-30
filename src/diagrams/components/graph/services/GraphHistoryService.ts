import { Injectable, inject, signal, computed } from '@angular/core';
import { GRAPH_HISTORY_LIMIT } from '../tokens/graph-configuration.tokens';
import type { GraphWorkflowSnapshot } from '@decaf-ts/as-graph/shared';

/** A history checkpoint: the canonical document-first snapshot wrapper (§4.26 R2-2). */
export type GraphHistorySnapshot = GraphWorkflowSnapshot;

/** One undo/redo entry: the checkpointed snapshot with a change label and timestamp. */
export interface GraphHistoryEntry {
  snapshot: GraphHistorySnapshot;
  label: string;
  timestamp: number;
}

interface WorkflowHistory {
  entries: GraphHistoryEntry[];
  cursor: number;
}

/**
 * Per-workflow undo/redo history: keeps bounded snapshot checkpoints with a
 * cursor, and exposes `canUndo`/`canRedo` signals for the toolbar. Stores the
 * canonical snapshot wrapper only (§4.26 R2-2).
 */
@Injectable({ providedIn: 'root' })
export class GraphHistoryService {
  private readonly limit = inject(GRAPH_HISTORY_LIMIT);
  private readonly histories = new Map<string, WorkflowHistory>();
  private readonly activeWorkflowId = signal<string | null>(null);
  /** Bumped on every history mutation so computed readers re-evaluate after push/undo/redo/clear. */
  private readonly stateRevision = signal(0);

  readonly canUndo = computed(() => {
    this.stateRevision();
    const id = this.activeWorkflowId();
    if (!id) return false;
    const h = this.histories.get(id);
    return !!h && h.cursor > 0;
  });

  readonly canRedo = computed(() => {
    this.stateRevision();
    const id = this.activeWorkflowId();
    if (!id) return false;
    const h = this.histories.get(id);
    return !!h && h.cursor < h.entries.length - 1;
  });

  /** Reactive mutation counter; read it in computed readers that query per-workflow history. */
  readonly revision = this.stateRevision.asReadonly();

  setActiveWorkflow(workflowId: string): void {
    this.activeWorkflowId.set(workflowId);
  }

  push(workflowId: string, snapshot: GraphHistorySnapshot, label = 'change'): void {
    let h = this.histories.get(workflowId);
    if (!h) {
      h = { entries: [], cursor: -1 };
      this.histories.set(workflowId, h);
    }

    const entry: GraphHistoryEntry = {
      snapshot: this.cloneSnapshot(snapshot),
      label,
      timestamp: Date.now(),
    };

    if (h.cursor < h.entries.length - 1) {
      h.entries = h.entries.slice(0, h.cursor + 1);
    }

    h.entries.push(entry);

    if (h.entries.length > this.limit) {
      h.entries.shift();
    }

    h.cursor = h.entries.length - 1;
    this.stateRevision.update((revision) => revision + 1);
    this.activeWorkflowId.set(workflowId);
  }

  undo(workflowId: string): GraphHistoryEntry | undefined {
    const h = this.histories.get(workflowId);
    if (!h || h.cursor <= 0) return undefined;
    h.cursor--;
    this.stateRevision.update((revision) => revision + 1);
    return h.entries[h.cursor];
  }

  redo(workflowId: string): GraphHistoryEntry | undefined {
    const h = this.histories.get(workflowId);
    if (!h || h.cursor >= h.entries.length - 1) return undefined;
    h.cursor++;
    this.stateRevision.update((revision) => revision + 1);
    return h.entries[h.cursor];
  }

  canUndoFor(workflowId: string): boolean {
    const h = this.histories.get(workflowId);
    return !!h && h.cursor > 0;
  }

  canRedoFor(workflowId: string): boolean {
    const h = this.histories.get(workflowId);
    return !!h && h.cursor < h.entries.length - 1;
  }

  current(workflowId: string): GraphHistoryEntry | undefined {
    const h = this.histories.get(workflowId);
    if (!h || h.cursor < 0) return undefined;
    return h.entries[h.cursor];
  }

  clear(workflowId: string): void {
    this.histories.delete(workflowId);
    this.stateRevision.update((revision) => revision + 1);
  }

  clearAll(): void {
    this.histories.clear();
    this.stateRevision.update((revision) => revision + 1);
  }

  setLimit(_limit: number): void {
    throw new Error('setLimit not supported when limit is injected via GRAPH_HISTORY_LIMIT token');
  }

  private cloneSnapshot(snapshot: GraphHistorySnapshot): GraphHistorySnapshot {
    if (typeof globalThis.structuredClone === 'function') {
      try {
        return globalThis.structuredClone(snapshot);
      } catch {
        // fall through
      }
    }
    return JSON.parse(JSON.stringify(snapshot)) as GraphHistorySnapshot;
  }
}
