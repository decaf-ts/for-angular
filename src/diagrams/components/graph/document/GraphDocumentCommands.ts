/** @module for-angular/graph/document/GraphDocumentCommands
 * @summary Graph workflow document command union for the Angular canonical store (DECAF-50 §4.12).
 * @description Every semantic canvas interaction becomes a {@link GraphDocumentCommand} dispatched to the
 * `GraphWorkflowDocumentStore`. Commands are the sole accepted mutation path; the adapter
 * re-projects the diagram from the stored document, never the reverse.
 */
import { ValidationError } from '@decaf-ts/db-decorators';
import type {
  GraphEdgeInstance,
  GraphEndpoint,
  GraphInputBinding,
  GraphJsonValue,
  GraphLoopConfiguration,
  GraphNodeInstance,
  GraphNodePinState,
  GraphOutputBinding,
  GraphWorkflowDocument,
  GraphWorkflowViewport,
} from '@decaf-ts/as-graph/shared';
import {
  assertGraphWorkflowDocumentValid,
  isGraphEndpoint,
  isGraphInputBinding,
  isGraphValueTemplate,
} from '@decaf-ts/as-graph/shared';
import {
  type GraphCanvasAnnotation,
  type GraphCanvasAnnotationPatch,
  graphCanvasAnnotationCloneOf,
  graphCanvasAnnotationPatchedOf,
  graphWorkflowAnnotationsOf,
  isGraphCanvasAnnotation,
} from './GraphCanvasAnnotations';

/**
 * Shallow patch describing a node change. `id`/`kind` cannot change (they are node
 * identity); `size` merges into the node's `ui.size` block. `parameters` merges
 * per key; a `null` value deletes the stored key (the clearing sentinel an editor
 * writes for a port whose parameter copy must not survive). `inputBindings` and
 * `outputBindings` merge per key. `pinned` writes (a
 * {@link GraphNodePinState}) or clears (`null`) the document-carried UI
 * data-pinning state (D4, DECAF-50 §4.22). `disabled` is the document-carried
 * node-disable flag the engine honours at execution time (DECAF-50 §4.9, UI2):
 * the editor toggle writes it through this patch, never a local flag.
 */
export interface GraphNodeInstancePatch {
  label?: string;
  parameters?: Record<string, GraphJsonValue>;
  inputBindings?: Record<string, GraphInputBinding>;
  outputBindings?: Record<string, GraphOutputBinding>;
  disabled?: boolean;
  metadata?: Record<string, GraphJsonValue>;
  loop?: GraphLoopConfiguration;
  size?: { width?: number; height?: number };
  pinned?: GraphNodePinState | null;
}

/**
 * Command union for every legal workflow document mutation.
 */
export type GraphDocumentCommand =
  | { type: 'node.add'; node: GraphNodeInstance }
  | { type: 'node.remove'; nodeId: string }
  | { type: 'node.update'; nodeId: string; patch: GraphNodeInstancePatch }
  | { type: 'node.move'; nodeId: string; position: { x: number; y: number } }
  | { type: 'node.moves'; moves: { nodeId: string; position: { x: number; y: number } }[] }
  | { type: 'boundary.moves'; moves: { nodeId: string; position: { x: number; y: number } }[] }
  | { type: 'node.resize'; nodeId: string; size: { width?: number; height?: number } }
  | { type: 'annotation.add'; annotation: GraphCanvasAnnotation }
  | { type: 'annotation.update'; annotationId: string; patch: GraphCanvasAnnotationPatch }
  | { type: 'annotation.remove'; annotationId: string }
  | { type: 'annotation.move'; annotationId: string; position: { x: number; y: number } }
  | { type: 'edge.add'; edge: GraphEdgeInstance }
  | { type: 'edge.remove'; edgeId: string }
  | { type: 'edge.removes'; edgeIds: string[] }
  | { type: 'viewport.set'; viewport: GraphWorkflowViewport }
  | { type: 'document.replace'; document: GraphWorkflowDocument }
  | { type: 'document.reset' };

const GRAPH_DOCUMENT_COMMAND_TYPES = [
  'node.add',
  'node.remove',
  'node.update',
  'node.move',
  'node.moves',
  'boundary.moves',
  'node.resize',
  'annotation.add',
  'annotation.update',
  'annotation.remove',
  'annotation.move',
  'edge.add',
  'edge.remove',
  'edge.removes',
  'viewport.set',
  'document.replace',
  'document.reset',
] as const;

/** The closed set of document command type names (`node.*`, `edge.*`, `viewport.set`, `document.*`). */
export type GraphDocumentCommandType = (typeof GRAPH_DOCUMENT_COMMAND_TYPES)[number];

/**
 * Ports commands strictly by type name (canvas event payloads never widen the union).
 * @param value - value to check.
 * @returns {boolean} true when value is a {@link GraphDocumentCommand}.
 */
export function isGraphDocumentCommand(value: unknown): value is GraphDocumentCommand {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return (GRAPH_DOCUMENT_COMMAND_TYPES as readonly string[]).includes(
    String((value as Record<string, unknown>)['type'])
  );
}

/**
 * Strict command type list (ordered), for adapters and tests to reason over.
 */
export const GRAPH_DOCUMENT_COMMAND_TYPE_LIST: readonly GraphDocumentCommandType[] = GRAPH_DOCUMENT_COMMAND_TYPES;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isPoint(value: unknown): value is { x: number; y: number } {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof (value as { x?: unknown }).x === 'number' &&
    Number.isFinite((value as { x?: unknown }).x) &&
    typeof (value as { y?: unknown }).y === 'number' &&
    Number.isFinite((value as { y?: unknown }).y)
  );
}

function isSize(value: unknown): value is { width?: number; height?: number } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const width = (value as { width?: unknown }).width;
  const height = (value as { height?: unknown }).height;
  return (width === undefined || typeof width === 'number') && (height === undefined || typeof height === 'number');
}

/**
 * Structural guard for the document-carried UI data-pinning state (D4,
 * DECAF-50 §4.22): a frozen parameter snapshot, optionally timestamped.
 */
function isGraphNodePinState(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  const parameters = record['parameters'];
  if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters)) return false;
  const pinnedAt = record['pinnedAt'];
  return pinnedAt === undefined || typeof pinnedAt === 'string';
}

function assertValidPatch(patch: GraphNodeInstancePatch): void {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    throw new ValidationError('Node patch must be an object.');
  }
  if (
    patch.inputBindings !== undefined &&
    Object.values(patch.inputBindings).some((binding) => !isGraphInputBinding(binding))
  ) {
    throw new ValidationError('Node patch carries a malformed input binding.');
  }
  if (patch.parameters !== undefined && typeof patch.parameters !== 'object') {
    throw new ValidationError('Node patch parameters must be a JSON-value record.');
  }
  if (patch.disabled !== undefined && typeof patch.disabled !== 'boolean') {
    throw new ValidationError('Node patch disabled flag must be a boolean.');
  }
  if (patch.pinned !== undefined && patch.pinned !== null && !isGraphNodePinState(patch.pinned)) {
    throw new ValidationError('Node patch pin state must be a frozen parameter snapshot or null.');
  }
}

/**
 * Keeps a node's value source unambiguous: a persisted `GraphValueTemplate`
 * and an edge/literal binding never coexist for the same port, and an
 * expression binding always carries its template. The editor's mode switches
 * write a full patch, so the newest mode wins without leaking a stale sibling.
 */
function reconcileGraphNodeValueSources(patch: GraphNodeInstancePatch, merged: GraphNodeInstance): void {
  const edgeOrLiteralKeys = new Set<string>();
  for (const [key, binding] of Object.entries(patch.inputBindings ?? {})) {
    if (binding.mode === 'edge' || binding.mode === 'literal') {
      edgeOrLiteralKeys.add(key);
    }
  }
  for (const key of edgeOrLiteralKeys) {
    const value = merged.parameters?.[key];
    if (isGraphValueTemplate(value) && merged.parameters) {
      delete merged.parameters[key];
    }
  }
  for (const [key, value] of Object.entries(patch.parameters ?? {})) {
    if (!isGraphValueTemplate(value) || edgeOrLiteralKeys.has(key)) continue;
    const patchedBinding = patch.inputBindings?.[key];
    if (patchedBinding?.mode === 'expression') continue;
    if (merged.inputBindings) {
      delete merged.inputBindings[key];
    }
  }
}

function describeDocument(document: unknown): string {
  const id = (document as Record<string, unknown>)?.['id'];
  return typeof id === 'string' ? id : '<missing document>';
}

function endpointTargetPortIdsOf(
  document: GraphWorkflowDocument,
  edgeId: string,
  endpoint: GraphEndpoint,
  context: string
): void {
  if (!isGraphEndpoint(endpoint)) {
    throw new ValidationError(`Edge '${edgeId}' ${context} endpoint is not a valid GraphEndpoint.`);
  }
  if (endpoint.scope === 'workflow') {
    const declared = [...document.inputs, ...document.outputs].some((port) => port.id === endpoint.port);
    if (!declared) {
      throw new ValidationError(
        `Edge '${edgeId}' ${context} references workflow port '${endpoint.port}' that is not declared on the document.`
      );
    }
    return;
  }
  const node = document.nodes.find((candidate) => candidate.id === endpoint.nodeId);
  if (!node) {
    throw new ValidationError(
      `Edge '${edgeId}' ${context} references node '${endpoint.nodeId}' which is not part of the document.`
    );
  }
  if (typeof endpoint.port !== 'string' || !endpoint.port) {
    throw new ValidationError(`Edge '${edgeId}' ${context} node endpoint must reference a non-empty port identifier.`);
  }
}

/**
 * Returns a new document whose `ui.annotations` bag carries `annotations`
 * (removed from the UI block when empty), preserving every other `ui` key.
 */
function documentWithAnnotations(
  document: GraphWorkflowDocument,
  annotations: GraphCanvasAnnotation[]
): GraphWorkflowDocument {
  const ui = { ...(document.ui ?? {}) };
  if (annotations.length) {
    ui['annotations'] = annotations.map(graphCanvasAnnotationCloneOf);
  } else {
    delete ui['annotations'];
  }
  return { ...document, ui };
}

/**
 * Pure reducer: returns the next immutable document for a command.
 * Validation failures throw a Decaf {@link ValidationError}, never a runtime
 * `Error`.
 */
export function applyGraphDocumentCommand(
  document: GraphWorkflowDocument | null,
  command: GraphDocumentCommand
): GraphWorkflowDocument | null {
  switch (command.type) {
    case 'document.reset':
      return null;
    case 'document.replace': {
      const next = command.document;
      if (!next || typeof next !== 'object' || Array.isArray(next)) {
        throw new ValidationError('Graph document replacement requires a valid document object.');
      }
      if (!isNonEmptyString(next.id) || !isNonEmptyString(next.name)) {
        throw new ValidationError('Graph document replacement requires id and name.');
      }
      assertGraphWorkflowDocumentValid(next);
      return next;
    }
    default:
      break;
  }
  if (!document) {
    throw new ValidationError(
      `Document command '${command.type}' was dispatched before a document was set into the store.`
    );
  }
  switch (command.type) {
    case 'node.add': {
      const node = command.node;
      if (!node || typeof node !== 'object' || !isNonEmptyString(node.id) || !isNonEmptyString(node.kind)) {
        throw new ValidationError('Added graph node must carry an id and a kind.');
      }
      if (document.nodes.some((existing) => existing.id === node.id)) {
        throw new ValidationError(`Graph node '${node.id}' already exists in the workflow document.`);
      }
      return { ...document, nodes: [...document.nodes, node] };
    }
    case 'node.remove': {
      const { nodeId } = command;
      const filtered = document.nodes.filter((node) => node.id !== nodeId);
      if (filtered.length === document.nodes.length) {
        throw new ValidationError(`Graph node '${nodeId}' does not exist in the workflow document.`);
      }
      return {
        ...document,
        nodes: filtered,
        edges: document.edges.filter(
          (edge) =>
            (edge.source.scope !== 'node' || edge.source.nodeId !== nodeId) &&
            (edge.target.scope !== 'node' || edge.target.nodeId !== nodeId)
        ),
      };
    }
    case 'node.update': {
      const { nodeId, patch } = command;
      assertValidPatch(patch);
      const index = document.nodes.findIndex((node) => node.id === nodeId);
      if (index < 0) {
        throw new ValidationError(`Graph node '${nodeId}' does not exist in the workflow document.`);
      }
      const node = document.nodes[index];
      const { size: patchSize, pinned: patchPinned, ...patchRest } = patch;
      const parameters: Record<string, GraphJsonValue> = { ...node.parameters };
      for (const [key, value] of Object.entries(patch.parameters ?? {})) {
        if (value === null) delete parameters[key];
        else parameters[key] = value;
      }
      const merged: GraphNodeInstance = {
        ...node,
        ...patchRest,
        parameters,
        inputBindings:
          node.inputBindings || patch.inputBindings
            ? {
                ...(node.inputBindings ?? {}),
                ...(patch.inputBindings ?? {}),
              }
            : undefined,
        outputBindings:
          node.outputBindings || patch.outputBindings
            ? {
                ...(node.outputBindings ?? {}),
                ...(patch.outputBindings ?? {}),
              }
            : undefined,
        metadata:
          node.metadata || patch.metadata
            ? {
                ...(node.metadata ?? {}),
                ...(patch.metadata ?? {}),
              }
            : undefined,
      };
      if (merged.inputBindings && !Object.keys(merged.inputBindings).length) delete merged.inputBindings;
      if (merged.outputBindings && !Object.keys(merged.outputBindings).length) delete merged.outputBindings;
      if (merged.metadata && !Object.keys(merged.metadata).length) delete merged.metadata;
      reconcileGraphNodeValueSources(patch, merged);
      if (merged.inputBindings && !Object.keys(merged.inputBindings).length) delete merged.inputBindings;
      // D4 pin-state write: `null` clears the pin, an object freezes the
      // parameters carried by the document (DECAF-50 §4.22).
      if (patchPinned === null) {
        delete merged.pinned;
      } else if (patchPinned !== undefined) {
        merged.pinned = patchPinned;
      }
      if (!isNonEmptyString(merged.id) || !isNonEmptyString(merged.kind)) {
        throw new ValidationError('Graph node update must preserve id and kind.');
      }
      if (typeof merged.parameters !== 'object' || merged.parameters === null) {
        throw new ValidationError('Graph node update must preserve a JSON parameters record.');
      }
      const size = patchSize;
      if (size && merged.ui && (size.width !== undefined || size.height !== undefined)) {
        const ui = merged.ui;
        merged.ui = {
          ...ui,
          size: { width: size.width ?? ui.size?.width, height: size.height ?? ui.size?.height },
          // D1/G3-02: only a genuine user resize marks `ui.size` as explicit,
          // so the manifest display keeps winning for carried defaults.
          resized: true,
        };
      } else if (size && !size.width && !size.height && merged.ui) {
        delete merged.ui.size;
      }
      const nodes = [...document.nodes];
      nodes[index] = merged;
      return { ...document, nodes };
    }
    case 'node.move': {
      const { nodeId, position } = command;
      if (!isNonEmptyString(nodeId)) {
        throw new ValidationError('Graph node move requires a node id.');
      }
      if (!isPoint(position)) {
        throw new ValidationError('Graph node move requires a numeric x/y position.');
      }
      const index = document.nodes.findIndex((node) => node.id === nodeId);
      if (index < 0) {
        throw new ValidationError(
          `Cannot move graph node '${nodeId}' because it does not exist in the workflow document.`
        );
      }
      const { ui, ...rest } = document.nodes[index];
      const nodes = [...document.nodes];
      nodes[index] = { ...rest, ui: { ...(ui ?? { position }), position } };
      return { ...document, nodes };
    }
    case 'node.moves': {
      const moves = Array.isArray(command.moves) ? command.moves : [];
      if (!moves.every((move) => isNonEmptyString(move.nodeId) && isPoint(move.position))) {
        throw new ValidationError('Graph node moves must carry node ids and finite positions.');
      }
      let next: GraphWorkflowDocument = document;
      for (const move of moves) {
        const moved = applyGraphDocumentCommand(next, {
          type: 'node.move',
          nodeId: move.nodeId,
          position: move.position,
        });
        if (!moved) {
          throw new ValidationError('Graph node moves must preserve the workflow document.');
        }
        next = moved;
      }
      return next;
    }
    case 'boundary.moves': {
      const moves = Array.isArray(command.moves) ? command.moves : [];
      if (!moves.every((move) => isNonEmptyString(move.nodeId) && isPoint(move.position))) {
        throw new ValidationError('Graph boundary moves must carry node ids and finite positions.');
      }
      // R4: canvas boundary nodes (`input-<portId>`/`output-<portId>`) are
      // projections of the document's workflow ports, not document nodes, so
      // their positions persist on the document-carried UI state instead.
      const positions: Record<string, { x: number; y: number }> = {
        ...((document.ui?.['boundaryPositions'] as Record<string, { x: number; y: number }> | undefined) ?? {}),
      };
      for (const move of moves) {
        positions[move.nodeId] = { x: move.position.x, y: move.position.y };
      }
      return { ...document, ui: { ...(document.ui ?? {}), boundaryPositions: positions } };
    }
    case 'node.resize': {
      const { nodeId, size } = command;
      if (!isNonEmptyString(nodeId) || !isSize(size)) {
        throw new ValidationError('Graph node resize requires a node id and a numeric size.');
      }
      const index = document.nodes.findIndex((node) => node.id === nodeId);
      if (index < 0) {
        throw new ValidationError(
          `Cannot resize graph node '${nodeId}' because it does not exist in the workflow document.`
        );
      }
      const node = document.nodes[index];
      const ui = node.ui ?? { position: { x: 0, y: 0 } };
      const mergedSize = { width: size.width ?? ui.size?.width, height: size.height ?? ui.size?.height };
      const nodes = [...document.nodes];
      // D1/G3-02: a resize gesture is the explicit user resize that lets
      // `ui.size` win over the manifest display on the next projection.
      nodes[index] = { ...node, ui: { ...ui, size: mergedSize, resized: true } };
      return { ...document, nodes };
    }
    case 'annotation.add': {
      const annotation = command.annotation;
      if (!annotation || !isGraphCanvasAnnotation(annotation)) {
        throw new ValidationError('Added canvas annotation must be a well-formed sticky note.');
      }
      const existing = graphWorkflowAnnotationsOf(document);
      if (existing.some((entry) => entry.id === annotation.id)) {
        throw new ValidationError(`Canvas annotation '${annotation.id}' already exists in the workflow document.`);
      }
      return documentWithAnnotations(document, [...existing, annotation]);
    }
    case 'annotation.update': {
      const patch = command.patch ?? {};
      const existing = graphWorkflowAnnotationsOf(document);
      const index = existing.findIndex((entry) => entry.id === command.annotationId);
      if (index < 0) {
        throw new ValidationError(
          `Graph canvas annotation '${command.annotationId}' does not exist in the workflow document.`
        );
      }
      const annotations = [...existing];
      annotations[index] = graphCanvasAnnotationPatchedOf(existing[index], patch);
      return documentWithAnnotations(document, annotations);
    }
    case 'annotation.remove': {
      const existing = graphWorkflowAnnotationsOf(document);
      const annotations = existing.filter((entry) => entry.id !== command.annotationId);
      if (annotations.length === existing.length) {
        throw new ValidationError(
          `Graph canvas annotation '${command.annotationId}' does not exist in the workflow document.`
        );
      }
      return documentWithAnnotations(document, annotations);
    }
    case 'annotation.move': {
      if (!isPoint(command.position)) {
        throw new ValidationError('Graph canvas annotation move requires a numeric x/y position.');
      }
      const existing = graphWorkflowAnnotationsOf(document);
      const index = existing.findIndex((entry) => entry.id === command.annotationId);
      if (index < 0) {
        throw new ValidationError(
          `Graph canvas annotation '${command.annotationId}' does not exist in the workflow document.`
        );
      }
      const annotations = [...existing];
      annotations[index] = graphCanvasAnnotationPatchedOf(existing[index], {
        position: command.position,
      });
      return documentWithAnnotations(document, annotations);
    }
    case 'edge.add': {
      const edge = command.edge;
      if (!edge || typeof edge !== 'object') {
        throw new ValidationError('Graph edge add requires an edge payload.');
      }
      if (!isNonEmptyString(edge.id)) {
        throw new ValidationError(`Graph edge add requires a non-empty id.`);
      }
      if (edge.type !== 'data' && edge.type !== 'connection') {
        throw new ValidationError(
          `Graph edge '${edge.id}' type '${String(edge.type)}' is not a valid edge type (data or connection are allowed).`
        );
      }
      endpointTargetPortIdsOf(document, edge.id, edge.source, 'source');
      endpointTargetPortIdsOf(document, edge.id, edge.target, 'target');
      if (document.edges.some((existing) => existing.id === edge.id)) {
        throw new ValidationError(`Graph edge '${edge.id}' already exists in the workflow document.`);
      }
      return { ...document, edges: [...document.edges, edge] };
    }
    case 'edge.remove': {
      const filtered = document.edges.filter((edge) => edge.id !== command.edgeId);
      if (filtered.length === document.edges.length) {
        throw new ValidationError(`Graph edge '${command.edgeId}' does not exist in the workflow document.`);
      }
      return { ...document, edges: filtered };
    }
    case 'edge.removes': {
      const targetIds = Array.isArray(command.edgeIds) ? command.edgeIds : [];
      const nextIds = new Set(targetIds);
      if (!Array.isArray(command.edgeIds)) {
        throw new ValidationError('Graph edge removals must carry edge ids.');
      }
      for (const edgeId of nextIds) {
        if (!isNonEmptyString(edgeId)) {
          throw new ValidationError('Graph edge removals must carry edge ids.');
        }
        if (!document.edges.some((edge) => edge.id === edgeId)) {
          throw new ValidationError(`Graph edge '${edgeId}' does not exist in the workflow document.`);
        }
      }
      return { ...document, edges: document.edges.filter((edge) => !nextIds.has(edge.id)) };
    }
    case 'viewport.set': {
      const viewport = command.viewport;
      if (
        !viewport ||
        typeof viewport !== 'object' ||
        typeof viewport.x !== 'number' ||
        typeof viewport.y !== 'number' ||
        typeof viewport.zoom !== 'number' ||
        !Number.isFinite(viewport.x) ||
        !Number.isFinite(viewport.y) ||
        !Number.isFinite(viewport.zoom) ||
        viewport.zoom <= 0
      ) {
        throw new ValidationError('Graph diagram viewport must carry numeric x, y and zoom > 0.');
      }
      return { ...document, ui: { ...(document.ui ?? {}), viewport } };
    }
    default:
      throw new ValidationError(`Unknown graph document command '${String((command as { type: unknown }).type)}'.`);
  }
}

export type { GraphWorkflowViewport };
