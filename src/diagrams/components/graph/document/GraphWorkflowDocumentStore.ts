/** @module for-angular/graph/document/GraphWorkflowDocumentStore
 * @summary Root-scoped store holding the canonical graph workflow document (DECAF-50 §4.12).
 * @description Canonical-only after the P7 cutover (§4.12/§4.14): this store is the single
 * source of truth; every semantic mutation dispatches a {@link GraphDocumentCommand} and
 * the canvas diagram is always reconciled from the stored document, never the other way
 * around. The legacy decorated-root snapshot pipeline only seeds the store at session
 * start (spec §4.11 lossless conversion).
 */
import { Injectable, signal, type Signal, type WritableSignal } from '@angular/core';
import { InternalError, ValidationError } from '@decaf-ts/db-decorators';
import type {
  GraphEdgeInstance,
  GraphJsonValue,
  GraphLayoutOptions,
  GraphLayoutPoint,
  GraphNodeInstance,
  GraphNodeManifest,
  GraphWorkflowDocument,
  GraphWorkflowViewport,
} from '@decaf-ts/as-graph/shared';
import {
  applyGraphDocumentCommand,
  type GraphDocumentCommand,
  type GraphNodeInstancePatch,
} from './GraphDocumentCommands';
import { isGraphNodeGhost, type GraphDiagramNodeMove } from './GraphDocumentMutation';
import { graphNodeMovesCommandsOf } from './GraphDiagramMutationTranslator';
import {
  isGraphLoopKind,
  GRAPH_LOOP_CONNECTION_PORT,
  graphDrawLoopBodies,
  graphLoopBodyOrdersOf,
  graphLoopChainCommandsFor,
} from './LoopChainRepair';
import { graphNodePinStateOf } from './GraphDocumentSelectors';
import { graphNodeInstanceFromManifest } from './GraphNodePaletteFactory';
import type { GraphCanvasAnnotation, GraphCanvasAnnotationPatch } from './GraphCanvasAnnotations';

/** Position of a node in the workflow diagram `{x, y}` (DECAF-50 §4.12). */
export interface GraphPosition {
  x: number;
  y: number;
}
/**
 * Measured canvas box of a node, in flow units: the full drawn size (port labels
 * included) and the offset of the node body inside it. Layout input only, never
 * persisted in the document.
 */
export interface GraphNodeLayoutBox {
  left: number;
  top: number;
  width: number;
  height: number;
  /**
   * Measured port-handle centers, in flow units relative to the canvas node
   * body origin, keyed by canvas port id. Layout input only, never persisted.
   */
  ports?: Record<string, GraphPosition>;
}
/** Current version or 0 when no document was set yet. */
function incrementVersion(version: number): number {
  return version + 1;
}

/**
 * Detects a legacy canvas badge artifact node (§4.12 cutover): the legacy
 * decorated-root canvas draws workflow input ports as draggable `graph-input-value-node`
 * badges (`input-{port}` … `input-{port}-{n}` for duplicates), and the sanctioned
 * legacy→canonical conversion (§4.11) carried them into `document.nodes` with the
 * fallback kind equal to their own id. The canonical document models those ports in
 * `document.inputs` (§4.4.3 "workflow-owned"), and the canvas adapter reprojects its
 * own boundary badges from the ports — so a badge node and every view-only edge bound
 * to it are duplicate canvas artifacts, not executable nodes (§4.4.1). The adapter
 * translates stale `node:input-{port}` endpoints back to the port anyway, so dropping
 * them keeps the canvas view identical.
 */
function isLegacyInputBoundaryArtifact(node: GraphNodeInstance, portIds: ReadonlySet<string>): boolean {
  if (typeof node.kind !== 'string' || node.kind !== node.id || !node.id.startsWith('input-')) return false;
  const role = (node.parameters as Record<string, GraphJsonValue> | undefined)?.['role'];
  return role === 'input' && portIds.has(node.id.slice('input-'.length));
}

/**
 * Drops legacy boundary badge artifacts (and dangling view-only edges) from a
 * canonical document before it lands in the store. Passes through any document
 * that carries no badge; the unchanged reference keeps allocation-free paths.
 */
function dropLegacyBoundaryArtifacts(document: GraphWorkflowDocument, operation: string): GraphWorkflowDocument {
  const portIds = new Set<string>(document.inputs.map((port) => port.id));
  const artifactIds = new Set<string>(
    document.nodes.filter((node) => isLegacyInputBoundaryArtifact(node, portIds)).map((node) => node.id)
  );
  if (!artifactIds.size) return document;
  const nodes = document.nodes.filter((node) => !artifactIds.has(node.id));
  const edges = document.edges.filter(
    (edge) =>
      (edge.source.scope !== 'node' || !artifactIds.has(edge.source.nodeId)) &&
      (edge.target.scope !== 'node' || !artifactIds.has(edge.target.nodeId))
  );
  return { ...document, nodes, edges };
}

/**
 * Drops persisted loop ghost nodes (kind `graph.ghost` / `ghost-*` ids) and the
 * edges touching them. Ghosts are canvas-only affordances projected by the
 * adapter for empty loops; the canonical document must never carry them, so a
 * legacy round trip containing one is repaired on load. Passes through any
 * ghost-free document unchanged (allocation-free path).
 */
function dropLegacyGhostArtifacts(document: GraphWorkflowDocument): GraphWorkflowDocument {
  const ghostIds = new Set<string>(document.nodes.filter((node) => isGraphNodeGhost(node)).map((node) => node.id));
  if (!ghostIds.size) return document;
  const nodes = document.nodes.filter((node) => !ghostIds.has(node.id));
  const edges = document.edges.filter(
    (edge) =>
      (edge.source.scope !== 'node' || !ghostIds.has(edge.source.nodeId)) &&
      (edge.target.scope !== 'node' || !ghostIds.has(edge.target.nodeId))
  );
  return { ...document, nodes, edges };
}

/**
 * Output ports carried by the legacy edges that enter a ghost which routes back
 * into a loop. Stripping the ghost also drops `last -> ghost`, so the body-order
 * walk would otherwise lose the last body node's output port and fall back to
 * `result` — a port nodes like `core.flow.log` do not declare (only `value`).
 * Computed before the ghost artifacts are removed so the repaired closing edge
 * keeps binding the original port.
 */
function legacyLoopOutputPortHintsOf(document: GraphWorkflowDocument): Map<string, string> {
  const hints = new Map<string, string>();
  const ghostIds = new Set<string>(document.nodes.filter((node) => isGraphNodeGhost(node)).map((node) => node.id));
  if (!ghostIds.size) return hints;
  const ghostRoutesIntoLoop = document.edges.some((edge) => {
    if (edge.source.scope !== 'node' || !ghostIds.has(edge.source.nodeId)) return false;
    if (edge.target.scope !== 'node' || edge.target.port !== GRAPH_LOOP_CONNECTION_PORT) return false;
    const targetNodeId = edge.target.nodeId;
    return document.nodes.some((node) => node.id === targetNodeId && isGraphLoopKind(node.kind));
  });
  if (!ghostRoutesIntoLoop) return hints;
  const nodesById = new Map(document.nodes.map((node) => [node.id, node]));
  for (const edge of document.edges) {
    if (edge.target.scope !== 'node' || !ghostIds.has(edge.target.nodeId)) continue;
    if (edge.source.scope !== 'node') continue;
    const source = nodesById.get(edge.source.nodeId);
    if (!source || isGraphNodeGhost(source) || isGraphLoopKind(source.kind)) continue;
    if (!edge.source.port) continue;
    hints.set(edge.source.nodeId, edge.source.port);
  }
  return hints;
}

/**
 * Reconciles each foreach loop's canvas chain with its surviving body order.
 * Used after a legacy ghost is stripped on load so a populated loop that used to
 * route through the ghost keeps a `last -> loop` connection (loops never break).
 */
function repairLoopChainsOf(
  document: GraphWorkflowDocument,
  outputPortHints?: ReadonlyMap<string, string>
): GraphWorkflowDocument {
  const commands = graphLoopChainCommandsFor(document, graphLoopBodyOrdersOf(document, outputPortHints));
  if (!commands.length) return document;
  let next: GraphWorkflowDocument | null = document;
  for (const command of commands) {
    next = applyGraphDocumentCommand(next, command);
    if (!next) return document;
  }
  return next;
}

/** Id given by the stale legacy canvas to the positional clone of a relation edge (§4.11). */
const legacySyntheticEdgeId = /^edge-\d+$/;

function graphEdgeEndpointPairKey(edge: GraphEdgeInstance): string {
  const keyOf = (endpoint: GraphEdgeInstance['source']): string =>
    endpoint.scope === 'node' ? `node:${endpoint.nodeId}:${endpoint.port}` : `workflow:${endpoint.port}`;
  return `${keyOf(edge.source)}->${keyOf(edge.target)}`;
}

/**
 * Canonical identity invariant (DECAF-50 §4.10): the document carries at most one
 * edge per endpoint pair. The stale legacy canvas recorded the same relation both
 * as the document's engine edge and as a positional canvas clone (`edge-{n}`, §4.11);
 * deduplicate by endpoint pair, preferring document-derived ids over those clones.
 * Passes through edge-unique documents unchanged (allocation-free path).
 */
function dropDuplicateEdges(document: GraphWorkflowDocument, operation: string): GraphWorkflowDocument {
  const preserved: GraphEdgeInstance[] = [];
  const firstByPair = new Map<string, number>();
  for (const edge of document.edges) {
    const key = graphEdgeEndpointPairKey(edge);
    const existing = firstByPair.get(key);
    if (existing === undefined) {
      firstByPair.set(key, preserved.length);
      preserved.push(edge);
      continue;
    }
    if (legacySyntheticEdgeId.test(edge.id) && !legacySyntheticEdgeId.test(preserved[existing].id)) {
      preserved[existing] = edge;
    }
  }
  if (preserved.length === document.edges.length) return document;
  return { ...document, edges: preserved };
}

/**
 * Root-scoped store holding the canonical {@link GraphWorkflowDocument}
 * (DECAF-50 §4.12): signal-based document/version/dirty state with command
 * application, structural validation on every write, and legacy-artifact
 * cleanup on initialize.
 */
@Injectable({ providedIn: 'root' })
export class GraphWorkflowDocumentStore {
  private readonly documentSignal = signal<GraphWorkflowDocument | null>(null);
  private readonly versionSignal = signal(0);
  private readonly dirtySignal = signal(false);
  private arrangedEdges: Record<string, GraphLayoutPoint[]> = {};

  /**
   * Seeds the store with the first document of a session. Invalid documents throw
   * a Decaf ValidationError before any state lands in the store.
   */
  initialize(document: GraphWorkflowDocument): void {
    const outputPortHints = legacyLoopOutputPortHintsOf(document);
    const prepared = dropDuplicateEdges(
      repairLoopChainsOf(
        dropLegacyGhostArtifacts(dropLegacyBoundaryArtifacts(graphDrawLoopBodies(document), 'initialize')),
        outputPortHints
      ),
      'initialize'
    );
    this.assertValidShape(prepared, 'initialize');
    this.documentSignal.set(prepared);
    this.versionSignal.set(1);
    this.dirtySignal.set(false);
  }

  /**
   * Replaces the document (load/undo/restore) and marks the store dirty.
   */
  replace(document: GraphWorkflowDocument): void {
    const outputPortHints = legacyLoopOutputPortHintsOf(document);
    const prepared = dropDuplicateEdges(
      repairLoopChainsOf(
        dropLegacyGhostArtifacts(dropLegacyBoundaryArtifacts(graphDrawLoopBodies(document), 'replace')),
        outputPortHints
      ),
      'replace'
    );
    this.assertValidShape(prepared, 'replace');
    this.documentSignal.set(prepared);
    this.versionSignal.update(incrementVersion);
    this.dirtySignal.set(false);
  }

  /** Returns the last accepted document (undefined when not initialized). */
  document(): GraphWorkflowDocument | undefined {
    return this.documentSignal() ?? undefined;
  }

  /** Consecutive document version, incremented on every accepted mutation. */
  version(): number {
    return this.versionSignal();
  }

  /** True after any mutation since the last save/reset. */
  isDirty(): boolean {
    return this.dirtySignal();
  }

  /** Mutable signals powering Angular compositions (document/version/dirty). */
  get signals(): {
    readonly document: Signal<GraphWorkflowDocument | null>;
    readonly version: WritableSignal<number>;
    readonly dirty: WritableSignal<boolean>;
  } {
    return {
      document: this.documentSignal,
      version: this.versionSignal,
      dirty: this.dirtySignal,
    };
  }

  /**
   * Returns a deep clone of the stored document. Save/history/autosave must read
   * only from the store, never rebuild from the decorated root (spec §4.12).
   */
  snapshot(): GraphWorkflowDocument {
    const document = this.documentSignal();
    if (!document) {
      throw new InternalError('Graph document store has no document; initialize or load one first.');
    }
    return JSON.parse(JSON.stringify(document)) as GraphWorkflowDocument;
  }

  /**
   * Applies a single document command and stores the resulting document.
   * `document.replace`/`document.reset` are always accepted; every other command
   * requires an initialized document.
   */
  dispatchCommand(command: GraphDocumentCommand): void {
    const current = this.documentSignal();
    const next = applyGraphDocumentCommand(current, command);
    if (next) {
      this.assertValidShape(next, command.type);
      this.documentSignal.set(next);
    } else {
      this.documentSignal.set(null);
    }
    this.versionSignal.update(incrementVersion);
    this.dirtySignal.set(true);
  }

  /** Adds a node through the canonical command pipeline. */
  addNode(node: GraphNodeInstance): void {
    this.dispatchCommand({ type: 'node.add', node });
  }

  /**
   * Adds a node from a palette manifest through the canonical command
   * pipeline (editor palette cutover, §4.14): the built instance carries
   * manifest defaults and a unique id; no node constructor is involved.
   */
  addNodeFromManifest(manifest: GraphNodeManifest, position: GraphPosition, label?: string): GraphNodeInstance {
    const command = graphNodeInstanceFromManifest(
      this.documentSignal() as GraphWorkflowDocument,
      manifest,
      position,
      label
    );
    if (command.type !== 'node.add') {
      throw new InternalError('Graph palette node factory produced a non-add command.');
    }
    this.dispatchCommand(command);
    return JSON.parse(JSON.stringify(command.node)) as GraphNodeInstance;
  }

  /** Removes a node and the edges touching it. */
  removeNode(nodeId: string): void {
    this.dispatchCommand({ type: 'node.remove', nodeId });
  }

  /** Shallow-merges a patch into node fields (except identity). */
  updateNode(nodeId: string, patch: GraphNodeInstancePatch): void {
    this.dispatchCommand({ type: 'node.update', nodeId, patch });
  }

  /** Commits a node's final canvas position (drag-end only). */
  moveNode(nodeId: string, position: GraphPosition): void {
    this.dispatchCommand({ type: 'node.move', nodeId, position });
  }

  /**
   * Auto-arranges the workflow through the canonical drag-end commit path
   * (DECAF-50 §4.12): snapshots the current document, dynamically imports
   * the shared layout (the layout/elk code never reaches an eager bundle) and
   * dispatches the returned positions as the SAME `node.moves`/`boundary.moves`
   * commands a drag-end produces, so drag and auto-layout share one commit path,
   * one history step and one autosave notification. The computed edge routes
   * are kept in canvas-only store state for {@link arrangedEdgeRoutes}. When
   * the document version changes while the layout is being computed, or when
   * `shouldAbort` reports an abort once the layout resolves, the stale moves
   * are dropped and nothing is dispatched.
   * @param options - Layout mode/spacing options; defaults to READABILITY.
   * @param boxes - Measured canvas box per node id, boundary badges and port handles included.
   * @param markDirty - When `false` the previous dirty flag is restored after the
   *   layout commits, so an automatic arrange on document load leaves the store
   *   clean (the document is still accepted and its version advances).
   * @param shouldAbort - Optional predicate evaluated after the layout computes;
   *   when it returns `true` the stale moves and routes are dropped, nothing is
   *   dispatched and `false` is returned (the load-time arrange aborts when a
   *   run starts or the load is superseded while the layout is in flight).
   * @returns {Promise<boolean>} true when at least one node moved on the
   *   current document version.
   */
  async arrange(
    options?: GraphLayoutOptions,
    boxes?: Record<string, GraphNodeLayoutBox>,
    markDirty = true,
    shouldAbort?: () => boolean
  ): Promise<boolean> {
    const current = this.documentSignal();
    if (!current) {
      this.arrangedEdges = {};
      return false;
    }
    const version = this.versionSignal();
    const snapshot = this.snapshot();
    const result = await this.computeLayout(snapshot, options, boxes);
    if (this.versionSignal() !== version || shouldAbort?.()) {
      // The document changed (or the caller aborted) while the layout was
      // computed: the moves would overwrite newer edits or land after a run
      // started, so abort instead of dispatching stale positions.
      this.arrangedEdges = {};
      return false;
    }
    this.arrangedEdges = result.edges ?? {};
    const moves: GraphDiagramNodeMove[] = Object.entries(result.nodes).map(([nodeId, { x, y }]) => ({
      nodeId,
      position: { x, y },
    }));
    const commands = graphNodeMovesCommandsOf(current, moves);
    if (!commands.length) return false;
    const wasDirty = this.dirtySignal();
    for (const command of commands) {
      this.dispatchCommand(command);
    }
    if (!markDirty) this.dirtySignal.set(wasDirty);
    return true;
  }

  /**
   * Edge routes computed by the last {@link arrange} call, keyed by document
   * edge id. Canvas-only state (never persisted in the document): the renderer
   * feeds them to ng-diagram's manual edge routing for the arranged layout and
   * drops them on the next user edit.
   * @returns {Record<string, GraphLayoutPoint[]>} Ordered route points per edge id; empty before the first arrange.
   */
  arrangedEdgeRoutes(): Readonly<Record<string, GraphLayoutPoint[]>> {
    return this.arrangedEdges;
  }

  /** Loads the shared layout engine lazily; overridable for deterministic tests. */
  protected async computeLayout(
    document: GraphWorkflowDocument,
    options?: GraphLayoutOptions,
    boxes?: Record<string, GraphNodeLayoutBox>
  ) {
    const { computeGraphCanvasLayout } = await import('./GraphWorkflowLayoutLoader');
    return computeGraphCanvasLayout(document, options, boxes);
  }

  /**
   * Pins a node (D4 data pinning, DECAF-50 §4.22): writes a frozen deep clone
   * of the node's current parameter values into the document-carried pin state so
   * downstream runs reuse them. This is UI data pinning, never the engine's cache
   * pinning (`GraphPinning`).
   * @param nodeId - Node to pin; must exist in the workflow document.
   * @param pinnedAt - Optional ISO-8601 capture timestamp (tests use it for determinism).
   */
  pinNode(nodeId: string, pinnedAt?: string): void {
    const node = this.documentSignal()?.nodes.find((candidate) => candidate.id === nodeId);
    if (!node) {
      throw new ValidationError(`Graph node '${nodeId}' does not exist in the workflow document.`);
    }
    this.dispatchCommand({
      type: 'node.update',
      nodeId,
      patch: { pinned: graphNodePinStateOf(node, pinnedAt) },
    });
  }

  /**
   * Unpins a node (D4): clears the document-carried pin state, releasing the
   * frozen parameter values so subsequent runs use the live values again.
   */
  unpinNode(nodeId: string): void {
    this.dispatchCommand({ type: 'node.update', nodeId, patch: { pinned: null } });
  }

  /** Whether a node currently carries a document-carried pin state (D4). */
  isNodePinned(nodeId: string): boolean {
    return (
      this.documentSignal()?.nodes.some((candidate) => candidate.id === nodeId && candidate.pinned !== undefined) ??
      false
    );
  }

  /** Adds an edge (endpoints validated upstream by the adapter). */
  addEdge(edge: GraphEdgeInstance): void {
    this.dispatchCommand({ type: 'edge.add', edge });
  }

  /** Removes an edge. */
  removeEdge(edgeId: string): void {
    this.dispatchCommand({ type: 'edge.remove', edgeId });
  }

  /** Stores the diagram viewport inside the document's `ui.viewport` block. */
  setViewport(viewport: GraphWorkflowViewport): void {
    this.dispatchCommand({ type: 'viewport.set', viewport: { ...viewport } });
  }

  /** Adds a persisted canvas annotation (P4-13 / UI12). */
  addAnnotation(annotation: GraphCanvasAnnotation): void {
    this.dispatchCommand({ type: 'annotation.add', annotation });
  }

  /** Shallow-merges a patch into a persisted canvas annotation. */
  updateAnnotation(annotationId: string, patch: GraphCanvasAnnotationPatch): void {
    this.dispatchCommand({ type: 'annotation.update', annotationId, patch });
  }

  /** Removes a persisted canvas annotation. */
  removeAnnotation(annotationId: string): void {
    this.dispatchCommand({ type: 'annotation.remove', annotationId });
  }

  /** Commits an annotation's new canvas position (drag-end only). */
  moveAnnotation(annotationId: string, position: GraphPosition): void {
    this.dispatchCommand({ type: 'annotation.move', annotationId, position });
  }

  /** Clears the store back to its uninitialized state. */
  reset(): void {
    this.dispatchCommand({ type: 'document.reset' });
    this.dirtySignal.set(false);
  }

  private assertValidShape(document: GraphWorkflowDocument | null, operation: string): void {
    if (!document) {
      throw new ValidationError(`Graph store '${operation}' requires a document, none was given.`);
    }
    if (typeof document.id !== 'string' || !document.id || typeof document.name !== 'string') {
      throw new ValidationError(`Graph store '${operation}' received a document without a valid id/name.`);
    }
    if (
      !Array.isArray(document.inputs) ||
      !Array.isArray(document.outputs) ||
      !Array.isArray(document.nodes) ||
      !Array.isArray(document.edges)
    ) {
      throw new ValidationError(
        `Graph store '${operation}' received a document whose inputs/outputs/nodes/edges are not arrays.`
      );
    }
    const ids = new Set<string>();
    for (const node of document.nodes) {
      if (typeof node?.id !== 'string' || !node.id || typeof node.kind !== 'string') {
        throw new ValidationError(
          `Graph store '${operation}' received a node without a valid id/kind ('${String(node?.id)}').`
        );
      }
      if (ids.has(node.id)) {
        throw new ValidationError(`Graph store '${operation}' saw duplicate node id '${node.id}'.`);
      }
      ids.add(node.id);
    }
  }
}
