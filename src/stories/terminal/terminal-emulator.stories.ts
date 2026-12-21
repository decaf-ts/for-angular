/**
 * @module stories/terminal/terminal-emulator
 * @description Storybook stories for `TerminalEmulatorComponent` (`ngx-decaf-terminal-emulator`).
 * @summary Covers the real component driven by Controls (`Default`, with a `play` that waits for
 * the lazy xterm chunk, checks the accessible name and types into the terminal to emit
 * `dataEvent`), the read-only state (`ReadOnly`), the limits and typography inputs
 * (`CustomLimits`), the streamed output and snapshot restore methods (`StreamedOutput`), and the
 * closing `Dark mode` story — it enters in dark and carries the in-canvas theme toggle. Both
 * outputs (`dataEvent`, `resizeEvent`) are wired with `fn()` spies. The emulator needs the optional
 * peer packages `@xterm/xterm` and `@xterm/addon-fit`; without them the unavailable status renders,
 * which is also a covered state.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { TerminalEmulatorComponent } from '@decaf-ts/for-angular/terminal';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const dataEvent = fn();
const resizeEvent = fn();

const meta: Meta<TerminalEmulatorComponent> = {
  title: 'Libraries/Terminal/Emulator',
  component: TerminalEmulatorComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      writable: true,
      scrollback: 1000,
      maxCols: undefined,
      maxRows: undefined,
      ariaLabel: '',
      fontFamily: '',
      fontSize: undefined,
      className: '',
      enableDarkMode: true,
      dataEvent,
      resizeEvent,
    },
    argTypes: {
      writable: { control: 'boolean', description: 'Allow typing; false disables stdin and skips focus' },
      scrollback: { control: 'number', description: 'xterm scrollback lines (clamped to zero)' },
      maxCols: { control: 'number', description: 'Optional fitted grid column clamp' },
      maxRows: { control: 'number', description: 'Optional fitted grid row clamp' },
      ariaLabel: { control: 'text', description: 'Accessible name; empty uses the translated fallback' },
      fontFamily: { control: 'text', description: 'Explicit font family; empty uses the screen node font' },
      fontSize: { control: 'number', description: 'Explicit font size in px; undefined uses the screen node size' },
      enableDarkMode: { control: 'boolean', description: 'Follow the media service dark palette' },
    },
  }),
};
export default meta;
type Story = StoryObj<TerminalEmulatorComponent>;

/** The emulator driven by Controls; the lazy xterm chunk opens, the textarea is named and typing emits `dataEvent`. */
export const Default: Story = {
  render: (args) => ({
    template:
      '<div class="h-72 w-full"><ngx-decaf-terminal-emulator [writable]="writable" [scrollback]="scrollback" [maxCols]="maxCols" [maxRows]="maxRows" [ariaLabel]="ariaLabel" [fontFamily]="fontFamily" [fontSize]="fontSize" (dataEvent)="dataEvent($event)" (resizeEvent)="resizeEvent($event)"></ngx-decaf-terminal-emulator></div>',
    props: args,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.xterm')).not.toBeNull(), { timeout: 10000 });
    const textarea = canvasElement.querySelector('.xterm-helper-textarea') as HTMLTextAreaElement | null;
    expect(textarea?.getAttribute('aria-label')).toBe('Terminal');
    await userEvent.click(textarea as HTMLTextAreaElement);
    await userEvent.keyboard('hello');
    await waitFor(() => expect(dataEvent).toHaveBeenCalled());
  },
};

/** Read-only terminal: stdin disabled and the component does not take focus. */
export const ReadOnly: Story = {
  name: 'Read only',
  args: { writable: false },
  render: (args) => ({
    template:
      '<div class="h-72 w-full"><ngx-decaf-terminal-emulator [writable]="writable" [ariaLabel]="ariaLabel" (dataEvent)="dataEvent($event)" (resizeEvent)="resizeEvent($event)"></ngx-decaf-terminal-emulator></div>',
    props: args,
  }),
};

/** Explicit limits, scrollback, accessible name and typography. */
export const CustomLimits: Story = {
  name: 'Custom limits and typography',
  args: {
    scrollback: 200,
    maxCols: 80,
    maxRows: 20,
    ariaLabel: 'Build shell',
    fontFamily: 'ui-monospace',
    fontSize: 15,
  },
  render: (args) => ({
    template:
      '<div class="h-72 w-full"><ngx-decaf-terminal-emulator [writable]="writable" [scrollback]="scrollback" [maxCols]="maxCols" [maxRows]="maxRows" [ariaLabel]="ariaLabel" [fontFamily]="fontFamily" [fontSize]="fontSize" (dataEvent)="dataEvent($event)" (resizeEvent)="resizeEvent($event)"></ngx-decaf-terminal-emulator></div>',
    props: args,
  }),
};

/** Streamed output and snapshot restore through the public `write()` and `reset(snapshot)` methods. */
export const StreamedOutput: Story = {
  name: 'Streamed output',
  args: { ariaLabel: 'Build shell' },
  render: (args) => ({
    template: `
      <div class="flex w-full flex-col gap-2">
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="h-(--dcf-control-height) cursor-pointer rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.05]"
            (click)="terminal.write(output)"
          >
            Write output
          </button>
          <button
            type="button"
            class="h-(--dcf-control-height) cursor-pointer rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.05]"
            (click)="terminal.reset(snapshot)"
          >
            Restore snapshot
          </button>
        </div>
        <div class="h-72 w-full">
          <ngx-decaf-terminal-emulator
            #terminal
            [writable]="writable"
            [scrollback]="scrollback"
            [ariaLabel]="ariaLabel"
            (dataEvent)="dataEvent($event)"
            (resizeEvent)="resizeEvent($event)"
          ></ngx-decaf-terminal-emulator>
        </div>
        <button
          type="button"
          class="h-(--dcf-control-height) w-fit cursor-pointer rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.05]"
        >
          Following control
        </button>
      </div>
    `,
    props: {
      ...args,
      output: '$ npm run test:fast\r\n12 passed\r\n',
      snapshot: { screen: 'restored screen\r\n', cols: 80, rows: 24 },
    },
  }),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.xterm')).not.toBeNull(), { timeout: 10000 });
    const write = Array.from(canvasElement.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Write output'
    ) as HTMLButtonElement;
    await userEvent.click(write);
    await waitFor(() => expect(canvasElement.querySelector('.xterm-rows')?.textContent).toContain('npm run test:fast'));
  },
};

/** The emulator in dark palette, with the in-canvas theme toggle. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(
      '<div class="h-72 w-full"><ngx-decaf-terminal-emulator [writable]="writable" [scrollback]="scrollback" [ariaLabel]="ariaLabel" (dataEvent)="dataEvent($event)" (resizeEvent)="resizeEvent($event)"></ngx-decaf-terminal-emulator></div>',
      'Terminal emulator',
      { frame: false }
    ),
    props: { ...args, ariaLabel: 'Build shell' },
  }),
};
