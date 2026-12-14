/**
 * @module for-angular/graph/templates/GraphWorkflowTemplates
 * @summary Built-in "start from template" workflow documents (UI6).
 * @description A small, curated gallery of canonical `GraphWorkflowDocument`
 * templates that the editor can instantiate without a backend. Every template is a
 * valid document (id/name/ports/nodes/edges) and only uses node kinds present in the
 * runtime catalogue, so "start from template" works offline/idle. Templates are
 * immutable; {@link graphTemplateDocument} returns a fresh, id-safe clone.
 */
import type { GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';

/** A named, described starter workflow. */
export interface GraphWorkflowTemplate {
  /** Stable template id (never the document id). */
  id: string;
  /** Gallery label. */
  name: string;
  /** Short explanation of what the template wires up. */
  description: string;
  /** The canonical document to clone when the template is selected. */
  document: GraphWorkflowDocument;
}

/** Options for {@link graphTemplateDocument}. */
export interface GraphTemplateDocumentOptions {
  /** Overrides the cloned document id (defaults to the template's document id). */
  id?: string;
  /** Overrides the cloned document name (defaults to the template name). */
  name?: string;
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Blank workflow: an empty, valid document to start authoring from scratch. */
const BLANK_TEMPLATE: GraphWorkflowTemplate = {
  id: 'blank',
  name: 'Blank workflow',
  description: 'Start with an empty canvas and add your first step.',
  document: {
    id: 'template-blank',
    name: 'Blank workflow',
    inputs: [],
    outputs: [],
    nodes: [],
    edges: [],
    metadata: { title: 'Blank workflow', description: 'An empty workflow.' },
  },
};

/** Manual trigger routed into a log step. */
const MANUAL_LOG_TEMPLATE: GraphWorkflowTemplate = {
  id: 'manual-log',
  name: 'Manual trigger → Log',
  description: 'Run on demand and inspect the payload in the log step.',
  document: {
    id: 'template-manual-log',
    name: 'Manual trigger → Log',
    inputs: [],
    outputs: [],
    nodes: [
      {
        id: 'manual_trigger',
        kind: 'core.trigger.manual',
        label: 'Manual trigger',
        parameters: {},
        ui: { position: { x: 0, y: 0 } },
      },
      {
        id: 'log',
        kind: 'core.flow.log',
        label: 'Log payload',
        parameters: {},
        inputBindings: { value: { mode: 'edge' } },
        ui: { position: { x: 240, y: 0 } },
      },
    ],
    edges: [
      {
        id: 'edge_manual_log',
        type: 'data',
        source: { scope: 'node', nodeId: 'manual_trigger', port: 'payload' },
        target: { scope: 'node', nodeId: 'log', port: 'value' },
      },
    ],
    metadata: { title: 'Manual trigger → Log', description: 'Run on demand and log the payload.' },
  },
};

/** Schedule trigger feeding a code transform and a log step. */
const SCHEDULE_CODE_TEMPLATE: GraphWorkflowTemplate = {
  id: 'schedule-code-log',
  name: 'Schedule → Code → Log',
  description: 'Run on a schedule, transform the payload in code, then log the result.',
  document: {
    id: 'template-schedule-code-log',
    name: 'Schedule → Code → Log',
    inputs: [],
    outputs: [],
    nodes: [
      {
        id: 'schedule_trigger',
        kind: 'core.trigger.schedule',
        label: 'Schedule trigger',
        parameters: {},
        ui: { position: { x: 0, y: 0 } },
      },
      {
        id: 'transform',
        kind: 'core.utility.code',
        label: 'Transform',
        parameters: { code: 'return $input.data ?? $input;' },
        inputBindings: { data: { mode: 'edge' } },
        ui: { position: { x: 240, y: 0 } },
      },
      {
        id: 'log',
        kind: 'core.utility.log',
        label: 'Log result',
        parameters: {},
        inputBindings: { value: { mode: 'edge' } },
        ui: { position: { x: 480, y: 0 } },
      },
    ],
    edges: [
      {
        id: 'edge_schedule_transform',
        type: 'data',
        source: { scope: 'node', nodeId: 'schedule_trigger', port: 'payload' },
        target: { scope: 'node', nodeId: 'transform', port: 'data' },
      },
      {
        id: 'edge_transform_log',
        type: 'data',
        source: { scope: 'node', nodeId: 'transform', port: 'result' },
        target: { scope: 'node', nodeId: 'log', port: 'value' },
      },
    ],
    metadata: { title: 'Schedule → Code → Log', description: 'Scheduled transform and log pipeline.' },
  },
};

/** The gallery shown by "start from template" (UI6). */
export const GRAPH_WORKFLOW_TEMPLATES: readonly GraphWorkflowTemplate[] = [
  BLANK_TEMPLATE,
  MANUAL_LOG_TEMPLATE,
  SCHEDULE_CODE_TEMPLATE,
];

/** Finds a built-in template by its stable gallery id. */
export function findGraphWorkflowTemplate(id: string): GraphWorkflowTemplate | undefined {
  return GRAPH_WORKFLOW_TEMPLATES.find((template) => template.id === id);
}

/**
 * Clones a template's document into a fresh, editable workflow document.
 *
 * The clone is deep (so editing it never mutates the template library) and its
 * identity defaults to the template document id/name but can be overridden, so a
 * host can start the new workflow with a unique id/name.
 */
export function graphTemplateDocument(
  template: GraphWorkflowTemplate,
  options: GraphTemplateDocumentOptions = {}
): GraphWorkflowDocument {
  const document = deepClone(template.document);
  document.id = options.id ?? document.id;
  document.name = options.name ?? template.name;
  return document;
}
