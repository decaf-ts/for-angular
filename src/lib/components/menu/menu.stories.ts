import { signal } from '@angular/core';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfCardComponent } from '../card/card.component';
import { DcfMenuComponent } from './menu.component';
import type { IDcfRouteOptions } from '../../shared/types';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/**
 * @module stories/menu
 * @description Storybook stories for DcfMenuComponent, the route-driven navigation sidebar, in
 * the standard meta pattern (real component as the meta target, no host classes, helper-owned
 * shell).
 * @summary Covers the default pinned pane, the collapsed icons-only rail, the `filterHandler`
 * route filter, the active-route highlight, the always-pinned pane, the empty tree and the
 * below-breakpoint narrow viewport. Shell is `'none'` — these stories ARE a shell: the
 * full-height composition is the canvas, and the preview's bare `ion-app` frame wraps it
 * exactly like the pre-migration file. The story-level router keeps
 * `withDisabledInitialNavigation` and its routes carry the `menu` metadata the menu builds its
 * tree from — the stories that pass no `items` input stay route-driven. The old file-local
 * `DummyPageComponent` class is gone (the pattern bans story-local component classes): the
 * routes point at the standalone `DcfCardComponent`, already imported into the story module by
 * the helper — the same navigation-target trick shell.stories.ts uses. Dark mode is verified
 * through the toolbar Theme global (the canvas carries `dark:` variants), so there is no
 * closing `Dark mode` story — a deliberate preservation of the live-verified original set.
 */

/**
 * @description Route tree with `menu` metadata so the menu builds its tree from the routes
 * (stories without an `items` input stay route-driven).
 * @summary Story-local component classes are banned by the meta pattern, so the (already
 * standalone, already imported) card component is the harmless outlet navigation target.
 */
const storybookRoutes: IDcfRouteOptions[] = [
  // Separator 1: Components
  {
    path: '',
    menu: { label: 'Components', separator: true },
    children: [
      {
        path: 'components/menu',
        component: DcfCardComponent,
        menu: { label: 'Menu', icon: 'menu-2' },
        children: [
          { path: 'default', component: DcfCardComponent, menu: { label: 'Default' } },
          { path: 'collapsed', component: DcfCardComponent, menu: { label: 'Collapsed' } },
          { path: 'filtered', component: DcfCardComponent, menu: { label: 'Filtered' } },
        ],
      },
      {
        path: 'components/toast',
        component: DcfCardComponent,
        menu: { label: 'Toast', icon: 'bell' },
        children: [
          { path: 'colors', component: DcfCardComponent, menu: { label: 'All Color Variants' } },
          { path: 'baseline', component: DcfCardComponent, menu: { label: 'Baseline' } },
          { path: 'stacked', component: DcfCardComponent, menu: { label: 'Stacked' } },
        ],
      },
      {
        path: 'components/theme-toggle',
        component: DcfCardComponent,
        menu: { label: 'Theme Toggle', icon: 'sun' },
        children: [{ path: 'default', component: DcfCardComponent, menu: { label: 'Default' } }],
      },
    ],
  },
  // Separator 2: Form Elements
  {
    path: '',
    menu: { label: 'Form Elements', separator: true },
    children: [
      {
        path: 'forms/inputs',
        component: DcfCardComponent,
        menu: { label: 'Input Field', icon: 'forms' },
        children: [
          { path: 'text', component: DcfCardComponent, menu: { label: 'Text Input' } },
          { path: 'password', component: DcfCardComponent, menu: { label: 'Password Field' } },
        ],
      },
      {
        path: 'forms/toggles',
        component: DcfCardComponent,
        menu: { label: 'Toggles', icon: 'toggle-left' },
        children: [
          { path: 'checkbox', component: DcfCardComponent, menu: { label: 'Checkbox' } },
          { path: 'radio', component: DcfCardComponent, menu: { label: 'Radio' } },
          { path: 'switch', component: DcfCardComponent, menu: { label: 'Switch' } },
        ],
      },
    ],
  },
  // Separator 3: Pages
  {
    path: '',
    menu: { label: 'Pages', separator: true },
    children: [
      {
        path: 'pages/login',
        component: DcfCardComponent,
        menu: { label: 'Login Page', icon: 'lock' },
      },
      {
        path: 'pages/model',
        component: DcfCardComponent,
        menu: { label: 'Model Page', icon: 'database' },
      },
    ],
  },
  // Separator 4: Primitives
  {
    path: '',
    menu: { label: 'Primitives', separator: true },
    children: [
      {
        path: 'primitives/badge',
        component: DcfCardComponent,
        menu: { label: 'Badge', icon: 'tag' },
      },
      {
        path: 'primitives/icon',
        component: DcfCardComponent,
        menu: { label: 'Icon', icon: 'mood-smile' },
      },
      {
        path: 'primitives/label',
        component: DcfCardComponent,
        menu: { label: 'Label', icon: 'typography' },
      },
    ],
  },
];

/**
 * @description Interactive story state shared between the toggles and the menu.
 * @summary The props below carry live `WritableSignal`s: the menu's pin button writes them
 * through the two-way bindings and the story buttons write them directly, so collapse and
 * expand work from both places. Expanded stories seed `fixed` because the component collapses
 * an unpinned menu on wide viewports (its own media-query effect).
 */
const menuStateFor = (args: { collapsed?: boolean; fixed?: boolean }) => ({
  collapsed: signal(args.collapsed ?? false),
  fixed: signal(args.fixed ?? false),
});

const meta: Meta<DcfMenuComponent> = {
  title: 'For Angular/Menu',
  component: DcfMenuComponent,
  ...getStoryMeta(
    [],
    [
      // Story-level router: the menu builds its tree from this route config (menu metadata on
      // every node). `withDisabledInitialNavigation` keeps the canvas URL out of the in-canvas
      // router.
      provideRouter(storybookRoutes, withDisabledInitialNavigation()),
    ],
    {
      parameters: {
        layout: 'fullscreen',
      },
      render: (args) => ({
        props: { ...args, ...menuStateFor(args) },
        template: `
      <div class="flex h-screen bg-gray-50 dark:bg-gray-950">
        <ngx-decaf-menu
          [theme]="theme"
          [(collapsed)]="collapsed"
          [(fixed)]="fixed"
          [collapsible]="collapsible"
          [breakpoint]="breakpoint"
          [filterHandler]="filterHandler"
          [items]="items"
        >
          <div menuHeader class="flex items-center gap-3 px-4 py-5 min-w-0 overflow-hidden">
            <div class="flex items-center justify-center size-8 shrink-0 rounded-lg bg-primary-600 text-white font-bold text-base">
              D
            </div>
            <div class="flex flex-col min-w-0">
              <span class="font-bold text-sm tracking-tight text-gray-900 dark:text-white truncate">Decaf App</span>
              <span class="text-xs text-gray-500 truncate">v1.0.0</span>
            </div>
          </div>
        </ngx-decaf-menu>
        <main class="flex-1 p-8 overflow-auto">
          <div class="flex flex-wrap items-center gap-3 mb-6">
            <button
              type="button"
              class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              (click)="collapsed.set(true); fixed.set(false)"
            >
              Collapse to rail
            </button>
            <button
              type="button"
              class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              (click)="collapsed.set(false); fixed.set(true)"
            >
              Expand pinned
            </button>
            <span class="text-xs text-gray-500">
              collapsed={{ collapsed() }} · fixed={{ fixed() }}
            </span>
          </div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Menu Navigation</h1>
          <p class="mt-2 text-gray-600 dark:text-gray-400">
            Interactive route-driven navigation sidebar component for Angular &amp; Decaf. Use the
            toggles above — or the sidebar pin button — to collapse, expand and pin the menu.
          </p>
        </main>
      </div>
    `,
      }),
    },
    'none'
  ),
};

export default meta;

type Story = StoryObj<DcfMenuComponent>;

export const Default: Story = {
  args: {
    theme: undefined,
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    // seeded pinned: an unpinned menu on a wide viewport auto-collapses to the hover rail
    fixed: true,
  },
};

export const Collapsed: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Collapsed icon rail: labels and chevrons hidden. Child items without an icon (e.g. the ' +
          'Menu/Toast children in the route tree) show the fallback `ti-file` (`MENU_FALLBACK_ICON`) ' +
          'instead of a blank row; items with an icon keep it.',
      },
    },
  },
  args: {
    collapsed: true,
    collapsible: true,
    breakpoint: 1200,
  },
};

export const WithFilter: Story = {
  args: {
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    filterHandler: (route: IDcfRouteOptions) => !route.path?.startsWith('pages/'),
  },
};

export const ActiveRoute: Story = {
  args: {
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
  },
  play: async () => {
    const leafLink = document.querySelector<HTMLAnchorElement>('a[href*="pages/login"]');
    leafLink?.click();
  },
};

export const Fixed: Story = {
  args: {
    collapsed: false,
    collapsible: true,
    fixed: true,
    breakpoint: 1200,
  },
};

export const Empty: Story = {
  args: {
    items: [],
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
  },
};

export const WithFooterItems: Story = {
  name: 'With footer items',
  args: {
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    items: [
      { label: 'Dashboard', icon: 'dashboard', url: '/components/menu/default' },
      {
        label: 'Components',
        separator: true,
        children: [
          { label: 'Toast', icon: 'bell', url: '/components/toast/baseline' },
          { label: 'Theme Toggle', icon: 'sun', url: '/components/theme-toggle/default' },
        ],
      },
      { label: 'Settings', icon: 'settings', url: '/pages/model', footer: true },
      { label: 'Help', icon: 'help', url: '/pages/login', footer: true },
    ],
  },
};

export const WithProjectedFooter: Story = {
  name: 'With projected footer',
  args: {
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
  },
  render: (args) => ({
    props: { ...args, ...menuStateFor(args) },
    template: `
      <div class="flex h-screen bg-gray-50 dark:bg-gray-950">
        <ngx-decaf-menu
          [(collapsed)]="collapsed"
          [(fixed)]="fixed"
          [collapsible]="collapsible"
          [breakpoint]="breakpoint"
          [filterHandler]="filterHandler"
          [items]="items"
        >
          <div menuHeader class="flex items-center gap-3 px-4 py-5 min-w-0 overflow-hidden">
            <div class="flex items-center justify-center size-8 shrink-0 rounded-lg bg-primary-600 text-white font-bold text-base">
              D
            </div>
            <div class="flex flex-col min-w-0">
              <span class="font-bold text-sm tracking-tight text-gray-900 dark:text-white truncate">Decaf App</span>
              <span class="text-xs text-gray-500 truncate">v1.0.0</span>
            </div>
          </div>
          <div menuFooter class="flex items-center gap-3 px-4 py-2 text-theme-sm text-gray-700 dark:text-gray-200">
            <div class="flex items-center justify-center size-8 shrink-0 rounded-full bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300 font-semibold">
              AL
            </div>
            <div class="flex flex-col min-w-0">
              <span class="font-medium truncate">Ada Lovelace</span>
              <span class="text-xs text-gray-500 dark:text-gray-400 truncate">ada&#64;decaf.dev</span>
            </div>
          </div>
        </ngx-decaf-menu>
        <main class="flex-1 p-8 overflow-auto">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Projected Footer</h1>
          <p class="mt-2 text-gray-600 dark:text-gray-400">
            Custom content projected via <code>menuFooter</code> replaces fallback footer items.
          </p>
        </main>
      </div>
    `,
  }),
};

export const NarrowViewport: Story = {
  args: {
    collapsed: false,
    collapsible: true,
    breakpoint: 9999,
  },
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
  },
};

/**
 * Dark mode: the route-driven menu under the forced dark palette (sections, separators and items
 * all carry `dark:` variants). Enters in dark mode — the story decorator applies
 * `dcf-palette-dark` on mount (the same contract the toolbar global uses); the toolbar Theme
 * global flips back to light. The menu is itself the shell, so it takes no
 * frame.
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
  args: {
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
  },
};

export const MenuMain: Story = {
  name: 'Menu main content',
  parameters: {
    docs: {
      description: {
        story: 'Application content in the `menuMain` place replaces the item list; header and footer stay.',
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex h-screen bg-gray-50 dark:bg-gray-950">
        <ngx-decaf-menu>
          <div menuHeader class="px-4 py-5 font-bold text-gray-900 dark:text-white">Decaf</div>
          <div menuMain class="px-3 text-sm text-gray-700 dark:text-gray-200">3 tasks waiting for review</div>
          <div menuFooter class="px-4 py-2 text-xs text-gray-500">v1.0.0</div>
        </ngx-decaf-menu>
        <main class="flex-1 p-8 text-gray-900 dark:text-white">Page</main>
      </div>
    `,
  }),
};

export const MenuTop: Story = {
  name: 'Menu top content',
  parameters: {
    docs: {
      description: {
        story:
          'Application content in the `menuTop` place renders at the top of the scrolling nav, above the item list; the list stays below it.',
      },
    },
  },
  render: () => ({
    template: `
      <div class="flex h-screen bg-gray-50 dark:bg-gray-950">
        <ngx-decaf-menu>
          <div menuHeader class="px-4 py-5 font-bold text-gray-900 dark:text-white">Decaf</div>
          <div menuTop class="px-3 pb-2">
            <input
              type="search"
              placeholder="Filter menu"
              class="w-full rounded-md border border-gray-200 bg-white px-2 py-1 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
            />
          </div>
          <div menuFooter class="px-4 py-2 text-xs text-gray-500">v1.0.0</div>
        </ngx-decaf-menu>
        <main class="flex-1 p-8 text-gray-900 dark:text-white">Page</main>
      </div>
    `,
  }),
};
