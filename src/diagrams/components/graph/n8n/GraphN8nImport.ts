/**
 * @module for-angular/graph/n8n/GraphN8nImport
 * @summary Best-effort n8n workflow JSON → canonical `GraphWorkflowDocument` mapper (OD8).
 * @description OD8 (`implementation-plan`): the n8n JSON compatibility surface is a
 * **documented mapping + best-effort import**; full fidelity (every n8n node kind and
 * parameter, `typeVersion` migration, credentials, expressions) stays in the backlog.
 *
 * The mapper never fabricates executable behaviour. It maps only the n8n node types
 * that have a real decaf `kind` (see {@link GRAPH_N8N_KIND_MAP}); every other node is
 * **skipped and reported** so the user can finish the migration by hand. Node
 * parameters are copied into `node.metadata.n8n` for audit/migration; they are not
 * reinterpreted as decaf parameters. See `./README.md` for the full mapping table and
 * the explicit limitations.
 */
import { ValidationError } from '@decaf-ts/db-decorators';
import type {
  GraphEdgeInstance,
  GraphJsonValue,
  GraphNodeInstance,
  GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';

/** A single n8n node as exported by n8n's `Export workflow` action. */
export interface GraphN8nNode {
  id?: string;
  name?: string;
  type?: string;
  typeVersion?: number;
  position?: number[];
  parameters?: Record<string, unknown>;
  disabled?: boolean;
}

/** One n8n output branch target (`connections[source].main[outputIndex]`). */
export interface GraphN8nConnectionTarget {
  node?: string;
  type?: string;
  index?: number;
}

/** The subset of the n8n workflow JSON this mapper reads. */
export interface GraphN8nWorkflow {
  name?: string;
  nodes?: GraphN8nNode[];
  connections?: Record<string, { main?: GraphN8nConnectionTarget[][] }>;
  settings?: Record<string, unknown>;
}

/** How one n8n node type maps onto a decaf node kind and its default ports. */
export interface GraphN8nKindMapping {
  /** decaf `kind` the n8n type becomes. */
  kind: string;
  /** decaf input port ids, in declaration order (used to pick an edge target port). */
  inputs: readonly string[];
  /** decaf output port ids, in declaration order (used to pick an edge source port). */
  outputs: readonly string[];
}

/**
 * Supported n8n → decaf node kind mappings. Only node types with a real decaf kind
 * are listed; anything else is reported as skipped rather than faked. Ports mirror
 * the runtime manifests (`GraphNodeManifestSnapshot` + the as-graph node classes).
 */
export const GRAPH_N8N_KIND_MAP: Readonly<Record<string, GraphN8nKindMapping>> = {
  'n8n-nodes-base.manualTrigger': { kind: 'core.trigger.manual', inputs: [], outputs: ['payload'] },
  'n8n-nodes-base.start': { kind: 'core.trigger.manual', inputs: [], outputs: ['payload'] },
  'n8n-nodes-base.scheduleTrigger': { kind: 'core.trigger.schedule', inputs: [], outputs: ['payload'] },
  'n8n-nodes-base.webhook': { kind: 'core.trigger.webhook', inputs: [], outputs: ['payload'] },
  'n8n-nodes-base.formTrigger': { kind: 'core.trigger.form', inputs: [], outputs: ['payload'] },
  'n8n-nodes-base.httpRequest': {
    kind: 'core.io.httpRequest',
    inputs: ['value'],
    outputs: ['result', 'status', 'headers'],
  },
  'n8n-nodes-base.code': { kind: 'core.utility.code', inputs: ['code', 'data'], outputs: ['result'] },
  'n8n-nodes-base.function': { kind: 'core.utility.code', inputs: ['code', 'data'], outputs: ['result'] },
  'n8n-nodes-base.set': { kind: 'core.utility.map', inputs: ['value'], outputs: ['result'] },
  'n8n-nodes-base.if': { kind: 'core.flow.if', inputs: ['value'], outputs: ['then', 'else'] },
  'n8n-nodes-base.switch': { kind: 'core.flow.switch', inputs: ['value'], outputs: ['case', 'default'] },
  'n8n-nodes-base.wait': { kind: 'core.flow.delay', inputs: ['value'], outputs: ['valueOut'] },
  'n8n-nodes-base.noOp': { kind: 'core.flow.log', inputs: ['value'], outputs: ['value'] },
  'n8n-nodes-base.splitInBatches': { kind: 'core.loop.foreach', inputs: ['items'], outputs: ['item', 'completed'] },
};

/** A node the mapper could not translate, with the reason it was skipped. */
export interface GraphN8nSkippedNode {
  name: string;
  type: string;
  reason: string;
}

/** What a best-effort import did, so the UI can show an honest migration report. */
export interface GraphN8nImportReport {
  /** Total nodes in the n8n source. */
  totalNodes: number;
  /** Nodes translated into decaf node instances. */
  mappedNodes: number;
  /** Nodes skipped because they have no decaf kind mapping. */
  skippedNodes: GraphN8nSkippedNode[];
  /** Connection targets read from the n8n `connections` map. */
  totalConnections: number;
  /** Edges created between two mapped nodes. */
  mappedEdges: number;
  /** Connections dropped because an endpoint node was skipped or has no port. */
  droppedEdges: number;
  /** Human-readable warnings for the migration surface. */
  warnings: string[];
}

/** Result of {@link graphDocumentFromN8nWorkflow}. */
export interface GraphN8nImportResult {
  document: GraphWorkflowDocument;
  report: GraphN8nImportReport;
}

/** Options accepted by {@link graphDocumentFromN8nWorkflow}. */
export interface GraphN8nImportOptions {
  /** Overrides the generated document id (deterministic tests / callers). */
  id?: string;
  /** Overrides the generated document name. */
  name?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/** Slugifies arbitrary text to a stable, id-safe fragment. */
function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Deterministic document id derived from the n8n workflow name. */
function defaultDocumentId(name: string): string {
  const slug = slugify(name) || 'workflow';
  return `n8n-import-${slug}`;
}

/** Allocates a unique node id from the n8n node name. */
function uniqueNodeId(name: string, index: number, used: Set<string>): string {
  const base =
    slugify(name)
      .replace(/-/g, '_')
      .replace(/^_+|_+$/g, '') || `node_${index + 1}`;
  let id = base;
  let suffix = 2;
  while (used.has(id)) {
    id = `${base}_${suffix++}`;
  }
  used.add(id);
  return id;
}

/** Reads an n8n `[x, y]` position into a canonical `{ x, y }`, with a grid fallback. */
function positionOf(raw: number[] | undefined, index: number): { x: number; y: number } {
  if (Array.isArray(raw) && raw.length >= 2 && Number.isFinite(raw[0]) && Number.isFinite(raw[1])) {
    return { x: raw[0], y: raw[1] };
  }
  return { x: (index % 3) * 240, y: Math.floor(index / 3) * 160 };
}

/** JSON-safe copy of arbitrary n8n data, or undefined when it cannot be carried. */
function jsonSafeCopy(value: unknown): GraphJsonValue | undefined {
  if (value === undefined) return undefined;
  try {
    return JSON.parse(JSON.stringify(value)) as GraphJsonValue;
  } catch {
    return undefined;
  }
}

/**
 * Maps an n8n workflow JSON export onto a canonical decaf `GraphWorkflowDocument`.
 *
 * The result is *best-effort*: mapped node kinds keep their original n8n type and
 * parameters under `node.metadata.n8n`, and every unmapped node/connection is listed
 * in the returned {@link GraphN8nImportReport}. The returned document is shaped but
 * **not** validated here — the caller runs it through the canonical validation gate
 * (see `GraphWorkflowTransferService.importN8n`).
 *
 * @param value - Parsed n8n workflow JSON (the object, not a string).
 * @param options - Optional id/name overrides.
 * @returns The mapped document plus a migration report.
 * @throws {ValidationError} when `value` is not an object carrying a `nodes` array.
 */
export function graphDocumentFromN8nWorkflow(
  value: unknown,
  options: GraphN8nImportOptions = {}
): GraphN8nImportResult {
  if (!isRecord(value) || !Array.isArray(value['nodes'])) {
    throw new ValidationError(
      'Cannot import n8n JSON: expected an object with a "nodes" array (an n8n workflow export).'
    );
  }
  const workflow = value as GraphN8nWorkflow;
  const sourceNodes = Array.isArray(workflow.nodes) ? workflow.nodes : [];
  const name =
    options.name ??
    (typeof workflow.name === 'string' && workflow.name.trim() ? workflow.name.trim() : 'Imported n8n workflow');

  const usedIds = new Set<string>();
  const idByName = new Map<string, string>();
  const kindById = new Map<string, GraphN8nKindMapping>();
  const nodes: GraphNodeInstance[] = [];
  const skippedNodes: GraphN8nSkippedNode[] = [];
  const warnings: string[] = [];

  sourceNodes.forEach((raw, index) => {
    const rawName = typeof raw?.name === 'string' && raw.name.trim() ? raw.name.trim() : `Node ${index + 1}`;
    const rawType = typeof raw?.type === 'string' ? raw.type : '';
    const mapping = rawType ? GRAPH_N8N_KIND_MAP[rawType] : undefined;
    if (!mapping) {
      skippedNodes.push({
        name: rawName,
        type: rawType || '(unknown)',
        reason: 'no decaf node kind is mapped for this n8n type',
      });
      return;
    }

    const id = uniqueNodeId(rawName, index, usedIds);
    idByName.set(rawName, id);
    kindById.set(id, mapping);

    const n8nMetadata: Record<string, GraphJsonValue> = {
      name: rawName,
      type: rawType,
    };
    if (typeof raw.typeVersion === 'number') n8nMetadata['typeVersion'] = raw.typeVersion;
    const parameters = jsonSafeCopy(raw.parameters);
    if (parameters !== undefined) n8nMetadata['parameters'] = parameters;

    const node: GraphNodeInstance = {
      id,
      kind: mapping.kind,
      label: rawName,
      parameters: {},
      metadata: { n8n: n8nMetadata },
      ui: { position: positionOf(raw.position, index) },
    };
    if (raw.disabled === true) node.disabled = true;
    nodes.push(node);
  });

  const edges: GraphEdgeInstance[] = [];
  let totalConnections = 0;
  let droppedEdges = 0;
  const connections = isRecord(workflow.connections) ? workflow.connections : {};

  for (const [sourceName, connection] of Object.entries(connections)) {
    const sourceId = idByName.get(sourceName);
    const sourceMapping = sourceId ? kindById.get(sourceId) : undefined;
    const main = Array.isArray(connection?.main) ? connection.main : [];
    main.forEach((branch, outputIndex) => {
      if (!Array.isArray(branch)) return;
      branch.forEach((target) => {
        totalConnections += 1;
        const targetName = typeof target?.node === 'string' ? target.node : '';
        const targetId = idByName.get(targetName);
        const targetMapping = targetId ? kindById.get(targetId) : undefined;
        const sourcePort = sourceMapping?.outputs[outputIndex] ?? sourceMapping?.outputs[0];
        const targetPort = targetMapping?.inputs[0];
        if (!sourceId || !targetId || !sourcePort || !targetPort) {
          droppedEdges += 1;
          return;
        }
        edges.push({
          id: `n8n_edge_${sourceId}_${targetId}_${edges.length + 1}`,
          type: 'data',
          source: { scope: 'node', nodeId: sourceId, port: sourcePort },
          target: { scope: 'node', nodeId: targetId, port: targetPort },
        });
      });
    });
  }

  if (skippedNodes.length) {
    warnings.push(
      `${skippedNodes.length} of ${sourceNodes.length} n8n node(s) were skipped because they have no decaf kind mapping.`
    );
  }
  if (droppedEdges) {
    warnings.push(`${droppedEdges} connection(s) were dropped because an endpoint was skipped or has no port.`);
  }

  const document: GraphWorkflowDocument = {
    id: options.id ?? defaultDocumentId(name),
    name,
    inputs: [],
    outputs: [],
    nodes,
    edges,
    metadata: {
      title: name,
      description:
        'Imported from n8n workflow JSON (best effort, OD8); unmapped nodes and connections are listed in the import report.',
    },
  };

  return {
    document,
    report: {
      totalNodes: sourceNodes.length,
      mappedNodes: nodes.length,
      skippedNodes,
      totalConnections,
      mappedEdges: edges.length,
      droppedEdges,
      warnings,
    },
  };
}
