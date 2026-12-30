import { ActivatedRoute } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import type { GraphRunRow } from 'src/app/services/graph-list/graph-list.service';
import { GraphListService } from 'src/app/services/graph-list/graph-list.service';
import { WorkflowExecutionListPage } from 'src/app/pages/graph/executions/workflow-execution-list.page';
import { GraphRunClient } from '@decaf-ts/for-angular/diagrams';
import 'src/stories/setup';
import { enterDarkMode } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const RUNS: GraphRunRow[] = [
  {
    runId: 'run-1',
    workflowId: 'text-pipeline-workflow',
    status: 'completed',
    createdAt: '2026-01-02T00:00:00.000Z',
    finishedAt: '2026-01-02T00:00:12.000Z',
  },
  {
    runId: 'run-2',
    workflowId: 'text-pipeline-workflow',
    status: 'failed',
    createdAt: '2026-01-02T01:00:00.000Z',
    finishedAt: '2026-01-02T01:00:03.000Z',
  },
  {
    runId: 'run-3',
    workflowId: 'text-pipeline-workflow',
    status: 'running',
    createdAt: '2026-01-02T02:00:00.000Z',
    startedAt: '2026-01-02T02:00:01.000Z',
  },
];

const meta: Meta<WorkflowExecutionListPage> = {
  title: 'Libraries/Diagrams/Workflow Execution List',
  component: WorkflowExecutionListPage,
  ...getStoryMeta(
    [],
    [
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: { paramMap: { get: () => 'text-pipeline-workflow' } },
        },
      },
      {
        provide: GraphListService,
        useValue: {
          listWorkflows: async () => [],
          listRuns: async () => RUNS,
        },
      },
      {
        provide: GraphRunClient,
        useValue: { createRun: async () => ({ runId: 'run-4' }) },
      },
    ],
    {},
    'page'
  ),
};
export default meta;
type Story = StoryObj<WorkflowExecutionListPage>;

/** The execution list for a workflow with completed, failed, and running runs. */
export const executions: Story = {};

/** Closing dark-palette story: the execution list page under the dark palette. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
};
