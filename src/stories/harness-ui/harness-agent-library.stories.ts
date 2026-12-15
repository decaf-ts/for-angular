import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessAgentLibrary } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-agent-library
 * @description Storybook stories for `HarnessAgentLibrary` (`ngx-decaf-harness-agent-library`).
 * @summary Covers the API-backed agent list with published/draft cards and versions, profile
 * selection, name filtering, the new-profile form, saving and publishing through the API, the
 * loading, error and empty states, and the closing `Dark mode` story. The component exposes no
 * inputs or outputs.
 */

const meta: Meta<HarnessAgentLibrary> = {
  title: 'Components/Harness/Agent Library',
  component: HarnessAgentLibrary,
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
type Story = StoryObj<HarnessAgentLibrary>;

export const Default: Story = {};

export const Selection: Story = {
  name: 'Selection',
  play: async ({ canvasElement }) => {
    const card = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="studio-agent-ops-triage"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(card);
    await waitFor(() => {
      expect(card.classList.contains('harness-studio-agents__card--active')).toBe(true);
      const name = canvasElement.querySelector('[data-testid="agent-name-input"]') as HTMLInputElement | null;
      expect(name?.value).toBe('Ops Triage Specialist');
    });
  },
};

export const Filter: Story = {
  name: 'Filter agents',
  play: async ({ canvasElement }) => {
    const search = await waitFor(() => {
      const input = canvasElement.querySelector('.harness-studio-agents__search') as HTMLInputElement | null;
      expect(input).not.toBeNull();
      return input as HTMLInputElement;
    });
    await userEvent.type(search, 'Recruiter');
    await waitFor(() => {
      expect(canvasElement.querySelectorAll('.harness-studio-agents__card')).toHaveLength(1);
      expect(canvasElement.querySelector('[data-testid="studio-agent-hr-recruiter"]')).not.toBeNull();
    });
  },
};

export const NewProfile: Story = {
  name: 'New profile',
  play: async ({ canvasElement }) => {
    const trigger = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="studio-agent-new"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(trigger);
    await waitFor(() => {
      const name = canvasElement.querySelector('[data-testid="agent-name-input"]') as HTMLInputElement | null;
      expect(name?.value).toBe('');
      const run = canvasElement.querySelector('[data-testid="agent-test-run"]') as HTMLButtonElement | null;
      expect(run?.disabled).toBe(true);
    });
  },
};

export const Save: Story = {
  name: 'Save',
  play: async ({ canvasElement }) => {
    const name = await waitFor(() => {
      const input = canvasElement.querySelector('[data-testid="agent-name-input"]') as HTMLInputElement | null;
      expect(input?.value).toBe('Ops Orchestrator');
      return input as HTMLInputElement;
    });
    await userEvent.clear(name);
    await userEvent.type(name, 'Ops Orchestrator v2');
    const save = canvasElement.querySelector('[data-testid="agent-save"]') as HTMLButtonElement;
    await userEvent.click(save);
    await waitFor(() =>
      expect(canvasElement.querySelector('.harness-studio-agents__status')?.textContent).toContain('Saved')
    );
  },
};

export const Publish: Story = {
  name: 'Publish',
  play: async ({ canvasElement }) => {
    const publish = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="agent-publish"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(publish);
    await waitFor(() =>
      expect(canvasElement.querySelector('.harness-studio-agents__status')?.textContent).toContain('Published')
    );
  },
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ agents: () => NEVER })),
    }),
  ],
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          agents: () => throwError(() => new globalThis.Error('Agent store unavailable.')),
        })
      ),
    }),
  ],
};

export const Empty: Story = {
  name: 'Empty',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ agents: () => of([]) })),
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
      '<ngx-decaf-harness-agent-library></ngx-decaf-harness-agent-library>',
      'Agent Library Theme Colors'
    ).template,
  }),
};
