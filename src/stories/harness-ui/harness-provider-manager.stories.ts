import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { HarnessProviderManagerComponent } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { hr, ops } from '../utils/harness-story-data';

/**
 * @module stories/harness-provider-manager
 * @description Storybook stories for `HarnessProviderManagerComponent` (`ngx-decaf-harness-provider-manager`).
 * @summary Covers the provider list with connection-test results, default/enabled/credential
 * badges, the add form (pre-filled from the preset), the add form with credentials not required,
 * inline validation errors on submit, the edit form, busy test, removal confirmation with and
 * without pinned sessions, submit error and success messages, empty records, every output wired
 * with `fn()`, and the closing `Dark mode` story.
 */

const meta: Meta<HarnessProviderManagerComponent> = {
  title: 'Components/Harness/Provider Manager',
  component: HarnessProviderManagerComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      records: { control: false },
      defaultSelection: { control: false },
      testResults: { control: false },
      removal: { control: false },
      initialDraft: { control: false },
    },
    args: {
      ...ops.provider.manager,
      create: fn(),
      update: fn(),
      removeRequest: fn(),
      removeConfirm: fn(),
      removeCancel: fn(),
      test: fn(),
      defaultSet: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessProviderManagerComponent>;

export const Default: Story = {};

export const HrScenario: Story = {
  name: 'HR scenario',
  args: { ...hr.provider.manager },
};

export const AddForm: Story = {
  name: 'Add form',
  args: { autoOpen: true },
};

export const CredentialOptional: Story = {
  name: 'Credential optional',
  args: {
    autoOpen: true,
    requireCredential: false,
    initialDraft: {
      label: 'Local Ollama',
      baseUrl: 'http://localhost:11434/v1',
      models: ['llama3', 'mistral'],
    },
  },
};

export const ValidationErrors: Story = {
  name: 'Validation errors',
  args: { autoOpen: true, initialDraft: {} },
  play: async ({ canvasElement }) => {
    const save = canvasElement.querySelector('[data-testid="provider-form-save"]') as HTMLButtonElement;
    await userEvent.click(save);
    await waitFor(() => {
      expect(canvasElement.querySelector('.hpm__field-error')).not.toBeNull();
    });
  },
};

export const EditForm: Story = {
  name: 'Edit form',
  play: async ({ canvasElement }) => {
    const edit = canvasElement.querySelector('[data-testid="provider-edit-ops-gateway"]') as HTMLButtonElement;
    await userEvent.click(edit);
    await waitFor(() => {
      const formId = canvasElement.querySelector('[data-testid="provider-form-id"]') as HTMLInputElement | null;
      expect(formId).not.toBeNull();
      expect(formId?.value).toBe('ops-gateway');
    });
  },
};

export const BusyTest: Story = {
  name: 'Busy test',
  args: { busyId: 'ops-gateway' },
};

export const RemovalConfirm: Story = {
  name: 'Removal confirm',
  args: {
    removal: {
      deleted: true,
      providerId: 'ops-legacy',
      sessionsPinned: [{ sessionId: 'session-ops-1', title: 'Ticket triage run', model: 'gpt-5' }],
    },
  },
};

export const RemovalWithoutPinned: Story = {
  name: 'Removal without pinned sessions',
  args: {
    removal: { deleted: true, providerId: 'ops-legacy', sessionsPinned: [] },
  },
};

export const SubmitError: Story = {
  name: 'Submit error',
  args: { submitError: 'Provider save failed: the server rejected the credentials.' },
};

export const SuccessMessage: Story = {
  name: 'Success message',
  args: { successMessage: 'Provider saved.' },
};

export const EmptyRecords: Story = {
  name: 'Empty records',
  args: { records: [], defaultSelection: null, testResults: {} },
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
      `<ngx-decaf-harness-provider-manager
        [records]="records"
        [defaultSelection]="defaultSelection"
        [testResults]="testResults"
        [busyId]="busyId"
        [removal]="removal"
        [submitError]="submitError"
        [requireCredential]="requireCredential"
        [successMessage]="successMessage"
        [autoOpen]="autoOpen"
        [initialDraft]="initialDraft"
      ></ngx-decaf-harness-provider-manager>`,
      'Provider Manager Theme Colors'
    ).template,
  }),
};
