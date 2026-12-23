import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { TerminalApprovalComponent } from '@decaf-ts/for-angular/terminal';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/terminal/terminal-approval
 * @description Storybook stories for `TerminalApprovalComponent` (`ngx-decaf-terminal-approval`).
 * @summary Covers the approval card with a shell command and arguments (`Default`, driven by the
 * `fn()` spies for `decideEvent` and `cancelEvent`), the tool-only payload without arguments
 * (`NoArguments`), the "Allow and switch to" row with its choices dropdown (`OperationChoices`), the card without the "Always allow" row (`WithoutAlways`), the disabled state, a large arguments block (`LongContent`) and the closing
 * `Dark mode` story — it enters in dark and carries the in-canvas theme toggle.
 */
const decideEvent = fn();
const cancelEvent = fn();

const PAYLOAD = {
  toolName: 'shell.exec',
  toolDescription: 'Run a shell command in the workspace',
  arguments: { command: 'npm run test:fast', timeout: 600 },
  reason: 'Command execution requires explicit approval',
};

const LONG_ARGUMENTS = {
  command: 'npm run test:fast -- --include="**/terminal-*.spec.ts"',
  timeout: 600000,
  cwd: '/workspace/for-angular',
  env: {
    NODE_ENV: 'test',
    CI: 'true',
    LOG_LEVEL: 'debug',
    SOURCE_MAP: 'inline',
  },
  files: [
    'src/terminal/components/terminal-approval/terminal-approval.component.ts',
    'src/terminal/components/terminal-question/terminal-question.component.ts',
  ],
};

const meta: Meta<TerminalApprovalComponent> = {
  title: 'Libraries/Terminal/Approval',
  component: TerminalApprovalComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      payload: { control: 'object' },
      reason: { control: 'text' },
      disabled: { control: 'boolean' },
    },
    args: {
      payload: PAYLOAD,
      reason: null,
      disabled: false,
      decideEvent,
      cancelEvent,
    },
  }),
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-terminal-approval [payload]="payload" [reason]="reason" [disabled]="disabled" (decideEvent)="decideEvent($event)" (cancelEvent)="cancelEvent()"></ngx-decaf-terminal-approval>',
      'Terminal approval'
    ),
    props: { ...args },
  }),
};
export default meta;
type Story = StoryObj<TerminalApprovalComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole('radio')[0]);
    await userEvent.click(canvas.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(decideEvent).toHaveBeenCalledWith({ approved: true }));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(cancelEvent).toHaveBeenCalled());
  },
};

export const OperationChoices: Story = {
  name: 'Operation choices',
  args: {
    payload: {
      ...PAYLOAD,
      defaultChoice: 'plan',
      choices: [
        { value: 'auto', label: 'Auto edit', icon: 'edit', tone: 'primary' },
        { value: 'plan', label: 'Plan mode', icon: 'list' },
        { value: 'bypass', label: 'Bypass permissions', icon: 'alert-triangle', tone: 'warning' },
        { value: 'lock', label: 'Read only', icon: 'lock', tone: 'danger' },
      ],
    },
  },
};

export const WithoutAlways: Story = {
  name: 'Without always allow',
  args: { payload: { ...PAYLOAD, disableAlways: true } },
};

export const NoArguments: Story = {
  name: 'No arguments',
  args: { payload: { toolName: 'shell.exec' } },
};

export const Disabled: Story = {
  name: 'Disabled',
  args: { disabled: true },
};

export const LongContent: Story = {
  name: 'Long content',
  args: { payload: { ...PAYLOAD, arguments: LONG_ARGUMENTS } },
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-terminal-approval [payload]="payload" [reason]="reason" [disabled]="disabled"></ngx-decaf-terminal-approval>',
      'Terminal approval'
    ),
    props: { ...args },
  }),
};
