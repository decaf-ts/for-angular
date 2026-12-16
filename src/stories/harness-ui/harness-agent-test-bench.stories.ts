import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, throwError } from 'rxjs';
import { HarnessAgentTestBench } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { Agents, createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-agent-test-bench
 * @description Storybook stories for `HarnessAgentTestBench` (`ngx-decaf-harness-agent-test-bench`).
 * @summary Covers the bound `agent` input, the prompt input and run action, the rendered output
 * with provider/model/token/cost metadata, the busy state, the error alert, the no-agent disabled
 * state, and the closing `Dark mode` story. The component exposes no outputs.
 */

const meta: Meta<HarnessAgentTestBench> = {
  title: 'Components/Harness/Agent Test Bench',
  component: HarnessAgentTestBench,
  ...getStoryMeta([DcfThemeToggleButtonComponent], harnessStoryProviders(createHarnessStoryApi()), {
    argTypes: {
      agent: { control: false, description: 'Agent profile sent to the dry-run test endpoint' },
    },
    args: {
      agent: Agents[0],
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessAgentTestBench>;

export const Default: Story = {};

export const RunResult: Story = {
  name: 'Run result',
  play: async ({ canvasElement }) => {
    const input = await waitFor(() => {
      const element = canvasElement.querySelector('[data-testid="agent-test-input"]') as HTMLInputElement | null;
      expect(element).not.toBeNull();
      return element as HTMLInputElement;
    });
    await userEvent.type(input, 'Classify the latest ticket.');
    await userEvent.click(canvasElement.querySelector('[data-testid="agent-test-run"]') as HTMLButtonElement);
    await waitFor(() => {
      const result = canvasElement.querySelector('[data-testid="agent-test-result"]');
      expect(result).not.toBeNull();
      expect(canvasElement.querySelector('[data-testid="agent-test-output"]')?.textContent).toContain(
        'Ticket classified'
      );
      expect(canvasElement.querySelector('[data-testid="agent-test-meta"]')?.textContent).toContain('openai / gpt-5-mini');
    });
  },
};

export const NoAgent: Story = {
  name: 'No agent',
  args: { agent: undefined },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const run = canvasElement.querySelector('[data-testid="agent-test-run"]') as HTMLButtonElement | null;
      expect(run?.disabled).toBe(true);
    });
  },
};

export const Busy: Story = {
  name: 'Busy',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ testAgent: () => NEVER })),
    }),
  ],
  play: async ({ canvasElement }) => {
    const input = await waitFor(() => {
      const element = canvasElement.querySelector('[data-testid="agent-test-input"]') as HTMLInputElement | null;
      expect(element).not.toBeNull();
      return element as HTMLInputElement;
    });
    await userEvent.type(input, 'Classify the latest ticket.');
    const run = canvasElement.querySelector('[data-testid="agent-test-run"]') as HTMLButtonElement;
    await userEvent.click(run);
    await waitFor(() => expect(run.disabled).toBe(true));
    expect(canvasElement.querySelector('[data-testid="agent-test-result"]')).toBeNull();
  },
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          testAgent: () => throwError(() => new globalThis.Error('Test bench unavailable.')),
        })
      ),
    }),
  ],
  play: async ({ canvasElement }) => {
    const input = await waitFor(() => {
      const element = canvasElement.querySelector('[data-testid="agent-test-input"]') as HTMLInputElement | null;
      expect(element).not.toBeNull();
      return element as HTMLInputElement;
    });
    await userEvent.type(input, 'Classify the latest ticket.');
    await userEvent.click(canvasElement.querySelector('[data-testid="agent-test-run"]') as HTMLButtonElement);
    await waitFor(() => {
      const alert = canvasElement.querySelector('[data-testid="agent-test-error"]');
      expect(alert?.getAttribute('role')).toBe('alert');
      expect(alert?.textContent).toContain('Test bench unavailable.');
    });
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
    props: args,
    template: darkModeTemplate(
      '<ngx-decaf-harness-agent-test-bench [agent]="agent"></ngx-decaf-harness-agent-test-bench>',
      'Agent Test Bench Theme Colors'
    ).template,
  }),
};
