import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfToastComponent } from '../lib/components/toast/toast.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/toast
 * @description Storybook stories for DcfToastComponent in the standard meta pattern (real
 * component as the meta target, helper-owned shell).
 * @summary The toast presents inline (`isOpen` model drives the panel inside the canvas shell),
 * so the stories keep the original open-inline rendering contract. Coverage: the full `color`
 * token gallery plus one story per color value, action-button pairs (undo/dismiss, retry/cancel),
 * the color-matching `border` treatment, the `stacked` layout across colors, the message-only
 * edge case, the custom `icon` override, the `translucent` treatment, the three `position`
 * anchors, the `duration` auto-dismiss behavior and the closing `Dark mode` story — it enters in
 * dark (a story decorator forces `dcf-palette-dark` on mount) and carries the in-canvas toggle
 * button. The four overlay lifecycle outputs are wired with `fn()` for the Actions panel. The
 * component exposes no swipe surface, so no swipe story exists.
 */
const meta: Meta<DcfToastComponent> = {
  title: 'For Angular/Toast',
  component: DcfToastComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      isOpen: true,
      message: 'This is a toast notification message.',
      header: 'Notification',
      color: 'primary',
      duration: 0,
      position: 'bottom',
      animated: true,
      layout: 'baseline',
      translucent: false,
      willPresentEvent: fn(),
      presentEvent: fn(),
      willDismissEvent: fn(),
      didDismissEvent: fn(),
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
        description: 'Color theme token for the toast badge and accents',
      },
      position: {
        control: 'inline-radio',
        options: ['top', 'middle', 'bottom'],
        description: 'Screen anchor position',
      },
      layout: {
        control: 'inline-radio',
        options: ['baseline', 'stacked'],
        description: 'Content and action buttons layout',
      },
      duration: {
        control: 'number',
        description: 'Auto-dismiss duration in ms (0 = indefinite)',
      },
      translucent: {
        control: 'boolean',
        description: 'Backdrop blur effect',
      },
      animated: {
        control: 'boolean',
        description: 'Enable presentation / dismiss animation',
      },
    },
  }),
};
export default meta;

type Story = StoryObj<DcfToastComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * Visual Gallery showing ALL color variant tokens side-by-side.
 */
export const AllColorVariants: Story = {
  args: {
    animated: false,
    translucent: true,
  },

  render: () => ({
    template: `
      <div class="dcf-toast-inline flex flex-col gap-3 p-4 max-w-md mx-auto">
        <h3 class="text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide mb-1">Color Variant Tokens</h3>
        <ngx-decaf-toast [isOpen]="true" color="primary" header="Primary" message="Brand primary token (--color-primary)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="secondary" header="Secondary" message="Secondary token (--color-secondary)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="tertiary" header="Tertiary" message="Tertiary token (--color-tertiary)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="success" header="Success" message="Success state (--color-success)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="warning" header="Warning" message="Warning state (--color-warning)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="danger" header="Danger" message="Danger / Error state (--color-danger)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="info" header="Info" message="Informational notice (--color-info)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="light" header="Light" message="Neutral light token (--color-light)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="medium" header="Medium" message="Neutral medium token (--color-medium)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="dark" header="Dark" message="Neutral dark token (--color-dark)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" header="Default (No Color)" message="Neutral Flowbite card with default icon"></ngx-decaf-toast>
      </div>
    `,
  }),
};

export const Primary: Story = {
  args: {
    color: 'primary',
    header: 'Primary Variant',
    message: 'Using project primary brand token.',
  },
};

export const Secondary: Story = {
  args: {
    color: 'secondary',
    header: 'Secondary Variant',
    message: 'Using project secondary color token.',
  },
};

export const Tertiary: Story = {
  args: {
    color: 'tertiary',
    header: 'Tertiary Variant',
    message: 'Using project tertiary color token.',
  },
};

export const Success: Story = {
  args: {
    color: 'success',
    header: 'Success',
    message: 'Item has been saved successfully!',
  },
};

export const Warning: Story = {
  args: {
    color: 'warning',
    header: 'Warning',
    message: 'Your storage limit is nearing capacity.',
  },
};

export const Danger: Story = {
  args: {
    color: 'danger',
    header: 'Error Occurred',
    message: 'Could not connect to the remote server.',
  },
};

export const Info: Story = {
  args: {
    color: 'info',
    header: 'Information',
    message: 'A new version of the app is available.',
  },
};

export const Light: Story = {
  args: {
    color: 'light',
    header: 'Light Variant',
    message: 'Clean light neutral appearance.',
  },
};

export const Medium: Story = {
  args: {
    color: 'medium',
    header: 'Medium Variant',
    message: 'Subtle medium-contrast neutral styling.',
  },
};

export const Dark: Story = {
  args: {
    color: 'dark',
    header: 'Dark Variant',
    message: 'High-contrast dark badge styling.',
  },
};

export const DefaultCard: Story = {
  args: {
    color: '',
    header: 'Default Card',
    message: 'Standard neutral card without a specific status color.',
  },
};

export const WithActionButtons: Story = {
  args: {
    color: 'primary',
    header: 'Message Archived',
    message: 'Conversation has been moved to archive.',
    buttons: [
      {
        text: 'Undo',
        role: 'confirm',
      },
      {
        text: 'Dismiss',
        role: 'cancel',
      },
    ],
  },
};

export const DangerWithRetryButton: Story = {
  args: {
    color: 'danger',
    header: 'Upload Failed',
    message: 'Failed to upload attachment.',
    buttons: [
      {
        text: 'Retry',
        role: 'retry',
      },
      {
        text: 'Cancel',
        role: 'cancel',
      },
    ],
  },
};

export const BorderColors: Story = {
  args: {
    animated: false,
    translucent: true,
  },
  render: () => ({
    template: `
      <div class="dcf-toast-inline flex flex-col gap-3 p-4 max-w-md mx-auto">
        <h3 class="text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide mb-1">Border Matches Icon Color</h3>
        <ngx-decaf-toast [isOpen]="true" color="primary" header="Primary Border" message="border input set to true — border takes the icon color." [borders]="true"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="success" header="Success Border" message="border input set to true — border takes the icon color." [borders]="true"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="warning" header="Warning Border" message="border input set to true — border takes the icon color." [borders]="true"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="danger" header="Danger Border" message="border input set to true — border takes the icon color." [borders]="true"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="info" header="Info Border" message="border input set to true — border takes the icon color." [borders]="true"></ngx-decaf-toast>
      </div>
    `,
  }),
};

export const StackedLayout: Story = {
  args: {
    isOpen: true,
    color: 'warning',
    layout: 'stacked',
    header: 'Update Available',
    message: 'A system update requires a restart to apply the latest security patches.',
    buttons: [
      {
        text: 'Restart Now',
        role: 'confirm',
      },
      {
        text: 'Later',
        role: 'cancel',
      },
    ],
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="dcf-toast-inline flex flex-col gap-3 p-4 max-w-md mx-auto">
        <h3 class="text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide mb-1">Stacked Layout — Color Variants</h3>
        <ngx-decaf-toast [isOpen]="true" layout="stacked" color="warning" header="Update Available" message="A system update requires a restart to apply the latest security patches." [buttons]="[{ text: 'Restart Now', role: 'confirm' }, { text: 'Later', role: 'cancel' }]"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" layout="stacked" color="danger" header="Payment Failed" message="We could not charge your card. Update your payment method to keep the workspace active." [buttons]="[{ text: 'Update Payment', role: 'confirm' }, { text: 'Dismiss', role: 'cancel' }]"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" layout="stacked" color="success" header="Backup Completed" message="All workspace files were backed up successfully."></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" layout="stacked" color="primary" header="New Version" message="Version 2.4 is available with improved rendering performance."></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" layout="stacked" color="info" header="Scheduled Maintenance" message="The platform will be under maintenance on Sunday from 02:00 to 04:00 UTC."></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" layout="stacked" color="dark" header="Dark Neutral" message="A stacked toast using the dark neutral palette."></ngx-decaf-toast>
      </div>
    `,
  }),
};

export const MessageOnly: Story = {
  args: {
    color: 'success',
    header: undefined,
    message: 'Changes saved in real-time.',
  },
};

export const CustomIcon: Story = {
  args: {
    color: 'primary',
    icon: 'rocket',
    header: 'Deployment Ready',
    message: 'Your branch has passed all checks and is ready to deploy.',
  },
};

export const TranslucentBackdrop: Story = {
  args: {
    color: 'primary',
    translucent: true,
    header: 'Translucent Toast',
    message: 'Renders with backdrop blur effect.',
  },
};

export const PositionTop: Story = {
  args: {
    color: 'info',
    position: 'top',
    header: 'Top Position',
    message: 'Anchored to the top of the viewport.',
  },
};

export const PositionMiddle: Story = {
  args: {
    color: 'primary',
    position: 'middle',
    header: 'Middle Position',
    message: 'Centered in the middle of the viewport.',
  },
};

export const PositionBottom: Story = {
  args: {
    color: 'primary',
    position: 'bottom',
    header: 'Bottom Position',
    message: 'Anchored to the bottom of the viewport.',
  },
};

/**
 * Auto-dismiss: a positive `duration` starts the dismissal timer. The toast presents on mount
 * and removes itself after 3s (the lifecycle outputs log to the Actions panel).
 */
export const AutoDismiss: Story = {
  name: 'Auto dismiss',
  args: {
    color: 'success',
    header: 'Auto Dismiss',
    message: 'This toast dismisses itself after 3 seconds.',
    duration: 3000,
  },
};

/**
 * Dark mode: the status-color toasts (baseline) plus a stacked and the neutral default under the
 * dark palette. Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount
 * (the same contract the toolbar global uses) — and the in-canvas theme toggle button flips to
 * light and back inside the story.
 */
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
      <div class="dcf-toast-inline flex flex-col gap-3">
        <ngx-decaf-toast [isOpen]="true" color="primary" header="Primary" message="Brand primary token (--color-primary)"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="success" header="Success" message="Item has been saved successfully!"></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="warning" header="Warning" message="Your storage limit is nearing capacity."></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="danger" header="Error Occurred" message="Could not connect to the remote server."></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" color="info" header="Information" message="A new version of the app is available."></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" layout="stacked" color="dark" header="Dark Neutral" message="A stacked toast using the dark neutral palette."></ngx-decaf-toast>
        <ngx-decaf-toast [isOpen]="true" header="Default (No Color)" message="Neutral Flowbite card with default icon"></ngx-decaf-toast>
      </div>
    `,
      'Toast Theme Colors'
    ).template,
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-toast [theme]="theme"></ngx-decaf-toast>`,
  }),
};
