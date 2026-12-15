import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { HarnessRewindConfirmComponent } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-rewind-confirm
 * @description Storybook stories for `HarnessRewindConfirmComponent` (`ngx-decaf-harness-rewind-confirm`).
 * @summary Covers the open dialog with its message preview, the closed state, a running turn, the
 * busy state, a server error, custom translation keys/fallbacks, the accept/dismiss outputs, and
 * the closing `Dark mode` story.
 */

const SAMPLE_MESSAGE = 'Please revert the last migration and retry with the safe defaults.';

const meta: Meta<HarnessRewindConfirmComponent> = {
  title: 'Components/Harness/Rewind Confirm',
  component: HarnessRewindConfirmComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      open: true,
      busy: false,
      running: false,
      error: null,
      messagePreview: SAMPLE_MESSAGE,
      titleKey: 'rewind.confirm.title',
      titleFallback: 'Retract this message?',
      bodyKey: 'rewind.confirm.body',
      bodyFallback: 'This forks the conversation before the message and archives the source.',
      confirmKey: 'rewind.confirm.confirm',
      confirmFallback: 'Retract and continue',
      cancelKey: 'rewind.confirm.cancel',
      cancelFallback: 'Cancel',
      accept: fn(),
      dismiss: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessRewindConfirmComponent>;

export const Default: Story = {};

export const Running: Story = {
  name: 'Running turn',
  args: { running: true },
};

export const Busy: Story = {
  name: 'Busy',
  args: { busy: true },
};

export const Error: Story = {
  name: 'Error',
  args: { error: 'The server could not archive the source session.' },
};

export const NoPreview: Story = {
  name: 'No preview',
  args: { messagePreview: '' },
};

export const Closed: Story = {
  name: 'Closed',
  args: { open: false },
};

export const CustomText: Story = {
  name: 'Custom text',
  args: {
    titleKey: 'custom.rewind.title',
    titleFallback: 'Discard this draft?',
    bodyKey: 'custom.rewind.body',
    bodyFallback: 'The draft will be removed from the transcript.',
    confirmKey: 'custom.rewind.confirm',
    confirmFallback: 'Discard',
    cancelKey: 'custom.rewind.cancel',
    cancelFallback: 'Keep editing',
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
      '<ngx-decaf-harness-rewind-confirm [open]="open" [running]="running" [messagePreview]="messagePreview"></ngx-decaf-harness-rewind-confirm>',
      'Rewind Confirm Theme Colors'
    ).template,
  }),
};
