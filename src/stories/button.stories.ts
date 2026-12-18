import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfButtonComponent } from '../lib/components/button/button.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/button
 * @description Storybook stories for DcfButtonComponent in the standard meta pattern (the badge
 * set: galleries per variant union instead of per-value stories).
 * @summary The meta component is the real component and the default canvas is pure Meta `args`
 * driven by Controls. Coverage: the four `fill` treatments, every one of the ten `color` values,
 * the three `size` presets, the four `shape` values (including the empty-string default), the
 * native type values, pressed states, aria-haspopup popup kinds, tab order and caller-owned presentation classes, invalid
 * type normalization inside a form, the `strong`/`expand`/`disabled` states, and the `Dark mode`
 * story — it enters in dark (a story
 * decorator forces `dcf-palette-dark` on mount) and carries the in-canvas toggle button.
 * `clickEvent` is wired with `fn()` for the Actions panel.
 */
const meta: Meta<DcfButtonComponent> = {
  title: 'For Angular/Button',
  component: DcfButtonComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      color: 'primary',
      fill: 'solid',
      size: 'default',
      shape: '',
      type: 'button',
      expand: 'default',
      strong: false,
      disabled: false,
      ariaPressed: undefined,
      ariaControls: undefined,
      ariaHasPopup: undefined,
      tabIndex: undefined,
      unstyled: false,
      theme: undefined,
      clickEvent: fn(),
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
        description: 'Semantic theme color token',
      },
      fill: {
        control: 'inline-radio',
        options: ['solid', 'light', 'outline', 'clear'],
        description: 'Visual fill style',
      },
      size: {
        control: 'inline-radio',
        options: ['small', 'default', 'large'],
        description: 'Button size scaling',
      },
      shape: {
        control: 'select',
        options: ['', 'round', 'pill', 'square'],
        description: 'Corner radius styling',
      },
      type: {
        control: 'inline-radio',
        options: ['button', 'submit', 'reset'],
        description: 'Native button type; unsupported values normalize to button',
      },
      expand: {
        control: 'inline-radio',
        options: ['default', 'block', 'full'],
        description: 'Width expansion behavior',
      },
      strong: {
        control: 'boolean',
        description: 'Bolds the button typography',
      },
      disabled: {
        control: 'boolean',
        description: 'Disables button interactions',
      },
      ariaPressed: {
        control: 'select',
        options: [undefined, true, false, 'true', 'false', 'mixed'],
        description: 'Pressed state forwarded to the rendered native button',
      },
      ariaControls: {
        control: 'text',
        description: 'IDs of elements controlled by the native control',
      },
      ariaHasPopup: {
        control: 'select',
        options: [undefined, true, false, 'menu', 'listbox', 'tree', 'grid', 'dialog'],
        description: 'Popup kind forwarded to the rendered native control as aria-haspopup',
      },
      tabIndex: {
        control: 'number',
        description: 'Optional tab order forwarded to the rendered native control',
      },
      unstyled: {
        control: 'boolean',
        description: 'Uses caller classes as the complete presentation class list',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfButtonComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-button [color]="color" [fill]="fill" [size]="size" [shape]="shape" [type]="type" [expand]="expand" [strong]="strong" [disabled]="disabled" [ariaPressed]="ariaPressed" [ariaControls]="ariaControls" [ariaHasPopup]="ariaHasPopup" [tabIndex]="tabIndex" [unstyled]="unstyled" [theme]="theme" (clickEvent)="clickEvent($event)">Button</ngx-decaf-button>`,
  }),
};

/**
 * Gallery rendering every `fill` value side by side.
 */
export const Fills: Story = {
  name: 'Fills',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <ngx-decaf-button fill="solid">Solid</ngx-decaf-button>
        <ngx-decaf-button fill="light">Light</ngx-decaf-button>
        <ngx-decaf-button fill="outline">Outline</ngx-decaf-button>
        <ngx-decaf-button fill="clear">Clear</ngx-decaf-button>
      </div>
    `,
  }),
};

/**
 * Gallery rendering every `color` value side by side.
 */

export const Colors: Story = {
  name: 'Colors',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <ngx-decaf-button color="primary">Primary</ngx-decaf-button>
        <ngx-decaf-button color="secondary">Secondary</ngx-decaf-button>
        <ngx-decaf-button color="tertiary">Tertiary</ngx-decaf-button>
        <ngx-decaf-button color="success">Success</ngx-decaf-button>
        <ngx-decaf-button color="warning">Warning</ngx-decaf-button>
        <ngx-decaf-button color="danger">Danger</ngx-decaf-button>
        <ngx-decaf-button color="info">Info</ngx-decaf-button>
        <ngx-decaf-button color="light">Light</ngx-decaf-button>
        <ngx-decaf-button color="medium">Medium</ngx-decaf-button>
        <ngx-decaf-button color="dark">Dark</ngx-decaf-button>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the `size` presets side by side.
 */
export const Sizes: Story = {
  name: 'Sizes',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <ngx-decaf-button size="small">Small</ngx-decaf-button>
        <ngx-decaf-button size="default">Default</ngx-decaf-button>
        <ngx-decaf-button size="large">Large</ngx-decaf-button>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the `shape` values side by side (empty string is the default corner radius).
 */
export const Shapes: Story = {
  name: 'Shapes',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <ngx-decaf-button shape="">Default</ngx-decaf-button>
        <ngx-decaf-button shape="round">Round</ngx-decaf-button>
        <ngx-decaf-button shape="pill">Pill</ngx-decaf-button>
        <ngx-decaf-button shape="square">Square</ngx-decaf-button>
      </div>
    `,
  }),
};

/**
 * Gallery covering the boolean/expand states side by side: `strong` typography, both width
 * expansions (inside a padded frame so `block` and `full` are distinguishable) and `disabled`.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-sm space-y-3 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-button strong>Strong</ngx-decaf-button>
        <ngx-decaf-button expand="block">Block</ngx-decaf-button>
        <ngx-decaf-button expand="full">Full</ngx-decaf-button>
        <ngx-decaf-button disabled>Disabled</ngx-decaf-button>
      </div>
    `,
  }),
};

export const PressedStates: Story = {
  name: 'Pressed states',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <ngx-decaf-button [ariaPressed]="true">Selected</ngx-decaf-button>
        <ngx-decaf-button [ariaPressed]="false">Not selected</ngx-decaf-button>
        <ngx-decaf-button [ariaPressed]="'mixed'">Partly selected</ngx-decaf-button>
        <ngx-decaf-button>Unspecified</ngx-decaf-button>
      </div>
    `,
  }),
};

/** Invalid native types normalize to an ordinary button inside a form. */
export const InvalidTypeInsideForm: Story = {
  name: 'Invalid type inside a form',
  render: (args) => ({
    props: { ...args, submitted: false },
    template: `
      <form (submit)="$event.preventDefault(); submitted = true">
        <ngx-decaf-button type="invalid" (clickEvent)="clickEvent($event)">Invalid type</ngx-decaf-button>
        <p>Form submitted: {{ submitted }}</p>
        <button type="submit">Submit form</button>
      </form>
    `,
  }),
};

/**
 * Dark mode: every button color under the four `fill` treatments. Enters in dark mode — the story
 * decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global uses) — and
 * the in-canvas theme toggle button flips to light and back inside the story.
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
         @for (fill of ['outline', 'clear', 'light', 'solid']; track fill) {
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">{{ fill }} fills</h4>
            <div class="flex flex-wrap items-center gap-2">
              <ngx-decaf-button [fill]="fill" color="primary">Primary</ngx-decaf-button>
              <ngx-decaf-button [fill]="fill" color="success">Success</ngx-decaf-button>
              <ngx-decaf-button [fill]="fill" color="error">Error</ngx-decaf-button>
              <ngx-decaf-button [fill]="fill" color="warning">Warning</ngx-decaf-button>
              <ngx-decaf-button [fill]="fill" color="info">Info</ngx-decaf-button>
              <ngx-decaf-button [fill]="fill" color="light">Light</ngx-decaf-button>
              <ngx-decaf-button [fill]="fill" color="dark">Dark</ngx-decaf-button>
            </div>
          </div>
        }
      `,
      'Button Theme Colors'
    ),
};
