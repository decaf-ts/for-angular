import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfBadgeComponent } from '../lib/components/badge/badge.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/badge
 * @description Storybook stories for `DcfBadgeComponent` in the standard meta pattern.
 * @summary The meta component is the real component and every story is plain `args` (Controls
 * drive the default canvas). Coverage: each `fill` treatment (outline/light/solid), every
 * `BadgeColor` under the three fills, the `shape` presets (circled/rounded), the three `size`
 * presets and the `startIcon`/`endIcon` slots, optional `ariaLive` live-region behavior, and a
 * long-content edge case. The closing
 * `Dark mode` story enters in dark (decorator forces `dcf-palette-dark` on mount) and carries the
 * in-canvas theme toggle; every other story verifies dark through the toolbar Theme toggle. Badge
 * declares no outputs, so there is nothing to wire with `fn()`.
 */

const meta: Meta<DcfBadgeComponent> = {
  title: 'For Angular/Badge',
  component: DcfBadgeComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    parameters: { dcfFrame: 'default' },
    argTypes: {
      color: {
        control: 'select',
        options: ['primary', 'success', 'error', 'warning', 'info', 'light', 'dark'],
        description: 'Semantic theme color token',
      },
      fill: {
        control: 'inline-radio',
        options: ['outline', 'light', 'solid'],
        description: 'Visual fill treatment',
      },
      shape: {
        control: 'inline-radio',
        options: ['circled', 'rounded'],
        description: 'Corner radius preset',
      },
      size: {
        control: 'inline-radio',
        options: ['small', 'default', 'large'],
        description: 'Label text scale',
      },
      ariaLive: {
        control: 'inline-radio',
        options: ['off', 'polite', 'assertive'],
        description: 'Optional live-region behavior',
      },
    },
    args: {
      theme: undefined,
      color: 'primary',
      fill: 'light',
      shape: 'circled',
      size: 'default',
    },
  }),
};

export default meta;
type Story = StoryObj<DcfBadgeComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <ngx-decaf-badge [theme]="theme" [color]="color" [fill]="fill" [shape]="shape" [size]="size" [ariaLive]="ariaLive">Badge</ngx-decaf-badge>
    `,
  }),
};

export const LiveRegion: Story = {
  name: 'Live region',
  args: { ariaLive: 'polite' },
  render: (args) => ({
    props: args,
    template: '<ngx-decaf-badge [ariaLive]="ariaLive">Status updated</ngx-decaf-badge>',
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
        <ngx-decaf-badge fill="outline">Outline</ngx-decaf-badge>
        <ngx-decaf-badge fill="light">Light</ngx-decaf-badge>
        <ngx-decaf-badge fill="solid">Solid</ngx-decaf-badge>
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
        <ngx-decaf-badge color="primary">Primary</ngx-decaf-badge>
        <ngx-decaf-badge color="success">Success</ngx-decaf-badge>
        <ngx-decaf-badge color="error">Error</ngx-decaf-badge>
        <ngx-decaf-badge color="warning">Warning</ngx-decaf-badge>
        <ngx-decaf-badge color="info">Info</ngx-decaf-badge>
        <ngx-decaf-badge color="light">Light</ngx-decaf-badge>
        <ngx-decaf-badge color="dark">Dark</ngx-decaf-badge>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the `shape` presets side by side.
 */
export const Shapes: Story = {
  name: 'Shapes',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <ngx-decaf-badge shape="circled">Circled</ngx-decaf-badge>
        <ngx-decaf-badge shape="rounded">Rounded</ngx-decaf-badge>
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
        <ngx-decaf-badge size="small">Small</ngx-decaf-badge>
        <ngx-decaf-badge size="default">Default</ngx-decaf-badge>
        <ngx-decaf-badge size="large">Large</ngx-decaf-badge>
      </div>
    `,
  }),
};

/**
 * Gallery exercising the `startIcon`/`endIcon` slots (trusted inline SVG constants — `safeHtml`
 * bypasses the sanitizer, never bind caller data).
 */
export const Icons: Story = {
  name: 'Icons',
  render: () => ({
    props: {
      checkIcon: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M5 12l5 5l10 -10"/></svg>`,
      xIcon: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M18 6l-12 12M6 6l12 12"/></svg>`,
    },
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <ngx-decaf-badge color="success" fill="solid" [startIcon]="checkIcon">Verified</ngx-decaf-badge>
        <ngx-decaf-badge color="error" [endIcon]="xIcon">Rejected</ngx-decaf-badge>
        <ngx-decaf-badge color="info" [startIcon]="checkIcon" [endIcon]="xIcon">Both sides</ngx-decaf-badge>
      </div>
    `,
  }),
};

/**
 * Long-content edge case: a long label must not force the pill to wrap or clip.
 */
export const LongContent: Story = {
  name: 'Long content',
  args: {
    color: 'warning',
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-xs">
        <ngx-decaf-badge [color]="color">Deployment pending approval from the platform guild</ngx-decaf-badge>
      </div>
    `,
  }),
};

/**
 * Dark mode: every `color` under the three `fill` treatments, plus shapes, sizes and the icon
 * slots. Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount (the same
 * contract the toolbar global uses) — and the in-canvas theme toggle button flips to light and
 * back inside the story.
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
        @for (fill of ['outline', 'light', 'solid']; track fill) {
          <div>
            <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">{{ fill }} fills</h4>
            <div class="flex flex-wrap items-center gap-2">
              <ngx-decaf-badge [fill]="fill" color="primary">Primary</ngx-decaf-badge>
              <ngx-decaf-badge [fill]="fill" color="success">Success</ngx-decaf-badge>
              <ngx-decaf-badge [fill]="fill" color="error">Error</ngx-decaf-badge>
              <ngx-decaf-badge [fill]="fill" color="warning">Warning</ngx-decaf-badge>
              <ngx-decaf-badge [fill]="fill" color="info">Info</ngx-decaf-badge>
              <ngx-decaf-badge [fill]="fill" color="light">Light</ngx-decaf-badge>
              <ngx-decaf-badge [fill]="fill" color="dark">Dark</ngx-decaf-badge>
            </div>
          </div>
        }
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Sizes & shapes</h4>
          <div class="flex flex-wrap items-center gap-2">
            <ngx-decaf-badge size="small">Small</ngx-decaf-badge>
            <ngx-decaf-badge size="default">Default</ngx-decaf-badge>
            <ngx-decaf-badge size="large">Large</ngx-decaf-badge>
            <ngx-decaf-badge shape="rounded">Rounded</ngx-decaf-badge>
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Icons</h4>
          <div class="flex flex-wrap items-center gap-2">
            <ngx-decaf-badge color="success" fill="solid" [startIcon]="'ti-check'">Verified</ngx-decaf-badge>
            <ngx-decaf-badge color="error" [endIcon]="xIcon">Rejected</ngx-decaf-badge>
            <ngx-decaf-badge color="info" [startIcon]="checkIcon" endIcon="x">Both sides</ngx-decaf-badge>
          </div>
        </div>
      </div>
    `,
      'Badge',
      { subtitle: 'Dark mode' }
    ),
};
