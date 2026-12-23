/**
 * @module stories/terminal/terminal
 * @description Storybook stories for `TerminalSurfaceComponent` (`ngx-decaf-terminal-surface`).
 * @summary Covers the three terminal components through the real surface: a single-select option
 * question (`Question`), a multi-select question plus a secret free-text answer (`MultiAndSecret`),
 * the approval card with a shell command and arguments (`Approval`), two queued interactions with
 * the first one selected (`QueueSelection`), the empty rail state (`Empty`), the `Default` story
 * with its rail-selection `play` and the `fn()` spies for `selectEvent`, `answerEvent` and `cancelEvent`, and the
 * closing `Dark mode` story — it enters in dark and carries the in-canvas theme toggle.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { TerminalSurfaceComponent, type TerminalInteractionSnapshot } from '@decaf-ts/for-angular/terminal';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const selectEvent = fn();
const answerEvent = fn();
const cancelEvent = fn();

function interaction(
  overrides: Partial<TerminalInteractionSnapshot> & Pick<TerminalInteractionSnapshot, 'kind' | 'payload'>
): TerminalInteractionSnapshot {
  return {
    id: 'i-1',
    sessionId: 'story',
    status: 'pending',
    createdAt: 1765300000000,
    updatedAt: 1765300000000,
    ...overrides,
  };
}

const OPTION_QUESTION: TerminalInteractionSnapshot = interaction({
  kind: 'question',
  payload: {
    questions: [
      {
        header: 'Deploy target',
        question: 'Where should the build be deployed?',
        options: [
          { label: 'Staging', description: 'Ephemeral environment, reset nightly' },
          { label: 'Production', description: 'Customer-facing cluster' },
        ],
      },
    ],
  },
});

const MULTI_SECRET_QUESTION: TerminalInteractionSnapshot = interaction({
  id: 'i-2',
  kind: 'question',
  payload: {
    questions: [
      {
        header: 'Test suites',
        question: 'Which suites should run before the merge?',
        multiSelect: true,
        options: [{ label: 'Unit' }, { label: 'Integration' }, { label: 'End to end' }],
      },
      {
        header: 'Credentials',
        question: 'Deploy token for the target cluster',
        secret: true,
      },
    ],
  },
});

const APPROVAL: TerminalInteractionSnapshot = interaction({
  id: 'i-3',
  kind: 'approval',
  payload: {
    toolName: 'shell.exec',
    toolDescription: 'Run a shell command in the workspace',
    arguments: { command: "npm run test:all -- --include='**/kanban/**'", timeout: 600 },
    reason: 'Command execution requires explicit approval',
  },
});

const meta: Meta<TerminalSurfaceComponent> = {
  title: 'Libraries/Terminal/Surface',
  component: TerminalSurfaceComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      interactions: { control: 'object' },
      activeId: { control: 'text' },
      title: { control: 'text' },
      disabled: { control: 'boolean' },
    },
    args: {
      interactions: [OPTION_QUESTION],
      title: '',
      disabled: false,
      activeId: null,
      selectEvent,
      answerEvent,
      cancelEvent,
    },
  }),
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-terminal-surface [interactions]="interactions" [activeId]="activeId" [title]="title" [disabled]="disabled" (selectEvent)="selectEvent($event)" (answerEvent)="answerEvent($event)" (cancelEvent)="cancelEvent($event)"></ngx-decaf-terminal-surface>',
      'Terminal surface'
    ),
    props: { ...args },
  }),
};
export default meta;
type Story = StoryObj<TerminalSurfaceComponent>;

/** The surface driven by Controls, with the rail selection wired through the `select` spy. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const item = canvasElement.querySelector('[data-terminal-surface-item] button') as HTMLButtonElement | null;
    expect(item).not.toBeNull();
    await userEvent.click(item as HTMLButtonElement);
    await waitFor(() => expect(selectEvent).toHaveBeenCalledWith('i-1'));
  },
};

/** One pending single-select question with descriptions. */
export const Question: Story = {
  args: { interactions: [OPTION_QUESTION] },
};

/** A multi-select question plus a secret free-text answer. */
export const MultiAndSecret: Story = {
  name: 'Multi-select and secret',
  args: { interactions: [MULTI_SECRET_QUESTION] },
};

/** A pending approval card with the command and remaining arguments. */
export const Approval: Story = {
  args: { interactions: [APPROVAL] },
};

/** Two pending interactions with the first one selected. */
export const QueueSelection: Story = {
  name: 'Queue selection',
  args: { interactions: [OPTION_QUESTION, APPROVAL], activeId: 'i-1' },
};

/** No pending interactions: the empty rail state. */
export const Empty: Story = {
  args: { interactions: [] },
};

/** The surface in dark palette, with the in-canvas theme toggle. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-terminal-surface [interactions]="interactions" [activeId]="activeId" [disabled]="disabled" />',
      'Terminal surface'
    ),
    props: { ...args, interactions: [APPROVAL] },
  }),
};
