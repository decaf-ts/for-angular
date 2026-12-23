import type { GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';

/**
 * Snapshot of the `basicWorkflowFixturesById` registry (id, document, inputs, expectedOutputs) of
 * `@decaf-ts/as-graph/workflows`. Stories cannot import that entry: it is the engine surface (it
 * loads node implementations that need Node globals such as `Buffer` and optional packages such
 * as `pdf-parse`). Regenerate it from the package when the fixtures change.
 */
export interface IGraphWorkflowFixture {
  id: string;
  document: GraphWorkflowDocument;
  inputs?: Record<string, unknown>;
  expectedOutputs?: Record<string, unknown>;
}

export const basicWorkflowFixturesById: Record<string, IGraphWorkflowFixture> = {
  'fixture-manual-log': {
    id: 'fixture-manual-log',
    document: {
      id: 'fixture-manual-log',
      name: 'fixture-manual-log',
      inputs: [],
      outputs: [{ id: 'logged' }, { id: 'audited' }],
      nodes: [
        { id: 'trigger', kind: 'core.trigger.manual', parameters: {} },
        { id: 'logger', kind: 'core.flow.log', parameters: { message: 'manual trigger run' } },
        {
          id: 'audit',
          kind: 'core.utility.log',
          parameters: {},
          metadata: { message: 'manual trigger audit', level: 'info' },
        },
        { id: 'sink', kind: 'result', parameters: {} },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'node', nodeId: 'trigger', port: 'payload' },
          target: { scope: 'node', nodeId: 'logger', port: 'value' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'logger', port: 'value' },
          target: { scope: 'node', nodeId: 'sink', port: 'value' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'logger', port: 'value' },
          target: { scope: 'workflow', port: 'logged' },
        },
        {
          id: 'e4',
          type: 'data',
          source: { scope: 'node', nodeId: 'trigger', port: 'payload' },
          target: { scope: 'node', nodeId: 'audit', port: 'value' },
        },
        {
          id: 'e5',
          type: 'data',
          source: { scope: 'node', nodeId: 'audit', port: 'value' },
          target: { scope: 'workflow', port: 'audited' },
        },
      ],
    },
    inputs: { payload: { greeting: 'hello' } },
    expectedOutputs: { logged: { greeting: 'hello' }, audited: { greeting: 'hello' } },
  },
  'fixture-event-map': {
    id: 'fixture-event-map',
    document: {
      id: 'fixture-event-map',
      name: 'fixture-event-map',
      inputs: [],
      outputs: [{ id: 'mapped' }],
      nodes: [
        { id: 'trigger', kind: 'core.trigger.event', parameters: {} },
        {
          id: 'transform',
          kind: 'core.utility.map',
          parameters: { expression: '({ ...$item, total: $item.qty * $item.price })' },
        },
        { id: 'sink', kind: 'result', parameters: {} },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'node', nodeId: 'trigger', port: 'payload' },
          target: { scope: 'node', nodeId: 'transform', port: 'value' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'transform', port: 'result' },
          target: { scope: 'node', nodeId: 'sink', port: 'value' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'transform', port: 'result' },
          target: { scope: 'workflow', port: 'mapped' },
        },
      ],
    },
    inputs: { payload: { sku: 'bolt', qty: 4, price: 2.5 } },
    expectedOutputs: { mapped: { sku: 'bolt', qty: 4, price: 2.5, total: 10 } },
  },
  'fixture-webhook-form': {
    id: 'fixture-webhook-form',
    document: {
      id: 'fixture-webhook-form',
      name: 'fixture-webhook-form',
      inputs: [],
      outputs: [{ id: 'delayed' }, { id: 'logged' }, { id: 'chat' }],
      nodes: [
        {
          id: 'webhook',
          kind: 'core.trigger.webhook',
          parameters: {},
          inputBindings: { schema: { mode: 'literal', value: { type: 'object' } } },
        },
        {
          id: 'form',
          kind: 'core.trigger.form',
          parameters: {},
          inputBindings: { schema: { mode: 'literal', value: { type: 'object' } } },
        },
        { id: 'chat', kind: 'core.trigger.chat', parameters: {} },
        { id: 'delay', kind: 'core.flow.delay', parameters: { timeoutMs: 1 } },
        { id: 'logger', kind: 'core.flow.log', parameters: { message: 'form submission' } },
        { id: 'sink', kind: 'result', parameters: {} },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'node', nodeId: 'webhook', port: 'payload' },
          target: { scope: 'node', nodeId: 'delay', port: 'value' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'form', port: 'payload' },
          target: { scope: 'node', nodeId: 'logger', port: 'value' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'delay', port: 'value' },
          target: { scope: 'node', nodeId: 'sink', port: 'value' },
        },
        {
          id: 'e4',
          type: 'data',
          source: { scope: 'node', nodeId: 'delay', port: 'value' },
          target: { scope: 'workflow', port: 'delayed' },
        },
        {
          id: 'e5',
          type: 'data',
          source: { scope: 'node', nodeId: 'logger', port: 'value' },
          target: { scope: 'workflow', port: 'logged' },
        },
        {
          id: 'e6',
          type: 'data',
          source: { scope: 'node', nodeId: 'chat', port: 'message' },
          target: { scope: 'workflow', port: 'chat' },
        },
      ],
    },
    inputs: { payload: { name: 'Ada', email: 'ada@example.com' }, message: 'hello' },
    expectedOutputs: {
      delayed: { name: 'Ada', email: 'ada@example.com' },
      logged: { name: 'Ada', email: 'ada@example.com' },
      chat: 'hello',
    },
  },
  'fixture-schedule-code': {
    id: 'fixture-schedule-code',
    document: {
      id: 'fixture-schedule-code',
      name: 'fixture-schedule-code',
      inputs: [],
      outputs: [{ id: 'computed' }],
      nodes: [
        { id: 'schedule', kind: 'core.trigger.schedule', parameters: { cron: '0 * * * *' } },
        {
          id: 'compute',
          kind: 'core.utility.code',
          parameters: { timeoutMs: 1000 },
          inputBindings: { code: { mode: 'literal', value: 'return ($input.data ?? 0) + 1;' } },
        },
        { id: 'sink', kind: 'result', parameters: {} },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'node', nodeId: 'schedule', port: 'payload' },
          target: { scope: 'node', nodeId: 'compute', port: 'data' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'compute', port: 'result' },
          target: { scope: 'node', nodeId: 'sink', port: 'value' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'compute', port: 'result' },
          target: { scope: 'workflow', port: 'computed' },
        },
      ],
    },
    inputs: {},
    expectedOutputs: { computed: 1 },
  },
  'fixture-if-switch': {
    id: 'fixture-if-switch',
    document: {
      id: 'fixture-if-switch',
      name: 'fixture-if-switch',
      inputs: [{ id: 'n' }],
      outputs: [{ id: 'result' }],
      nodes: [
        {
          id: 'branch',
          kind: 'core.flow.if',
          parameters: { else: true },
          metadata: { condition: { op: 'gte', left: { path: 'value' }, right: { const: 5 } } },
        },
        {
          id: 'big',
          kind: 'core.utility.code',
          parameters: {},
          inputBindings: {
            code: { mode: 'literal', value: 'return $input.data * 10;' },
            data: { mode: 'expression', expression: '$input.data' },
          },
        },
        {
          id: 'route',
          kind: 'core.flow.switch',
          parameters: {
            cases: [
              {
                id: 'high',
                label: 'High',
                outputPort: 'high',
                condition: { op: 'gte', left: { path: 'value' }, right: { const: 50 } },
              },
            ],
            hasDefault: true,
          },
          metadata: {
            switch: {
              cases: [
                {
                  id: 'high',
                  label: 'High',
                  outputPort: 'high',
                  condition: { op: 'gte', left: { path: 'value' }, right: { const: 50 } },
                },
              ],
              defaultPort: 'default',
              hasDefault: true,
            },
          },
        },
        { id: 'high', kind: 'result', parameters: {} },
        { id: 'fallback', kind: 'result', parameters: {} },
        { id: 'low', kind: 'result', parameters: {} },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'workflow', port: 'n' },
          target: { scope: 'node', nodeId: 'branch', port: 'value' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'branch', port: 'then' },
          target: { scope: 'node', nodeId: 'big', port: 'data' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'big', port: 'result' },
          target: { scope: 'node', nodeId: 'route', port: 'value' },
        },
        {
          id: 'e4',
          type: 'data',
          source: { scope: 'node', nodeId: 'route', port: 'high' },
          target: { scope: 'node', nodeId: 'high', port: 'value' },
        },
        {
          id: 'e5',
          type: 'data',
          source: { scope: 'node', nodeId: 'route', port: 'default' },
          target: { scope: 'node', nodeId: 'fallback', port: 'value' },
        },
        {
          id: 'e6',
          type: 'data',
          source: { scope: 'node', nodeId: 'branch', port: 'else' },
          target: { scope: 'node', nodeId: 'low', port: 'value' },
        },
        {
          id: 'e7',
          type: 'data',
          source: { scope: 'node', nodeId: 'route', port: 'high' },
          target: { scope: 'workflow', port: 'result' },
        },
        {
          id: 'e8',
          type: 'data',
          source: { scope: 'node', nodeId: 'route', port: 'default' },
          target: { scope: 'workflow', port: 'result' },
        },
        {
          id: 'e9',
          type: 'data',
          source: { scope: 'node', nodeId: 'branch', port: 'else' },
          target: { scope: 'workflow', port: 'result' },
        },
      ],
    },
    inputs: { n: 7 },
    expectedOutputs: { result: 70 },
  },
  'fixture-foreach-break': {
    id: 'fixture-foreach-break',
    document: {
      id: 'fixture-foreach-break',
      name: 'fixture-foreach-break',
      inputs: [{ id: 'items' }],
      outputs: [{ id: 'collected' }],
      nodes: [
        {
          id: 'loop',
          kind: 'core.loop.foreach',
          parameters: { itemPort: 'item', resultPort: 'result', maxIterations: 10 },
          loop: {
            body: {
              id: 'fixture-foreach-break-body',
              name: 'fixture-foreach-break-body',
              inputs: [{ id: 'item' }],
              outputs: [{ id: 'result' }],
              nodes: [
                {
                  id: 'double',
                  kind: 'core.utility.code',
                  parameters: {},
                  inputBindings: { code: { mode: 'literal', value: 'return $item * 2;' } },
                },
                { id: 'stop', kind: 'core.flow.break', parameters: {} },
              ],
              edges: [
                {
                  id: 'b1',
                  type: 'data',
                  source: { scope: 'workflow', port: 'item' },
                  target: { scope: 'node', nodeId: 'double', port: 'data' },
                },
                {
                  id: 'b2',
                  type: 'data',
                  source: { scope: 'node', nodeId: 'double', port: 'result' },
                  target: { scope: 'workflow', port: 'result' },
                },
                {
                  id: 'b3',
                  type: 'data',
                  source: { scope: 'node', nodeId: 'double', port: 'result' },
                  target: { scope: 'node', nodeId: 'stop', port: 'value' },
                },
              ],
            },
          },
        },
        { id: 'sink', kind: 'result', parameters: {} },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'workflow', port: 'items' },
          target: { scope: 'node', nodeId: 'loop', port: 'items' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'loop', port: 'completed' },
          target: { scope: 'node', nodeId: 'sink', port: 'value' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'loop', port: 'completed' },
          target: { scope: 'workflow', port: 'collected' },
        },
      ],
    },
    inputs: { items: [1, 2, 3] },
    expectedOutputs: { collected: [2] },
  },
  'fixture-human-approval': {
    id: 'fixture-human-approval',
    document: {
      id: 'fixture-human-approval',
      name: 'fixture-human-approval',
      inputs: [{ id: 'n' }],
      outputs: [{ id: 'approved' }, { id: 'rejected' }],
      nodes: [
        { id: 'approval', kind: 'core.flow.humanApproval', parameters: { message: 'Approve the request?' } },
        { id: 'logger', kind: 'core.flow.log', parameters: { message: 'approval outcome' } },
        { id: 'sink', kind: 'result', parameters: {} },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'workflow', port: 'n' },
          target: { scope: 'node', nodeId: 'approval', port: 'value' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'approval', port: 'approved' },
          target: { scope: 'node', nodeId: 'logger', port: 'value' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'logger', port: 'value' },
          target: { scope: 'node', nodeId: 'sink', port: 'value' },
        },
        {
          id: 'e4',
          type: 'data',
          source: { scope: 'node', nodeId: 'logger', port: 'value' },
          target: { scope: 'workflow', port: 'approved' },
        },
        {
          id: 'e5',
          type: 'data',
          source: { scope: 'node', nodeId: 'approval', port: 'rejected' },
          target: { scope: 'workflow', port: 'rejected' },
        },
      ],
    },
    inputs: { n: 'ticket-42' },
    expectedOutputs: { approved: 'ticket-42' },
  },
  'fixture-error-boundary': {
    id: 'fixture-error-boundary',
    document: {
      id: 'fixture-error-boundary',
      name: 'fixture-error-boundary',
      inputs: [{ id: 'n' }],
      outputs: [{ id: 'result' }, { id: 'caught' }],
      nodes: [
        {
          id: 'guard',
          kind: 'core.flow.errorBoundary',
          parameters: {},
          errorBoundary: {
            try: {
              id: 'fixture-error-boundary-try',
              name: 'fixture-error-boundary-try',
              inputs: [{ id: 'data' }],
              outputs: [{ id: 'result' }],
              nodes: [
                {
                  id: 'boom',
                  kind: 'core.utility.code',
                  parameters: {},
                  inputBindings: { code: { mode: 'literal', value: "throw new Error('boom');" } },
                },
              ],
              edges: [
                {
                  id: 't1',
                  type: 'data',
                  source: { scope: 'workflow', port: 'data' },
                  target: { scope: 'node', nodeId: 'boom', port: 'data' },
                },
                {
                  id: 't2',
                  type: 'data',
                  source: { scope: 'node', nodeId: 'boom', port: 'result' },
                  target: { scope: 'workflow', port: 'result' },
                },
              ],
            },
          },
        },
        { id: 'sink', kind: 'result', parameters: {} },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'workflow', port: 'n' },
          target: { scope: 'node', nodeId: 'guard', port: 'value' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'guard', port: 'result' },
          target: { scope: 'node', nodeId: 'sink', port: 'value' },
        },
        {
          id: 'e4',
          type: 'data',
          source: { scope: 'node', nodeId: 'guard', port: 'result' },
          target: { scope: 'workflow', port: 'result' },
        },
        {
          id: 'e5',
          type: 'data',
          source: { scope: 'node', nodeId: 'guard', port: 'error' },
          target: { scope: 'workflow', port: 'caught' },
        },
      ],
    },
    inputs: { n: 'payload' },
    expectedOutputs: {},
  },
  'fixture-loops-while-until': {
    id: 'fixture-loops-while-until',
    document: {
      id: 'fixture-loops-while-until',
      name: 'fixture-loops-while-until',
      inputs: [{ id: 'state' }],
      outputs: [{ id: 'result' }],
      nodes: [
        {
          id: 'whileLoop',
          kind: 'core.loop.while',
          parameters: {
            maxIterations: 3,
            condition: { type: 'lessThan', left: 'n', right: 3 },
            inputPort: 'in',
            outputPort: 'out',
          },
          loop: {
            body: {
              id: 'fixture-loops-while-body',
              name: 'fixture-loops-while-body',
              inputs: [{ id: 'in' }],
              outputs: [{ id: 'out' }],
              nodes: [
                {
                  id: 'inc',
                  kind: 'core.utility.code',
                  parameters: {},
                  inputBindings: { code: { mode: 'literal', value: 'return { n: $input.data.n + 1 };' } },
                },
              ],
              edges: [
                {
                  id: 'b1',
                  type: 'data',
                  source: { scope: 'workflow', port: 'in' },
                  target: { scope: 'node', nodeId: 'inc', port: 'data' },
                },
                {
                  id: 'b2',
                  type: 'data',
                  source: { scope: 'node', nodeId: 'inc', port: 'result' },
                  target: { scope: 'workflow', port: 'out' },
                },
              ],
            },
          },
        },
        {
          id: 'untilLoop',
          kind: 'core.loop.until',
          parameters: {
            maxIterations: 3,
            condition: { type: 'greaterThanOrEqual', left: 'n', right: 3 },
            inputPort: 'in',
            outputPort: 'out',
          },
          loop: {
            body: {
              id: 'fixture-loops-until-body',
              name: 'fixture-loops-until-body',
              inputs: [{ id: 'in' }],
              outputs: [{ id: 'out' }],
              nodes: [
                {
                  id: 'inc',
                  kind: 'core.utility.code',
                  parameters: {},
                  inputBindings: { code: { mode: 'literal', value: 'return { n: $input.data.n + 1 };' } },
                },
              ],
              edges: [
                {
                  id: 'b1',
                  type: 'data',
                  source: { scope: 'workflow', port: 'in' },
                  target: { scope: 'node', nodeId: 'inc', port: 'data' },
                },
                {
                  id: 'b2',
                  type: 'data',
                  source: { scope: 'node', nodeId: 'inc', port: 'result' },
                  target: { scope: 'workflow', port: 'out' },
                },
              ],
            },
          },
        },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'workflow', port: 'state' },
          target: { scope: 'node', nodeId: 'whileLoop', port: 'state' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'whileLoop', port: 'state' },
          target: { scope: 'node', nodeId: 'untilLoop', port: 'state' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'untilLoop', port: 'state' },
          target: { scope: 'workflow', port: 'result' },
        },
      ],
    },
    inputs: { state: { n: 0 } },
    expectedOutputs: { result: { n: 4 } },
  },
  'fixture-value-templates': {
    id: 'fixture-value-templates',
    document: {
      id: 'fixture-value-templates',
      name: 'fixture-value-templates',
      inputs: [{ id: 'name' }],
      outputs: [{ id: 'result' }],
      nodes: [
        {
          id: 'expressionLog',
          kind: 'core.utility.log',
          parameters: {
            level: {
              mode: 'expression',
              expression: "$input.value === 'warn' ? 'warn' : 'info'",
              language: 'javascript',
            },
          },
        },
        {
          id: 'templateLog',
          kind: 'core.utility.log',
          parameters: { message: { mode: 'template', expression: 'Hello {{ $input.value }}' } },
        },
        { id: 'sink', kind: 'result', parameters: {} },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'workflow', port: 'name' },
          target: { scope: 'node', nodeId: 'expressionLog', port: 'value' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'expressionLog', port: 'value' },
          target: { scope: 'node', nodeId: 'sink', port: 'value' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'expressionLog', port: 'value' },
          target: { scope: 'workflow', port: 'result' },
        },
        {
          id: 'e4',
          type: 'data',
          source: { scope: 'workflow', port: 'name' },
          target: { scope: 'node', nodeId: 'templateLog', port: 'value' },
        },
      ],
    },
    inputs: { name: 'warn' },
    expectedOutputs: { result: 'warn' },
  },
  'fixture-boundary-value': {
    id: 'fixture-boundary-value',
    document: {
      id: 'fixture-boundary-value',
      name: 'fixture-boundary-value',
      inputs: [],
      outputs: [{ id: 'out' }],
      nodes: [
        { id: 'seed', kind: 'value', parameters: {} },
        { id: 'sink', kind: 'result', parameters: {} },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'node', nodeId: 'seed', port: 'value' },
          target: { scope: 'node', nodeId: 'sink', port: 'value' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'seed', port: 'value' },
          target: { scope: 'workflow', port: 'out' },
        },
      ],
    },
    inputs: {},
    expectedOutputs: { out: null },
  },
  'fixture-order-analytics': {
    id: 'fixture-order-analytics',
    document: {
      id: 'fixture-order-analytics',
      name: 'fixture-order-analytics',
      inputs: [{ id: 'orders' }, { id: 'customers' }],
      outputs: [{ id: 'report' }, { id: 'file' }, { id: 'roundTripSame' }, { id: 'roundTripDifferent' }],
      nodes: [
        {
          id: 'lines',
          kind: 'core.data.splitOut',
          parameters: { field: 'lines', include: 'allOtherFields', destinationField: 'line' },
        },
        {
          id: 'priced',
          kind: 'core.utility.code',
          parameters: {},
          inputBindings: {
            code: {
              mode: 'literal',
              value: 'return $input.data.map((row) => ({ ...row, lineTotal: row.line.qty * row.line.price }));',
            },
          },
        },
        {
          id: 'billable',
          kind: 'core.data.filter',
          parameters: { condition: { op: 'gt', left: { path: 'lineTotal' }, right: { const: 0 } } },
        },
        {
          id: 'perCustomer',
          kind: 'core.data.summarize',
          parameters: {
            fieldsToSummarize: [
              { aggregation: 'sum', field: 'lineTotal' },
              { aggregation: 'count', field: 'lineTotal' },
            ],
            fieldsToSplitBy: 'customer',
          },
        },
        {
          id: 'enriched',
          kind: 'core.data.merge',
          parameters: { mode: 'combine', combineBy: 'fields', joinField: 'customer', joinMode: 'left' },
        },
        {
          id: 'renamed',
          kind: 'core.data.renameKeys',
          parameters: {
            renames: [
              { from: 'sum_lineTotal', to: 'revenue' },
              { from: 'count_lineTotal', to: 'lineCount' },
            ],
          },
        },
        { id: 'ranked', kind: 'core.data.sort', parameters: { sortFields: [{ field: 'revenue', direction: 'desc' }] } },
        {
          id: 'segmented',
          kind: 'core.loop.foreach',
          parameters: { itemPort: 'item', resultPort: 'result' },
          loop: {
            body: {
              id: 'fixture-order-analytics-segment-body',
              name: 'fixture-order-analytics-segment-body',
              inputs: [{ id: 'item' }],
              outputs: [{ id: 'result' }],
              nodes: [
                {
                  id: 'isKey',
                  kind: 'core.flow.if',
                  parameters: {
                    else: true,
                    condition: { op: 'gte', left: { path: 'revenue' }, right: { const: 100 } },
                  },
                },
                {
                  id: 'key',
                  kind: 'core.data.set',
                  parameters: {
                    includeOtherFields: true,
                    assignments: [{ name: 'segment', type: 'string', value: 'key' }],
                  },
                },
                {
                  id: 'standard',
                  kind: 'core.data.set',
                  parameters: {
                    includeOtherFields: true,
                    assignments: [{ name: 'segment', type: 'string', value: 'standard' }],
                  },
                },
              ],
              edges: [
                {
                  id: 's1',
                  type: 'data',
                  source: { scope: 'workflow', port: 'item' },
                  target: { scope: 'node', nodeId: 'isKey', port: 'value' },
                },
                {
                  id: 's2',
                  type: 'data',
                  source: { scope: 'node', nodeId: 'isKey', port: 'then' },
                  target: { scope: 'node', nodeId: 'key', port: 'value' },
                },
                {
                  id: 's3',
                  type: 'data',
                  source: { scope: 'node', nodeId: 'isKey', port: 'else' },
                  target: { scope: 'node', nodeId: 'standard', port: 'value' },
                },
                {
                  id: 's4',
                  type: 'data',
                  source: { scope: 'node', nodeId: 'key', port: 'result' },
                  target: { scope: 'workflow', port: 'result' },
                },
                {
                  id: 's5',
                  type: 'data',
                  source: { scope: 'node', nodeId: 'standard', port: 'result' },
                  target: { scope: 'workflow', port: 'result' },
                },
              ],
            },
          },
        },
        { id: 'top', kind: 'core.data.limit', parameters: { maxItems: 2 } },
        { id: 'csv', kind: 'core.io.convertToFile', parameters: { operation: 'csv', fileName: 'order-analytics.csv' } },
        {
          id: 'write',
          kind: 'core.io.writeBinaryFile',
          parameters: { fileName: 'var/as-graph-demo/order-analytics.csv' },
        },
        { id: 'read', kind: 'core.io.readBinaryFile', parameters: {} },
        { id: 'parsed', kind: 'core.io.extractFromFile', parameters: { format: 'csv' } },
        {
          id: 'roundTrip',
          kind: 'core.data.compareDatasets',
          parameters: { fieldsToMatch: [{ field1: 'customer', field2: 'customer' }], fuzzyCompare: true },
        },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'workflow', port: 'orders' },
          target: { scope: 'node', nodeId: 'lines', port: 'value' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'lines', port: 'result' },
          target: { scope: 'node', nodeId: 'priced', port: 'data' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'priced', port: 'result' },
          target: { scope: 'node', nodeId: 'billable', port: 'value' },
        },
        {
          id: 'e4',
          type: 'data',
          source: { scope: 'node', nodeId: 'billable', port: 'result' },
          target: { scope: 'node', nodeId: 'perCustomer', port: 'value' },
        },
        {
          id: 'e5',
          type: 'data',
          source: { scope: 'node', nodeId: 'perCustomer', port: 'result' },
          target: { scope: 'node', nodeId: 'enriched', port: 'input' },
        },
        {
          id: 'e6',
          type: 'data',
          source: { scope: 'workflow', port: 'customers' },
          target: { scope: 'node', nodeId: 'enriched', port: 'input2' },
        },
        {
          id: 'e7',
          type: 'data',
          source: { scope: 'node', nodeId: 'enriched', port: 'result' },
          target: { scope: 'node', nodeId: 'renamed', port: 'value' },
        },
        {
          id: 'e8',
          type: 'data',
          source: { scope: 'node', nodeId: 'renamed', port: 'result' },
          target: { scope: 'node', nodeId: 'ranked', port: 'value' },
        },
        {
          id: 'e9',
          type: 'data',
          source: { scope: 'node', nodeId: 'ranked', port: 'result' },
          target: { scope: 'node', nodeId: 'segmented', port: 'items' },
        },
        {
          id: 'e10',
          type: 'data',
          source: { scope: 'node', nodeId: 'segmented', port: 'completed' },
          target: { scope: 'node', nodeId: 'top', port: 'value' },
        },
        {
          id: 'e11',
          type: 'data',
          source: { scope: 'node', nodeId: 'top', port: 'result' },
          target: { scope: 'node', nodeId: 'csv', port: 'value' },
        },
        {
          id: 'e12',
          type: 'data',
          source: { scope: 'node', nodeId: 'csv', port: 'result' },
          target: { scope: 'node', nodeId: 'write', port: 'value' },
        },
        {
          id: 'e13',
          type: 'data',
          source: { scope: 'node', nodeId: 'write', port: 'result' },
          target: { scope: 'node', nodeId: 'read', port: 'value' },
        },
        {
          id: 'e14',
          type: 'data',
          source: { scope: 'node', nodeId: 'read', port: 'result' },
          target: { scope: 'node', nodeId: 'parsed', port: 'value' },
        },
        {
          id: 'e15',
          type: 'data',
          source: { scope: 'node', nodeId: 'top', port: 'result' },
          target: { scope: 'node', nodeId: 'roundTrip', port: 'input' },
        },
        {
          id: 'e16',
          type: 'data',
          source: { scope: 'node', nodeId: 'parsed', port: 'result' },
          target: { scope: 'node', nodeId: 'roundTrip', port: 'input2' },
        },
        {
          id: 'e17',
          type: 'data',
          source: { scope: 'node', nodeId: 'top', port: 'result' },
          target: { scope: 'workflow', port: 'report' },
        },
        {
          id: 'e18',
          type: 'data',
          source: { scope: 'node', nodeId: 'read', port: 'result' },
          target: { scope: 'workflow', port: 'file' },
        },
        {
          id: 'e19',
          type: 'data',
          source: { scope: 'node', nodeId: 'roundTrip', port: 'same' },
          target: { scope: 'workflow', port: 'roundTripSame' },
        },
        {
          id: 'e20',
          type: 'data',
          source: { scope: 'node', nodeId: 'roundTrip', port: 'different' },
          target: { scope: 'workflow', port: 'roundTripDifferent' },
        },
      ],
    },
    inputs: {
      orders: [
        {
          id: 'o-1',
          customer: 'acme',
          lines: [
            { sku: 'bolt', qty: 10, price: 2.5 },
            { sku: 'nut', qty: 100, price: 1 },
          ],
        },
        {
          id: 'o-2',
          customer: 'globex',
          lines: [
            { sku: 'bolt', qty: 4, price: 2.5 },
            { sku: 'sample', qty: 1, price: 0 },
          ],
        },
        { id: 'o-3', customer: 'initech', lines: [{ sku: 'gear', qty: 3, price: 20 }] },
      ],
      customers: [
        { customer: 'acme', tier: 'gold' },
        { customer: 'globex', tier: 'silver' },
        { customer: 'initech', tier: 'bronze' },
      ],
    },
    expectedOutputs: {
      report: [
        { customer: 'acme', revenue: 125, lineCount: 2, tier: 'gold', segment: 'key' },
        { customer: 'initech', revenue: 60, lineCount: 1, tier: 'bronze', segment: 'standard' },
      ],
    },
  },
  'fixture-spreadsheet-files': {
    id: 'fixture-spreadsheet-files',
    document: {
      id: 'fixture-spreadsheet-files',
      name: 'fixture-spreadsheet-files',
      inputs: [{ id: 'team' }],
      outputs: [
        { id: 'workbook' },
        { id: 'header' },
        { id: 'rows' },
        { id: 'csv' },
        { id: 'odsFile' },
        { id: 'odsRecords' },
      ],
      nodes: [
        {
          id: 'toXlsx',
          kind: 'core.io.spreadsheetFile',
          parameters: { operation: 'write', format: 'xlsx', fileName: 'team.xlsx', sheetName: 'Team' },
        },
        {
          id: 'save',
          kind: 'core.io.readWriteFile',
          parameters: { operation: 'write', path: 'var/as-graph-demo/team.xlsx', createDirectories: true },
        },
        {
          id: 'load',
          kind: 'core.io.readWriteFile',
          parameters: { operation: 'read', path: 'var/as-graph-demo/team.xlsx' },
        },
        {
          id: 'sheet',
          kind: 'core.io.spreadsheetFile',
          parameters: { operation: 'parse', hasHeader: true, sheetName: 'Team' },
        },
        {
          id: 'toCsv',
          kind: 'core.io.spreadsheetFile',
          parameters: { operation: 'write', format: 'csv', fileName: 'team.csv' },
        },
        {
          id: 'toOds',
          kind: 'core.io.convertToFile',
          parameters: { operation: 'ods', fileName: 'team.ods', sheetName: 'Team' },
        },
        { id: 'odsRows', kind: 'core.io.extractFromFile', parameters: { format: 'ods' } },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'workflow', port: 'team' },
          target: { scope: 'node', nodeId: 'toXlsx', port: 'value' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'toXlsx', port: 'result' },
          target: { scope: 'node', nodeId: 'save', port: 'value' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'save', port: 'result' },
          target: { scope: 'node', nodeId: 'load', port: 'value' },
        },
        {
          id: 'e4',
          type: 'data',
          source: { scope: 'node', nodeId: 'load', port: 'result' },
          target: { scope: 'node', nodeId: 'sheet', port: 'value' },
        },
        {
          id: 'e5',
          type: 'data',
          source: { scope: 'node', nodeId: 'sheet', port: 'rows' },
          target: { scope: 'node', nodeId: 'toCsv', port: 'value' },
        },
        {
          id: 'e6',
          type: 'data',
          source: { scope: 'node', nodeId: 'sheet', port: 'header' },
          target: { scope: 'node', nodeId: 'toCsv', port: 'header' },
        },
        {
          id: 'e7',
          type: 'data',
          source: { scope: 'workflow', port: 'team' },
          target: { scope: 'node', nodeId: 'toOds', port: 'value' },
        },
        {
          id: 'e8',
          type: 'data',
          source: { scope: 'node', nodeId: 'toOds', port: 'result' },
          target: { scope: 'node', nodeId: 'odsRows', port: 'value' },
        },
        {
          id: 'e9',
          type: 'data',
          source: { scope: 'node', nodeId: 'load', port: 'result' },
          target: { scope: 'workflow', port: 'workbook' },
        },
        {
          id: 'e10',
          type: 'data',
          source: { scope: 'node', nodeId: 'sheet', port: 'header' },
          target: { scope: 'workflow', port: 'header' },
        },
        {
          id: 'e11',
          type: 'data',
          source: { scope: 'node', nodeId: 'sheet', port: 'rows' },
          target: { scope: 'workflow', port: 'rows' },
        },
        {
          id: 'e12',
          type: 'data',
          source: { scope: 'node', nodeId: 'toCsv', port: 'result' },
          target: { scope: 'workflow', port: 'csv' },
        },
        {
          id: 'e13',
          type: 'data',
          source: { scope: 'node', nodeId: 'toOds', port: 'result' },
          target: { scope: 'workflow', port: 'odsFile' },
        },
        {
          id: 'e14',
          type: 'data',
          source: { scope: 'node', nodeId: 'odsRows', port: 'result' },
          target: { scope: 'workflow', port: 'odsRecords' },
        },
      ],
    },
    inputs: {
      team: [
        { name: 'ada', role: 'engineer', years: 36 },
        { name: 'grace', role: 'admiral', years: 85 },
        { name: 'linus', role: 'maintainer', years: 33 },
      ],
    },
    expectedOutputs: {
      header: ['name', 'role', 'years'],
      rows: [
        ['ada', 'engineer', 36],
        ['grace', 'admiral', 85],
        ['linus', 'maintainer', 33],
      ],
      odsRecords: [
        { name: 'ada', role: 'engineer', years: 36 },
        { name: 'grace', role: 'admiral', years: 85 },
        { name: 'linus', role: 'maintainer', years: 33 },
      ],
    },
  },
  'fixture-http-file-download': {
    id: 'fixture-http-file-download',
    document: {
      id: 'fixture-http-file-download',
      name: 'fixture-http-file-download',
      inputs: [{ id: 'url' }, { id: 'uploadUrl' }],
      outputs: [{ id: 'file' }, { id: 'header' }, { id: 'rows' }, { id: 'uploaded' }],
      nodes: [
        {
          id: 'download',
          kind: 'core.io.httpRequest',
          parameters: { method: 'GET', responseFormat: 'file', fileName: 'download.csv', failOnError: true },
        },
        {
          id: 'rows',
          kind: 'core.io.spreadsheetFile',
          parameters: { operation: 'parse', format: 'csv', hasHeader: true },
        },
        {
          id: 'upload',
          kind: 'core.io.httpRequest',
          parameters: { method: 'POST', responseFormat: 'json', failOnError: true },
        },
      ],
      edges: [
        {
          id: 'e1',
          type: 'data',
          source: { scope: 'workflow', port: 'url' },
          target: { scope: 'node', nodeId: 'download', port: 'url' },
        },
        {
          id: 'e2',
          type: 'data',
          source: { scope: 'node', nodeId: 'download', port: 'result' },
          target: { scope: 'node', nodeId: 'rows', port: 'value' },
        },
        {
          id: 'e3',
          type: 'data',
          source: { scope: 'node', nodeId: 'download', port: 'result' },
          target: { scope: 'node', nodeId: 'upload', port: 'value' },
        },
        {
          id: 'e4',
          type: 'data',
          source: { scope: 'workflow', port: 'uploadUrl' },
          target: { scope: 'node', nodeId: 'upload', port: 'url' },
        },
        {
          id: 'e5',
          type: 'data',
          source: { scope: 'node', nodeId: 'download', port: 'result' },
          target: { scope: 'workflow', port: 'file' },
        },
        {
          id: 'e6',
          type: 'data',
          source: { scope: 'node', nodeId: 'rows', port: 'header' },
          target: { scope: 'workflow', port: 'header' },
        },
        {
          id: 'e7',
          type: 'data',
          source: { scope: 'node', nodeId: 'rows', port: 'rows' },
          target: { scope: 'workflow', port: 'rows' },
        },
        {
          id: 'e8',
          type: 'data',
          source: { scope: 'node', nodeId: 'upload', port: 'result' },
          target: { scope: 'workflow', port: 'uploaded' },
        },
      ],
    },
  },
} as unknown as Record<string, IGraphWorkflowFixture>;
