import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessEvalRunPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { hr, ops } from '../utils/harness-story-data';

/**
 * @module stories/harness-eval-run-page
 * @description Storybook stories for `HarnessEvalRunPage` (`ngx-decaf-harness-eval-run-page`).
 * @summary Covers the case list and per-case trace from the shared `ops` and `hr` story presets,
 * the selected passing and failing cases, the in-progress run state, the empty-results, loading
 * and error states, every output wired with `fn()`, and the closing `Dark mode` story.
 */

const meta: Meta<HarnessEvalRunPage> = {
  title: 'Components/Harness/Eval Run',
  component: HarnessEvalRunPage,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      suite: { control: false },
      run: { control: false },
      results: { control: false },
    },
    args: {
      ...ops.eval.evalRun,
      activeId: 'ops-case-1',
      selectCase: fn(),
      stop: fn(),
      rerunFailed: fn(),
      openResults: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessEvalRunPage>;

export const Default: Story = {};

export const HrScenario: Story = {
  name: 'HR scenario',
  args: { ...hr.eval.evalRun, activeId: 'hr-case-2' },
};

export const FailingCase: Story = {
  name: 'Failing case',
  args: { activeId: 'ops-case-2' },
};

export const RunningRun: Story = {
  name: 'Running run',
  args: { run: ops.eval.evals.runs[2], results: [], activeId: null },
};

export const EmptyResults: Story = {
  name: 'Empty results',
  args: { results: [], activeId: null },
};

export const Loading: Story = {
  name: 'Loading',
  args: { loading: true },
};

export const Error: Story = {
  name: 'Error',
  args: { error: 'Failed to stream eval results: connection reset by the server.' },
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
      `<ngx-decaf-harness-eval-run-page
        [suite]="suite"
        [run]="run"
        [results]="results"
        [activeId]="activeId"
        [loading]="loading"
        [error]="error"
      ></ngx-decaf-harness-eval-run-page>`,
      'Eval Run Theme Colors'
    ).template,
  }),
};
