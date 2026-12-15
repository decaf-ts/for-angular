import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { of } from 'rxjs';
import { HarnessIntegrationsPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-integrations-page
 * @description Storybook stories for `HarnessIntegrationsPage` (`ngx-decaf-harness-integrations-page`).
 * @summary Covers the integration provider list and detail, provider selection, the project and
 * workspace scoped credential/integration bindings panels, the no-scope and empty-bindings states,
 * and the closing `Dark mode` story. The page exposes no inputs or outputs.
 */

const meta: Meta<HarnessIntegrationsPage> = {
  title: 'Components/Harness/Integrations',
  component: HarnessIntegrationsPage,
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
type Story = StoryObj<HarnessIntegrationsPage>;

export const Default: Story = {};

export const ProviderSelection: Story = {
  name: 'Provider selection',
  play: async ({ canvasElement }) => {
    const provider = canvasElement.querySelector('[data-testid="integration-github"]') as HTMLButtonElement | null;
    expect(provider).not.toBeNull();
    await userEvent.click(provider as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="integration-detail"]')?.getAttribute('data-provider')).toBe(
        'github'
      )
    );
  },
};

export const WorkspaceBindings: Story = {
  name: 'Workspace bindings',
  play: async ({ canvasElement }) => {
    const toggle = canvasElement.querySelector(
      '[data-testid="integration-bindings-scope-workspace"]'
    ) as HTMLButtonElement | null;
    expect(toggle).not.toBeNull();
    await userEvent.click(toggle as HTMLButtonElement);
    await waitFor(() => {
      expect(canvasElement.querySelector('[data-testid="integration-bindings-workspace-select"]')).not.toBeNull();
      expect(canvasElement.querySelector('[data-testid="credentials-section"]')?.getAttribute('data-scope-kind')).toBe(
        'workspace'
      );
    });
  },
};

export const NoScopes: Story = {
  name: 'No scopes',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ projects: () => of([]), workspaces: () => of([]) })),
    }),
  ],
};

export const EmptyBindings: Story = {
  name: 'Empty bindings',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({ credentials: () => of([]), integrations: () => of([]) })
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
  render: () => ({
    template: darkModeTemplate(
      '<ngx-decaf-harness-integrations-page></ngx-decaf-harness-integrations-page>',
      'Integrations Theme Colors'
    ).template,
  }),
};
