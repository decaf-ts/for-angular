import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessProvidersPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { hr, ops } from '../utils/harness-story-data';

/**
 * @module stories/harness-providers-page
 * @description Storybook stories for `HarnessProvidersPage` (`ngx-decaf-harness-providers-page`).
 * @summary Covers the provider catalog, health states (`connected`, `catalog`, `unavailable`),
 * spend meters, budget states (`warning`, `ok`, `hard-stop`, `unset`, hidden) and the embedded
 * provider manager from the shared `ops` and `hr` story presets, the empty catalog, management
 * disabled, busy test, removal confirmation, submit error/success states, every output wired
 * with `fn()`, and the closing `Dark mode` story.
 */

const meta: Meta<HarnessProvidersPage> = {
  title: 'Components/Harness/Providers',
  component: HarnessProvidersPage,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      catalog: { control: false },
      modelProviders: { control: false },
      budget: { control: false },
      providerRecords: { control: false },
      providerDefault: { control: false },
      providerTestResults: { control: false },
      providerRemoval: { control: false },
    },
    args: {
      ...ops.provider.page,
      settingsSave: fn(),
      addProvider: fn(),
      importConfig: fn(),
      providerCreate: fn(),
      providerUpdate: fn(),
      providerRemoveRequest: fn(),
      providerRemoveConfirm: fn(),
      providerRemoveCancel: fn(),
      providerTest: fn(),
      providerDefaultSet: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessProvidersPage>;

export const Default: Story = {};

export const HrScenario: Story = {
  name: 'HR scenario',
  args: { ...hr.provider.page },
};

export const NoBudget: Story = {
  name: 'Without budget',
  args: { budget: null },
};

export const HardStopBudget: Story = {
  name: 'Hard-stop budget',
  args: {
    budget: { ...ops.provider.page.budget, spent: 4.48, usageRatio: 1.12, state: 'hard-stop' },
  },
};

export const UnsetBudget: Story = {
  name: 'Unset budget',
  args: {
    budget: { ...ops.provider.page.budget, spent: 0, usageRatio: 0, state: 'unset' },
  },
};

export const NoManagement: Story = {
  name: 'Management disabled',
  args: { providerManagement: false },
};

export const EmptyCatalog: Story = {
  name: 'Empty catalog',
  args: {
    catalog: null,
    modelProviders: [],
    budget: null,
    providerRecords: [],
    providerDefault: null,
    providerTestResults: {},
  },
};

export const BusyTest: Story = {
  name: 'Busy test',
  args: { providerBusyId: 'ops-gateway' },
};

export const RemovalConfirm: Story = {
  name: 'Removal confirm',
  args: {
    providerRemoval: {
      deleted: true,
      providerId: 'ops-legacy',
      sessionsPinned: [{ sessionId: 'session-ops-1', title: 'Ticket triage run', model: 'gpt-5' }],
    },
  },
};

export const SubmitError: Story = {
  name: 'Submit error',
  args: { providerSubmitError: 'Provider save failed: duplicate provider id.' },
};

export const SubmitSuccess: Story = {
  name: 'Submit success',
  args: { providerSubmitSuccess: 'Provider saved.' },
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
      `<ngx-decaf-harness-providers-page
        [catalog]="catalog"
        [modelProviders]="modelProviders"
        [budget]="budget"
        [providerManagement]="providerManagement"
        [providerRecords]="providerRecords"
        [providerDefault]="providerDefault"
        [providerTestResults]="providerTestResults"
        [providerBusyId]="providerBusyId"
        [providerRemoval]="providerRemoval"
        [providerSubmitError]="providerSubmitError"
        [providerSubmitSuccess]="providerSubmitSuccess"
      ></ngx-decaf-harness-providers-page>`,
      'Providers Theme Colors'
    ).template,
  }),
};
