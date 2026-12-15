import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessProjectsPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-projects-page
 * @description Storybook stories for `HarnessProjectsPage` (`ngx-decaf-harness-projects-page`).
 * @summary Covers the API-backed project cards, summary metrics and inspector, project selection,
 * the create and edit dialogs, the loading, error and empty states, and the closing `Dark mode`
 * story. The page exposes no inputs or outputs.
 */

const meta: Meta<HarnessProjectsPage> = {
  title: 'Components/Harness/Projects',
  component: HarnessProjectsPage,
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
type Story = StoryObj<HarnessProjectsPage>;

export const Default: Story = {};

export const Selection: Story = {
  name: 'Selection',
  play: async ({ canvasElement }) => {
    const nav = canvasElement.querySelector('[data-testid="project-nav-project-hr"]') as HTMLButtonElement | null;
    expect(nav).not.toBeNull();
    await userEvent.click(nav as HTMLButtonElement);
    await waitFor(() => expect(nav?.classList.contains('is-active')).toBe(true));
  },
};

export const CreateDialog: Story = {
  name: 'Create dialog',
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('[data-testid="projects-new"]') as HTMLButtonElement | null;
    expect(trigger).not.toBeNull();
    await userEvent.click(trigger as HTMLButtonElement);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="project-form"]')).not.toBeNull());
  },
};

export const EditDialog: Story = {
  name: 'Edit dialog',
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('[data-testid="project-edit-project-ops"]') as HTMLButtonElement | null;
    expect(trigger).not.toBeNull();
    await userEvent.click(trigger as HTMLButtonElement);
    await waitFor(() => {
      const name = canvasElement.querySelector('[data-testid="project-form-name"]') as HTMLInputElement | null;
      expect(name?.value).toBe('Operations Hub');
    });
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
      '<ngx-decaf-harness-projects-page></ngx-decaf-harness-projects-page>',
      'Projects Theme Colors'
    ).template,
  }),
};
