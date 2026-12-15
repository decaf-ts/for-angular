import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessScopedIntegrationsComponent } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-scoped-integrations
 * @description Storybook stories for `HarnessScopedIntegrationsComponent`
 * (`ngx-decaf-harness-scoped-integrations`).
 * @summary Covers the `scopeKind`, `scopeId` and `workspaceId` inputs for project and workspace
 * scopes, direct and inherited integration bindings with their credential labels, the add form
 * and its validation error, the empty, loading and error states, and the closing `Dark mode`
 * story. The component exposes no outputs.
 */

const meta: Meta<HarnessScopedIntegrationsComponent> = {
  title: 'Components/Harness/Scoped Integrations',
  component: HarnessScopedIntegrationsComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], harnessStoryProviders(createHarnessStoryApi()), {
    argTypes: {
      scopeKind: {
        control: 'inline-radio',
        options: ['project', 'workspace'],
        description: 'Scope kind whose direct bindings are listed',
      },
      scopeId: { control: 'text', description: 'Project or workspace id for the direct scope' },
      workspaceId: { control: 'text', description: 'Workspace id consulted for inherited project bindings' },
    },
    args: {
      scopeKind: 'project',
      scopeId: 'project-ops',
      workspaceId: 'ws-ops',
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessScopedIntegrationsComponent>;

export const Default: Story = {};

export const WorkspaceScope: Story = {
  name: 'Workspace scope',
  args: {
    scopeKind: 'workspace',
    scopeId: 'ws-ops',
    workspaceId: null,
  },
};

export const NoScope: Story = {
  name: 'No scope',
  args: {
    scopeId: null,
    workspaceId: null,
  },
};

export const AddForm: Story = {
  name: 'Add form',
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('[data-testid="integration-binding-add"]') as HTMLButtonElement | null;
    expect(trigger).not.toBeNull();
    await userEvent.click(trigger as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="integration-binding-provider"]')).not.toBeNull()
    );
  },
};

export const ValidationError: Story = {
  name: 'Validation error',
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('[data-testid="integration-binding-add"]') as HTMLButtonElement | null;
    expect(trigger).not.toBeNull();
    await userEvent.click(trigger as HTMLButtonElement);
    const save = canvasElement.querySelector('[data-testid="integration-binding-save"]') as HTMLButtonElement | null;
    expect(save).not.toBeNull();
    await userEvent.click(save as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="integration-binding-error"]')).not.toBeNull()
    );
  },
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ integrations: () => NEVER })),
    }),
  ],
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({ integrations: () => throwError(() => new globalThis.Error('Integrations unavailable.')) })
      ),
    }),
  ],
};

export const Empty: Story = {
  name: 'Empty',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({ integrations: () => of([]), credentials: () => of([]) })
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
      `<ngx-decaf-harness-scoped-integrations
        [scopeKind]="scopeKind"
        [scopeId]="scopeId"
        [workspaceId]="workspaceId"
      ></ngx-decaf-harness-scoped-integrations>`,
      'Scoped Integrations Theme Colors'
    ).template,
  }),
};
