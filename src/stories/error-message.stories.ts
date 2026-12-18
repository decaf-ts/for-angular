import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfFieldErrorComponent } from '../lib/components/form-elements/error-message/error.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/error-message
 * @description Storybook stories for DcfFieldErrorComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary The field error is a purely input-driven presenter: it renders the `error` message
 * text plus the caller `className`, and nothing at all when the message is empty. Coverage: the
 * args-driven `Default` canvas (both inputs controllable live), the `Empty` edge case (the
 * component renders nothing) and a `LongContent` wrap check, and the closing `Dark mode` story —
 * it enters in dark (a story decorator forces `dcf-palette-dark` on mount) and carries the
 * in-canvas theme toggle button.
 */
const meta: Meta<DcfFieldErrorComponent> = {
  title: 'For Angular/Form Elements/Error Message',
  component: DcfFieldErrorComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      error: 'This is a validation error',
      className: '',
    },
    argTypes: {
      error: {
        control: 'text',
        description: 'Validation error text rendered below the field; empty hides the component',
      },
      className: {
        control: 'text',
        description: 'Additional classes appended to the error wrapper element',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfFieldErrorComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * Edge case: an empty `error` renders nothing — the wrapper is removed from the DOM entirely.
 */
export const Empty: Story = {
  args: {
    error: '',
  },
};

/**
 * Edge case: a long message wraps onto multiple lines inside the error paragraph.
 */
export const LongContent: Story = {
  args: {
    error:
      'This is a very long validation message that should wrap onto multiple lines instead of overflowing the field container, so the user can read the whole explanation of what went wrong.',
  },
};

/**
 * Dark mode: the error message tokens under the dark palette — plain, long and custom-class
 * messages. Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount (the
 * same contract the toolbar global uses) — and the in-canvas theme toggle button flips to light
 * and back inside the story.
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
  render: () =>
    darkModeTemplate(
      `
      <div class="space-y-4">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Plain</h4>
          <ngx-decaf-field-error error="This field is required"></ngx-decaf-field-error>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Long message</h4>
          <ngx-decaf-field-error error="This is a very long validation message that should wrap onto multiple lines instead of overflowing the field container."></ngx-decaf-field-error>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Custom class</h4>
          <ngx-decaf-field-error error="Username must be lowercase" className="uppercase tracking-wide"></ngx-decaf-field-error>
        </div>
      </div>
    `,
      'Error Message Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-field-error [theme]="theme"></ngx-decaf-field-error>`,
  }),
};
