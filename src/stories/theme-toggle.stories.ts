import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfBadgeComponent } from '../lib/components/badge/badge.component';
import { DcfButtonComponent } from '../lib/components/button/button.component';
import { DcfCheckboxComponent } from '../lib/components/form-elements/checkbox/checkbox.component';
import { DcfInputFieldComponent } from '../lib/components/form-elements/input-field/input-field.component';
import { DcfSelectComponent } from '../lib/components/form-elements/select/select.component';
import { DcfIconComponent } from '../lib/components/icon/icon.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/theme-toggle
 * @description Storybook stories for DcfThemeToggleButtonComponent and theme reactivity
 * showcase, in the standard meta pattern (real component as the meta target, no host classes,
 * helper-owned shell).
 * @summary This component IS the theme toggle, so the canonical set applies loosely: the
 * original coverage is preserved — `Default` (pure Controls canvas), `WithBorder`, and the
 * `ThemeReactionShowcase` with its in-canvas toggle header over buttons, badges, form controls
 * and stat cards — plus the canonical closing `Dark mode` story, which enters in dark (a story
 * decorator forces `dcf-palette-dark` on mount) and demonstrates the toggle flipping: the
 * toggle itself in its border/fill/size/shape variants inside the `darkModeTemplate` frame,
 * whose header carries the in-canvas toggle to flip back to light. The showcase's child
 * components (button, badge, icon, input, checkbox, select) go in the helper's `imports`.
 */
const meta: Meta<DcfThemeToggleButtonComponent> = {
  title: 'For Angular/ThemeToggle',
  component: DcfThemeToggleButtonComponent,
  ...getStoryMeta(
    [
      DcfButtonComponent,
      DcfBadgeComponent,
      DcfIconComponent,
      DcfInputFieldComponent,
      DcfCheckboxComponent,
      DcfSelectComponent,
    ],
    [],
    {
      args: {
        theme: undefined,
        borders: false,
        size: 'default',
        shape: 'round',
      },
      argTypes: {
        borders: {
          control: 'boolean',
          description: 'Whether to display an outline border around the toggle button',
        },
        fill: {
          control: 'select',
          options: [undefined, 'clear', 'outline', 'solid'],
          description: 'Button fill; defaults to outline with a border and clear without one',
        },
        size: {
          control: 'select',
          options: ['small', 'default', 'large'],
          description: 'Button size preset',
        },
        shape: {
          control: 'select',
          options: ['round', 'pill', 'square', ''],
          description: 'Button shape preset',
        },
      },
    }
  ),
};

export default meta;
type Story = StoryObj<DcfThemeToggleButtonComponent>;

export const Default: Story = {};

export const WithBorder: Story = {
  args: {
    borders: true,
  },
};

/**
 * Interactive showcase to test the theme toggle button and observe dynamic color changes
 * across buttons, badges, inputs, switches, cards and typography.
 */
export const ThemeReactionShowcase: Story = {
  render: (args) => ({
    props: {
      ...args,
      selectOptions: [
        { value: 'angular', text: 'Angular 21' },
        { value: 'ionic', text: 'Ionic 9' },
        { value: 'tailwind', text: 'Tailwind CSS 4' },
      ],
    },
    template: `
      <div class="w-full max-w-4xl mx-auto p-6 space-y-6 transition-colors duration-200">
        <!-- Header with Theme Toggle -->
        <header class="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm">
          <div class="flex items-center space-x-3">
            <div class="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400">
              <ngx-decaf-icon name="settings" size="large"></ngx-decaf-icon>
            </div>
            <div>
              <h1 class="text-lg font-bold text-gray-900 dark:text-white">Theme & UI Elements Test</h1>
              <p class="text-xs text-gray-500 dark:text-gray-400">Click the toggle button to switch between Light and Dark mode</p>
            </div>
          </div>
          <div class="flex items-center space-x-3">
            <span class="text-xs font-medium text-gray-500 dark:text-gray-400">Toggle Theme:</span>
            <ngx-decaf-theme-toggle-button [borders]="${args.borders}" [size]="'${args.size}'" [shape]="'${args.shape}'"></ngx-decaf-theme-toggle-button>
          </div>
        </header>

        <!-- Buttons Section -->
        <section class="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm space-y-4">
          <div class="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
            <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-200">Button Variants & Colors</h2>
            <ngx-decaf-badge color="primary" variant="light">Interactive State</ngx-decaf-badge>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <ngx-decaf-button color="primary" fill="solid">Primary Solid</ngx-decaf-button>
            <ngx-decaf-button color="secondary" fill="solid">Secondary Solid</ngx-decaf-button>
            <ngx-decaf-button color="success" fill="solid">Success Solid</ngx-decaf-button>
            <ngx-decaf-button color="danger" fill="solid">Danger Solid</ngx-decaf-button>

            <ngx-decaf-button color="primary" fill="outline">Primary Outline</ngx-decaf-button>
            <ngx-decaf-button color="secondary" fill="outline">Secondary Outline</ngx-decaf-button>
            <ngx-decaf-button color="success" fill="outline">Success Outline</ngx-decaf-button>
            <ngx-decaf-button color="danger" fill="outline">Danger Outline</ngx-decaf-button>

            <ngx-decaf-button color="primary" fill="clear">Primary Clear</ngx-decaf-button>
            <ngx-decaf-button color="secondary" fill="clear">Secondary Clear</ngx-decaf-button>
            <ngx-decaf-button color="warning" fill="solid">Warning Solid</ngx-decaf-button>
            <ngx-decaf-button color="dark" fill="solid">Dark / Neutral</ngx-decaf-button>
          </div>
        </section>

        <!-- Badges & Status Section -->
        <section class="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm space-y-3">
          <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-200">Badges & Indicators</h2>
          <div class="flex flex-wrap gap-2">
            <ngx-decaf-badge color="primary" variant="light">Primary</ngx-decaf-badge>
            <ngx-decaf-badge color="success" variant="light">Online</ngx-decaf-badge>
            <ngx-decaf-badge color="warning" variant="light">Pending Review</ngx-decaf-badge>
            <ngx-decaf-badge color="error" variant="light">Failed</ngx-decaf-badge>
            <ngx-decaf-badge color="info" variant="light">Informational</ngx-decaf-badge>
            <ngx-decaf-badge color="light" variant="light">Light Badge</ngx-decaf-badge>
            <ngx-decaf-badge color="dark" variant="light">Dark Badge</ngx-decaf-badge>
            <ngx-decaf-badge color="primary" variant="solid">Solid Primary</ngx-decaf-badge>
            <ngx-decaf-badge color="success" variant="solid">Solid Success</ngx-decaf-badge>
          </div>
        </section>

        <!-- Form Elements Section -->
        <section class="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm space-y-4">
          <h2 class="text-sm font-semibold text-gray-800 dark:text-gray-200">Form Controls & Fields</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ngx-decaf-input
              name="demoEmail"
              label="Email Address"
              placeholder="user@example.com"
              type="email">
            </ngx-decaf-input>

            <ngx-decaf-select
              name="demoFramework"
              label="Framework Version"
              placeholder="Choose a stack"
              [options]="selectOptions">
            </ngx-decaf-select>
          </div>
          <div class="flex flex-wrap items-center gap-6 pt-2">
            <ngx-decaf-checkbox
              name="termsCheckbox"
              label="Accept terms and conditions"
              [checked]="true">
            </ngx-decaf-checkbox>

            <ngx-decaf-checkbox
              name="notificationsSwitch"
              label="Enable push alerts"
              [switcher]="true"
              [checked]="true">
            </ngx-decaf-checkbox>
          </div>
        </section>

        <!-- Stats / Metrics Card Section -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/60">
            <span class="text-xs font-medium text-gray-500 dark:text-gray-400">Total Users</span>
            <div class="text-2xl font-bold text-gray-900 dark:text-white mt-1">12,450</div>
            <span class="text-xs text-emerald-600 dark:text-emerald-400 font-medium">+14.2% this month</span>
          </div>
          <div class="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/60">
            <span class="text-xs font-medium text-gray-500 dark:text-gray-400">System Status</span>
            <div class="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">Healthy</div>
            <span class="text-xs text-gray-500 dark:text-gray-400">99.98% uptime SLA</span>
          </div>
          <div class="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/60">
            <span class="text-xs font-medium text-gray-500 dark:text-gray-400">Active Theme</span>
            <div class="text-2xl font-bold text-primary-600 dark:text-primary-400 mt-1">Auto-Sync</div>
            <span class="text-xs text-gray-500 dark:text-gray-400">Synced with LocalStorage</span>
          </div>
        </div>
      </div>
    `,
  }),
};

/**
 * Dark mode: the theme toggle in its border/fill/size/shape variants. Enters in dark mode —
 * the story decorator applies `dcf-palette-dark` on mount (the same contract the toolbar
 * global uses) — and the in-canvas toggle in the frame header IS the component itself, so
 * flipping it demonstrates the toggle switching the palette back to light and forth to dark.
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
        <div class="flex flex-wrap items-center justify-center gap-6 py-4">
          <ngx-decaf-theme-toggle-button [borders]="true"></ngx-decaf-theme-toggle-button>
          <ngx-decaf-theme-toggle-button></ngx-decaf-theme-toggle-button>
          <ngx-decaf-theme-toggle-button fill="solid" [borders]="true"></ngx-decaf-theme-toggle-button>
          <ngx-decaf-theme-toggle-button fill="clear"></ngx-decaf-theme-toggle-button>
          <ngx-decaf-theme-toggle-button size="small" [borders]="true"></ngx-decaf-theme-toggle-button>
          <ngx-decaf-theme-toggle-button size="large" [borders]="true"></ngx-decaf-theme-toggle-button>
          <ngx-decaf-theme-toggle-button shape="pill" [borders]="true"></ngx-decaf-theme-toggle-button>
          <ngx-decaf-theme-toggle-button shape="square" [borders]="true"></ngx-decaf-theme-toggle-button>
        </div>
      `,
      'Theme Toggle Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-theme-toggle-button [theme]="theme"></ngx-decaf-theme-toggle-button>`,
  }),
};
