/**
 * @module for-angular/stories/graph.page
 * @summary Storybook stories for the graph editor page.
 * @description Covers {@link GraphPage}: toolbar affordances, run-form inputs, run lifecycle wiring and the served-catalog load path, plus the closing dark-palette story. The mock returns simulated run and per-node results; with this default simulation the run status shows `unknown` and the inspection panes stay empty. Pass `?graphBackend=<url>` to use a real backend.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { GraphPage } from 'src/app/pages/graph/graph.page';
import 'src/stories/setup';
import { enterDarkMode } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import { provideGraphBackendMock } from 'src/stories/utils/graph-backend-mock';
import { GRAPH_CODE_EDITOR_COMPONENT, GRAPH_MODEL_BUILDER_COMPONENT } from '@decaf-ts/for-angular/diagrams';
import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor';
import { DcfModelBuilderComponent } from '@decaf-ts/for-angular/builders';

const meta: Meta<GraphPage> = {
  title: 'Libraries/Diagrams/Graph Page',
  component: GraphPage,
  ...getStoryMeta(
    [],
    [
      provideGraphBackendMock(),
      { provide: GRAPH_CODE_EDITOR_COMPONENT, useValue: DcfCodeEditorComponent },
      { provide: GRAPH_MODEL_BUILDER_COMPONENT, useValue: DcfModelBuilderComponent },
    ],
    {
      parameters: {
        docs: {
          description: {
            component:
              'Graph backend responses are simulated by default. The mock returns a succeeded run with fixture outputs and per-node data; with this default simulation the run status shows `unknown` and the inspection panes stay empty. Pass `?graphBackend=<url>` to use a real backend.',
          },
        },
      },
    }
  ),
};
export default meta;
type Story = StoryObj<GraphPage>;

/** Demo operation: the canonical `TextPipelineWorkflow` editor. */
export const demo: Story = {
  args: { operation: 'demo', workflowId: 'text-pipeline-workflow' },
};

/** Create operation: empty canvas authoring surface. */
export const create: Story = {
  args: { operation: 'create' },
};

/** Read operation: read-only editor (rename hidden). */
export const read: Story = {
  args: { operation: 'read', workflowId: 'text-pipeline-workflow' },
};

/** Update operation: editable existing workflow. */
export const update: Story = {
  args: { operation: 'update', workflowId: 'text-pipeline-workflow' },
};

/** Dark mode: the update operation under the dark palette (no extra frame; the page fills the canvas). */
export const DarkMode: Story = {
  name: 'Dark mode',
  args: { operation: 'update', workflowId: 'text-pipeline-workflow' },
  decorators: [enterDarkMode()],
};
