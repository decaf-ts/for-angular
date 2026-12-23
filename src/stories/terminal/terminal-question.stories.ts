import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { TerminalQuestionComponent } from '@decaf-ts/for-angular/terminal';
import type { TerminalQuestionItem } from '@decaf-ts/for-angular/terminal';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/terminal/terminal-question
 * @description Storybook stories for `TerminalQuestionComponent` (`ngx-decaf-terminal-question`).
 * @summary Covers a single-select question with option descriptions (`Default`, driven by the
 * `fn()` spies for `answeredEvent` and `cancelEvent`), a multi-select question (`MultiSelect`), a free-text
 * answer (`FreeText`), a secret answer (`Secret`), the disabled state and the closing `Dark mode`
 * story — it enters in dark and carries the in-canvas theme toggle.
 */
const answeredEvent = fn();
const cancelEvent = fn();

const QUESTIONS: TerminalQuestionItem[] = [
  {
    header: 'Deploy target',
    question: 'Where should the build be deployed?',
    options: [
      { label: 'Staging', description: 'Ephemeral environment, reset nightly' },
      { label: 'Production', description: 'Customer-facing cluster' },
    ],
  },
];

const meta: Meta<TerminalQuestionComponent> = {
  title: 'Libraries/Terminal/Question',
  component: TerminalQuestionComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      questions: { control: 'object' },
      disabled: { control: 'boolean' },
    },
    args: {
      questions: QUESTIONS,
      disabled: false,
      answeredEvent,
      cancelEvent,
    },
  }),
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-terminal-question [questions]="questions" [disabled]="disabled" (answeredEvent)="answeredEvent($event)" (cancelEvent)="cancelEvent()"></ngx-decaf-terminal-question>',
      'Terminal question'
    ),
    props: { ...args },
  }),
};
export default meta;
type Story = StoryObj<TerminalQuestionComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Staging/ }));
    await userEvent.click(canvas.getByRole('button', { name: /^Submit/ }));
    await waitFor(() => expect(answeredEvent).toHaveBeenCalledWith({ answers: [{ selected: ['Staging'] }] }));
  },
};

export const MultiSelect: Story = {
  name: 'Multi select',
  args: {
    questions: [
      {
        header: 'Test suites',
        question: 'Which suites should run before the merge?',
        multiSelect: true,
        options: [{ label: 'Unit' }, { label: 'Integration' }, { label: 'End to end' }],
      },
    ],
  },
};

export const FreeText: Story = {
  name: 'Free text',
  args: {
    questions: [{ header: 'Release notes', question: 'What changed in this release?' }],
  },
};

export const Secret: Story = {
  name: 'Secret',
  args: {
    questions: [{ header: 'Credentials', question: 'Deploy token for the target cluster', secret: true }],
  },
};

export const Disabled: Story = {
  name: 'Disabled',
  args: { disabled: true },
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-terminal-question [questions]="questions" [disabled]="disabled"></ngx-decaf-terminal-question>',
      'Terminal question'
    ),
    props: { ...args },
  }),
};
