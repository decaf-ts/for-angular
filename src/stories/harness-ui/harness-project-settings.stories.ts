import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessProjectSettings } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-project-settings
 * @description Storybook stories for `HarnessProjectSettings` (`ngx-decaf-harness-project-settings`).
 * @summary Covers the API-backed project settings summary with its embedded scoped credentials and
 * integrations panels, the edit panel toggle, saving through `updateProject`, the loading, error
 * and empty states, and the closing `Dark mode` story. The component exposes no inputs or outputs.
 */

const meta: Meta<HarnessProjectSettings> = {
  title: 'Components/Harness/Project Settings',
  component: HarnessProjectSettings,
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
type Story = StoryObj<HarnessProjectSettings>;

export const Default: Story = {};

export const EditPanel: Story = {
  name: 'Edit panel',
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('[data-testid="settings-edit"]') as HTMLButtonElement | null;
    expect(trigger).not.toBeNull();
    await userEvent.click(trigger as HTMLButtonElement);
    await waitFor(() => {
      const panel = canvasElement.querySelector('[data-testid="settings-edit-panel"]') as HTMLElement | null;
      expect(panel?.hidden).toBe(false);
    });
  },
};

export const Save: Story = {
  name: 'Save',
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('[data-testid="settings-edit"]') as HTMLButtonElement | null;
    expect(trigger).not.toBeNull();
    await userEvent.click(trigger as HTMLButtonElement);
    await waitFor(() => {
      const panel = canvasElement.querySelector('[data-testid="settings-edit-panel"]') as HTMLElement | null;
      expect(panel?.hidden).toBe(false);
    });
    const save = canvasElement.querySelector('[data-testid="settings-save"]') as HTMLButtonElement | null;
    expect(save).not.toBeNull();
    await userEvent.click(save as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="settings-saved"]')).not.toBeNull()
    );
  },
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ projects: () => NEVER })),
    }),
  ],
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({ projects: () => throwError(() => new globalThis.Error('Projects unavailable.')) })
      ),
    }),
  ],
};

export const Empty: Story = {
  name: 'Empty',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ projects: () => of([]) })),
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
      '<ngx-decaf-harness-project-settings></ngx-decaf-harness-project-settings>',
      'Project Settings Theme Colors'
    ).template,
  }),
};
