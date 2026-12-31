/**
 * @module stories/ascii/ascii-banner
 * @description Storybook stories for `DcfAsciiBannerComponent` (`ngx-decaf-ascii-banner`) in the standard meta pattern.
 * @summary Covers the real component driven by Controls (`Default`), every built-in font
 * (`Fonts`), every shadow style plus `none` (`Shadows`), all three effects (`Effects`), colour
 * forms (`Colors`), sizing options (`Sizing`), the bulk `options` object and input precedence
 * (`OptionsObject`), the mono pre fallback (`Mono`), partial theme override (`CustomTheme`),
 * invalid options and empty text (`InvalidOptions`, `Empty`) and the closing `Dark mode` story —
 * it enters in dark and carries the in-canvas theme toggle. Invalid `banner()` options log a
 * warning and render no surface, which is a covered state. The component declares no outputs.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfAsciiBannerComponent, fonts, shadows } from '@decaf-ts/for-angular/ascii';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { FONT_NAMES, SHADOW_NAMES } from './ascii-fixtures';

const meta: Meta<DcfAsciiBannerComponent> = {
  title: 'Libraries/Ascii/Banner',
  component: DcfAsciiBannerComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      text: { control: 'text', description: 'Text drawn in block letters' },
      options: { control: 'object', description: 'BannerOptions object' },
      font: { control: 'select', options: [undefined, ...FONT_NAMES], description: 'Built-in font name or font object' },
      pixel: { control: 'number', description: 'Columns per font pixel' },
      gap: { control: 'number', description: 'Columns between letters' },
      shadow: {
        control: 'select',
        options: [undefined, ...SHADOW_NAMES],
        description: 'Shadow style, none, or a 16-character custom style',
      },
      fill: { control: 'object', description: 'Fill character or per-ground characters' },
      effect: { control: 'inline-radio', options: [undefined, 'glint', 'type', 'still'], description: 'Motion effect' },
      speed: { control: 'number', description: 'Motion speed multiplier' },
      glint: { control: 'object', description: 'Glint timing, width, slant and characters' },
      type: { control: 'object', description: 'Typing step options' },
      color: { control: 'object', description: 'Letter colour, fade array or per-theme colours' },
      shadowColor: { control: 'object', description: 'Shadow colour or per-theme colours' },
      pad: { control: 'object', description: 'Blank cells around the banner' },
      size: { control: 'object', description: 'Fixed size to centre the banner in' },
      max: { control: 'number', description: 'Maximum banner width' },
      name: { control: 'text', description: 'Banner own name' },
      label: { control: 'text', description: 'Accessible image name override' },
      mono: { control: 'boolean', description: 'Force coloured banners into a text pre' },
      fps: { control: 'number', description: 'Frame-rate override' },
      theme: { control: 'object', description: 'Partial banner theme override' },
      className: { control: 'text', description: 'Additional root classes' },
      uid: { control: 'text', description: 'Stable root identifier' },
      enableDarkMode: { control: 'boolean', description: 'Follow the media service dark palette' },
    },
    args: {
      text: 'DECAF',
      options: {},
      font: undefined,
      pixel: undefined,
      gap: undefined,
      shadow: undefined,
      fill: undefined,
      effect: undefined,
      speed: undefined,
      glint: undefined,
      type: undefined,
      color: undefined,
      shadowColor: undefined,
      pad: undefined,
      size: undefined,
      max: undefined,
      name: undefined,
      label: undefined,
      mono: false,
      fps: undefined,
      theme: undefined,
      className: '',
      uid: 'dcf-ascii-banner-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfAsciiBannerComponent>;

const CONTROLS_TEMPLATE = `<ngx-decaf-ascii-banner
  [text]="text"
  [options]="options"
  [font]="font"
  [pixel]="pixel"
  [gap]="gap"
  [shadow]="shadow"
  [fill]="fill"
  [effect]="effect"
  [speed]="speed"
  [glint]="glint"
  [type]="type"
  [color]="color"
  [shadowColor]="shadowColor"
  [pad]="pad"
  [size]="size"
  [max]="max"
  [name]="name"
  [label]="label"
  [mono]="mono"
  [fps]="fps"
  [theme]="theme"
  [className]="className"
  [uid]="uid"
  [locale]="locale"
  [refreshing]="refreshing"
  [enableDarkMode]="enableDarkMode"
></ngx-decaf-ascii-banner>`;

export const Default: Story = {
  render: (args) => ({
    ...darkModeTemplate(CONTROLS_TEMPLATE, 'ASCII banner'),
    props: { ...args },
  }),
};

/**
 * Gallery rendering every built-in banner font side by side.
 */
export const Fonts: Story = {
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 text-xs">
        ${FONT_NAMES.map(
          (font) =>
            `<div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">${font}</h4><ngx-decaf-ascii-banner text="ASCII" font="${font}" shadow="none" effect="still" [max]="90"></ngx-decaf-ascii-banner></div>`
        ).join('')}
      </div>`,
      'Banner fonts'
    ),
    props: { fontCount: Object.keys(fonts).length },
  }),
};

/**
 * Gallery rendering every shadow style plus `none`.
 */
export const Shadows: Story = {
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 text-xs">
        ${SHADOW_NAMES.map(
          (shadow) =>
            `<div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">${shadow}</h4><ngx-decaf-ascii-banner text="HI" shadow="${shadow}" effect="still" [max]="80"></ngx-decaf-ascii-banner></div>`
        ).join('')}
      </div>`,
      'Banner shadows'
    ),
    props: { shadowCount: Object.keys(shadows).length },
  }),
};

/**
 * Gallery of the three motion effects.
 */
export const Effects: Story = {
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 text-xs">
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">glint</h4><ngx-decaf-ascii-banner text="HI" effect="glint" [speed]="1"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">type</h4><ngx-decaf-ascii-banner text="HI" effect="type" [type]="{ step: 0.05 }" [options]="{ motion: true }"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">still</h4><ngx-decaf-ascii-banner text="HI" effect="still"></ngx-decaf-ascii-banner></div>
      </div>`,
      'Banner effects'
    ),
  }),
};

/**
 * Colour forms: a single colour, a fade, and per-theme colours, plus `shadowColor` and `fill`.
 */
export const Colors: Story = {
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 text-xs">
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">Single colour</h4><ngx-decaf-ascii-banner text="GOLD" color="#f97316" shadow="rounded" effect="still"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">Fade</h4><ngx-decaf-ascii-banner text="FADE" [color]="fade" shadow="rounded" effect="still"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">Per-theme colours</h4><ngx-decaf-ascii-banner text="THEME" [color]="themed" shadow="rounded" effect="still"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">Shadow colour</h4><ngx-decaf-ascii-banner text="SHADE" color="#22c55e" shadowColor="#14532d" shadow="single" effect="still"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">Ground fills</h4><ngx-decaf-ascii-banner text="FILL" [color]="themed" [fill]="fill" shadow="none" effect="still"></ngx-decaf-ascii-banner></div>
      </div>`,
      'Banner colours'
    ),
    props: {
      fade: ['#f97316', '#f778ba'],
      themed: { light: '#1f2328', dark: '#f0f6fc' },
      fill: { dark: '▓', light: '█' },
    },
  }),
};

/**
 * Sizing inputs: pixel, gap, pad, max and a fixed size box.
 */
export const Sizing: Story = {
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 text-xs">
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">pixel 1</h4><ngx-decaf-ascii-banner text="HI" [pixel]="1" shadow="single" effect="still"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">pixel 3, gap 4</h4><ngx-decaf-ascii-banner text="HI" [pixel]="3" [gap]="4" shadow="single" effect="still"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">pad 2</h4><ngx-decaf-ascii-banner text="HI" [pad]="2" shadow="double" effect="still"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">max 40</h4><ngx-decaf-ascii-banner text="NARROW" [max]="40" shadow="single" effect="still"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">fixed size</h4><ngx-decaf-ascii-banner text="HI" [size]="{ cols: 40, rows: 10 }" shadow="single" effect="still"></ngx-decaf-ascii-banner></div>
      </div>`,
      'Banner sizing'
    ),
  }),
};

/**
 * Bulk `options` object, with individual inputs overriding the object values.
 */
export const OptionsObject: Story = {
  name: 'Options object',
  args: {
    text: 'OPT',
    options: { font: 'round', shadow: 'heavy', effect: 'still', color: '#0ea5e9' },
    font: 'tall',
    shadow: 'none',
  },
};

/**
 * Mono forces a coloured banner into a text pre.
 */
export const Mono: Story = {
  args: {
    text: 'MONO',
    color: ['#f97316', '#f778ba'],
    shadow: 'rounded',
    effect: 'still',
    mono: true,
  },
};

/**
 * Partial theme override with caller classes joined through `className`.
 */
export const CustomTheme: Story = {
  name: 'Custom theme',
  args: {
    text: 'THEME',
    effect: 'still',
    className: 'text-primary-500',
    theme: {
      root: 'block rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4',
    },
  },
};

/**
 * Invalid options make `banner()` throw; the component logs a warning and renders no surface.
 */
export const InvalidOptions: Story = {
  name: 'Invalid options',
  args: {
    text: 'DECAF',
    font: 'missing' as never,
    shadow: 'not-a-shadow' as never,
  },
};

/**
 * Empty text edge case: nothing is rendered.
 */
export const Empty: Story = {
  args: { text: '   ' },
};

/**
 * Closing story: enters in dark mode and carries the in-canvas theme toggle.
 */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 text-xs">
        <div class="overflow-x-auto"><ngx-decaf-ascii-banner text="DECAF" [color]="fade" shadow="rounded" effect="still"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><ngx-decaf-ascii-banner text="BANNER" font="tall" [color]="themed" shadow="double" effect="still"></ngx-decaf-ascii-banner></div>
        <div class="overflow-x-auto"><ngx-decaf-ascii-banner text="MONO" [color]="fade" shadow="rounded" effect="still" [mono]="true"></ngx-decaf-ascii-banner></div>
      </div>`,
      'ASCII Banner Theme Colors'
    ),
    props: {
      ...args,
      fade: ['#f97316', '#f778ba'],
      themed: { light: '#1f2328', dark: '#f0f6fc' },
    },
  }),
};
