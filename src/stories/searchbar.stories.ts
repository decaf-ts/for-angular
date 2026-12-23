import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfSearchbarComponent } from '../lib/components/searchbar/searchbar.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/searchbar
 * @description Storybook stories for DcfSearchbarComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (unset `placeholder` demonstrating the
 * translated fallback, debounce, queryKeys and every behavior input controllable live), one
 * gallery per visibility union — `Cancel button modes` (always/focus/never) and `Clear button
 * modes` (always/focus/never) — the `States` gallery (disabled, keyboard-shortcut badge, hidden
 * through the `isVisible` model, and the API-parity `wrapper`), and the closing `Dark mode`
 * story, which enters in dark (a story decorator forces `dcf-palette-dark` on mount) and carries
 * the in-canvas theme toggle button. `searchEvent` is wired with `fn()` for the Actions panel,
 * replacing the old console-logging handler. The deprecated no-op inputs (`color`, `clearIcon`
 * — kept for API compatibility only) stay Controls-only: a gallery would render nine identical
 * shells. The former per-value stories (`WithCancelButton`, `WithShortcutBadge`, `Disabled`,
 * `WithWrapper`) were absorbed into the galleries/states above.
 */
const meta: Meta<DcfSearchbarComponent> = {
  title: 'For Angular/Searchbar',
  component: DcfSearchbarComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      // Unset so the default story demonstrates the translated fallback; the control still
      // accepts a consumer value: a catalog key translates, an unmatched literal (including
      // 'Search') renders unchanged.
      placeholder: undefined,
      debounce: 500,
      disabled: false,
      animated: true,
      showCancelButton: 'never',
      showClearButton: 'focus',
      disableClear: false,
      buttonCancelText: 'Cancel',
      queryKeys: 'name',
      showShortcutBadge: false,
      isVisible: true,
      wrapper: false,
      wrapperColor: 'primary',
      emitEventToWindow: false,
      searchEvent: fn(),
    },
    argTypes: {
      showCancelButton: {
        control: 'inline-radio',
        options: ['always', 'focus', 'never'],
        description: 'When the cancel button is visible',
      },
      disableClear: {
        control: 'boolean',
        description: 'Never renders the clear button; wins over the typed text',
      },
      showClearButton: {
        control: 'inline-radio',
        options: ['always', 'focus', 'never'],
        description: 'When the clear button is visible',
      },
      color: {
        control: 'select',
        options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'danger', 'light', 'medium', 'dark'],
        description: 'Ionic color token for the searchbar (deprecated no-op, API parity only)',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfSearchbarComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 * Typing emits `searchEvent` through the Actions panel (500 ms debounce).
 */
export const Default: Story = {};

/**
 * Gallery rendering every `showCancelButton` value side by side (`focus` shows the button only
 * while the input has focus).
 */
export const CancelModes: Story = {
  name: 'Cancel button modes',
  render: () => ({
    template: `
      <div class="max-w-xl space-y-6">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">always</h4>
          <ngx-decaf-searchbar showCancelButton="always"></ngx-decaf-searchbar>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">focus (focus the input to see it)</h4>
          <ngx-decaf-searchbar showCancelButton="focus"></ngx-decaf-searchbar>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">never (default)</h4>
          <ngx-decaf-searchbar showCancelButton="never"></ngx-decaf-searchbar>
        </div>
      </div>
    `,
  }),
};

/**
 * Gallery rendering every `showClearButton` value side by side (`focus` shows the button once
 * the input holds text or has focus).
 */
export const ClearModes: Story = {
  name: 'Clear button modes',
  render: () => ({
    template: `
      <div class="max-w-xl space-y-6">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">always</h4>
          <ngx-decaf-searchbar showClearButton="always"></ngx-decaf-searchbar>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">focus (default)</h4>
          <ngx-decaf-searchbar showClearButton="focus"></ngx-decaf-searchbar>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">never</h4>
          <ngx-decaf-searchbar showClearButton="never"></ngx-decaf-searchbar>
        </div>
      </div>
    `,
  }),
};

/**
 * `disableClear`: with text typed the clear button sits at the start of the shell (search icon shifts after it);
 * with `disableClear` it never renders.
 */
export const DisableClear: Story = {
  name: 'Disable clear',
  render: () => ({
    template: `
      <div class="max-w-xl space-y-4">
        <ngx-decaf-searchbar></ngx-decaf-searchbar>
        <ngx-decaf-searchbar [disableClear]="true"></ngx-decaf-searchbar>
      </div>
    `,
  }),
  // The searchbar has no value input: type into each visible input so the clear state shows.
  play: async ({ canvasElement }) => {
    canvasElement.querySelectorAll('input').forEach((input) => {
      input.value = 'term';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  },
};

/**
 * Gallery covering the boolean/state surface: disabled input, the `⌘ K` shortcut badge, the
 * hidden state through the `isVisible` model and the API-parity `wrapper` (no visual change —
 * upstream's template never renders a wrapper).
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-xl space-y-6 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Disabled</h4>
          <ngx-decaf-searchbar [disabled]="true"></ngx-decaf-searchbar>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Shortcut badge (⌘ K / Ctrl+K focuses the input)</h4>
          <ngx-decaf-searchbar [showShortcutBadge]="true"></ngx-decaf-searchbar>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">isVisible false — renders nothing</h4>
          <ngx-decaf-searchbar [isVisible]="false"></ngx-decaf-searchbar>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Wrapper on (API parity, no visual change)</h4>
          <ngx-decaf-searchbar [wrapper]="true" wrapperColor="primary"></ngx-decaf-searchbar>
        </div>
      </div>
    `,
  }),
};

/**
 * Dark mode: the searchbar tokens under the dark palette — default, cancel button, shortcut
 * badge and disabled. Enters in dark mode — the story decorator applies `dcf-palette-dark` on
 * mount (the same contract the toolbar global uses) — and the in-canvas theme toggle button
 * flips to light and back inside the story.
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
      <div class="space-y-6">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Default</h4>
          <ngx-decaf-searchbar></ngx-decaf-searchbar>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Cancel button always</h4>
          <ngx-decaf-searchbar showCancelButton="always"></ngx-decaf-searchbar>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Shortcut badge</h4>
          <ngx-decaf-searchbar [showShortcutBadge]="true"></ngx-decaf-searchbar>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Disabled</h4>
          <ngx-decaf-searchbar [disabled]="true"></ngx-decaf-searchbar>
        </div>
      </div>
    `,
      'Searchbar Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-searchbar [theme]="theme"></ngx-decaf-searchbar>`,
  }),
};
