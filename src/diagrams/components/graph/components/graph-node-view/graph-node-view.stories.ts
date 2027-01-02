/**
 * @module for-angular/graph/components/graph-node-view/graph-node-view.stories
 * @description Storybook stories for {@link GraphNodeViewComponent}.
 * @summary Covers the three-column node view: a node never run (small centered empty states
 * with an action in both side columns), a node with run data, a pending fetch, a failed fetch
 * with the retry action, a failed payload rendered by the output viewer, a debug failure alert
 * in the Output column, a trigger node without
 * an input column, the wide code node, a boundary node with the workflow-input form, a loop
 * node with its body nodes, the Settings validation pane, the header Docs link pane, and the
 * closing `Dark mode` story. Every input is bound from args
 * (`runState`, `validationIssues`, `workflowInputForm`, `workflowInputFields`) and `retryEvent`
 * is wired with `fn()`. The open node and its payload are seeded into the shared `graphInspection`
 * store by each story's render, as the host does.
 */
import { provideAppInitializer, inject, computed, signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { fn, fireEvent } from 'storybook/test';
import { NgDiagramModelService, type Node } from 'ng-diagram';
import {
  GraphVisualState,
  type GraphNodeInspectionPayload,
  type GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';
import {
  GraphEngineCapabilityStore,
  GraphNodeCatalogService,
  GraphNodeExecutionService,
  GraphNodeViewComponent,
  GraphWorkflowDocumentStore,
  graphInspection,
  type GraphDemoNodeData,
  type GraphInspectionRunState,
  type GraphRunValidationIssue,
} from '@decaf-ts/for-angular/diagrams';
import type { WorkflowInputFieldDefinition } from '@decaf-ts/for-angular/diagrams';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const nodeData = (title: string, kind: string, sourceClass: string, description = ''): GraphDemoNodeData =>
  ({ title, kind, sourceClass, description, labels: [], ports: [] }) as GraphDemoNodeData;

const canvasNode = (id: string, title: string, kind: string, sourceClass: string, description = ''): Node =>
  ({ id, position: { x: 0, y: 0 }, type: kind, data: nodeData(title, kind, sourceClass, description) }) as unknown as Node;

const NODES: Node[] = [
  canvasNode('log-1', 'Log', 'core.flow.log', 'LogNode', 'Writes a log message'),
  canvasNode('log-empty', 'Log', 'core.flow.log', 'LogNode', 'Writes a log message'),
  canvasNode('error-1', 'HTTP request', 'core.http.request', 'HttpNode', 'Calls an HTTP endpoint'),
  canvasNode('trig-1', 'Chat trigger', 'core.trigger.chat', 'ChatTrigger', 'Starts on a chat message'),
  canvasNode('code-1', 'Code', 'core.utility.code', 'CodeGraphNode', 'Runs a snippet of code'),
  canvasNode('loop-1', 'For each', 'core.loop.for-each', 'LoopNode', 'Iterates over a list'),
  canvasNode('bound-1', 'Text', 'core.boundary.input', 'BoundaryNode', 'Workflow input'),
];

const DOCUMENT = {
  id: 'wf-story',
  name: 'Story workflow',
  inputs: [{ id: 'text', defaultValue: 'Hello' }],
  outputs: [],
  nodes: [
    { id: 'log-1', kind: 'core.flow.log', parameters: { title: 'Log' } },
    { id: 'log-empty', kind: 'core.flow.log', parameters: { title: 'Log' } },
    { id: 'error-1', kind: 'core.http.request', parameters: { title: 'HTTP request' } },
    { id: 'trig-1', kind: 'core.trigger.chat', parameters: { title: 'Chat trigger' } },
    { id: 'code-1', kind: 'core.utility.code', parameters: { title: 'Code', code: 'return 42;' } },
    {
      id: 'loop-1',
      kind: 'core.loop.for-each',
      parameters: { title: 'For each' },
      loop: {
        id: 'wf-loop-body',
        name: 'Loop body',
        inputs: [],
        outputs: [],
        nodes: [
          { id: 'body-log', kind: 'core.flow.log', parameters: { title: 'Log item' } },
          { id: 'body-break', kind: 'core.flow.break', parameters: { title: 'Break' } },
        ],
        edges: [],
      },
    },
  ],
  edges: [],
} as unknown as GraphWorkflowDocument;

const CATALOG = {
  get: (kind: string) => {
    if (kind === 'core.utility.code') {
      return {
        description: 'Runs a snippet of code',
        parameters: [{ id: 'code', label: 'Code', parameterType: 'textbox', value: 'return 42;' }],
      };
    }
    if (kind === 'core.loop.for-each') return { description: 'Iterates over a list', parameters: [] };
    if (kind === 'core.flow.log') return { description: 'Writes a log message', parameters: [] };
    return { parameters: [] };
  },
  status: () => 'ready',
  failure: () => null,
};

const MANIFEST = {
  engines: [
    {
      engineId: 'engine-a',
      displayName: 'Engine A',
      local: true,
      pinnedEngineVersion: 'storybook',
      capabilities: [
        { feature: 'workflowUpdate', verdict: 'SUPPORTED' },
        { feature: 'testStep', verdict: 'SUPPORTED' },
        { feature: 'pinning', verdict: 'SUPPORTED' },
      ],
    },
  ],
  defaultEngineId: 'engine-a',
};

const payloadOf = (nodeId: string, extra: Partial<GraphNodeInspectionPayload> = {}): GraphNodeInspectionPayload =>
  ({
    runId: 'run-story',
    workflowId: 'wf-story',
    nodeId,
    state: GraphVisualState.SUCCEEDED,
    inputs: { text: 'Hello' },
    outputs: { log: 'Hello' },
    ...extra,
  }) as GraphNodeInspectionPayload;

const VIEW = `
  <div class="h-[560px] w-full overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
    <ngx-decaf-graph-node-view
      [runState]="runState"
      [validationIssues]="validationIssues"
      [workflowInputForm]="workflowInputForm"
      [workflowInputFields]="workflowInputFields"
      (retryEvent)="retryEvent()"
    />
  </div>
`;

/** Seeds the shared inspection store for the open dialog node before the component mounts. */
function seed(nodeId: string, payload: GraphNodeInspectionPayload | null): void {
  graphInspection.reset();
  if (payload) graphInspection.set(payload);
  graphInspection.openDialog(nodeId);
}

const baselineArgs = {
  runState: 'ready' as GraphInspectionRunState,
  validationIssues: [] as GraphRunValidationIssue[],
  workflowInputForm: null as FormGroup | null,
  workflowInputFields: [] as WorkflowInputFieldDefinition[],
  retryEvent: fn(),
};

function renderFor(nodeId: string, payload: GraphNodeInspectionPayload | null) {
  return (args: Record<string, unknown>) => {
    seed(nodeId, payload);
    return { props: { ...baselineArgs, ...args }, template: VIEW };
  };
}

const meta: Meta<GraphNodeViewComponent> = {
  title: 'For Angular/Graph/Node View',
  component: GraphNodeViewComponent,
  ...getStoryMeta(
    [],
    [
      {
        provide: NgDiagramModelService,
        useValue: { nodes: () => NODES, edges: () => [], metadata: () => ({ viewport: { scale: 1 } }) },
      },
      { provide: GraphNodeCatalogService, useValue: CATALOG },
      provideAppInitializer(() => {
        inject(GraphWorkflowDocumentStore).initialize(DOCUMENT);
        const capabilities = inject(GraphEngineCapabilityStore);
        capabilities.setManifest(MANIFEST as never);
        capabilities.setStatus('ready');
      }),
    ],
    {
      args: baselineArgs,
      parameters: { dcfFrame: 'full' },
      argTypes: {
        workflowInputForm: { control: false },
        workflowInputFields: { control: false },
        retryEvent: { control: false },
      },
      render: renderFor('log-1', payloadOf('log-1')),
    }
  ),
};
export default meta;
type Story = StoryObj<GraphNodeViewComponent>;

/**
 * @description Node with run data.
 * @summary The three columns show inputs and outputs; the status badge is `success`, the single
 * header carries Docs plus the pin, run-from-node, disable and delete icon actions, and the tab
 * bar offers Execute step.
 */
export const Default: Story = {
  args: { runState: 'ready' },
};

/**
 * @description Node that has not run.
 * @summary The side columns render small centered empty states (icon, short line, an existing
 * action and the idle reason); the center column still shows the node settings.
 */
export const NeverRun: Story = {
  name: 'Never run',
  args: { runState: 'idle' },
  render: renderFor('log-empty', null),
};

/**
 * @description Run result fetch pending.
 * @summary The side columns render the pending reason while the result is fetched.
 */
export const PendingRun: Story = {
  name: 'Pending fetch',
  args: { runState: 'pending' },
  render: renderFor('log-empty', null),
};

/**
 * @description Failed run-result fetch.
 * @summary Both side columns render the failure alert and the Retry button; clicking Retry
 * emits `retryEvent` (Actions panel).
 */
export const FailedFetch: Story = {
  name: 'Failed fetch',
  args: { runState: 'failed' },
  render: renderFor('log-empty', null),
};

/**
 * @description Failed run payload.
 * @summary The output column keeps the I/O viewer on the error path and the header offers
 * Retry from failed.
 */
export const ErrorPayload: Story = {
  name: 'Error payload',
  args: { runState: 'ready' },
  render: renderFor(
    'error-1',
    payloadOf('error-1', {
      state: GraphVisualState.FAILED,
      outputs: undefined,
      error: { name: 'HttpError', message: 'Request timed out' },
    })
  ),
};

/** Test double exposing a debug failure attributed to the open node (no network access). */
function debugFailureMock(nodeId: string) {
  return {
    activeNodeId: signal<string | null>(null),
    mode: signal<string | null>(null),
    lastResult: signal(null),
    lastError: signal<string | null>('Graph backend is not running. Start it with `npm run start:backend`.'),
    lastErrorNodeId: signal<string | null>(nodeId),
    isRunning: computed(() => false),
  };
}

/**
 * @description Debug failure without a node result.
 * @summary A transport/HTTP failure from Execute step belongs to the open node and renders the
 * danger alert in the Output column (never in a header banner); another node's failure stays out.
 */
export const DebugFailure: Story = {
  name: 'Debug failure',
  args: { runState: 'idle' },
  decorators: [
    applicationConfig({
      providers: [{ provide: GraphNodeExecutionService, useValue: debugFailureMock('log-empty') }],
    }),
  ],
  render: renderFor('log-empty', null),
};

/**
 * @description Trigger node without an input column.
 * @summary The view renders the inputless layout: no input column, no left resize handle and no
 * move handle; the center column takes the inputless width.
 */
export const TriggerNode: Story = {
  name: 'Trigger node',
  args: { runState: 'ready' },
  render: renderFor('trig-1', payloadOf('trig-1')),
};

/**
 * @description Wide code node.
 * @summary The code node uses the wide center column with the inline parameter editor.
 */
export const CodeNode: Story = {
  name: 'Code node',
  args: { runState: 'ready' },
  render: renderFor('code-1', payloadOf('code-1', { inputs: { input: 'Hello' }, outputs: { result: 'HELLO' } })),
};

/**
 * @description Boundary node with the workflow-input form.
 * @summary The Parameters pane renders the workflow-input editor bound to the caller's form and
 * field definitions; the header hides the member-only actions.
 */
export const BoundaryNode: Story = {
  name: 'Boundary node',
  args: {
    runState: 'ready',
    workflowInputForm: new FormGroup({ text: new FormControl('Hello') }),
    workflowInputFields: [
      {
        property: 'text',
        path: 'text',
        controlName: 'text',
        label: 'Text',
        controlType: 'text',
        value: 'Hello',
        validators: [],
        required: false,
      },
    ],
  },
  render: renderFor('bound-1', payloadOf('bound-1')),
};

/**
 * @description Loop node with its body nodes.
 * @summary The output column lists the loop body nodes below the run outputs; the break node's
 * payload is derived from the loop result and expands with the derived note.
 */
export const LoopBodyNodes: Story = {
  name: 'Loop body nodes',
  args: { runState: 'ready' },
  render: renderFor(
    'loop-1',
    payloadOf('loop-1', { outputs: { broken: true, results: [7] } })
  ),
};

/**
 * @description Validation issues in the Settings tab.
 * @summary The Settings pane lists one alert per issue (path as header, message as body) and
 * replaces the "no issues" notice.
 */
export const ValidationIssues: Story = {
  name: 'Validation issues',
  args: {
    runState: 'ready',
    validationIssues: [
      { path: 'parameters.code', message: 'Code is required' },
      { path: 'inputs.text', message: 'Text must not be empty' },
    ],
  },
  play: async ({ canvasElement }) => {
    const settings = Array.from(canvasElement.querySelectorAll<HTMLButtonElement>('[role="tab"]')).find(
      (tab) => tab.textContent?.trim() === 'Settings'
    );
    if (settings) await fireEvent.click(settings);
  },
};

/**
 * @description Header Docs link opens the Docs pane.
 * @summary Clicking the header docs link replaces the center panes with the node description,
 * kind and source class; clicking a tab returns to the node settings.
 */
export const DocsPane: Story = {
  name: 'Docs pane',
  args: { runState: 'ready' },
  play: async ({ canvasElement }) => {
    const docs = canvasElement.querySelector<HTMLButtonElement>('[data-node-view-docs]');
    if (docs) await fireEvent.click(docs);
  },
};

const DARK_PROPS = { ...baselineArgs, retryEvent: fn() };

/**
 * @description Dark palette reaction.
 * @summary The node view under the dark palette. Enters in dark mode — the story decorator
 * applies `dcf-palette-dark` on mount — and the in-canvas theme toggle flips to light and back.
 */
export const DarkMode: Story = {
  ...darkStory(VIEW, () => DARK_PROPS, { frame: false }),
  name: 'Dark mode',
  render: () => {
    seed('code-1', payloadOf('code-1'));
    return { props: { ...DARK_PROPS }, template: VIEW };
  },
};
