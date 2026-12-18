import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfIconComponent } from '../lib/components/icon/icon.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/icon
 * @description Storybook stories for DcfIconComponent in the standard meta pattern (the badge
 * set: galleries per variant union instead of per-value stories).
 * @summary The meta component is the real component and every Tabler glyph is addressed by its
 * registered sprite NAME. Coverage: the four `fill` treatments (plus the plain no-fill box and
 * the `border` boolean alias to `outline`), the semantic color palette plus an arbitrary CSS
 * color, the size presets and pixel values, both fill `shape`s, the `button`/`disabled`/
 * `flipRtl`/`ariaLabel` states with `clickEvent` wired through `fn()`, and the closing
 * `Dark mode` story — it enters in dark (a story decorator forces `dcf-palette-dark` on mount)
 * and carries the in-canvas theme toggle button. `All icons` keeps the original sprite survey:
 * a CSF loader fetches `assets/icons-sprites.svg`, lists every registered name and renders one
 * icon per name, so the full-set visual check survives without the old host component class.
 * `spritePath`, `type` and `className` stay Controls-driven on the Default canvas.
 */
const meta: Meta<DcfIconComponent> = {
  title: 'For Angular/Icon',
  component: DcfIconComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      name: 'home',
      color: 'primary',
      size: 'large',
      borders: false,
      flipRtl: false,
      ariaLabel: '',
      clickEvent: fn(),
    },
    argTypes: {
      name: { control: 'select', options: ['home', 'bell', 'settings'] },
      color: {
        control: 'select',
        options: ['primary', 'secondary', 'tertiary', 'success', 'warning', 'danger', 'medium', 'dark'],
      },
      fill: {
        control: 'inline-radio',
        options: ['outline', 'light', 'solid'],
        description: 'Visual fill treatment drawn around the icon',
      },
      shape: {
        control: 'inline-radio',
        options: ['circled', 'rounded'],
        description: 'Corner radius of the fill container',
      },
      size: { control: 'select', options: [undefined, 'small', 'large', 24, 48] },
      stroke: { control: { type: 'range', min: 1, max: 3, step: 0.25 } },
      borders: { control: 'boolean' },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfIconComponent>;

export const Default: Story = {};

/**
 * Gallery rendering every `fill` treatment side by side — the plain no-fill box, `clear`,
 * `light`, `solid` and `outline`.
 */
export const Fills: Story = {
  name: 'Fills',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="home" color="primary" size="large" />
          <small class="text-gray-500">no fill</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="home" color="primary" fill="clear" shape="circled" size="large" />
          <small class="text-gray-500">clear</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="bell" color="success" fill="light" shape="circled" size="large" />
          <small class="text-gray-500">light</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="home" color="primary" fill="solid" shape="circled" size="large" />
          <small class="text-gray-500">solid</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="settings" color="error" fill="outline" shape="circled" size="large" />
          <small class="text-gray-500">outline</small>
        </div>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the semantic colors side by side, plus an arbitrary CSS color to prove
 * non-palette values pass through unchanged.
 */
export const Colors: Story = {
  name: 'Colors',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <ngx-decaf-icon name="home" color="primary" size="large" />
        <ngx-decaf-icon name="bell" color="success" size="large" />
        <ngx-decaf-icon name="settings" color="error" size="large" />
        <ngx-decaf-icon name="star" color="warning" size="large" />
        <ngx-decaf-icon name="mail" color="info" size="large" />
        <ngx-decaf-icon name="heart" color="light" size="large" />
        <ngx-decaf-icon name="user" color="dark" size="large" />
        <ngx-decaf-icon name="bell" color="#e8590c" size="large" />
      </div>
    `,
  }),
};

/**
 * Gallery rendering the size presets (`small`, `large`), the `1em` default and fixed pixel
 * values side by side.
 */
export const Sizes: Story = {
  name: 'Sizes',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="home" color="primary" />
          <small class="text-gray-500">1em</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="home" color="primary" size="small" />
          <small class="text-gray-500">small</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="home" color="primary" size="large" />
          <small class="text-gray-500">large</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="home" color="primary" [size]="24" />
          <small class="text-gray-500">24px</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="home" color="primary" [size]="48" />
          <small class="text-gray-500">48px</small>
        </div>
      </div>
    `,
  }),
};

/**
 * Gallery rendering the `shape` presets side by side (`circled` and `rounded`, which only take
 * effect together with a `fill`).
 */
export const Shapes: Story = {
  name: 'Shapes',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="home" color="primary" fill="light" shape="circled" size="large" />
          <small class="text-gray-500">circled</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="home" color="primary" fill="light" shape="rounded" size="large" />
          <small class="text-gray-500">rounded</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="bell" color="dark" fill="solid" shape="rounded" size="large" />
          <small class="text-gray-500">solid</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="settings" color="success" fill="outline" shape="rounded" size="large" />
          <small class="text-gray-500">outline</small>
        </div>
      </div>
    `,
  }),
};

/**
 * Gallery covering the boolean/state inputs side by side: the interactive `button` (its
 * `clickEvent` logs to the Actions panel), a `disabled` button, the `border` alias to
 * `fill="outline"`, the RTL `flipRtl` and the labelled (`ariaLabel`) accessible contract.
 */
export const States: Story = {
  name: 'States',
  render: (args) => ({
    props: args,
    template: `
      <div class="flex flex-wrap items-center gap-6">
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="bell" [button]="true" ariaLabel="Notifications" (clickEvent)="clickEvent($event)" size="large" />
          <small class="text-gray-500">button (Actions)</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="bell" [button]="true" [disabled]="true" ariaLabel="Notifications" size="large" />
          <small class="text-gray-500">disabled</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="settings" [borders]="true" size="large" />
          <small class="text-gray-500">border = outline alias</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="arrow-left" [flipRtl]="true" size="large" />
          <small class="text-gray-500">flipRtl</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-icon name="settings" ariaLabel="Settings" size="large" />
          <small class="text-gray-500">ariaLabel</small>
        </div>
      </div>
    `,
  }),
};

/**
 * Dark mode: every color under all fill treatments plus both shapes. Enters in dark mode — the
 * story decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global
 * uses) — and the in-canvas theme toggle button flips to light and back inside the story.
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
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">No Fill (color-driven glyph)</h4>
          <div class="flex flex-wrap items-center gap-4">
            <ngx-decaf-icon name="home" color="primary" size="large" />
            <ngx-decaf-icon name="bell" color="success" size="large" />
            <ngx-decaf-icon name="settings" color="error" size="large" />
            <ngx-decaf-icon name="star" color="warning" size="large" />
            <ngx-decaf-icon name="mail" color="info" size="large" />
            <ngx-decaf-icon name="heart" color="light" size="large" />
            <ngx-decaf-icon name="user" color="dark" size="large" />
          </div>
        </div>

        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Light Fills</h4>
          <div class="flex flex-wrap items-center gap-2">
            <ngx-decaf-icon name="home" color="primary" fill="light" shape="circled" size="large" />
            <ngx-decaf-icon name="bell" color="success" fill="light" shape="circled" size="large" />
            <ngx-decaf-icon name="settings" color="error" fill="light" shape="circled" size="large" />
            <ngx-decaf-icon name="star" color="warning" fill="light" shape="circled" size="large" />
            <ngx-decaf-icon name="mail" color="info" fill="light" shape="circled" size="large" />
            <ngx-decaf-icon name="heart" color="light" fill="light" shape="circled" size="large" />
            <ngx-decaf-icon name="user" color="dark" fill="light" shape="circled" size="large" />
          </div>
        </div>

        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Solid Fills</h4>
          <div class="flex flex-wrap items-center gap-2">
            <ngx-decaf-icon name="home" color="primary" fill="solid" shape="circled" size="large" />
            <ngx-decaf-icon name="bell" color="success" fill="solid" shape="circled" size="large" />
            <ngx-decaf-icon name="settings" color="error" fill="solid" shape="circled" size="large" />
            <ngx-decaf-icon name="star" color="warning" fill="solid" shape="circled" size="large" />
            <ngx-decaf-icon name="mail" color="info" fill="solid" shape="circled" size="large" />
            <ngx-decaf-icon name="heart" color="light" fill="solid" shape="circled" size="large" />
            <ngx-decaf-icon name="user" color="dark" fill="solid" shape="circled" size="large" />
          </div>
        </div>

        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Outline Fills</h4>
          <div class="flex flex-wrap items-center gap-2">
            <ngx-decaf-icon name="home" color="primary" fill="outline" shape="circled" size="large" />
            <ngx-decaf-icon name="bell" color="success" fill="outline" shape="circled" size="large" />
            <ngx-decaf-icon name="settings" color="error" fill="outline" shape="circled" size="large" />
            <ngx-decaf-icon name="star" color="warning" fill="outline" shape="circled" size="large" />
            <ngx-decaf-icon name="mail" color="info" fill="outline" shape="circled" size="large" />
            <ngx-decaf-icon name="heart" color="light" fill="outline" shape="circled" size="large" />
            <ngx-decaf-icon name="user" color="dark" fill="outline" shape="circled" size="large" />
          </div>
        </div>

        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Shapes</h4>
          <div class="flex flex-wrap items-center gap-2">
            <ngx-decaf-icon name="home" color="primary" fill="light" shape="circled" size="large" />
            <ngx-decaf-icon name="home" color="primary" fill="light" shape="rounded" size="large" />
            <ngx-decaf-icon name="bell" color="dark" fill="solid" shape="rounded" size="large" />
            <ngx-decaf-icon name="settings" color="success" fill="outline" shape="rounded" size="large" />
          </div>
        </div>
      </div>
    `,
      'Icon Theme Colors'
    ),
};

/**
 * Full-set visual check: a CSF loader fetches the sprite, collects every registered Tabler name
 * and the template renders one icon per name — no story-local host component needed.
 */
export const AllIcons: Story = {
  name: 'All icons',
  loaders: [
    async () => {
      const svg = await (await fetch('/assets/icons-sprites.svg')).text();
      const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
      const names = Array.from(doc.querySelectorAll('symbol[id^="tabler-"]'))
        .map((el) => el.id.slice('tabler-'.length))
        .sort();
      return { names };
    },
  ],
  render: (args) => ({
    props: { names: (args as { names?: string[] }).names ?? [] },
    template: `
      <p>{{ names.length }} icons</p>
      <div class="grid gap-4" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr));">
        @for (name of names; track name) {
          <div class="flex flex-col items-center gap-1">
            <ngx-decaf-icon [name]="name" size="large" />
            <small class="text-center break-all text-[0.65rem]">{{ name }}</small>
          </div>
        }
      </div>
    `,
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-icon [theme]="theme"></ngx-decaf-icon>`,
  }),
};
