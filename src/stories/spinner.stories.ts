import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfSpinnerComponent } from '../lib/components/spinner/spinner.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/spinner
 * @description Storybook stories for DcfSpinnerComponent in the standard meta pattern (the badge
 * set: galleries per variant union instead of per-value stories).
 * @summary Coverage: the default crescent spinner, the full semantic color palette, the three
 * spinner designs (crescent, dots, pulse), the paused state with a custom duration, and the
 * `size`/`stroke` inputs (named presets, explicit pixels, thin/thick strokes). The closing
 * `Dark mode` story enters in dark (a story decorator forces `dcf-palette-dark` on mount) and
 * carries the in-canvas theme toggle button with every variant across representative colors.
 * The old story-local `provideAppInitializer` translation merge is gone: `.storybook/preview.ts`
 * now deep-merges the library's bundled catalogs, so the sr-only `component.spinner.loading`
 * announcement resolves globally. `label`, `className` and `enableDarkMode` stay Controls-driven
 * on the Default canvas.
 */
const meta: Meta<DcfSpinnerComponent> = {
  title: 'For Angular/Spinner',
  component: DcfSpinnerComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      name: 'crescent',
      color: 'primary',
      duration: undefined,
      paused: false,
      label: undefined,
    },
    argTypes: {
      name: {
        control: 'select',
        options: ['crescent', 'dots', 'pulse'],
        description: 'Spinner design to render',
      },
      color: {
        control: 'select',
        options: [
          'transparent',
          'default',
          'primary',
          'secondary',
          'tertiary',
          'success',
          'warning',
          'info',
          'danger',
          'light',
          'medium',
          'dark',
          'error',
        ],
        description: 'Semantic palette color painted through currentColor',
      },
      duration: { control: 'number', description: 'Animation duration in milliseconds' },
      paused: { control: 'boolean', description: 'Pauses the animation' },
      label: { control: 'text', description: 'Screen-reader loading text; defaults to the translated catalog value' },
      size: {
        control: 'select',
        options: ['small', 'default', 'large'],
        description: 'Named box size; a numeric value sets explicit pixel dimensions',
      },
      stroke: {
        control: { type: 'range', min: 1, max: 4, step: 0.5 },
        description: 'Stroke weight of the crescent track/arc and the dots radius',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfSpinnerComponent>;

export const Default: Story = {};

/**
 * Gallery rendering every semantic `color` value side by side.
 */
export const Colors: Story = {
  name: 'Colors',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-6">
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="transparent" />
          <small class="text-gray-500">transparent</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="default" />
          <small class="text-gray-500">default</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="primary" />
          <small class="text-gray-500">primary</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="secondary" />
          <small class="text-gray-500">secondary</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="tertiary" />
          <small class="text-gray-500">tertiary</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="success" />
          <small class="text-gray-500">success</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="warning" />
          <small class="text-gray-500">warning</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="info" />
          <small class="text-gray-500">info</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="danger" />
          <small class="text-gray-500">danger</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="light" />
          <small class="text-gray-500">light</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="medium" />
          <small class="text-gray-500">medium</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="dark" />
          <small class="text-gray-500">dark</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="error" />
          <small class="text-gray-500">error</small>
        </div>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the three spinner designs side by side.
 */
export const Variants: Story = {
  name: 'Variants',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-6">
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner name="crescent" color="primary" />
          <small class="text-gray-500">crescent</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner name="dots" color="primary" />
          <small class="text-gray-500">dots</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner name="pulse" color="primary" />
          <small class="text-gray-500">pulse</small>
        </div>
      </div>
    `,
  }),
};

/**
 * State story for the `paused` boolean with a custom `duration` — args-driven so Controls can
 * flip the play state live.
 */
export const Paused: Story = {
  name: 'Paused & Duration',
  args: {
    name: 'dots',
    paused: true,
    duration: 3000,
  },
};

/**
 * Gallery for the `size` presets and the `stroke` weight: named boxes, an explicit pixel value
 * and thin/thick strokes side by side.
 */
export const Sizes: Story = {
  name: 'Sizes & Stroke',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-6">
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="primary" size="small" />
          <small class="text-gray-500">small</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="primary" />
          <small class="text-gray-500">default</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="primary" size="large" />
          <small class="text-gray-500">large</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="primary" [size]="48" />
          <small class="text-gray-500">48px</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="primary" [stroke]="1" />
          <small class="text-gray-500">stroke 1</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-spinner color="primary" [stroke]="4" />
          <small class="text-gray-500">stroke 4</small>
        </div>
      </div>
    `,
  }),
};

/**
 * Dark mode: every spinner design across representative colors plus the `className` sizing and
 * timing rows. Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount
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
  render: () =>
    darkModeTemplate(
      `
      <div class="space-y-4">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Crescent</h4>
          <div class="flex flex-wrap items-center gap-4">
            <ngx-decaf-spinner name="crescent" color="primary" />
            <ngx-decaf-spinner name="crescent" color="success" />
            <ngx-decaf-spinner name="crescent" color="error" />
            <ngx-decaf-spinner name="crescent" color="warning" />
            <ngx-decaf-spinner name="crescent" color="info" />
            <ngx-decaf-spinner name="crescent" color="light" />
            <ngx-decaf-spinner name="crescent" color="dark" />
          </div>
        </div>

        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Dots</h4>
          <div class="flex flex-wrap items-center gap-4">
            <ngx-decaf-spinner name="dots" color="primary" />
            <ngx-decaf-spinner name="dots" color="success" />
            <ngx-decaf-spinner name="dots" color="error" />
            <ngx-decaf-spinner name="dots" color="warning" />
            <ngx-decaf-spinner name="dots" color="info" />
            <ngx-decaf-spinner name="dots" color="light" />
            <ngx-decaf-spinner name="dots" color="dark" />
          </div>
        </div>

        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Pulse</h4>
          <div class="flex flex-wrap items-center gap-4">
            <ngx-decaf-spinner name="pulse" color="primary" />
            <ngx-decaf-spinner name="pulse" color="success" />
            <ngx-decaf-spinner name="pulse" color="error" />
            <ngx-decaf-spinner name="pulse" color="warning" />
            <ngx-decaf-spinner name="pulse" color="info" />
            <ngx-decaf-spinner name="pulse" color="light" />
            <ngx-decaf-spinner name="pulse" color="dark" />
          </div>
        </div>

        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Sizes &amp; Timing</h4>
          <div class="flex flex-wrap items-center gap-4">
            <ngx-decaf-spinner color="primary" className="h-4 w-4" />
            <ngx-decaf-spinner color="primary" />
            <ngx-decaf-spinner color="primary" className="h-8 w-8" />
            <ngx-decaf-spinner color="primary" className="h-12 w-12" [duration]="2500" />
            <ngx-decaf-spinner name="dots" color="primary" [duration]="1800" />
          </div>
        </div>
      </div>
    `,
      'Spinner Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-spinner [theme]="theme"></ngx-decaf-spinner>`,
  }),
};
