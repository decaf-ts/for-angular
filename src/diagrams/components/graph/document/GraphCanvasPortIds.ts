import type {
  GraphResolvedNodeManifest,
  GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';
import type { GraphNodeManifestReader } from '../catalog/GraphNodeCatalogReader';
import { isGraphNodeGhost } from './GraphDocumentMutation';
import { graphWorkflowNodeOf } from './GraphDocumentSelectors';

/**
 * Marker suffix appended to a canvas output port id when the output handle
 * collides with an input handle of the same name on the same node.
 *
 * The suffix is canvas-only: document ports keep their original `property` and
 * `path`, and {@link graphDocumentHandleOfCanvasPortId} strips it back.
 */
export const GRAPH_CANVAS_OUTPUT_PORT_SUFFIX = '__out';

/**
 * Endpoint side an ng-diagram handle is being resolved for.
 *
 * `source` resolves the output-facing handle (and may add the colliding-output
 * canvas suffix), while `target` and `connection` resolve the unchanged
 * document handle.
 */
export type GraphCanvasPortSide = 'source' | 'target' | 'connection';

/**
 * Whether a document handle declared as an output is also declared as an input
 * on the same resolved node, which forces the canvas to disambiguate it.
 *
 * @param resolved - The resolved node manifest owning the handle.
 * @param handle - The document port id to test.
 * @returns `true` when the handle exists in both the input and output lists.
 */
function outputHandleCollidesWithInput(
  resolved: GraphResolvedNodeManifest,
  handle: string
): boolean {
  return resolved.inputs.some((port) => port.id === handle);
}

/**
 * Maps a canonical document port handle to the canvas port id for a given side.
 *
 * Only a `source` (output) handle that collides with an input of the same id is
 * suffixed with {@link GRAPH_CANVAS_OUTPUT_PORT_SUFFIX}; every other case keeps
 * the document handle unchanged so non-colliding ports round-trip untouched.
 *
 * @param resolved - The resolved node manifest, or `undefined` for an unresolved or ghost node.
 * @param handle - The canonical document port id.
 * @param side - The endpoint side the handle is used on.
 * @returns The canvas port id: the suffixed output id for a colliding source, otherwise `handle`.
 */
export function graphCanvasPortIdOfHandle(
  resolved: GraphResolvedNodeManifest | undefined,
  handle: string,
  side: GraphCanvasPortSide
): string {
  if (!resolved || side === 'target' || side === 'connection') return handle;
  const isOutput = resolved.outputs.some((port) => port.id === handle);
  if (isOutput && outputHandleCollidesWithInput(resolved, handle)) {
    return `${handle}${GRAPH_CANVAS_OUTPUT_PORT_SUFFIX}`;
  }
  return handle;
}

/**
 * Maps a canvas port id back to its canonical document port handle.
 *
 * Strips {@link GRAPH_CANVAS_OUTPUT_PORT_SUFFIX} only when the base handle is an
 * output that also collides with an input; any other id is returned unchanged.
 *
 * @param resolved - The resolved node manifest, or `undefined` for an unresolved or ghost node.
 * @param canvasPortId - The canvas port id received from ng-diagram.
 * @returns The canonical document port id, or `canvasPortId` when no suffix applies.
 */
export function graphDocumentHandleOfCanvasPortId(
  resolved: GraphResolvedNodeManifest | undefined,
  canvasPortId: string | undefined
): string | undefined {
  if (!canvasPortId || !resolved) return canvasPortId;
  if (!canvasPortId.endsWith(GRAPH_CANVAS_OUTPUT_PORT_SUFFIX)) return canvasPortId;
  const handle = canvasPortId.slice(0, -GRAPH_CANVAS_OUTPUT_PORT_SUFFIX.length);
  if (!handle) return canvasPortId;
  const isOutput = resolved.outputs.some((port) => port.id === handle);
  if (isOutput && outputHandleCollidesWithInput(resolved, handle)) return handle;
  return canvasPortId;
}

/**
 * Resolves a node's manifest from the document and catalogue while treating
 * ghost nodes as unresolved.
 *
 * @param document - The canonical workflow document containing the node.
 * @param catalogue - The manifest reader used to resolve the node kind.
 * @param nodeId - Id of the node to resolve.
 * @returns The resolved manifest, or `undefined` when the node is missing or a ghost.
 */
export function graphResolvedNodeManifestOf(
  document: GraphWorkflowDocument,
  catalogue: GraphNodeManifestReader,
  nodeId: string
): GraphResolvedNodeManifest | undefined {
  const node = graphWorkflowNodeOf(document, nodeId);
  if (!node || isGraphNodeGhost(node)) return undefined;
  return catalogue.resolve(node);
}

/**
 * Resolves a node's canvas port id from a canonical document handle in one call.
 * Convenience wrapper over {@link graphResolvedNodeManifestOf} and
 * {@link graphCanvasPortIdOfHandle} for callers that only hold ids.
 *
 * @param document - The canonical workflow document containing the node.
 * @param catalogue - The manifest reader used to resolve the node kind.
 * @param nodeId - Id of the node owning the port.
 * @param handle - The canonical document port id.
 * @param side - The endpoint side the handle is used on.
 * @returns The canvas port id for the node handle.
 */
export function graphCanvasPortIdOfNodeHandle(
  document: GraphWorkflowDocument,
  catalogue: GraphNodeManifestReader,
  nodeId: string,
  handle: string,
  side: GraphCanvasPortSide
): string {
  return graphCanvasPortIdOfHandle(
    graphResolvedNodeManifestOf(document, catalogue, nodeId),
    handle,
    side
  );
}

/**
 * Resolves a node's canonical document handle from a canvas port id in one call.
 * Convenience wrapper over {@link graphResolvedNodeManifestOf} and
 * {@link graphDocumentHandleOfCanvasPortId} for callers that only hold ids.
 *
 * @param document - The canonical workflow document containing the node.
 * @param catalogue - The manifest reader used to resolve the node kind.
 * @param nodeId - Id of the node owning the port.
 * @param canvasPortId - The canvas port id received from ng-diagram.
 * @returns The canonical document port id, or `canvasPortId` when no suffix applies.
 */
export function graphDocumentHandleOfNodeCanvasPortId(
  document: GraphWorkflowDocument,
  catalogue: GraphNodeManifestReader,
  nodeId: string,
  canvasPortId: string | undefined
): string | undefined {
  return graphDocumentHandleOfCanvasPortId(
    graphResolvedNodeManifestOf(document, catalogue, nodeId),
    canvasPortId
  );
}
