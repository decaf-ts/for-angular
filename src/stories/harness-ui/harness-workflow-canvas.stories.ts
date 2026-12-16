import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessWorkflowCanvas } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-workflow-canvas
 * @description Storybook stories for `HarnessWorkflowCanvas` (`ngx-decaf-harness-workflow-canvas`).
 * @summary Covers the API auto-loaded workflow with its palette, stage canvas and block inspector,
 * the last-used workflow remembered in localStorage, adding and selecting blocks, the scrollable
 * stage region, saving, publishing, recorded and started runs with their event log, valid and
 * invalid document validation, the loading, error and empty states, and the closing `Dark mode`
 * story. The component exposes no inputs or outputs.
 */

const LAST_WORKFLOW_KEY = 'decaf.harness.workflow.last';

const meta: Meta<HarnessWorkflowCanvas> = {
  title: 'Components/Harness/Workflow Canvas',
  component: HarnessWorkflowCanvas,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    harnessStoryProviders(createHarnessStoryApi()),
    {
      args: {},
    },
    'page'
  ),
};

export default meta;
type Story = StoryObj<HarnessWorkflowCanvas>;

export const Default: Story = {};

export const SelectNode: Story = {
  name: 'Select node',
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('li[data-testid^="workflow-node-"]').length).toBeGreaterThan(0)
    );
    const node = canvasElement.querySelector(
      'li[data-testid^="workflow-node-"][data-block-kind="llm"]'
    ) as HTMLElement | null;
    expect(node).not.toBeNull();
    await userEvent.click(node as HTMLElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="inspector-kind"]')?.textContent?.trim()).toBe('llm')
    );
  },
};

export const AddBlock: Story = {
  name: 'Add block',
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelectorAll('li[data-testid^="workflow-node-"]')).toHaveLength(5));
    const item = canvasElement.querySelector('[data-testid="block-palette-item-llm"]') as HTMLButtonElement | null;
    expect(item).not.toBeNull();
    await userEvent.click(item as HTMLButtonElement);
    await waitFor(() => expect(canvasElement.querySelectorAll('li[data-testid^="workflow-node-"]')).toHaveLength(6));
    expect(canvasElement.querySelector('[data-testid="inspector-kind"]')?.textContent?.trim()).toBe('llm');
  },
};

export const CanvasScroll: Story = {
  name: 'Canvas scroll',
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="workflow-stage-scroll"]')).not.toBeNull());
    const region = canvasElement.querySelector('[data-testid="workflow-stage-scroll"]') as HTMLElement;
    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('tabindex')).toBe('0');
    expect(canvasElement.querySelector('[data-testid="workflow-stage-scroll-hint"]')).not.toBeNull();
  },
};

export const LastUsed: Story = {
  name: 'Last used workflow',
  decorators: [
    (Story) => {
      window.localStorage.setItem(LAST_WORKFLOW_KEY, 'wf-hr-onboarding');
      return Story();
    },
  ],
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const input = canvasElement.querySelector('[data-testid="workflow-name-input"]') as HTMLInputElement | null;
      expect(input?.value).toBe('HR Onboarding Flow');
    });
    window.localStorage.removeItem(LAST_WORKFLOW_KEY);
  },
};

export const Save: Story = {
  name: 'Save',
  play: async ({ canvasElement }) => {
    const save = canvasElement.querySelector('[data-testid="workflow-save"]') as HTMLButtonElement | null;
    expect(save).not.toBeNull();
    await userEvent.click(save as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workflow-status"]')?.textContent).toContain('Saved')
    );
  },
};

export const Publish: Story = {
  name: 'Publish',
  play: async ({ canvasElement }) => {
    const publish = canvasElement.querySelector('[data-testid="workflow-publish"]') as HTMLButtonElement | null;
    expect(publish).not.toBeNull();
    await userEvent.click(publish as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workflow-status"]')?.textContent).toContain('Published')
    );
  },
};

export const RecordedRun: Story = {
  name: 'Recorded run',
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="workflow-run-run-wf-1"]')).not.toBeNull());
    await userEvent.click(canvasElement.querySelector('[data-testid="workflow-run-run-wf-1"]') as HTMLButtonElement);
    await waitFor(() => {
      expect(canvasElement.querySelector('[data-testid="workflow-run-detail"]')).not.toBeNull();
      expect(canvasElement.querySelector('[data-testid="workflow-run-status"]')?.getAttribute('data-status')).toBe(
        'succeeded'
      );
      expect(canvasElement.querySelector('[data-testid="workflow-log-entry-1"]')).not.toBeNull();
    });
  },
};

export const Run: Story = {
  name: 'Run',
  play: async ({ canvasElement }) => {
    const start = canvasElement.querySelector('[data-testid="workflow-run-start"]') as HTMLButtonElement | null;
    expect(start).not.toBeNull();
    await userEvent.click(start as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workflow-run-status"]')?.getAttribute('data-status')).toBe(
        'succeeded'
      )
    );
  },
};

export const ValidValidation: Story = {
  name: 'Validation valid',
  play: async ({ canvasElement }) => {
    const validate = canvasElement.querySelector('[data-testid="workflow-validate"]') as HTMLButtonElement | null;
    expect(validate).not.toBeNull();
    await userEvent.click(validate as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workflow-validation"]')?.getAttribute('data-valid')).toBe(
        'true'
      )
    );
  },
};

export const InvalidValidation: Story = {
  name: 'Validation invalid',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          validateWorkflowDocument: () =>
            of({
              valid: false,
              issues: [{ code: 'EMPTY_WORKFLOW', message: 'Workflow has no blocks.' }],
              order: [],
              badge: 'deterministic' as const,
            }),
        })
      ),
    }),
  ],
  play: async ({ canvasElement }) => {
    const validate = canvasElement.querySelector('[data-testid="workflow-validate"]') as HTMLButtonElement | null;
    expect(validate).not.toBeNull();
    await userEvent.click(validate as HTMLButtonElement);
    await waitFor(() => {
      const validation = canvasElement.querySelector('[data-testid="workflow-validation"]');
      expect(validation?.getAttribute('data-valid')).toBe('false');
      expect(validation?.textContent).toContain('Workflow has no blocks.');
    });
  },
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ workflows: () => NEVER })),
    }),
  ],
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          workflows: () => throwError(() => new globalThis.Error('Workflow list unavailable.')),
        })
      ),
    }),
  ],
};

export const Empty: Story = {
  name: 'Empty',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ workflows: () => of([]) })),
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
  render: () => ({
    template: darkModeTemplate(
      '<ngx-decaf-harness-workflow-canvas></ngx-decaf-harness-workflow-canvas>',
      'Workflow Canvas Theme Colors'
    ).template,
  }),
};
