import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { GraphCanvas } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import {
  createHarnessStoryApi,
  harnessStoryProviders,
  harnessStoryValue,
} from '../utils/harness-story-data';

/**
 * @module stories/harness-graph-canvas
 * @description Storybook stories for `GraphCanvas` (`ngx-decaf-graph-canvas`).
 * @summary Covers the API-loaded task graph, the supplied `graph` input, the `rootTaskId`
 * subtree, `height` and `autoSelect` inputs, node selection opening the inspector, keyboard
 * pick/move/drop, the keyboard help toggle, the cycle banner, loading/error/empty states and the
 * closing `Dark mode` story. The canvas exposes no outputs.
 */

const storyGraph = harnessStoryValue(createHarnessStoryApi().graph());

const meta: Meta<GraphCanvas> = {
  title: 'Components/Harness/Graph Canvas',
  component: GraphCanvas,
  ...getStoryMeta([DcfThemeToggleButtonComponent], harnessStoryProviders(createHarnessStoryApi()), {
    argTypes: {
      projectId: { control: 'text', description: 'Project whose task graph loads when no graph is supplied' },
      rootTaskId: { control: 'text', description: 'Optional subtree root task id' },
      graph: { control: false, description: 'Pre-supplied task graph (takes precedence over loading)' },
      height: { control: { type: 'number' }, description: 'Canvas viewport height in pixels' },
      autoSelect: { control: 'boolean', description: 'Select the first node on load' },
    },
    args: {
      projectId: 'project-ops',
      rootTaskId: null,
      graph: null,
      height: 420,
      autoSelect: false,
    },
  }),
};

export default meta;
type Story = StoryObj<GraphCanvas>;

export const Default: Story = {};

export const AutoSelected: Story = {
  name: 'Auto selected',
  args: { autoSelect: true },
};

export const SuppliedGraph: Story = {
  name: 'Supplied graph',
  args: { projectId: null, graph: storyGraph },
};

export const RootSubtree: Story = {
  name: 'Root subtree',
  args: { rootTaskId: 'task-ops-1' },
};

export const TallCanvas: Story = {
  name: 'Tall canvas',
  args: { height: 560 },
};

export const Selection: Story = {
  name: 'Selection',
  play: async ({ canvasElement }) => {
    const node = canvasElement.querySelector('[data-graph-node="task-ops-1"]') as Element | null;
    expect(node).not.toBeNull();
    await userEvent.click(node as Element);
    await waitFor(() => expect(canvasElement.querySelector('.harness-graph__inspector')).not.toBeNull());
  },
};

export const Keyboard: Story = {
  name: 'Keyboard',
  play: async ({ canvasElement }) => {
    const node = canvasElement.querySelector('[data-graph-node="task-ops-1"]') as HTMLElement | null;
    expect(node).not.toBeNull();
    const key = (name: string) =>
      (node as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    key(' ');
    await waitFor(() => expect(node?.getAttribute('aria-pressed')).toBe('true'));
    key('ArrowDown');
    key('Enter');
    await waitFor(() => expect(node?.getAttribute('aria-pressed')).toBe('false'));
  },
};

export const Help: Story = {
  name: 'Help',
  play: async ({ canvasElement }) => {
    const buttons = Array.from(canvasElement.querySelectorAll('.harness-graph__actions button'));
    expect(buttons.length).toBeGreaterThan(0);
    await userEvent.click(buttons[buttons.length - 1] as HTMLElement);
    await waitFor(() => expect(canvasElement.querySelector('#harness-graph-help-visible')).not.toBeNull());
  },
};

export const Cycle: Story = {
  name: 'Cycle',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          validateGraph: () => of({ hasCycle: true, cycle: ['task-ops-1', 'task-ops-4', 'task-ops-1'] }),
        })
      ),
    }),
  ],
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ graph: () => NEVER })),
    }),
  ],
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({ graph: () => throwError(() => new globalThis.Error('Graph unavailable.')) })
      ),
    }),
  ],
};

export const Empty: Story = {
  name: 'Empty',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({ graph: () => of({ nodes: [], edges: [], order: [] }) })
      ),
    }),
  ],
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
    props: args,
    template: darkModeTemplate(
      `<ngx-decaf-graph-canvas
        [projectId]="projectId"
        [rootTaskId]="rootTaskId"
        [graph]="graph"
        [height]="height"
        [autoSelect]="autoSelect"
      ></ngx-decaf-graph-canvas>`,
      'Graph Canvas Theme Colors'
    ).template,
  }),
};
