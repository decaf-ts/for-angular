/**
 * @module for-angular/stories/graph-workflow-item
 * @summary Storybook stories for the workflow catalog list item.
 * @description Covers {@link GraphWorkflowItemComponent} rows, including opening a served workflow through the engine catalogue (SAA-722).
 */
import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { GraphWorkflowListModel } from 'src/app/models/GraphListModels';
import { GraphWorkflowItemComponent } from 'src/app/pages/graph/list/graph-workflow-item.component';
import { GraphEngineCapabilityService } from '@decaf-ts/for-angular/diagrams';
import 'src/stories/setup';
import { enterDarkMode } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const CAN_RUN = signal(true);
const SELECTED_ENGINE = signal<string | undefined>('local');

const CAPABILITIES_MOCK = {
  canRunWorkflow: CAN_RUN,
  canRunListedWorkflow: (item?: { runnable?: boolean }) => CAN_RUN() && item?.runnable !== false,
  selectedEngineId: SELECTED_ENGINE,
  load: () => Promise.resolve(),
};

function withRunCapability(canRun: boolean, engineId: string): void {
  CAN_RUN.set(canRun);
  SELECTED_ENGINE.set(engineId);
}

const meta: Meta<GraphWorkflowItemComponent> = {
  title: 'Libraries/Diagrams/Graph Workflow Item',
  component: GraphWorkflowItemComponent,
  ...getStoryMeta(
    [],
    [{ provide: GraphEngineCapabilityService, useValue: CAPABILITIES_MOCK }],
    {
      parameters: { dcfFrame: 'default' },
      args: {
        model: new GraphWorkflowListModel({
          workflowId: 'text-pipeline-workflow',
          name: 'Text Pipeline',
          updatedAt: '2026-01-02T00:00:00.000Z',
        }),
      },
    },
    'component'
  ),
};
export default meta;
type Story = StoryObj<GraphWorkflowItemComponent>;

/** A named workflow row with the open and past-executions actions. */
export const named: Story = {
  render: (args) => {
    withRunCapability(true, 'local');
    return { props: args };
  },
};

/** A workflow row without a name, falling back to its id. */
export const unnamed: Story = {
  args: {
    model: new GraphWorkflowListModel({
      workflowId: 'untitled-workflow',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }),
  },
  render: (args) => {
    withRunCapability(true, 'local');
    return { props: args };
  },
};

/** The selected engine declares run NOT_SUPPORTED: the run action is disabled. */
export const runBlocked: Story = {
  render: (args) => {
    withRunCapability(false, 'dagster');
    return { props: args };
  },
};

/** Workflow row entered in dark: palette utilities follow `html.dcf-palette-dark`. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => {
    withRunCapability(true, 'local');
    return { props: args };
  },
};
