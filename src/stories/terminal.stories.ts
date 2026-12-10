/**
 * @module for-angular/stories/terminal
 * @summary Storybook stories for the terminal interaction surface.
 * @description Covers the three terminal components through the real
 * {@link TerminalSurfaceComponent}: option questions, multi-select and secret
 * free-text questions, the approval card with a shell command and arguments,
 * and the empty state. The components are presentation-only; answers emit
 * through the surface outputs without any service dependency.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  TerminalSurfaceComponent,
  type TerminalInteractionSnapshot,
} from '@decaf-ts/for-angular/terminal';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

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
        options: [
          { label: 'Unit' },
          { label: 'Integration' },
          { label: 'End to end' },
        ],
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
  kind: 'approval',
  payload: {
    toolName: 'shell.exec',
    toolDescription: 'Run a shell command in the workspace',
    arguments: { command: 'npm run test:all -- --include=\'**/kanban/**\'', timeout: 600 },
    reason: 'Command execution requires explicit approval',
  },
});

const meta: Meta<TerminalSurfaceComponent> = {
  title: 'Components/Terminal/Surface',
  component: TerminalSurfaceComponent,
  ...getStoryMeta([], [], {
    args: {
      title: '',
      disabled: false,
      activeId: null,
    },
  }),
};
export default meta;
type Story = StoryObj<TerminalSurfaceComponent>;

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

/** Two pending interactions with the second one selected. */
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
  decorators: [
    (story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return story();
    },
  ],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-terminal-surface [interactions]="interactions" [activeId]="activeId" [disabled]="disabled" />',
      'Terminal surface'
    ),
    props: { ...args, interactions: [APPROVAL] },
  }),
};
