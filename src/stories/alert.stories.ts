import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { DcfAlertComponent } from '../lib/components/alert/alert.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/alert
 * @description Storybook stories for DcfAlertComponent: the toast content as a persistent block in
 * the page flow (no overlay, no timer).
 * @summary Coverage: Default (args-driven), the full `color` gallery, the stacked layout, action
 * buttons, a non-closable alert, close/reopen through the two-way `visible` model with an
 * interaction test, the inherited `translatable` header/message contract (`Translatable content`),
 * and the closing `Dark mode` story (enters in dark, carries the toggle).
 */
const meta: Meta<DcfAlertComponent> = {
  title: 'For Angular/Alert',
  component: DcfAlertComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      visible: true,
      message: 'This is an alert message that stays in the page flow.',
      header: 'Notice',
      color: 'primary',
      layout: 'baseline',
      closable: true,
      borders: false,
      animated: true,
      closeEvent: fn(),
    },
    argTypes: {
      color: {
        control: 'select',
        options: [
          'primary',
          'secondary',
          'tertiary',
          'success',
          'warning',
          'danger',
          'info',
          'light',
          'medium',
          'dark',
        ],
        description: 'Color token for the badge, accents and live-region role',
      },
      layout: {
        control: 'inline-radio',
        options: ['baseline', 'stacked'],
        description: 'Content and action buttons layout',
      },
      closable: { control: 'boolean', description: 'Shows the close button' },
      borders: { control: 'boolean', description: 'Border takes the color' },
      animated: {
        control: 'boolean',
        description: 'Runs the enter/leave animations (close still emits closeEvent immediately)',
      },
    },
  }),
};
export default meta;

type Story = StoryObj<DcfAlertComponent>;

/** Default canvas: all content comes from inputs, so Controls drive it live. */
export const Default: Story = {};

/** Every color token side by side (danger and warning use role alert, the rest role status). */
export const Colors: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-3 p-4 max-w-xl mx-auto">
        <ngx-decaf-alert color="primary" header="Primary" message="Brand primary token"></ngx-decaf-alert>
        <ngx-decaf-alert color="secondary" header="Secondary" message="Secondary token"></ngx-decaf-alert>
        <ngx-decaf-alert color="tertiary" header="Tertiary" message="Tertiary token"></ngx-decaf-alert>
        <ngx-decaf-alert color="success" header="Success" message="Item has been saved successfully!"></ngx-decaf-alert>
        <ngx-decaf-alert color="warning" header="Warning" message="Your storage limit is nearing capacity."></ngx-decaf-alert>
        <ngx-decaf-alert color="danger" header="Danger" message="Could not connect to the remote server."></ngx-decaf-alert>
        <ngx-decaf-alert color="info" header="Info" message="A new version is available."></ngx-decaf-alert>
        <ngx-decaf-alert color="light" icon="info-circle" header="Light" message="Neutral light token"></ngx-decaf-alert>
        <ngx-decaf-alert color="medium" icon="info-circle" header="Medium" message="Neutral medium token"></ngx-decaf-alert>
        <ngx-decaf-alert color="dark" icon="info-circle" header="Dark" message="Neutral dark token"></ngx-decaf-alert>
        <ngx-decaf-alert header="Default" message="No color, neutral card"></ngx-decaf-alert>
      </div>
    `,
  }),
};

/** Color-matching border. */
export const Borders: Story = {
  args: { color: 'success', borders: true, header: 'Saved', message: 'The border takes the success color.' },
};

/** Stacked layout with action buttons on both sides. */
export const Stacked: Story = {
  args: {
    layout: 'stacked',
    color: 'warning',
    header: 'Unsaved changes',
    message: 'Leave this page and your changes are lost.',
    buttons: [
      { text: 'Review', side: 'start' },
      { text: 'Discard', color: 'danger' },
    ],
  },
};

/** Baseline layout with action buttons. */
export const WithButtons: Story = {
  name: 'With buttons',
  args: {
    color: 'info',
    header: 'Update available',
    message: 'Restart to apply the update.',
    buttons: [{ text: 'Restart', color: 'info' }, 'Later'],
  },
};

/** Message only, custom icon. */
export const CustomIcon: Story = {
  name: 'Custom icon',
  args: { header: undefined, icon: 'star', message: 'Message only with a custom icon.' },
};

/** A permanent block: no close button. */
export const NotClosable: Story = {
  name: 'Not closable',
  args: { closable: false, color: 'danger', header: 'Maintenance', message: 'This notice cannot be closed.' },
};

/** Long content wraps inside the block. */
export const LongContent: Story = {
  name: 'Long content',
  args: {
    color: 'info',
    header: 'A rather long header that keeps going to prove the block wraps correctly',
    message:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. '.repeat(
        3
      ),
  },
};

export const TranslatableContent: Story = {
  name: 'Translatable content',
  render: () => ({
    template: `
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ngx-decaf-alert color="info" header="menu.dashboard" message="menu.reports"></ngx-decaf-alert>
        <ngx-decaf-alert color="info" header="menu.dashboard" message="menu.reports" [translatable]="false"></ngx-decaf-alert>
      </div>
    `,
  }),
};

/**
 * Close and reopen: the close button hides the block through the leave fade (`visible` becomes
 * false, `closeEvent` fires immediately) and the host button sets `visible` back to true
 * (two-way binding, enter fade on the way back).
 */
export const CloseAndReopen: Story = {
  name: 'Close and reopen',
  render: () => ({
    props: { visible: true },
    template: `
      <div class="p-4 max-w-xl mx-auto space-y-3">
        <ngx-decaf-alert [(visible)]="visible" color="success" header="Saved" message="Close me, then reopen me."></ngx-decaf-alert>
        <button type="button" class="reopen px-3 py-1 rounded border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200" (click)="visible = true">Show alert</button>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvasElement.querySelector('.dcf-alert')).toBeTruthy();
    const closeButton = canvasElement.querySelector('.alert-close') as HTMLElement;
    await userEvent.click(closeButton.querySelector('button') ?? closeButton);
    await waitFor(() => expect(canvasElement.querySelector('.dcf-alert')).toBeNull());
    await userEvent.click(canvas.getByText('Show alert'));
    await waitFor(() => expect(canvasElement.querySelector('.dcf-alert')).toBeTruthy());
  },
};

/** Enters in dark mode (the decorator applies `dcf-palette-dark`) with the in-canvas toggle. */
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
  render: () => ({
    template: darkModeTemplate(
      `
      <div class="flex flex-col gap-3">
        <ngx-decaf-alert color="primary" header="Primary" message="Brand primary token"></ngx-decaf-alert>
        <ngx-decaf-alert color="success" header="Success" message="Item has been saved successfully!"></ngx-decaf-alert>
        <ngx-decaf-alert color="warning" header="Warning" message="Your storage limit is nearing capacity."></ngx-decaf-alert>
        <ngx-decaf-alert color="danger" [borders]="true" header="Error" message="Could not connect to the remote server."></ngx-decaf-alert>
        <ngx-decaf-alert layout="stacked" color="info" header="Stacked" message="Stacked layout with a button." [buttons]="['Details']"></ngx-decaf-alert>
        <ngx-decaf-alert header="Default" message="No color, neutral card"></ngx-decaf-alert>
      </div>
    `,
      'Alert Theme Colors'
    ).template,
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-alert [theme]="theme"></ngx-decaf-alert>`,
  }),
};
