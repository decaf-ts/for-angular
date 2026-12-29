/**
 * @module for-angular/stories/graph-run-item
 * @summary Storybook stories for the executions list run item.
 * @description Covers {@link GraphRunItemComponent} run rows across status, timing and workflow identity states.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { GraphRunListModel } from 'src/app/models/GraphListModels';
import { GraphRunItemComponent } from 'src/app/pages/graph/executions/graph-run-item.component';
import 'src/stories/setup';
import { enterDarkMode } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<GraphRunItemComponent> = {
  title: 'Libraries/Diagrams/Graph Run Item',
  component: GraphRunItemComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      model: new GraphRunListModel({
        runId: 'run-1',
        workflowId: 'text-pipeline-workflow',
        status: 'completed',
        createdAt: '2026-01-02T00:00:00.000Z',
        finishedAt: '2026-01-02T00:00:12.000Z',
      }),
    },
  }),
};
export default meta;
type Story = StoryObj<GraphRunItemComponent>;

/** A completed run row with the replay action. */
export const completed: Story = {};

/** A failed run row. */
export const failed: Story = {
  args: {
    model: new GraphRunListModel({
      runId: 'run-2',
      workflowId: 'text-pipeline-workflow',
      status: 'failed',
      createdAt: '2026-01-02T01:00:00.000Z',
    }),
  },
};

/** A run still in progress: no finished timestamp, no replay action. */
export const running: Story = {
  args: {
    model: new GraphRunListModel({
      runId: 'run-3',
      workflowId: 'text-pipeline-workflow',
      status: 'running',
      createdAt: '2026-01-02T02:00:00.000Z',
    }),
  },
};

/** A queued run that has not started yet. */
export const queued: Story = {
  args: {
    model: new GraphRunListModel({
      runId: 'run-4',
      workflowId: 'text-pipeline-workflow',
      status: 'queued',
      createdAt: '2026-01-02T03:00:00.000Z',
    }),
  },
};

/** Completed run row entered in dark: palette utilities follow `html.dcf-palette-dark`. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
};
