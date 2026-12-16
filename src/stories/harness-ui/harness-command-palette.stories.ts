import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { HarnessCommandPaletteComponent } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { hr, ops } from '../utils/harness-story-data';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-command-palette
 * @description Storybook stories for `HarnessCommandPaletteComponent` (`ngx-decaf-harness-command-palette`).
 * @summary Covers the overlay open and closed states, category/keyword filtering, keyboard navigation
 * and selection, disabled commands, the empty result label, Escape dismissal, the `commandSelected`
 * and `dismissed` outputs, both scenario datasets, and the closing `Dark mode` story.
 */

const DISABLED_COMMANDS = ops.commandPalette.commands.filter((command) => command.disabled);

const meta: Meta<HarnessCommandPaletteComponent> = {
  title: 'Components/Harness/Command Palette',
  component: HarnessCommandPaletteComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      commands: { control: false },
      open: { control: 'boolean' },
    },
    args: {
      ...ops.commandPalette,
      open: true,
      openChange: fn(),
      commandSelected: fn(),
      dismissed: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessCommandPaletteComponent>;

export const Default: Story = {};

export const Closed: Story = {
  name: 'Closed',
  args: { open: false },
};

export const Hr: Story = {
  name: 'HR scenario',
  args: { ...hr.commandPalette, open: true },
};

export const Empty: Story = {
  name: 'Empty',
  args: { commands: [], open: true },
};

export const Disabled: Story = {
  name: 'Disabled command',
  args: { commands: DISABLED_COMMANDS, open: true },
};

export const Filter: Story = {
  name: 'Filter',
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="command-palette-input"]')).not.toBeNull()
    );
    const input = canvasElement.querySelector('[data-testid="command-palette-input"]') as HTMLInputElement;
    await userEvent.type(input, 'chat');
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('[data-testid="command-palette-option"]')).toHaveLength(1)
    );
    expect(
      canvasElement.querySelector('[data-testid="command-palette-option-label"]')?.textContent?.trim()
    ).toBe('New Ops session');
  },
};

export const Keyboard: Story = {
  name: 'Keyboard navigation',
  play: async ({ canvasElement, args }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="command-palette-input"]')).not.toBeNull()
    );
    const input = canvasElement.querySelector('[data-testid="command-palette-input"]') as HTMLInputElement;
    await waitFor(() => expect(document.activeElement).toBe(input));
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(args.commandSelected).toHaveBeenCalled());
  },
};

export const Dismiss: Story = {
  name: 'Dismiss',
  play: async ({ canvasElement, args }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="command-palette-input"]')).not.toBeNull()
    );
    const input = canvasElement.querySelector('[data-testid="command-palette-input"]') as HTMLInputElement;
    await waitFor(() => expect(document.activeElement).toBe(input));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(args.dismissed).toHaveBeenCalled());
  },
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
      '<ngx-decaf-harness-command-palette [open]="open" [commands]="commands" [label]="label" [placeholder]="placeholder" [emptyLabel]="emptyLabel"></ngx-decaf-harness-command-palette>',
      'Command Palette Theme Colors'
    ).template,
  }),
};
