import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessScopedCredentialsComponent } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-scoped-credentials
 * @description Storybook stories for `HarnessScopedCredentialsComponent`
 * (`ngx-decaf-harness-scoped-credentials`).
 * @summary Covers the `scopeKind`, `scopeId` and `workspaceId` inputs for project and workspace
 * scopes, direct and inherited bindings, the add form and its validation error, the empty,
 * loading and error states, and the closing `Dark mode` story. The component exposes no outputs.
 */

const meta: Meta<HarnessScopedCredentialsComponent> = {
  title: 'Components/Harness/Scoped Credentials',
  component: HarnessScopedCredentialsComponent,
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
type Story = StoryObj<HarnessScopedCredentialsComponent>;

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
    const trigger = canvasElement.querySelector('[data-testid="credential-add"]') as HTMLButtonElement | null;
    expect(trigger).not.toBeNull();
    await userEvent.click(trigger as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="credential-key-input"]')).not.toBeNull()
    );
  },
};

export const ValidationError: Story = {
  name: 'Validation error',
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('[data-testid="credential-add"]') as HTMLButtonElement | null;
    expect(trigger).not.toBeNull();
    await userEvent.click(trigger as HTMLButtonElement);
    const save = canvasElement.querySelector('[data-testid="credential-save"]') as HTMLButtonElement | null;
    expect(save).not.toBeNull();
    await userEvent.click(save as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="credential-form-error"]')).not.toBeNull()
    );
  },
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ credentials: () => NEVER })),
    }),
  ],
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({ credentials: () => throwError(() => new globalThis.Error('Credentials unavailable.')) })
      ),
    }),
  ],
};

export const Empty: Story = {
  name: 'Empty',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ credentials: () => of([]) })),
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
      `<ngx-decaf-harness-scoped-credentials
        [scopeKind]="scopeKind"
        [scopeId]="scopeId"
        [workspaceId]="workspaceId"
      ></ngx-decaf-harness-scoped-credentials>`,
      'Scoped Credentials Theme Colors'
    ).template,
  }),
};
