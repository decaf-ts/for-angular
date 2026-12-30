/**
 * @module for-angular/stories/graph-workflow-create-modal
 * @summary Storybook stories for the workflow creation modal.
 * @description Covers {@link GraphWorkflowCreateModalComponent}: the kit modal rendering the shared
 * create form model, the private and explicit namespace defaults, the closed state and the
 * dark-palette story.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { GraphWorkflowCreateModalComponent } from 'src/app/pages/graph/graph-workflow-create.modal';
import 'src/stories/setup';
import { enterDarkMode } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<GraphWorkflowCreateModalComponent> = {
  title: 'Libraries/Diagrams/Graph Workflow Create Modal',
  component: GraphWorkflowCreateModalComponent,
  ...getStoryMeta([], [], {
    args: {
      open: true,
      name: 'Text Pipeline',
      defaultNamespace: 'private',
      submittedEvent: fn(),
      cancelledEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<GraphWorkflowCreateModalComponent>;

/** The first-save create modal with the private namespace default. */
export const firstSave: Story = {};

/** The create modal opened with an explicit namespace default. */
export const explicitNamespace: Story = {
  args: {
    name: '',
    defaultNamespace: 'company',
  },
};

/** The create modal while closed (no dialog rendered). */
export const closed: Story = {
  args: {
    open: false,
  },
};

/** Dark mode: the create modal opened under the dark palette. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
};
