/**
 * @module for-angular/graph/catalog/GraphNodeManifestSnapshot
 * @summary Generated offline snapshot of the curated node manifests (DECAF-50 §4.26 R2-1).
 * @description Metadata-only snapshot of the node manifests published by the installed
 * `@decaf-ts/as-graph` package (`GRAPH_BUILT_IN_NODE_MANIFESTS` plus the Mastra-owned
 * `MASTRA_NODE_MANIFESTS`). This snapshot is the offline/demo fallback for the live
 * `GET /graph/node-types` catalogue — it carries no classes, constructors,
 * functions, or execute code, only the published `GraphNodeManifest` JSON shape.
 * Curated source rule: the explicit 20 kinds below, kind-sorted — `core.agent`
 * from `MASTRA_NODE_MANIFESTS` and the other 19 from
 * `GRAPH_BUILT_IN_NODE_MANIFESTS`. It is generated and freshness-checked by
 * `.github/scripts/check-graph-storybook-coverage.mjs`; do not edit by hand.
 *
 * Icons mirror the published effective category-resolved icons: the snapshot
 * carries what the installed package publishes, where the category icon wins
 * over an explicit per-node icon (`ti-tool` for `core.utility.code` and
 * `core.flow.log`, `ti-player-stop` for `core.loop.until`,
 * `ti-arrows-loop` for `core.loop.while`, and so on). That
 * category-icon-over-explicit-node-icon precedence in `@decaf-ts/as-graph`
 * remains a flagged upstream issue and is not fixed here.
 *
 * The snapshot lists published runtime kinds only. Structural/compiler concepts
 * (`core.flow.parallel`, `core.flow.return`) and the superseded `core.flow.merge`
 * alias are not catalogue kinds and must not appear here (the published merge is
 * `core.data.merge`); the Storybook coverage test enforces that.
 */
import type { GraphNodeManifest } from '@decaf-ts/as-graph/shared';

/** Serialized curated node manifests, kind-sorted; generated from the installed published `@decaf-ts/as-graph` manifests. */
export const GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT: GraphNodeManifest[] = [
  {
    kind: 'core.agent',
    display: {
      name: 'graph.node.agent.agent.name',
      description: 'graph.node.agent.agent.description',
      category: 'Agent',
      labels: ['agent', 'ai', 'orchestrator'],
      icon: {
        type: 'catalogue',
        name: 'ti-robot',
      },
      width: 168,
      height: 132,
    },
    inputs: [
      {
        id: 'prompt',
        label: 'graph.node.agent.agent.fields.prompt.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'prompt',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.agent.agent.fields.prompt.label',
            placeholder: 'graph.node.agent.agent.fields.prompt.placeholder',
            type: 'textarea',
            name: 'prompt',
          },
        },
        metadata: {
          defaultInput: true,
        },
      },
      {
        id: 'name',
        label: 'graph.node.agent.agent.fields.name.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        configurable: true,
        handle: 'name',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.agent.agent.fields.name.label',
            placeholder: 'graph.node.agent.agent.fields.name.placeholder',
            type: 'text',
            name: 'name',
          },
        },
      },
      {
        id: 'description',
        label: 'graph.node.agent.agent.fields.description.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        configurable: true,
        handle: 'description',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.agent.agent.fields.description.label',
            type: 'textarea',
            name: 'description',
          },
        },
      },
      {
        id: 'instructions',
        label: 'graph.node.agent.agent.fields.instructions.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        configurable: true,
        handle: 'instructions',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.agent.agent.fields.instructions.label',
            placeholder: 'graph.node.agent.agent.fields.instructions.placeholder',
            type: 'textarea',
            name: 'instructions',
          },
        },
      },
      {
        id: 'skillsFormat',
        label: 'graph.node.agent.agent.fields.skillsFormat.label',
        direction: 'input',
        schema: {
          type: 'enum',
          values: ['markdown', 'xml'],
        },
        configurable: true,
        handle: 'skillsFormat',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.agent.agent.fields.skillsFormat.label',
            type: 'select',
            name: 'skillsFormat',
          },
        },
      },
      {
        id: 'maxRetries',
        label: 'graph.node.agent.agent.fields.maxRetries.label',
        direction: 'input',
        schema: {
          type: 'number',
        },
        configurable: true,
        handle: 'maxRetries',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.agent.agent.fields.maxRetries.label',
            type: 'number',
            name: 'maxRetries',
          },
        },
      },
      {
        id: 'modelAdapter',
        label: 'graph.node.agent.agent.fields.modelAdapter.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        configurable: true,
        handle: 'modelAdapter',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.agent.agent.fields.modelAdapter.label',
            type: 'object',
            name: 'modelAdapter',
          },
        },
      },
      {
        id: 'structuredOutput',
        label: 'graph.node.agent.agent.fields.structuredOutput.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        configurable: true,
        handle: 'structuredOutput',
        element: {
          tag: 'ngx-decaf-model-builder',
          serialize: false,
          props: {
            label: 'graph.node.agent.agent.fields.structuredOutput.label',
            name: 'structuredOutput',
          },
        },
      },
      {
        id: 'agentOptions',
        label: 'graph.node.agent.agent.fields.agentOptions.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        configurable: true,
        handle: 'agentOptions',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.agent.agent.fields.agentOptions.label',
            type: 'object',
            name: 'agentOptions',
          },
        },
      },
    ],
    outputs: [
      {
        id: 'response',
        label: 'response',
        direction: 'output',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'response',
        metadata: {
          defaultOutput: true,
        },
      },
      {
        id: 'actions',
        label: 'actions',
        direction: 'output',
        schema: {
          type: 'array',
          items: {
            type: 'any',
          },
        },
        required: true,
        handle: 'actions',
      },
      {
        id: 'object',
        label: 'object',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        handle: 'object',
      },
    ],
    parameters: [
      {
        type: 'string',
        id: 'prompt',
        label: 'graph.node.agent.agent.fields.prompt.label',
        required: true,
        placeholder: 'graph.node.agent.agent.fields.prompt.placeholder',
        multiline: true,
      },
      {
        type: 'string',
        id: 'name',
        label: 'graph.node.agent.agent.fields.name.label',
        required: false,
        placeholder: 'graph.node.agent.agent.fields.name.placeholder',
      },
      {
        type: 'string',
        id: 'description',
        label: 'graph.node.agent.agent.fields.description.label',
        required: false,
        multiline: true,
      },
      {
        type: 'string',
        id: 'instructions',
        label: 'graph.node.agent.agent.fields.instructions.label',
        required: false,
        placeholder: 'graph.node.agent.agent.fields.instructions.placeholder',
        multiline: true,
      },
      {
        type: 'options',
        id: 'skillsFormat',
        label: 'graph.node.agent.agent.fields.skillsFormat.label',
        required: false,
        options: [
          {
            value: 'markdown',
            label: 'markdown',
          },
          {
            value: 'xml',
            label: 'xml',
          },
        ],
      },
      {
        type: 'number',
        id: 'maxRetries',
        label: 'graph.node.agent.agent.fields.maxRetries.label',
        required: false,
      },
      {
        type: 'object',
        id: 'modelAdapter',
        label: 'graph.node.agent.agent.fields.modelAdapter.label',
        required: false,
      },
      {
        type: 'object',
        id: 'structuredOutput',
        label: 'graph.node.agent.agent.fields.structuredOutput.label',
        required: false,
      },
      {
        type: 'object',
        id: 'agentOptions',
        label: 'graph.node.agent.agent.fields.agentOptions.label',
        required: false,
      },
    ],
    connections: [
      {
        id: 'memory',
        label: 'memory',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'memory',
        zone: {
          side: 'bottom',
          align: 'start',
          order: 0,
        },
        handle: 'memory',
      },
      {
        id: 'scorers',
        label: 'scorers',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'scorers',
        zone: {
          side: 'top',
          align: 'end',
          order: 0,
        },
        handle: 'scorers',
      },
      {
        id: 'subagents',
        label: 'subagents',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'subagents',
        zone: {
          side: 'top',
          align: 'start',
          order: 0,
        },
        handle: 'subagents',
      },
      {
        id: 'hooks',
        label: 'hooks',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'hooks',
        zone: {
          side: 'top',
          align: 'center',
          order: 0,
        },
        handle: 'hooks',
      },
      {
        id: 'sandbox',
        label: 'sandbox',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'sandbox',
        zone: {
          side: 'top',
          align: 'center',
          order: 1,
        },
        handle: 'sandbox',
      },
      {
        id: 'tools',
        label: 'tools',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'tools',
        zone: {
          side: 'bottom',
          align: 'center',
          order: 0,
        },
        handle: 'tools',
      },
      {
        id: 'skill',
        label: 'skill',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'skill',
        zone: {
          side: 'bottom',
          align: 'center',
          order: 1,
        },
        handle: 'skill',
      },
      {
        id: 'inputProcessors',
        label: 'inputProcessors',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'inputProcessors',
        zone: {
          side: 'top',
          align: 'center',
          order: 2,
        },
        handle: 'inputProcessors',
      },
      {
        id: 'outputProcessors',
        label: 'outputProcessors',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'outputProcessors',
        zone: {
          side: 'bottom',
          align: 'center',
          order: 2,
        },
        handle: 'outputProcessors',
      },
      {
        id: 'model',
        label: 'model',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'model',
        zone: {
          side: 'bottom',
          align: 'start',
          order: 1,
        },
        handle: 'model',
      },
      {
        id: 'workspace',
        label: 'workspace',
        direction: 'connection',
        schema: {
          type: 'object',
          properties: {},
        },
        category: 'workspace',
        zone: {
          side: 'bottom',
          align: 'start',
          order: 2,
        },
        handle: 'workspace',
      },
    ],
  },
  {
    kind: 'core.flow.break',
    display: {
      name: 'graph.node.flow_control.break.name',
      description: 'graph.node.flow_control.break.description',
      category: 'Flow Control',
      labels: ['flow', 'break', 'loop', 'control'],
      icon: {
        type: 'catalogue',
        name: 'ti-arrows-split-2',
      },
      color: '#f59e0b',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'value',
        label: 'graph.node.flow_control.break.fields.value.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'value',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.flow_control.break.fields.value.label',
            placeholder: 'graph.node.flow_control.break.fields.value.placeholder',
            type: 'textarea',
            name: 'value',
          },
        },
        metadata: {
          defaultInput: true,
        },
      },
    ],
    outputs: [],
    parameters: [
      {
        type: 'string',
        id: 'value',
        label: 'graph.node.flow_control.break.fields.value.label',
        required: true,
        placeholder: 'graph.node.flow_control.break.fields.value.placeholder',
        multiline: true,
      },
    ],
  },
  {
    kind: 'core.flow.delay',
    display: {
      name: 'graph.node.utility.delay.name',
      description: 'graph.node.utility.delay.description',
      category: 'Utility',
      labels: ['flow', 'delay', 'wait'],
      icon: {
        type: 'catalogue',
        name: 'ti-tool',
      },
      color: '#0d9488',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'value',
        label: 'graph.node.utility.delay.ports.input.value.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'value',
        metadata: {
          defaultInput: true,
        },
      },
      {
        id: 'timeoutMs',
        label: 'graph.node.utility.delay.fields.timeoutMs.label',
        direction: 'input',
        schema: {
          type: 'number',
        },
        configurable: true,
        handle: 'timeoutMs',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.utility.delay.fields.timeoutMs.label',
            type: 'number',
            name: 'timeoutMs',
          },
        },
      },
      {
        id: 'resumeOn',
        label: 'graph.node.utility.delay.fields.resumeOn.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        configurable: true,
        handle: 'resumeOn',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.utility.delay.fields.resumeOn.label',
            type: 'text',
            name: 'resumeOn',
          },
        },
      },
      {
        id: 'resumeAt',
        label: 'graph.node.utility.delay.fields.resumeAt.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        configurable: true,
        handle: 'resumeAt',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.utility.delay.fields.resumeAt.label',
            placeholder: 'graph.node.utility.delay.fields.resumeAt.placeholder',
            type: 'text',
            name: 'resumeAt',
          },
        },
      },
    ],
    outputs: [
      {
        id: 'value',
        label: 'valueOut',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'value',
        metadata: {
          defaultOutput: true,
        },
      },
    ],
    parameters: [
      {
        type: 'object',
        id: 'value',
        label: 'value',
        required: true,
      },
      {
        type: 'number',
        id: 'timeoutMs',
        label: 'graph.node.utility.delay.fields.timeoutMs.label',
        required: false,
      },
      {
        type: 'string',
        id: 'resumeOn',
        label: 'graph.node.utility.delay.fields.resumeOn.label',
        required: false,
      },
      {
        type: 'string',
        id: 'resumeAt',
        label: 'graph.node.utility.delay.fields.resumeAt.label',
        required: false,
        placeholder: 'graph.node.utility.delay.fields.resumeAt.placeholder',
      },
    ],
  },
  {
    kind: 'core.flow.errorBoundary',
    display: {
      name: 'graph.node.flow_control.error_boundary.name',
      description: 'graph.node.flow_control.error_boundary.description',
      category: 'Flow Control',
      labels: ['flow', 'error', 'try-catch'],
      icon: {
        type: 'catalogue',
        name: 'ti-arrows-split-2',
      },
      color: '#f59e0b',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'value',
        label: 'graph.node.flow_control.error_boundary.fields.value.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'value',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.flow_control.error_boundary.fields.value.label',
            placeholder: 'graph.node.flow_control.error_boundary.fields.value.placeholder',
            type: 'textarea',
            name: 'value',
          },
        },
        metadata: {
          defaultInput: true,
        },
      },
    ],
    outputs: [
      {
        id: 'result',
        label: 'result',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        handle: 'result',
        metadata: {
          defaultOutput: true,
        },
      },
      {
        id: 'error',
        label: 'error',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        handle: 'error',
      },
    ],
    parameters: [
      {
        type: 'string',
        id: 'value',
        label: 'graph.node.flow_control.error_boundary.fields.value.label',
        required: true,
        placeholder: 'graph.node.flow_control.error_boundary.fields.value.placeholder',
        multiline: true,
      },
    ],
  },
  {
    kind: 'core.flow.humanApproval',
    display: {
      name: 'graph.node.flow_control.human_approval.name',
      description: 'graph.node.flow_control.human_approval.description',
      category: 'Flow Control',
      labels: ['flow', 'approval', 'suspend'],
      icon: {
        type: 'catalogue',
        name: 'ti-arrows-split-2',
      },
      color: '#f59e0b',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'value',
        label: 'graph.node.flow_control.human_approval.ports.input.value.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'value',
        metadata: {
          defaultInput: true,
        },
      },
      {
        id: 'message',
        label: 'graph.node.flow_control.human_approval.fields.message.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        configurable: true,
        handle: 'message',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.flow_control.human_approval.fields.message.label',
            placeholder: 'graph.node.flow_control.human_approval.fields.message.placeholder',
            type: 'textarea',
            name: 'message',
          },
        },
      },
      {
        id: 'approved',
        label: 'graph.node.flow_control.human_approval.fields.approved.label',
        direction: 'input',
        schema: {
          type: 'boolean',
        },
        configurable: true,
        handle: 'approved',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.flow_control.human_approval.fields.approved.label',
            type: 'checkbox',
            name: 'approved',
          },
        },
      },
    ],
    outputs: [
      {
        id: 'approved',
        label: 'approvedOut',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        handle: 'approved',
        metadata: {
          defaultOutput: true,
        },
      },
      {
        id: 'rejected',
        label: 'rejectedOut',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        handle: 'rejected',
      },
    ],
    parameters: [
      {
        type: 'object',
        id: 'value',
        label: 'value',
        required: true,
      },
      {
        type: 'string',
        id: 'message',
        label: 'graph.node.flow_control.human_approval.fields.message.label',
        required: false,
        placeholder: 'graph.node.flow_control.human_approval.fields.message.placeholder',
        multiline: true,
      },
      {
        type: 'boolean',
        id: 'approved',
        label: 'graph.node.flow_control.human_approval.fields.approved.label',
        required: false,
      },
    ],
  },
  {
    kind: 'core.flow.if',
    display: {
      name: 'graph.node.flow_control.if.name',
      description: 'graph.node.flow_control.if.description',
      category: 'Flow Control',
      labels: ['flow', 'conditional', 'branch'],
      icon: {
        type: 'catalogue',
        name: 'ti-arrows-split-2',
      },
      color: '#f59e0b',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'value',
        label: 'graph.node.flow_control.if.fields.value.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'value',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.flow_control.if.fields.value.label',
            placeholder: 'graph.node.flow_control.if.fields.value.placeholder',
            type: 'textarea',
            name: 'value',
          },
        },
        metadata: {
          defaultInput: true,
        },
      },
      {
        id: 'condition',
        label: 'graph.node.flow_control.if.fields.condition.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        configurable: true,
        handle: 'condition',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.flow_control.if.fields.condition.label',
            placeholder: 'graph.node.flow_control.if.fields.condition.placeholder',
            type: 'code',
            name: 'condition',
          },
        },
      },
      {
        id: 'else',
        label: 'graph.node.flow_control.if.fields.else.label',
        direction: 'input',
        schema: {
          type: 'boolean',
        },
        configurable: true,
        handle: 'else',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.flow_control.if.fields.else.label',
            type: 'checkbox',
            name: 'else',
          },
        },
      },
    ],
    outputs: [
      {
        id: 'then',
        label: 'then',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        handle: 'then',
        metadata: {
          defaultOutput: true,
        },
      },
    ],
    parameters: [
      {
        type: 'string',
        id: 'value',
        label: 'graph.node.flow_control.if.fields.value.label',
        required: true,
        placeholder: 'graph.node.flow_control.if.fields.value.placeholder',
        multiline: true,
      },
      {
        type: 'object',
        id: 'condition',
        label: 'graph.node.flow_control.if.fields.condition.label',
        required: false,
        placeholder: 'graph.node.flow_control.if.fields.condition.placeholder',
      },
      {
        type: 'boolean',
        id: 'else',
        label: 'graph.node.flow_control.if.fields.else.label',
        required: false,
      },
    ],
    capabilities: ['branching'],
    dynamicPorts: [
      {
        type: 'togglePort',
        parameter: 'else',
        equals: true,
        port: {
          id: 'else',
          label: 'graph.node.flow_control.if.ports.output.else.label',
          direction: 'output',
          schema: {
            type: 'any',
          },
        },
      },
    ],
  },
  {
    kind: 'core.flow.log',
    display: {
      name: 'graph.node.utility.log.name',
      description: 'graph.node.utility.log.description',
      category: 'Utility',
      labels: ['flow', 'log', 'debug', 'utility'],
      icon: {
        type: 'catalogue',
        name: 'ti-tool',
      },
      color: '#0d9488',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'value',
        label: 'graph.node.utility.log.ports.input.value.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'value',
        metadata: {
          defaultInput: true,
        },
      },
      {
        id: 'message',
        label: 'graph.node.utility.log.fields.message.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        handle: 'message',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.utility.log.fields.message.label',
            placeholder: 'graph.node.utility.log.fields.message.placeholder',
            type: 'textarea',
            name: 'message',
          },
        },
      },
      {
        id: 'level',
        label: 'graph.node.utility.log.fields.level.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        configurable: true,
        handle: 'level',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.utility.log.fields.level.label',
            placeholder: 'graph.node.utility.log.fields.level.placeholder',
            type: 'text',
            name: 'level',
          },
        },
      },
    ],
    outputs: [
      {
        id: 'value',
        label: 'valueOut',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'value',
        metadata: {
          defaultOutput: true,
        },
      },
    ],
    parameters: [
      {
        type: 'object',
        id: 'value',
        label: 'value',
        required: true,
      },
      {
        type: 'string',
        id: 'message',
        label: 'graph.node.utility.log.fields.message.label',
        required: false,
        placeholder: 'graph.node.utility.log.fields.message.placeholder',
        multiline: true,
      },
      {
        type: 'string',
        id: 'level',
        label: 'graph.node.utility.log.fields.level.label',
        required: false,
        placeholder: 'graph.node.utility.log.fields.level.placeholder',
      },
    ],
    metadata: {
      logRole: 'flow',
    },
  },
  {
    kind: 'core.flow.switch',
    display: {
      name: 'graph.node.flow_control.switch.name',
      description: 'graph.node.flow_control.switch.description',
      category: 'Flow Control',
      labels: ['flow', 'switch', 'multi-branch'],
      icon: {
        type: 'catalogue',
        name: 'ti-arrows-split-2',
      },
      color: '#f59e0b',
      width: 120,
      height: 140,
      sizeRules: [
        {
          type: 'parameterCount',
          parameter: 'cases',
          dimension: 'height',
          perItem: 24,
        },
      ],
    },
    inputs: [
      {
        id: 'value',
        label: 'graph.node.flow_control.switch.fields.value.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'value',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.flow_control.switch.fields.value.label',
            placeholder: 'graph.node.flow_control.switch.fields.value.placeholder',
            type: 'textarea',
            name: 'value',
          },
        },
        metadata: {
          defaultInput: true,
        },
      },
    ],
    outputs: [],
    parameters: [
      {
        type: 'string',
        id: 'value',
        label: 'graph.node.flow_control.switch.fields.value.label',
        required: true,
        placeholder: 'graph.node.flow_control.switch.fields.value.placeholder',
        multiline: true,
      },
      {
        type: 'string',
        id: 'defaultPort',
        label: 'graph.node.flow_control.switch.fields.defaultPort.label',
        required: false,
        metadata: {
          element: {
            tag: 'ngx-decaf-crud-field',
            serialize: false,
            props: {
              label: 'graph.node.flow_control.switch.fields.defaultPort.label',
              type: 'text',
              name: 'defaultPort',
            },
          },
        },
      },
      {
        type: 'collection',
        id: 'cases',
        label: 'graph.node.flow_control.switch.fields.cases.label',
        required: true,
        itemIdPath: 'outputPort',
        itemLabelPath: 'label',
      },
      {
        type: 'boolean',
        id: 'hasDefault',
        label: 'graph.node.flow_control.switch.fields.hasDefault.label',
        defaultValue: false,
      },
      {
        type: 'object',
        id: 'switch',
        label: 'graph.node.flow_control.switch.fields.switch.label',
        required: false,
      },
    ],
    capabilities: ['branching'],
    dynamicPorts: [
      {
        type: 'repeatFromParameter',
        parameter: 'cases',
        itemIdPath: 'outputPort',
        itemLabelPath: 'label',
        direction: 'output',
        portIdTemplate: '${id}',
        defaultPort: {
          id: 'case',
          label: 'graph.node.flow_control.switch.ports.output.case.label',
          direction: 'output',
          schema: {
            type: 'any',
          },
        },
      },
      {
        type: 'togglePort',
        parameter: 'hasDefault',
        equals: true,
        port: {
          id: 'default',
          label: 'graph.node.flow_control.switch.ports.output.default.label',
          direction: 'output',
          schema: {
            type: 'any',
          },
        },
      },
    ],
    metadata: {
      structuralConfig: true,
    },
  },
  {
    kind: 'core.loop.foreach',
    capabilities: ['loop'],
    display: {
      name: 'graph.node.loop.foreach.name',
      description: 'graph.node.loop.foreach.description',
      category: 'Loop',
      color: '#eab308',
      icon: {
        type: 'catalogue',
        name: 'ti-repeat',
      },
      width: 120,
      height: 140,
      labels: ['loop', 'iteration', 'foreach'],
    },
    inputs: [
      {
        id: 'items',
        label: 'graph.node.loop.foreach.ports.input.items.label',
        direction: 'input',
        required: true,
        schema: {
          type: 'array',
          items: {
            type: 'any',
          },
        },
      },
      {
        id: 'slice',
        label: 'graph.node.loop.foreach.ports.input.slice.label',
        direction: 'input',
        schema: {
          type: 'number',
          integer: true,
          min: 1,
        },
      },
      {
        id: 'state',
        label: 'graph.node.loop.foreach.ports.input.state.label',
        direction: 'input',
        schema: {
          type: 'any',
        },
      },
    ],
    outputs: [
      {
        id: 'results',
        label: 'graph.node.loop.foreach.ports.output.results.label',
        direction: 'output',
        schema: {
          type: 'array',
          items: {
            type: 'any',
          },
        },
      },
      {
        id: 'completed',
        label: 'graph.node.loop.foreach.ports.output.completed.label',
        direction: 'output',
        schema: {
          type: 'array',
          items: {
            type: 'any',
          },
        },
      },
      {
        id: 'iterations',
        label: 'graph.node.loop.foreach.ports.output.iterations.label',
        direction: 'output',
        schema: {
          type: 'number',
          integer: true,
          min: 0,
        },
      },
      {
        id: 'broken',
        label: 'graph.node.loop.foreach.ports.output.broken.label',
        direction: 'output',
        schema: {
          type: 'boolean',
        },
      },
      {
        id: 'state',
        label: 'graph.node.loop.foreach.ports.output.state.label',
        direction: 'output',
        schema: {
          type: 'any',
        },
      },
      {
        id: 'item',
        label: 'graph.node.loop.foreach.ports.output.item.label',
        direction: 'output',
        schema: {
          type: 'any',
        },
        metadata: {
          loopBody: 'entry',
        },
      },
    ],
    connections: [
      {
        id: 'loop',
        label: 'graph.node.loop.foreach.ports.connection.loop.label',
        direction: 'connection',
        handle: 'loop',
        connectionPolicy: {
          allowSelf: true,
          maxConnections: 1,
        },
        metadata: {
          loopBody: 'exit',
        },
      },
    ],
    parameters: [
      {
        type: 'number',
        id: 'maxIterations',
        label: 'graph.node.loop.foreach.fields.maxIterations.label',
        integer: true,
        min: 1,
      },
      {
        type: 'object',
        id: 'condition',
        label: 'graph.node.loop.foreach.fields.condition.label',
      },
      {
        type: 'string',
        id: 'itemPort',
        label: 'graph.node.loop.foreach.fields.itemPort.label',
      },
      {
        type: 'string',
        id: 'resultPort',
        label: 'graph.node.loop.foreach.fields.resultPort.label',
      },
      {
        type: 'string',
        id: 'statePort',
        label: 'graph.node.loop.foreach.fields.statePort.label',
      },
      {
        type: 'number',
        id: 'slice',
        label: 'graph.node.loop.foreach.fields.slice.label',
        integer: true,
        min: 1,
      },
    ],
    metadata: {
      structuralConfig: true,
    },
  },
  {
    kind: 'core.loop.until',
    capabilities: ['loop'],
    display: {
      name: 'graph.node.loop.until.name',
      description: 'graph.node.loop.until.description',
      category: 'Loop',
      color: '#eab308',
      icon: {
        type: 'catalogue',
        name: 'ti-player-stop',
      },
      width: 120,
      height: 140,
      labels: ['loop', 'conditional', 'until'],
    },
    inputs: [
      {
        id: 'state',
        label: 'graph.node.loop.until.ports.input.state.label',
        direction: 'input',
        schema: {
          type: 'any',
        },
      },
    ],
    outputs: [
      {
        id: 'state',
        label: 'graph.node.loop.until.ports.output.state.label',
        direction: 'output',
        schema: {
          type: 'any',
        },
      },
      {
        id: 'iterations',
        label: 'graph.node.loop.until.ports.output.iterations.label',
        direction: 'output',
        schema: {
          type: 'number',
          integer: true,
          min: 0,
        },
      },
      {
        id: 'body',
        label: 'graph.node.loop.until.ports.output.body.label',
        direction: 'output',
        schema: {
          type: 'any',
        },
        metadata: {
          loopBody: 'entry',
        },
      },
    ],
    connections: [
      {
        id: 'loop',
        label: 'graph.node.loop.until.ports.connection.loop.label',
        direction: 'connection',
        handle: 'loop',
        connectionPolicy: {
          allowSelf: true,
          maxConnections: 1,
        },
        metadata: {
          loopBody: 'exit',
        },
      },
    ],
    parameters: [
      {
        type: 'number',
        id: 'maxIterations',
        label: 'graph.node.loop.until.fields.maxIterations.label',
        integer: true,
        min: 1,
      },
      {
        type: 'object',
        id: 'condition',
        label: 'graph.node.loop.until.fields.condition.label',
        required: true,
      },
      {
        type: 'string',
        id: 'statePort',
        label: 'graph.node.loop.until.fields.statePort.label',
      },
      {
        type: 'string',
        id: 'inputPort',
        label: 'graph.node.loop.until.fields.inputPort.label',
      },
      {
        type: 'string',
        id: 'outputPort',
        label: 'graph.node.loop.until.fields.outputPort.label',
      },
    ],
    metadata: {
      structuralConfig: true,
    },
  },
  {
    kind: 'core.loop.while',
    capabilities: ['loop'],
    display: {
      name: 'graph.node.loop.while.name',
      description: 'graph.node.loop.while.description',
      category: 'Loop',
      color: '#eab308',
      icon: {
        type: 'catalogue',
        name: 'ti-arrows-loop',
      },
      width: 120,
      height: 140,
      labels: ['loop', 'conditional', 'while'],
    },
    inputs: [
      {
        id: 'state',
        label: 'graph.node.loop.while.ports.input.state.label',
        direction: 'input',
        schema: {
          type: 'any',
        },
      },
    ],
    outputs: [
      {
        id: 'state',
        label: 'graph.node.loop.while.ports.output.state.label',
        direction: 'output',
        schema: {
          type: 'any',
        },
      },
      {
        id: 'iterations',
        label: 'graph.node.loop.while.ports.output.iterations.label',
        direction: 'output',
        schema: {
          type: 'number',
          integer: true,
          min: 0,
        },
      },
      {
        id: 'body',
        label: 'graph.node.loop.while.ports.output.body.label',
        direction: 'output',
        schema: {
          type: 'any',
        },
        metadata: {
          loopBody: 'entry',
        },
      },
    ],
    connections: [
      {
        id: 'loop',
        label: 'graph.node.loop.while.ports.connection.loop.label',
        direction: 'connection',
        handle: 'loop',
        connectionPolicy: {
          allowSelf: true,
          maxConnections: 1,
        },
        metadata: {
          loopBody: 'exit',
        },
      },
    ],
    parameters: [
      {
        type: 'number',
        id: 'maxIterations',
        label: 'graph.node.loop.while.fields.maxIterations.label',
        integer: true,
        min: 1,
      },
      {
        type: 'object',
        id: 'condition',
        label: 'graph.node.loop.while.fields.condition.label',
        required: true,
      },
      {
        type: 'string',
        id: 'statePort',
        label: 'graph.node.loop.while.fields.statePort.label',
      },
      {
        type: 'string',
        id: 'inputPort',
        label: 'graph.node.loop.while.fields.inputPort.label',
      },
      {
        type: 'string',
        id: 'outputPort',
        label: 'graph.node.loop.while.fields.outputPort.label',
      },
    ],
    metadata: {
      structuralConfig: true,
    },
  },
  {
    kind: 'core.trigger.chat',
    display: {
      name: 'graph.node.trigger.chat.name',
      description: 'graph.node.trigger.chat.description',
      category: 'Trigger',
      labels: ['trigger', 'chat', 'entrypoint'],
      icon: {
        type: 'catalogue',
        name: 'ti-bolt',
      },
      color: '#3b82f6',
      width: 96,
      height: 96,
    },
    inputs: [],
    outputs: [
      {
        id: 'message',
        label: 'message',
        direction: 'output',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'message',
        metadata: {
          defaultOutput: true,
        },
      },
      {
        id: 'sessionId',
        label: 'sessionId',
        direction: 'output',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'sessionId',
      },
      {
        id: 'userId',
        label: 'userId',
        direction: 'output',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'userId',
      },
    ],
    parameters: [],
    capabilities: ['trigger'],
  },
  {
    kind: 'core.trigger.event',
    display: {
      name: 'graph.node.trigger.event.name',
      description: 'graph.node.trigger.event.description',
      category: 'Trigger',
      labels: ['trigger', 'event', 'bus'],
      icon: {
        type: 'catalogue',
        name: 'ti-bolt',
      },
      color: '#3b82f6',
      width: 96,
      height: 96,
    },
    inputs: [],
    outputs: [
      {
        id: 'payload',
        label: 'payload',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'payload',
        metadata: {
          defaultOutput: true,
        },
      },
    ],
    parameters: [],
    capabilities: ['trigger'],
  },
  {
    kind: 'core.trigger.form',
    display: {
      name: 'graph.node.trigger.form.name',
      description: 'graph.node.trigger.form.description',
      category: 'Trigger',
      labels: ['trigger', 'form', 'public'],
      icon: {
        type: 'catalogue',
        name: 'ti-bolt',
      },
      color: '#3b82f6',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'schema',
        label: 'graph.node.trigger.form.fields.schema.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'schema',
        element: {
          tag: 'ngx-decaf-model-builder',
          serialize: false,
          props: {
            label: 'graph.node.trigger.form.fields.schema.label',
            placeholder: 'graph.node.trigger.form.fields.schema.placeholder',
            name: 'schema',
          },
        },
        metadata: {
          defaultInput: true,
        },
      },
    ],
    outputs: [
      {
        id: 'payload',
        label: 'payload',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'payload',
        metadata: {
          defaultOutput: true,
        },
      },
    ],
    parameters: [
      {
        type: 'object',
        id: 'schema',
        label: 'graph.node.trigger.form.fields.schema.label',
        required: true,
        placeholder: 'graph.node.trigger.form.fields.schema.placeholder',
      },
    ],
    capabilities: ['trigger'],
    metadata: {
      structuralConfig: true,
    },
  },
  {
    kind: 'core.trigger.manual',
    display: {
      name: 'graph.node.trigger.manual.name',
      description: 'graph.node.trigger.manual.description',
      category: 'Trigger',
      labels: ['trigger', 'manual', 'entrypoint'],
      icon: {
        type: 'catalogue',
        name: 'ti-bolt',
      },
      color: '#3b82f6',
      width: 96,
      height: 96,
    },
    inputs: [],
    outputs: [
      {
        id: 'payload',
        label: 'payload',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'payload',
        metadata: {
          defaultOutput: true,
        },
      },
    ],
    parameters: [],
    capabilities: ['trigger'],
  },
  {
    kind: 'core.trigger.schedule',
    display: {
      name: 'graph.node.trigger.schedule.name',
      description: 'graph.node.trigger.schedule.description',
      category: 'Trigger',
      labels: ['trigger', 'schedule', 'cron'],
      icon: {
        type: 'catalogue',
        name: 'ti-bolt',
      },
      color: '#3b82f6',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'cron',
        label: 'graph.node.trigger.schedule.fields.cron.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'cron',
        element: {
          tag: 'app-cron-selector-field',
          serialize: false,
          props: {
            label: 'graph.node.trigger.schedule.fields.cron.label',
            placeholder: 'graph.node.trigger.schedule.fields.cron.placeholder',
            name: 'cron',
          },
        },
        metadata: {
          defaultInput: true,
        },
      },
    ],
    outputs: [
      {
        id: 'payload',
        label: 'payload',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'payload',
        metadata: {
          defaultOutput: true,
        },
      },
    ],
    parameters: [
      {
        type: 'string',
        id: 'cron',
        label: 'graph.node.trigger.schedule.fields.cron.label',
        required: true,
        placeholder: 'graph.node.trigger.schedule.fields.cron.placeholder',
      },
    ],
    capabilities: ['trigger'],
    metadata: {
      structuralConfig: true,
    },
  },
  {
    kind: 'core.trigger.webhook',
    display: {
      name: 'graph.node.trigger.webhook.name',
      description: 'graph.node.trigger.webhook.description',
      category: 'Trigger',
      labels: ['trigger', 'webhook', 'http'],
      icon: {
        type: 'catalogue',
        name: 'ti-bolt',
      },
      color: '#3b82f6',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'schema',
        label: 'graph.node.trigger.webhook.fields.schema.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'schema',
        element: {
          tag: 'ngx-decaf-model-builder',
          serialize: false,
          props: {
            label: 'graph.node.trigger.webhook.fields.schema.label',
            placeholder: 'graph.node.trigger.webhook.fields.schema.placeholder',
            name: 'schema',
          },
        },
        metadata: {
          defaultInput: true,
        },
      },
    ],
    outputs: [
      {
        id: 'payload',
        label: 'payload',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'payload',
        metadata: {
          defaultOutput: true,
        },
      },
    ],
    parameters: [
      {
        type: 'object',
        id: 'schema',
        label: 'graph.node.trigger.webhook.fields.schema.label',
        required: true,
        placeholder: 'graph.node.trigger.webhook.fields.schema.placeholder',
      },
    ],
    capabilities: ['trigger'],
    metadata: {
      structuralConfig: true,
    },
  },
  {
    kind: 'core.utility.code',
    display: {
      name: 'graph.node.utility.code.name',
      description: 'graph.node.utility.code.description',
      category: 'Utility',
      labels: ['utility', 'code', 'sandbox', 'transform'],
      icon: {
        type: 'catalogue',
        name: 'ti-tool',
      },
      color: '#0d9488',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'code',
        label: 'graph.node.utility.code.fields.code.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        required: true,
        handle: 'code',
        element: {
          tag: 'code-editor',
          serialize: false,
          props: {
            label: 'graph.node.utility.code.fields.code.label',
            placeholder: 'graph.node.utility.code.fields.code.placeholder',
            name: 'code',
          },
        },
        metadata: {
          defaultInput: true,
        },
      },
      {
        id: 'data',
        label: 'data',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        hidden: true,
        handle: 'data',
      },
      {
        id: 'timeoutMs',
        label: 'graph.node.utility.code.fields.timeoutMs.label',
        direction: 'input',
        schema: {
          type: 'number',
          min: 1,
          max: 30000,
        },
        handle: 'timeoutMs',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.utility.code.fields.timeoutMs.label',
            type: 'number',
            name: 'timeoutMs',
          },
        },
      },
      {
        id: 'defaultCode',
        label: 'graph.node.utility.code.fields.defaultCode.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        configurable: true,
        handle: 'defaultCode',
        element: {
          tag: 'code-editor',
          serialize: false,
          props: {
            label: 'graph.node.utility.code.fields.defaultCode.label',
            placeholder: 'graph.node.utility.code.fields.defaultCode.placeholder',
            name: 'defaultCode',
          },
        },
      },
    ],
    outputs: [
      {
        id: 'result',
        label: 'result',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'result',
        metadata: {
          defaultOutput: true,
        },
      },
    ],
    parameters: [
      {
        type: 'code',
        id: 'code',
        label: 'graph.node.utility.code.fields.code.label',
        required: true,
        placeholder: 'graph.node.utility.code.fields.code.placeholder',
        language: 'javascript',
      },
      {
        type: 'hidden',
        id: 'data',
        label: 'data',
        required: false,
      },
      {
        type: 'number',
        id: 'timeoutMs',
        label: 'graph.node.utility.code.fields.timeoutMs.label',
        required: false,
        min: 1,
        max: 30000,
      },
      {
        type: 'code',
        id: 'defaultCode',
        label: 'graph.node.utility.code.fields.defaultCode.label',
        required: false,
        placeholder: 'graph.node.utility.code.fields.defaultCode.placeholder',
        language: 'javascript',
      },
      {
        type: 'options',
        id: 'language',
        label: 'graph.node.utility.code.fields.language.label',
        required: true,
        defaultValue: 'javascript',
        options: [
          {
            value: 'javascript',
            label: 'javascript',
          },
          {
            value: 'typescript',
            label: 'typescript',
          },
        ],
        metadata: {
          element: {
            tag: 'ngx-decaf-crud-field',
            serialize: false,
            props: {
              label: 'graph.node.utility.code.fields.language.label',
              type: 'select',
              name: 'language',
            },
          },
        },
      },
    ],
  },
  {
    kind: 'core.utility.log',
    display: {
      name: 'graph.node.utility.utility_log.name',
      description: 'graph.node.utility.utility_log.description',
      category: 'Utility',
      labels: ['utility', 'log', 'debug', 'observability'],
      icon: {
        type: 'catalogue',
        name: 'ti-tool',
      },
      color: '#0d9488',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'value',
        label: 'graph.node.utility.utility_log.ports.input.value.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'value',
        metadata: {
          defaultInput: true,
        },
      },
      {
        id: 'message',
        label: 'graph.node.utility.utility_log.fields.message.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        handle: 'message',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.utility.utility_log.fields.message.label',
            placeholder: 'graph.node.utility.utility_log.fields.message.placeholder',
            type: 'textarea',
            name: 'message',
          },
        },
      },
      {
        id: 'level',
        label: 'graph.node.utility.utility_log.fields.level.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        configurable: true,
        handle: 'level',
        element: {
          tag: 'ngx-decaf-crud-field',
          serialize: false,
          props: {
            label: 'graph.node.utility.utility_log.fields.level.label',
            placeholder: 'graph.node.utility.utility_log.fields.level.placeholder',
            name: 'level',
          },
        },
      },
    ],
    outputs: [
      {
        id: 'value',
        label: 'valueOut',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'value',
        metadata: {
          defaultOutput: true,
        },
      },
    ],
    parameters: [
      {
        type: 'object',
        id: 'value',
        label: 'value',
        required: true,
      },
      {
        type: 'string',
        id: 'message',
        label: 'graph.node.utility.utility_log.fields.message.label',
        required: false,
        placeholder: 'graph.node.utility.utility_log.fields.message.placeholder',
        multiline: true,
      },
      {
        type: 'string',
        id: 'level',
        label: 'graph.node.utility.utility_log.fields.level.label',
        required: false,
        placeholder: 'graph.node.utility.utility_log.fields.level.placeholder',
      },
    ],
    metadata: {
      logRole: 'utility',
    },
  },
  {
    kind: 'core.utility.map',
    display: {
      name: 'graph.node.utility.map.name',
      description: 'graph.node.utility.map.description',
      category: 'Utility',
      labels: ['utility', 'map', 'transform'],
      icon: {
        type: 'catalogue',
        name: 'ti-tool',
      },
      color: '#0d9488',
      width: 96,
      height: 96,
    },
    inputs: [
      {
        id: 'value',
        label: 'graph.node.utility.map.ports.input.value.label',
        direction: 'input',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'value',
        metadata: {
          defaultInput: true,
        },
      },
      {
        id: 'expression',
        label: 'graph.node.utility.map.fields.expression.label',
        direction: 'input',
        schema: {
          type: 'string',
        },
        required: true,
        configurable: true,
        handle: 'expression',
        element: {
          tag: 'code-editor',
          serialize: false,
          props: {
            label: 'graph.node.utility.map.fields.expression.label',
            placeholder: 'graph.node.utility.map.fields.expression.placeholder',
            name: 'expression',
          },
        },
      },
    ],
    outputs: [
      {
        id: 'result',
        label: 'result',
        direction: 'output',
        schema: {
          type: 'object',
          properties: {},
        },
        required: true,
        handle: 'result',
        metadata: {
          defaultOutput: true,
        },
      },
      {
        id: 'count',
        label: 'count',
        direction: 'output',
        schema: {
          type: 'number',
        },
        handle: 'count',
      },
    ],
    parameters: [
      {
        type: 'object',
        id: 'value',
        label: 'value',
        required: true,
      },
      {
        type: 'code',
        id: 'expression',
        label: 'graph.node.utility.map.fields.expression.label',
        required: true,
        placeholder: 'graph.node.utility.map.fields.expression.placeholder',
        language: 'javascript',
      },
    ],
  },
] as unknown as GraphNodeManifest[];

/**
 * Distinct node kinds the offline fallback publishes, deterministically sorted.
 * The Storybook catalogue and its coverage test read this list so the offline
 * fallback — not a second hand-maintained array — is the single source of truth
 * for which kinds a backend outage still serves.
 */
export const GRAPH_BUILT_IN_NODE_MANIFEST_KINDS: string[] = Array.from(
  new Set(GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT.map((manifest) => manifest.kind))
).sort((left, right) => left.localeCompare(right));
