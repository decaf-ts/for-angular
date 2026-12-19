import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import {
  GRAPH_WORKFLOW_TEMPLATES,
  GraphTemplatesGalleryComponent,
} from '@decaf-ts/for-angular/diagrams';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/diagrams/graph-templates-gallery
 * @description Storybook stories for `GraphTemplatesGalleryComponent` (`ngx-decaf-graph-templates-gallery`).
 * @summary Covers the open dialog with the built-in template list, the closed state, a custom template
 * list, the `templateSelectedEvent`, `importRequestedEvent` and `dismissedEvent` outputs wired with `fn()` and driven
 * by `play`, and the closing `Dark mode` story — it enters in dark and carries the in-canvas theme
 * toggle.
 */
const templateSelectedEvent = fn();
const importRequestedEvent = fn();
const dismissedEvent = fn();

const meta: Meta<GraphTemplatesGalleryComponent> = {
  title: 'Libraries/Diagrams/Graph Templates Gallery',
  component: GraphTemplatesGalleryComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      open: { control: 'boolean' },
      templates: { control: false },
    },
    args: {
      open: true,
      templates: GRAPH_WORKFLOW_TEMPLATES,
      templateSelectedEvent,
      importRequestedEvent,
      dismissedEvent,
    },
  }),
};
export default meta;
type Story = StoryObj<GraphTemplatesGalleryComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const action = canvasElement.querySelector('.dcf-templates-card-action') as HTMLButtonElement | null;
    expect(action).not.toBeNull();
    await userEvent.click(action as HTMLButtonElement);
    await waitFor(() => expect(templateSelectedEvent).toHaveBeenCalledWith(GRAPH_WORKFLOW_TEMPLATES[0]));
  },
};

export const Closed: Story = {
  name: 'Closed',
  args: { open: false },
};

export const CustomTemplates: Story = {
  name: 'Custom templates',
  args: { templates: GRAPH_WORKFLOW_TEMPLATES.slice(0, 1) },
};

export const ImportRequested: Story = {
  name: 'Import requested',
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('.dcf-templates-import') as HTMLButtonElement | null;
    expect(trigger).not.toBeNull();
    await userEvent.click(trigger as HTMLButtonElement);
    await waitFor(() => expect(importRequestedEvent).toHaveBeenCalled());
  },
};

export const Dismissed: Story = {
  name: 'Dismissed',
  play: async ({ canvasElement }) => {
    const close = canvasElement.querySelector('.dcf-templates-close') as HTMLButtonElement | null;
    expect(close).not.toBeNull();
    await userEvent.click(close as HTMLButtonElement);
    await waitFor(() => expect(dismissedEvent).toHaveBeenCalled());
  },
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-graph-templates-gallery [open]="open" [templates]="templates"></ngx-decaf-graph-templates-gallery>',
      'Graph Templates Gallery Theme Colors'
    ),
    props: { ...args },
  }),
};
