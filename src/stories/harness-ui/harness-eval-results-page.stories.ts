import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessEvalResultsPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { hr, ops } from '../utils/harness-story-data';

/**
 * @module stories/harness-eval-results-page
 * @description Storybook stories for `HarnessEvalResultsPage` (`ngx-decaf-harness-eval-results-page`).
 * @summary Covers the headline tiles, comparison table, trend, distribution and failing-cases
 * table from the shared `ops` and `hr` story presets, the failed run, no-failures and
 * without-comparison states, the loading and error states, the export/promote/open-case outputs
 * wired with `fn()`, and the closing `Dark mode` story.
 */

const meta: Meta<HarnessEvalResultsPage> = {
  title: 'Components/Harness/Eval Results',
  component: HarnessEvalResultsPage,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      suite: { control: false },
      run: { control: false },
      runs: { control: false },
      results: { control: false },
      comparison: { control: false },
    },
    args: {
      ...ops.eval.evalResults,
      exportReport: fn(),
      promote: fn(),
      openCase: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessEvalResultsPage>;

export const Default: Story = {};

export const HrScenario: Story = {
  name: 'HR scenario',
  args: { ...hr.eval.evalResults },
};

export const FailedRun: Story = {
  name: 'Failed run',
  args: {
    run: ops.eval.evals.runs[1],
    results: ops.eval.evalResults.results.filter((result) => !result.passed),
  },
};

export const NoFailures: Story = {
  name: 'No failures',
  args: { results: ops.eval.evalResults.results.filter((result) => result.passed) },
};

export const WithoutComparison: Story = {
  name: 'Without comparison',
  args: { comparison: [] },
};

export const Loading: Story = {
  name: 'Loading',
  args: { loading: true },
};

export const Error: Story = {
  name: 'Error',
  args: { error: 'Failed to load the eval results: the harness API returned 503.' },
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
      `<ngx-decaf-harness-eval-results-page
        [suite]="suite"
        [run]="run"
        [runs]="runs"
        [results]="results"
        [comparison]="comparison"
        [loading]="loading"
        [error]="error"
      ></ngx-decaf-harness-eval-results-page>`,
      'Eval Results Theme Colors'
    ).template,
  }),
};
