import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { HarnessEvalsPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { hr, ops } from '../utils/harness-story-data';

/**
 * @module stories/harness-evals-page
 * @description Storybook stories for `HarnessEvalsPage` (`ngx-decaf-harness-evals-page`).
 * @summary Covers the suite list and detail panes from the shared `ops` and `hr` story presets,
 * the `Tabs` gallery with every `activeTab` value, the search filter (matching and empty results),
 * the no-selection, empty, loading and error states, every output wired with `fn()`, and the
 * closing `Dark mode` story.
 */

const TABS = ['overview', 'cases', 'runs', 'datasets', 'graders', 'settings'] as const;

const meta: Meta<HarnessEvalsPage> = {
  title: 'Components/Harness/Evals',
  component: HarnessEvalsPage,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      suites: { control: false },
      selected: { control: false },
      runs: { control: false },
      latest: { control: false },
      activeTab: { control: 'select', options: [...TABS] },
    },
    args: {
      ...ops.eval.evals,
      activeTab: 'overview',
      selectSuite: fn(),
      newRun: fn(),
      duplicateSuite: fn(),
      openRun: fn(),
      searchChange: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessEvalsPage>;

export const Default: Story = {};

export const HrScenario: Story = {
  name: 'HR scenario',
  args: { ...hr.eval.evals },
};

export const Tabs: Story = {
  name: 'Tabs',
  render: (args) => ({
    props: { ...args, tabs: [...TABS] },
    template: `
      <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
        @for (tab of tabs; track tab) {
          <div class="h-[520px] overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <ngx-decaf-harness-evals-page
              [suites]="suites"
              [selected]="selected"
              [runs]="runs"
              [latest]="latest"
              [loading]="loading"
              [error]="error"
              [activeTab]="tab"
            ></ngx-decaf-harness-evals-page>
          </div>
        }
      </div>
    `,
  }),
};

export const RunsTab: Story = {
  name: 'Runs tab',
  args: { activeTab: 'runs' },
};

export const Search: Story = {
  name: 'Search',
  play: async ({ canvasElement }) => {
    const search = canvasElement.querySelector('[data-testid="evals-search"]') as HTMLInputElement;
    await userEvent.type(search, 'digest');
    await waitFor(() => {
      expect(canvasElement.querySelector('[data-testid="evals-suite-suite-ops-digest"]')).not.toBeNull();
      expect(canvasElement.querySelector('[data-testid="evals-suite-suite-ops-triage"]')).toBeNull();
    });
  },
};

export const SearchEmpty: Story = {
  name: 'Search empty',
  play: async ({ canvasElement }) => {
    const search = canvasElement.querySelector('[data-testid="evals-search"]') as HTMLInputElement;
    await userEvent.type(search, 'sprint planning');
    await waitFor(() => {
      expect(canvasElement.querySelector('[data-testid="evals-empty"]')).not.toBeNull();
    });
  },
};

export const NoSelection: Story = {
  name: 'No selection',
  args: { selected: null },
};

export const Empty: Story = {
  name: 'Empty',
  args: { suites: [], selected: null, runs: [], latest: null },
};

export const Loading: Story = {
  name: 'Loading',
  args: { loading: true },
};

export const Error: Story = {
  name: 'Error',
  args: { error: 'Failed to load eval suites: the harness API timed out.' },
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
      `<ngx-decaf-harness-evals-page
        [suites]="suites"
        [selected]="selected"
        [runs]="runs"
        [latest]="latest"
        [loading]="loading"
        [error]="error"
        [activeTab]="activeTab"
      ></ngx-decaf-harness-evals-page>`,
      'Evals Theme Colors'
    ).template,
  }),
};
