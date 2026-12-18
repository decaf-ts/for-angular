import { provideRouter } from '@angular/router';
import { applicationConfig } from '@storybook/angular-vite';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfCardComponent } from '../lib/components/card/card.component';
import { DcfMenuComponent } from '../lib/components/menu/menu.component';
import { DcfHeaderComponent } from '../lib/components/structure/header/header.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import type { IDcfMenuItem } from '../lib/shared/interfaces';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';
import { provideGraphBackendMock } from './utils/graph-backend-mock';

/**
 * @module stories/header
 * @description Storybook stories for DcfHeaderComponent, the structural top-bar header, in the
 * standard meta pattern (real component as the meta target, no host classes, helper-owned
 * shell).
 * @summary The header is app-wide chrome, so every story renders the composed habitat it lives
 * in: the `ngx-decaf-menu` sidebar rail next to the header (the header's menu toggle collapses
 * it through `NgxMenuService`) with a page-body placeholder underneath. Coverage: the
 * args-driven `Default` canvas (title, menu toggle, theme toggle, search), the `BackButton`
 * navigation target, the always-visible `With search box` state, the `Bare` header (every
 * built-in control off), the `Slots` gallery for the `start`/`end` projection points, and the
 * closing `Dark mode` story — the full-width header sits above the framed body, which enters
 * in dark (a story decorator forces `dcf-palette-dark` on mount) and carries the in-canvas
 * theme toggle button.
 *
 * The old file-local `HeaderStoryHostComponent`/`DummyPageComponent` classes are gone (the
 * pattern bans story-local component classes): the composed layout is an inline `render`
 * template (the `end` slot projection cannot be expressed through args) and the back-navigation
 * route points at the standalone `DcfCardComponent`, already imported into the story module.
 * Deliberate omission: `showLangButton` keeps its `'icon'` default and stays unexposed on
 * Controls (the original story never covered it — new stories for it come after the migration
 * wave).
 */

const menuItems: IDcfMenuItem[] = [
  { label: 'Dashboard', url: '/', icon: 'home' },
  { label: 'Products', url: '/products', icon: 'box' },
  { label: 'Settings', url: '/settings', icon: 'settings' },
];

const meta: Meta<DcfHeaderComponent> = {
  title: 'For Angular/Header',
  component: DcfHeaderComponent,
  ...getStoryMeta(
    [DcfMenuComponent, DcfThemeToggleButtonComponent],
    [
      // The back button navigates programmatically, so the router needs a match for the
      // '/products' target (and a catch-all for in-canvas navigation). Story-local component
      // classes are banned by the meta pattern, so the (already standalone, already imported)
      // card component is the harmless navigation target.
      provideRouter([
        { path: 'products', component: DcfCardComponent },
        { path: '**', component: DcfCardComponent },
      ]),
    ],
    {
      args: {
        theme: undefined,
        title: 'Dashboard',
        showMenuButton: true,
        showBackButton: false,
        showThemeButton: true,
        showSearch: true,
        searchBreakpoint: 'xl',
        backButtonLink: undefined,
      },
      argTypes: {
        title: { control: 'text' },
        showMenuButton: { control: 'boolean' },
        showBackButton: { control: 'boolean' },
        showThemeButton: { control: 'boolean' },
        showSearch: { control: 'boolean' },
        searchBreakpoint: {
          control: 'radio',
          options: ['always', 'lg', 'xl'],
          description: 'Breakpoint from which the search box is visible',
        },
        backButtonLink: { control: 'text', description: 'Route string or left unset for history back' },
      },
      render: (args) => ({
        props: { ...args, menuItems },
        template: `
        <div class="flex min-h-screen bg-gray-50 dark:bg-gray-950">
          <ngx-decaf-menu
            class="shrink-0"
            [items]="menuItems"
          />
          <div class="flex min-w-0 flex-1 flex-col">
            <ngx-decaf-header
              [title]="title"
              [showMenuButton]="showMenuButton"
              [showBackButton]="showBackButton"
              [showThemeButton]="showThemeButton"
              [showSearch]="showSearch"
              [searchBreakpoint]="searchBreakpoint"
              [backButtonLink]="backButtonLink"
            >
              <span slot="end" class="text-sm text-gray-500 dark:text-gray-400">user@example.com</span>
            </ngx-decaf-header>
            <main class="p-6 text-sm text-gray-700 dark:text-gray-300">
              Page content — use the header's menu toggle to collapse/expand the sidebar rail.
            </main>
          </div>
        </div>
      `,
      }),
    }
  ),
};

export default meta;
type Story = StoryObj<DcfHeaderComponent>;

export const Default: Story = {};

export const BackButton: Story = {
  decorators: [applicationConfig({ providers: [provideGraphBackendMock()] })],
  args: {
    title: 'Product Detail',
    showBackButton: true,
    backButtonLink: '/products',
  },
};

/**
 * Search box always visible — independent of the canvas width (the default `xl` breakpoint
 * hides it on narrow docs canvases). The theme toggle is off to keep the control group lean.
 */
export const WithSearch: Story = {
  name: 'With search box',
  args: {
    title: undefined,
    showThemeButton: false,
    searchBreakpoint: 'always',
  },
};

export const Bare: Story = {
  args: {
    title: undefined,
    showMenuButton: false,
    showBackButton: false,
    showThemeButton: false,
    showSearch: false,
  },
};

/**
 * Gallery of the named projection slots: `start` renders before the title, `end` after it and
 * before the search box and theme toggle.
 */
export const Slots: Story = {
  render: () => ({
    props: { menuItems },
    template: `
      <div class="flex min-h-screen bg-gray-50 dark:bg-gray-950">
        <ngx-decaf-menu
          class="shrink-0"
          [items]="menuItems"
        />
        <div class="flex min-w-0 flex-1 flex-col">
          <ngx-decaf-header title="Product Detail" style="width: 100%">
            <span slot="start" class="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Inventory</span>
            <span slot="end" class="text-sm text-gray-500 dark:text-gray-400">user@example.com</span>
          </ngx-decaf-header>
          <main class="p-6 text-sm text-gray-700 dark:text-gray-300">
            Both named projection slots: 'start' renders before the title, 'end' after it.
          </main>
        </div>
      </div>
    `,
  }),
};

/**
 * Dark mode: the composed habitat with the full-width header above the framed body, which
 * shows the search-always, back-button and bare specimens under the dark palette. Enters in
 * dark mode — the story decorator applies `dcf-palette-dark` on mount (the same contract the
 * toolbar global uses) — and the in-canvas theme toggle button flips to light and back inside
 * the story (the framed body's toggle and the real header's own toggle stay in sync through
 * the shared palette class).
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
    props: { menuItems },
    template: `
      <div class="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
        <ngx-decaf-header title="Dashboard" style="width: 100%">
          <span slot="end" class="text-sm text-gray-500 dark:text-gray-400">user@example.com</span>
        </ngx-decaf-header>
        <main class="flex-1 p-6">
          ${
            darkModeTemplate(
              `
            <div class="space-y-6">
              <div>
                <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Search always visible</h4>
                <div class="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
                  <ngx-decaf-header title="Dashboard" [showMenuButton]="false" searchBreakpoint="always" style="width: 100%" />
                </div>
              </div>
              <div>
                <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Back button</h4>
                <div class="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
                  <ngx-decaf-header title="Product Detail" [showBackButton]="true" backButtonLink="/products" [showSearch]="false" style="width: 100%" />
                </div>
              </div>
              <div>
                <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Bare</h4>
                <div class="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
                  <ngx-decaf-header [showMenuButton]="false" [showThemeButton]="false" [showSearch]="false" style="width: 100%" />
                </div>
              </div>
            </div>
          `,
              'Header Theme Colors'
            ).template
          }
        </main>
      </div>
    `,
  }),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-header [theme]="theme"></ngx-decaf-header>`,
  }),
};
