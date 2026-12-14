/**
 * @module for-angular/stories/graph-toolbar
 * @summary Storybook stories for the graph toolbar.
 * @description Covers {@link GraphToolbarComponent} across capability-gated affordances (save/run/create), validation issues and auto-save state.
 */
import { computed, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { GraphToolbarComponent } from 'src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component';
import { GraphCanvasControlService } from 'src/diagrams/components/graph/components/graph-renderer/graph-canvas-control.service';
import { GraphAutoSaveService } from 'src/diagrams/components/graph/services/GraphAutoSaveService';
import { GraphSaveService } from 'src/diagrams/components/graph/services/GraphSaveService';
import { GraphEngineCapabilityService } from 'src/diagrams/components/graph/capabilities';
import type { GraphValidationIssue } from 'src/diagrams/components/graph/validation';
import './setup';
import { getComponentMeta } from './utils';

const ISSUES: GraphValidationIssue[] = [
  { code: 'missing-input', path: 'nodes[0].inputs.value', message: 'Required input is not connected', nodeId: 'log-1' },
  { code: 'missing-parameter', path: 'nodes[1].parameters.code', message: 'Code node has no code', nodeId: 'code-1' },
];

const AUTO_SAVE_ENABLED = signal(false);
const SAVING = signal(false);
const CAN_UPDATE = signal(true);
const CAN_RUN = signal(true);
const ENGINE_LABEL = signal('Local');

const CANVAS_SCALE = signal(1);
const CANVAS_CAN_ZOOM_IN = signal(true);
const CANVAS_CAN_ZOOM_OUT = signal(true);
const CANVAS_NODES_EXPANDED = signal(true);

const AUTO_SAVE_MOCK = {
  enabled: AUTO_SAVE_ENABLED,
  setEnabled: (value: boolean) => AUTO_SAVE_ENABLED.set(value),
};

const SAVE_MOCK = { saving: SAVING };

const CAPABILITIES_MOCK = {
  canUpdateWorkflow: CAN_UPDATE,
  canRunWorkflow: CAN_RUN,
  engineLabel: ENGINE_LABEL,
  load: () => Promise.resolve(),
};

/** Canvas control bridge double so the zoom/expand cluster is live in stories. */
const CANVAS_CONTROLS_MOCK = {
  connected: signal(true),
  nodesExpanded: CANVAS_NODES_EXPANDED,
  scale: CANVAS_SCALE,
  zoomPercent: computed(() => Math.round(CANVAS_SCALE() * 100)),
  canZoomIn: CANVAS_CAN_ZOOM_IN,
  canZoomOut: CANVAS_CAN_ZOOM_OUT,
  register: () => undefined,
  unregister: () => undefined,
  zoomIn: () => CANVAS_SCALE.update((scale) => Math.min(4, scale * 1.2)),
  zoomOut: () => CANVAS_SCALE.update((scale) => Math.max(0.1, scale / 1.2)),
  fitToContent: () => CANVAS_SCALE.set(1),
  expandAllNodes: () => CANVAS_NODES_EXPANDED.set(true),
  collapseAllNodes: () => CANVAS_NODES_EXPANDED.set(false),
  toggleNodesExpanded: () => CANVAS_NODES_EXPANDED.update((value) => !value),
};

function withCanvasState(state: {
  scale?: number;
  canZoomIn?: boolean;
  canZoomOut?: boolean;
  nodesExpanded?: boolean;
}): void {
  CANVAS_SCALE.set(state.scale ?? 1);
  CANVAS_CAN_ZOOM_IN.set(state.canZoomIn ?? true);
  CANVAS_CAN_ZOOM_OUT.set(state.canZoomOut ?? true);
  CANVAS_NODES_EXPANDED.set(state.nodesExpanded ?? true);
}

function withToolbarState(state: {
  autoSave?: boolean;
  saving?: boolean;
  canUpdate?: boolean;
  canRun?: boolean;
  engineLabel?: string;
}): void {
  AUTO_SAVE_ENABLED.set(state.autoSave ?? false);
  SAVING.set(state.saving ?? false);
  CAN_UPDATE.set(state.canUpdate ?? true);
  CAN_RUN.set(state.canRun ?? true);
  ENGINE_LABEL.set(state.engineLabel ?? 'Local');
}

const component = getComponentMeta<GraphToolbarComponent>([], 'component', {}, [
  { provide: GraphAutoSaveService, useValue: AUTO_SAVE_MOCK },
  { provide: GraphSaveService, useValue: SAVE_MOCK },
  { provide: GraphEngineCapabilityService, useValue: CAPABILITIES_MOCK },
  { provide: GraphCanvasControlService, useValue: CANVAS_CONTROLS_MOCK },
]);
const meta: Meta<GraphToolbarComponent> = {
  title: 'Graph/Panels/Toolbar',
  component: GraphToolbarComponent,
  ...component,
  argTypes: {
    ...component.argTypes,
    validationIssues: { control: false, table: { disable: true } },
  },
};
export default meta;
type Story = StoryObj<GraphToolbarComponent>;

function toolbarStory(
  state: Parameters<typeof withToolbarState>[0],
  canvas: Parameters<typeof withCanvasState>[0] = {},
): Story {
  return {
    render: (args) => {
      withToolbarState(state);
      withCanvasState(canvas);
      return { props: args };
    },
  };
}

export const readyToRun: Story = toolbarStory({});

export const running: Story = toolbarStory({});

export const invalidGraph: Story = toolbarStory({});

export const backendUnavailable: Story = toolbarStory({ canRun: false });

export const afterRun: Story = toolbarStory({});

export const autoSaveEnabled: Story = toolbarStory({ autoSave: true });

export const saving: Story = toolbarStory({ saving: true });

export const engineUnsupported: Story = toolbarStory({ canUpdate: false, canRun: false, engineLabel: 'Dagster' });

/** P4-10 (UI7): the explicit canvas zoom + expand/collapse-all cluster. */
export const canvasControls: Story = toolbarStory({}, { scale: 1.5 });

/** P4-10 (UI7): zoom bound at 100% — − stays available, + is disabled. */
export const canvasControlsMaxZoom: Story = toolbarStory(
  {},
  { scale: 4, canZoomIn: false },
);

/** P4-10 (UI7): zoom bound at minimum — + stays available, − is disabled. */
export const canvasControlsMinZoom: Story = toolbarStory(
  {},
  { scale: 0.1, canZoomOut: false },
);

readyToRun.args = { workflowId: 'demo-workflow', canRun: true };
running.args = { workflowId: 'demo-workflow', canRun: true, isRunning: true };
invalidGraph.args = { workflowId: 'demo-workflow', canRun: true, invalid: true, validationIssues: ISSUES };
backendUnavailable.args = { workflowId: 'demo-workflow', canRun: false };
afterRun.args = { workflowId: 'demo-workflow', canRun: true, hasRun: true };
autoSaveEnabled.args = { workflowId: 'demo-workflow', canRun: true };
saving.args = { workflowId: 'demo-workflow', canRun: true };
engineUnsupported.args = { workflowId: 'demo-workflow', canRun: false };
canvasControls.args = { workflowId: 'demo-workflow', canRun: true };
canvasControlsMaxZoom.args = { workflowId: 'demo-workflow', canRun: true };
canvasControlsMinZoom.args = { workflowId: 'demo-workflow', canRun: true };
