import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessPromptEvalPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { hr, ops } from '../utils/harness-story-data';

/**
 * @module stories/harness-prompt-eval-page
 * @description Storybook stories for `HarnessPromptEvalPage` (`ngx-decaf-harness-prompt-eval-page`).
 * @summary Covers the prompt playground from the shared `ops` and `hr` story presets: editable
 * variants, the model selector chips, dataset and grader labels, the variant comparison results
 * and the fixed/regressed case detail. Also covers the `running`, `error`, without-case-detail
 * and empty-results states, every output wired with `fn()`, and the closing `Dark mode` story.
 */

const meta: Meta<HarnessPromptEvalPage> = {
  title: 'Components/Harness/Prompt Eval',
  component: HarnessPromptEvalPage,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      variants: { control: false },
      results: { control: false },
      caseDetail: { control: false },
      modelIds: { control: false },
    },
    args: {
      ...ops.eval.promptEval,
      runComparison: fn(),
      addVariant: fn(),
      promote: fn(),
      saveAsSuite: fn(),
      variantChange: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessPromptEvalPage>;

export const Default: Story = {};

export const HrScenario: Story = {
  name: 'HR scenario',
  args: { ...hr.eval.promptEval },
};

export const Running: Story = {
  name: 'Running',
  args: { running: true },
};

export const Error: Story = {
  name: 'Error',
  args: { error: 'Comparison failed: the provider timed out after 30 s.' },
};

export const WithoutCaseDetail: Story = {
  name: 'Without case detail',
  args: { caseDetail: null },
};

export const EmptyResults: Story = {
  name: 'Empty results',
  args: { results: [], caseDetail: null },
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
      `<ngx-decaf-harness-prompt-eval-page
        [title]="title"
        [basePrompt]="basePrompt"
        [variants]="variants"
        [modelIds]="modelIds"
        [selectedModels]="selectedModels"
        [datasetLabel]="datasetLabel"
        [gradersLabel]="gradersLabel"
        [entryLabel]="entryLabel"
        [results]="results"
        [caseDetail]="caseDetail"
        [running]="running"
        [error]="error"
      ></ngx-decaf-harness-prompt-eval-page>`,
      'Prompt Eval Theme Colors'
    ).template,
  }),
};
