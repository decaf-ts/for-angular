/**
 * @module app/pages/graph/graph-breadcrumbs.stories
 * @description Stories of `GraphBreadcrumbsComponent`.
 * @summary `editable` is the Controls-driven trail with a navigable `Workflows` step and the
 * current workflow, `readOnly` hides the rename affordance, `untitled` covers the empty-name
 * fallback, `renameEditing` opens the in-place rename editor through the rename trigger, and the
 * closing `Dark mode` story enters in dark with the in-canvas theme toggle.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import { GraphBreadcrumbsComponent, type GraphBreadcrumbStep } from './graph-breadcrumbs.component';

const STEPS: GraphBreadcrumbStep[] = [
  { id: 'workflows', labelKey: 'graph.breadcrumbs.workflows', route: '/features/workflows' },
];

const meta: Meta<GraphBreadcrumbsComponent> = {
  title: 'Libraries/Diagrams/Graph Breadcrumbs',
  component: GraphBreadcrumbsComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      steps: STEPS,
      workflowName: 'Text pipeline',
      renamable: true,
      renameEvent: fn(),
    },
    argTypes: {
      steps: { control: 'object' },
      workflowName: { control: 'text' },
      renamable: { control: 'boolean' },
    },
  }),
};
export default meta;
type Story = StoryObj<GraphBreadcrumbsComponent>;

/** Editable trail with a leading workflows step and the current workflow name. */
export const editable: Story = {};

/** Read-only trail (read operation): no rename affordance. */
export const readOnly: Story = {
  args: { renamable: false },
};

/** Untitled workflow: the trailing step falls back to its placeholder. */
export const untitled: Story = {
  args: { workflowName: '' },
};

/** In-place rename editor open on the trailing step. */
export const renameEditing: Story = {
  name: 'Rename editing',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The app catalogs load asynchronously over HTTP; wait for the translated label.
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Rename' })).toBeTruthy());
    await userEvent.click(canvas.getByRole('button', { name: 'Rename' }));
    await waitFor(() => expect(canvas.getByRole('textbox', { name: 'Rename workflow' })).toBeTruthy());
  },
};

/** Closing dark-palette story with the in-canvas theme toggle. */
export const DarkMode: Story = {
  ...darkStory(
    `<div class="flex flex-col gap-3">
      <app-graph-breadcrumbs [steps]="steps" [workflowName]="workflowName" [renamable]="true"></app-graph-breadcrumbs>
      <app-graph-breadcrumbs [steps]="steps" [workflowName]="workflowName" [renamable]="false"></app-graph-breadcrumbs>
    </div>`,
    (args) => ({ steps: args.steps, workflowName: args.workflowName })
  ),
};
