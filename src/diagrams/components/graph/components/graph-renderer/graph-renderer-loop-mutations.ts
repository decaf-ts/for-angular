/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-loop-mutations
 * @summary Loop-body mutations and palette port resolution for the graph renderer.
 * @description Appends, prepends and splices nodes into foreach loop body chains, connects trigger→action creation edges and repairs loop chains after node removal.
 */
import type { GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import {
  graphForeachLoopIdsOf,
  graphLoopBodyOrderOf,
  graphLoopChainCommandsFor,
  type GraphLoopBodyStep,
} from '../../document/LoopChainRepair';
import type { GraphPaletteEntry } from '../../utils';

/**
 * Resolves the input port an auto-created edge lands on for a palette entry.
 *
 * @param entry - The palette entry whose manifest declares the ports.
 * @returns The default input port id.
 */
export function graphPaletteInputPortOf(entry: GraphPaletteEntry): string {
  const inputs = entry.manifest.inputs ?? [];
  return (
    (
      inputs.find((port) => port.metadata?.['defaultInput'] === true) ??
      inputs.find((port) => port.configurable !== true) ??
      inputs[0]
    )?.id ?? 'value'
  );
}

/**
 * Resolves the output port a trigger connects from into the next action.
 *
 * @param entry - The palette entry whose manifest declares the ports.
 * @returns The default output port id.
 */
export function graphPaletteOutputPortOf(entry: GraphPaletteEntry): string {
  const outputs = entry.manifest.outputs ?? [];
  return (
    (
      outputs.find((port) => port.metadata?.['defaultOutput'] === true) ??
      outputs.find((port) => port.metadata?.['loopBody'] === undefined) ??
      outputs[0]
    )?.id ?? 'result'
  );
}

/**
 * Connects the trigger chosen in step 1 to the action chosen in step 2,
 * completing the two-step creation flow with one canonical `edge.add` path.
 *
 * @param documentStore - The store owning the workflow document.
 * @param source - The trigger node/output the edge starts from.
 * @param entry - The chosen action entry (resolves the input port).
 * @param targetNodeId - The freshly created action node id.
 */
export function connectGraphTriggerToAction(
  documentStore: GraphWorkflowDocumentStore | undefined,
  source: { nodeId: string; portId: string },
  entry: GraphPaletteEntry,
  targetNodeId: string
): void {
  if (!documentStore) return;
  const inputPort = graphPaletteInputPortOf(entry);
  documentStore.addEdge({
    id: `${source.nodeId}:${source.portId}->${targetNodeId}:${inputPort}`,
    type: 'data',
    source: { scope: 'node', nodeId: source.nodeId, port: source.portId },
    target: { scope: 'node', nodeId: targetNodeId, port: inputPort },
    label: inputPort,
  });
}

/**
 * Whether the node is a foreach loop in the current document.
 *
 * @param document - The workflow document to inspect.
 * @param nodeId - The node id to classify.
 * @returns `true` when the node is a canonical foreach loop.
 */
export function isGraphForeachLoopNode(document: GraphWorkflowDocument | undefined, nodeId: string): boolean {
  return !!document && graphForeachLoopIdsOf(document).includes(nodeId);
}

/**
 * Finds the foreach loop whose body currently contains a node.
 *
 * @param document - The workflow document to inspect.
 * @param nodeId - The candidate body node id.
 * @returns The owning loop id, or `undefined` when the node is not in a loop body.
 */
export function graphLoopContainingNodeId(
  document: GraphWorkflowDocument | undefined,
  nodeId: string
): string | undefined {
  if (!document) return undefined;
  for (const loopId of graphForeachLoopIdsOf(document)) {
    if (graphLoopBodyOrderOf(document, loopId).some((step) => step.nodeId === nodeId)) {
      return loopId;
    }
  }
  return undefined;
}

/**
 * @description Dispatches the canonical loop-chain repair commands for one loop body order.
 * @param documentStore - The store owning the workflow document.
 * @param loopId - The foreach loop whose body order changed.
 * @param steps - The ordered body steps to project into chain edges.
 */
function applyGraphLoopBodyOrder(
  documentStore: GraphWorkflowDocumentStore,
  loopId: string,
  steps: GraphLoopBodyStep[]
): void {
  const document = documentStore.document();
  if (!document) return;
  for (const command of graphLoopChainCommandsFor(document, new Map([[loopId, steps]]))) {
    documentStore.dispatchCommand(command);
  }
}

/**
 * Appends a node to the end of a loop's ordered body chain.
 *
 * @param documentStore - The store owning the workflow document.
 * @param loopId - The foreach loop to extend.
 * @param nodeId - The node entering the loop body.
 * @param inputPort - The body node's input port bound by the chain edge.
 * @param outputPort - The body node's output port bound by the chain edge.
 */
export function appendGraphNodeToLoop(
  documentStore: GraphWorkflowDocumentStore,
  loopId: string,
  nodeId: string,
  inputPort: string,
  outputPort: string
): void {
  const document = documentStore.document();
  if (!document) return;
  const steps = [...graphLoopBodyOrderOf(document, loopId), { nodeId, inputPort, outputPort }];
  applyGraphLoopBodyOrder(documentStore, loopId, steps);
}

/**
 * Prepends a node to the front of a loop's ordered body chain.
 *
 * @param documentStore - The store owning the workflow document.
 * @param loopId - The foreach loop to extend.
 * @param nodeId - The node entering the loop body.
 * @param inputPort - The body node's input port bound by the chain edge.
 * @param outputPort - The body node's output port bound by the chain edge.
 */
export function prependGraphNodeToLoop(
  documentStore: GraphWorkflowDocumentStore,
  loopId: string,
  nodeId: string,
  inputPort: string,
  outputPort: string
): void {
  const document = documentStore.document();
  if (!document) return;
  const steps = [{ nodeId, inputPort, outputPort }, ...graphLoopBodyOrderOf(document, loopId)];
  applyGraphLoopBodyOrder(documentStore, loopId, steps);
}

/**
 * Inserts a node into a loop's body chain directly after another body node.
 * When `afterNodeId` is not in the body, the node is appended at the end.
 *
 * @param documentStore - The store owning the workflow document.
 * @param loopId - The foreach loop to extend.
 * @param afterNodeId - The body node the new node follows.
 * @param nodeId - The node entering the loop body.
 * @param inputPort - The body node's input port bound by the chain edge.
 * @param outputPort - The body node's output port bound by the chain edge.
 */
export function insertGraphNodeAfter(
  documentStore: GraphWorkflowDocumentStore,
  loopId: string,
  afterNodeId: string,
  nodeId: string,
  inputPort: string,
  outputPort: string
): void {
  const document = documentStore.document();
  if (!document) return;
  const steps = [...graphLoopBodyOrderOf(document, loopId)];
  const index = steps.findIndex((step) => step.nodeId === afterNodeId);
  const step = { nodeId, inputPort, outputPort };
  if (index >= 0) steps.splice(index + 1, 0, step);
  else steps.push(step);
  applyGraphLoopBodyOrder(documentStore, loopId, steps);
}

/**
 * Regenerates every loop's ordered chain from the body order captured before
 * the removal, so deleting a mid-loop node reconnects its surviving
 * neighbours (a loop can never be left broken). A no-op pass dispatches
 * nothing and cannot churn the document.
 *
 * @param documentStore - The store owning the workflow document.
 * @param beforeOrders - Loop body orders captured before the removal.
 */
export function repairGraphLoopChains(
  documentStore: GraphWorkflowDocumentStore | undefined,
  beforeOrders: Map<string, GraphLoopBodyStep[]>
): void {
  const document = documentStore?.document();
  if (!documentStore || !document) return;
  const surviving = new Set(document.nodes.map((node) => node.id));
  const orders = new Map<string, GraphLoopBodyStep[]>();
  for (const [loopId, steps] of beforeOrders) {
    if (!surviving.has(loopId)) continue;
    orders.set(
      loopId,
      steps.filter((step) => surviving.has(step.nodeId))
    );
  }
  for (const loopId of graphForeachLoopIdsOf(document)) {
    if (!orders.has(loopId)) {
      orders.set(loopId, graphLoopBodyOrderOf(document, loopId));
    }
  }
  for (const command of graphLoopChainCommandsFor(document, orders)) {
    documentStore.dispatchCommand(command);
  }
}
