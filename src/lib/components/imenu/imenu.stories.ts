import { signal } from '@angular/core';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import { MenuController } from '@ionic/angular';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { componentWrapperDecorator } from '@storybook/angular-vite';
import { DcfCardComponent } from '../card/card.component';
import { DcfIMenuComponent } from './imenu.component';
import type { IDcfMenuItem } from '../../shared/interfaces';
import type { IDcfRouteOptions } from '../../shared/types';
import { DcfLogoComponent } from '../utils/logo/logo.component';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/**
 * @module stories/imenu
 * @description Storybook stories for DcfIMenuComponent, the Ionic-native variant of the
 * navigation menu (TailAdmin sidebar wrapped in an ion-menu), in the standard meta pattern
 * (real component as the meta target, no host classes, helper-owned shell).
 * @summary Covers the pinned desktop pane, the collapsed icons-only rail with the "..."
 * separator markers, the expanded unpinned state navigation auto-collapses, the glass on/off
 * treatments, the below-breakpoint drawer with its open/auto-close behavior and the live
 * interactive states of the 3-state pin cycle. Shell is `'none'` — these stories ARE a shell:
 * the full-height composition is the canvas, and the preview's bare `ion-app` frame wraps it
 * exactly like the pre-migration file. The story-level router keeps
 * `withDisabledInitialNavigation` and its routes carry the `menu` metadata the pipeline builds
 * the tree from; the stories pass their tree through the explicit `items` input, so the routes
 * are inert. The old file-local `DummyPageComponent` class is gone (the pattern bans
 * story-local component classes): the routes point at the standalone `DcfCardComponent`,
 * already imported into the story module by the helper — the same navigation-target trick
 * shell.stories.ts uses. Dark mode is verified through the toolbar Theme global (every canvas
 * carries `dark:` variants), so there is no closing `Dark mode` story — a deliberate
 * preservation of the live-verified original story set.
 */

/**
 * @description Route tree with `menu` metadata so the menu pipeline resolves routes in-canvas.
 * @summary The stories pass their tree through the explicit `items` input, so the routes are
 * inert — they exist to mirror the provider setup of menu.stories.ts. Story-local component
 * classes are banned by the meta pattern, so the (already standalone, already imported) card
 * component is the harmless outlet navigation target.
 */
const storybookRoutes: IDcfRouteOptions[] = [
  {
    path: '',
    menu: { label: 'Workspace', separator: true },
    children: [
      {
        path: 'dashboard',
        component: DcfCardComponent,
        menu: { label: 'Dashboard', icon: 'dashboard' },
      },
      {
        path: 'alfred',
        component: DcfCardComponent,
        menu: { label: 'Alfred', icon: 'mood-smile' },
        children: [
          { path: 'users', component: DcfCardComponent, menu: { label: 'Users' } },
          { path: 'databases', component: DcfCardComponent, menu: { label: 'Databases' } },
          { path: 'terminals', component: DcfCardComponent, menu: { label: 'Terminals' } },
        ],
      },
    ],
  },
  {
    path: '',
    menu: { label: 'System', separator: true },
    children: [
      {
        path: 'system/settings',
        component: DcfCardComponent,
        menu: { label: 'Settings', icon: 'settings' },
      },
      {
        path: 'system/lock',
        component: DcfCardComponent,
        menu: { label: 'Lock', icon: 'lock' },
      },
    ],
  },
];

/**
 * @description Representative items tree rendered by the stories through the `items` input.
 * @summary A Dashboard-like leaf, an Alfred-like dropdown parent with three children and a
 * separator section holding two entries. Labels stay plain English — the shared list renderer
 * pipes them through translate, which passes unknown keys through, exactly like menu.stories.ts.
 */
const imenuItems: IDcfMenuItem[] = [
  { label: 'Dashboard', url: '/dashboard', icon: 'dashboard' },
  {
    label: 'Alfred',
    icon: 'mood-smile',
    expanded: true,
    children: [
      { label: 'Users', url: '/alfred/users', icon: 'users' },
      { label: 'Databases', url: '/alfred/databases', icon: 'database' },
      { label: 'Terminals', url: '/alfred/terminals', icon: 'terminal-2' },
    ],
  },
  {
    label: 'System',
    separator: true,
    children: [
      { label: 'Settings', url: '/system/settings', icon: 'settings' },
      { label: 'Lock', url: '/system/lock', icon: 'lock' },
    ],
  },
];

/**
 * @description Shell-like items tree for the collapsed rail presentation.
 * @summary Mirrors the host application's menu preview shape: leaves, dropdown parents and
 * separator sections whose children nest dropdown parents, so the rail shows depth-0 group dots,
 * clickable icon-only children and the hidden depth-3+ lists the collapsed presentation defines.
 */
const railPreviewItems: IDcfMenuItem[] = [
  { label: 'Dashboard', icon: 'dashboard', url: '/dashboard' },
  {
    label: 'Alfred',
    icon: 'mood-smile',
    children: [
      { label: 'Categories', icon: 'tag', url: '/Demos/categories' },
      { label: 'Users', icon: 'users', url: '/model/User' },
      { label: 'Demos', icon: 'flask', url: '/model/Demo' },
    ],
  },
  {
    label: 'Components',
    separator: true,
    children: [
      {
        label: 'Menu',
        icon: 'menu-2',
        children: [
          { label: 'Default', url: '/components/menu/default' },
          { label: 'Collapsed', url: '/components/menu/collapsed' },
          { label: 'Filtered', url: '/components/menu/filtered' },
        ],
      },
      {
        label: 'Toast',
        icon: 'bell',
        children: [
          { label: 'All Color Variants', url: '/components/toast/colors' },
          { label: 'Baseline', url: '/components/toast/baseline' },
          { label: 'Stacked', url: '/components/toast/stacked' },
        ],
      },
    ],
  },
  {
    label: 'Pages',
    separator: true,
    children: [
      { label: 'Login Page', icon: 'lock', url: '/pages/login' },
      { label: 'Model Page', icon: 'database', url: '/pages/model' },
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

/**
 * @description Module-level menu controller for the drawer story's open button.
 * @summary The class wraps the same module-global registry from @ionic/core that the
 * component-injected controller uses, so toggling here reaches the story's own ion-menu.
 */
const drawerMenuController = new MenuController();

const meta: Meta<DcfIMenuComponent> = {
  title: 'For Angular/Imenu',
  component: DcfIMenuComponent,
  ...getStoryMeta(
    [DcfLogoComponent],
    [
      // Story-level router: the menu pipeline resolves routes from this tree (menu.stories.ts
      // mirrors it). `withDisabledInitialNavigation` keeps the canvas URL out of the in-canvas
      // router.
      provideRouter(storybookRoutes, withDisabledInitialNavigation()),
    ],
    {
      parameters: {
        layout: 'fullscreen',
        docs: {
          description: {
            component:
              'Ionic-native variant of the navigation menu: the TailAdmin sidebar hosted inside an ' +
              'ion-menu, gaining swipe gestures, overlay/reveal/push transitions and menu-controller ' +
              'control while keeping the full inherited menu pipeline. Every story passes a unique ' +
              '`contentId` so ion-menu instances never target each other on a docs page.',
          },
        },
      },
      render: (args) => ({
        props: {
          collapseButtonPosition: 'inline',
          borders: 'all',
          hoverable: true,
          ...args,
          ...menuStateFor(args),
        },
        template: `
      <div class="flex h-screen bg-gray-50 dark:bg-gray-950">
        <ngx-decaf-imenu
          [theme]="theme"
          [(collapsed)]="collapsed"
          [(fixed)]="fixed"
          [collapsible]="collapsible"
          [breakpoint]="breakpoint"
          [collapseButtonPosition]="collapseButtonPosition"
          [borders]="borders"
          [hoverable]="hoverable"
          [contentId]="contentId"
          [type]="type"
          [glassEffect]="glassEffect"
          [items]="items"
        >
          <ngx-decaf-logo menuHeader [collapsed]="collapsed() && !fixed()" title="Decaf App" subtitle="v1.0.0" />
        </ngx-decaf-imenu>
        <main [attr.id]="contentId" class="flex-1 p-8 overflow-auto">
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
              (click)="collapsed.set(false); fixed.set(false)"
            >
              Expand unpinned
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
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Ionic Menu</h1>
          <p class="mt-2 text-gray-600 dark:text-gray-400">
            TailAdmin sidebar wrapped in a native ion-menu: the same route-driven tree, rail
            collapsing and pin button, plus Ionic drawer capabilities. Use the toggles above — or
            the sidebar pin button, which cycles rail → expanded unpinned → pinned → rail — to
            change the menu state. A completed navigation auto-collapses the expanded unpinned
            rail.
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

type Story = StoryObj<DcfIMenuComponent>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Desktop pane look: the expanded sidebar pinned open at a wide viewport (flat: glass shows only when it opens over the page), ' +
          'rendering the items tree (leaf, dropdown parent, separator section) through the ' +
          'shared menu list renderer, with the brand block projected through the menuHeader slot.',
      },
    },
  },
  args: {
    theme: undefined,
    contentId: 'imenu-default-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    // seeded pinned: an unpinned menu on a wide viewport auto-collapses to the hover rail
    fixed: true,
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const CollapsedRail: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Icon-only rail (collapsed=true, the 3-state cycle start): labels and chevrons hidden, ' +
          'icons centered, depth-0 groups rendered as "..." dots markers with clickable icon ' +
          'children. Hovering the rail ' +
          'debounce-expands it (200ms open / 1000ms close) into the expanded unpinned state — a ' +
          'real state write, never a CSS-only reveal — and a completed navigation collapses it ' +
          'back even with the pointer still over the panel.',
      },
    },
  },
  args: {
    contentId: 'imenu-rail-content',
    collapsed: true,
    collapsible: true,
    breakpoint: 1200,
    fixed: false,
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const Pinned: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Pinned pane (fixed=true with type=push): the open panel stays in flow and pushes the ' +
          'content aside instead of overlaying it, like a persistent desktop sidebar.',
      },
    },
  },
  args: {
    contentId: 'imenu-pinned-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    type: 'push',
    glassEffect: true,
    items: imenuItems,
  },
};

export const GlassOff: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Same as Default with glassEffect disabled: the opaque panel with its solid background ' +
          'and border, for A/B comparison against the frosted-glass treatment.',
      },
    },
  },
  args: {
    contentId: 'imenu-glass-off-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    type: 'overlay',
    glassEffect: false,
    items: imenuItems,
  },
};

export const Drawer: Story = {
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
    docs: {
      description: {
        story:
          'Below the breakpoint (mobile1 viewport) the ion-menu becomes an overlay drawer: open ' +
          'it with the button, a swipe from the left edge (swipeGesture) or MenuController, and ' +
          'it auto-closes on leaf navigation (autoCloseOnNavigate, default on).',
      },
    },
  },
  render: (args) => ({
    props: {
      collapseButtonPosition: 'inline',
      borders: 'all',
      hoverable: true,
      ...args,
      ...menuStateFor(args),
      drawerToggle: () => void drawerMenuController.toggle(),
    },
    template: `
      <div class="flex h-screen bg-gray-50 dark:bg-gray-950">
        <ngx-decaf-imenu
          [(collapsed)]="collapsed"
          [(fixed)]="fixed"
          [collapsible]="collapsible"
          [breakpoint]="breakpoint"
          [collapseButtonPosition]="collapseButtonPosition"
          [borders]="borders"
          [hoverable]="hoverable"
          [contentId]="contentId"
          type="overlay"
          [glassEffect]="glassEffect"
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
        </ngx-decaf-imenu>
        <main [attr.id]="contentId" class="flex-1 p-6 overflow-auto">
          <div class="mb-6">
            <button
              type="button"
              class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              (click)="drawerToggle()"
            >
              Open drawer
            </button>
          </div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Ionic Drawer</h1>
          <p class="mt-2 text-gray-600 dark:text-gray-400">
            Below the breakpoint the sidebar is an overlay drawer: open it with the button, a
            swipe from the left edge, or the menu controller. Tapping a leaf closes it
            automatically and emits navigateEvent.
          </p>
        </main>
      </div>
    `,
  }),
  args: {
    contentId: 'imenu-drawer-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: false,
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const InteractiveStates: Story = {
  name: 'Interactive states',
  parameters: {
    docs: {
      description: {
        story:
          'Playground with live two-way collapsed/fixed signals: the canvas buttons above and the ' +
          'sidebar pin button write the same signals (collapsed/fixed readout shown inline). ' +
          'Starts unpinned, so the menu auto-collapses to the hover rail on wide viewports; the ' +
          'pin button cycles rail → expanded unpinned → pinned → rail.',
      },
    },
  },
  args: {
    contentId: 'imenu-interactive-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: false,
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const ExpandedUnpinned: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Expanded unpinned state (collapsed=false, fixed=false), the middle of the 3-state pin ' +
          'cycle: opened by hover, by the pin button or by the shared header toggle — which never ' +
          'decides fixedness. This is the state a completed navigation auto-collapses back to the ' +
          'rail: click any leaf in the canvas and watch the readout flip to collapsed=true.',
      },
    },
  },
  args: {
    contentId: 'imenu-expanded-unpinned-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: false,
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
  // The component's media effect collapses an unpinned menu on wide viewports, so the state is
  // forced after render through the shared "Expand unpinned" canvas button (scoped to this
  // story's contentId so it hits the right canvas on a docs page).
  play: async () => {
    document.querySelector<HTMLButtonElement>('#imenu-expanded-unpinned-content .imenu-expand-unpinned')?.click();
  },
};

export const RailSeparatorMarkers: Story = {
  name: 'Rail group markers',
  parameters: {
    docs: {
      description: {
        story:
          'Icons-only rail over a shell-like items tree: each depth-0 group renders the ' +
          '"..." ti-dots marker (group label as tooltip/aria-label) instead of its control, group ' +
          'children stay as icon rows with tooltips, and depth-3+ lists ' +
          'stay hidden by the collapsed presentation. Hovering still debounce-expands the rail to ' +
          'reveal every label.',
      },
    },
  },
  args: {
    contentId: 'imenu-rail-markers-content',
    collapsed: true,
    collapsible: true,
    breakpoint: 1200,
    fixed: false,
    type: 'overlay',
    glassEffect: true,
    items: railPreviewItems,
  },
};

export const CollapseButtonInline: Story = {
  name: 'Collapse button inline',
  parameters: {
    docs: {
      description: {
        story:
          'Default collapse button position (`collapseButtonPosition="inline"`): the icon-only ' +
          'button shares the logo row when open; in the collapsed rail it sits over the logo place ' +
          'and is revealed by keyboard focus (the pointer never reveals it in the default hoverable mode).',
      },
    },
  },
  args: {
    contentId: 'imenu-inline-collapse-button-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    collapseButtonPosition: 'inline',
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const CollapseButtonBelow: Story = {
  name: 'Collapse button below',
  parameters: {
    docs: {
      description: {
        story:
          'Stacked layout (`collapseButtonPosition="below"`): the labelled pin button sits under ' +
          'the logo in every desktop state, as before the inline default.',
      },
    },
  },
  args: {
    contentId: 'imenu-below-collapse-button-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    collapseButtonPosition: 'below',
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const BordersNone: Story = {
  name: 'Borders none',
  parameters: {
    docs: {
      description: {
        story: 'No horizontal separator lines (`borders="none"`); the vertical edge stays.',
      },
    },
  },
  args: {
    contentId: 'imenu-borders-none-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    borders: 'none',
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const BordersTop: Story = {
  name: 'Borders top',
  parameters: {
    docs: {
      description: {
        story: 'Only the line under the logo (`borders="top"`, explicit top is kept with inline).',
      },
    },
  },
  args: {
    contentId: 'imenu-borders-top-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    borders: 'top',
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const BordersBottom: Story = {
  name: 'Borders bottom',
  parameters: {
    docs: {
      description: {
        story: 'Only the line above the footer (`borders="bottom"`); the inline default fallback.',
      },
    },
  },
  args: {
    contentId: 'imenu-borders-bottom-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    borders: 'bottom',
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const BordersAllBelow: Story = {
  name: 'Borders all (below)',
  parameters: {
    docs: {
      description: {
        story: 'Both separator lines (`borders="all"` with `collapseButtonPosition="below"` so the top line is kept).',
      },
    },
  },
  args: {
    contentId: 'imenu-borders-all-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    collapseButtonPosition: 'below',
    borders: 'all',
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const HoverableFalse: Story = {
  name: 'Hoverable false',
  parameters: {
    docs: {
      description: {
        story:
          'Two-state mode (`hoverable: false`): only open (pinned, pushing the page) or closed (rail), ' +
          'no hover or focus expansion, starts open unless a saved choice says closed. The collapse ' +
          'button icon points left when open and right in the closed rail.',
      },
    },
  },
  args: {
    contentId: 'imenu-hoverable-false-content',
    collapsed: false,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    hoverable: false,
    type: 'overlay',
    glassEffect: true,
    items: imenuItems,
  },
};

export const RailFallbackIcon: Story = {
  name: 'Rail fallback icon',
  parameters: {
    docs: {
      description: {
        story:
          'Collapsed rail with items that declare no icon: each shows the fallback `ti-file` ' +
          '(`MENU_FALLBACK_ICON`) instead of a blank row; items that declare an icon keep it.',
      },
    },
  },
  args: {
    contentId: 'imenu-rail-fallback-icon-content',
    collapsed: true,
    collapsible: true,
    breakpoint: 1200,
    fixed: false,
    type: 'overlay',
    glassEffect: true,
    items: [
      { label: 'Dashboard', icon: 'dashboard', url: '/dashboard' },
      { label: 'Reports', url: '/reports' },
      { label: 'Library', children: [{ label: 'Documents', url: '/docs' }] },
    ],
  },
};

/**
 * Dark mode: the pinned menu under the forced dark palette (rail, flyouts and glass effect all
 * carry `dark:` variants). Enters in dark mode — the story decorator applies `dcf-palette-dark`
 * on mount (the same contract the toolbar global uses); the toolbar Theme global flips back to
 * light. The menu is itself the shell, so it takes no frame.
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
    contentId: 'imenu-dark-mode-content',
    collapsed: true,
    collapsible: true,
    breakpoint: 1200,
    fixed: true,
    glassEffect: true,
  },
};

export const MenuMain: Story = {
  name: 'Menu main content',
  parameters: {
    docs: {
      description: {
        story:
          'Application content in the `menuMain` place: it replaces the item list and scrolls in the ' +
          'same region, between the header and the footer. The content reads the rail state (here the ' +
          '`collapsed` signal; in an app, `NgxMenuService.collapsed()` / `fixed()`).',
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...menuStateFor(args) },
    template: `
      <div class="flex h-screen bg-gray-50 dark:bg-gray-950">
        <ngx-decaf-imenu [contentId]="contentId" [(collapsed)]="collapsed" [(fixed)]="fixed">
          <div menuHeader class="px-4 py-5 font-bold text-gray-900 dark:text-white">Decaf</div>
          <div menuMain class="px-3 text-sm text-gray-700 dark:text-gray-200">
            @if (collapsed() && !fixed()) {
              <p class="text-center">3</p>
            } @else {
              <p class="font-medium">Open tasks</p>
              <p>3 waiting for review</p>
            }
          </div>
          <div menuFooter class="px-4 py-2 text-xs text-gray-500">v1.0.0</div>
        </ngx-decaf-imenu>
        <main [attr.id]="contentId" class="flex-1 p-8 text-gray-900 dark:text-white">Page</main>
      </div>
    `,
  }),
  args: { contentId: 'imenu-menu-main-content', collapsed: false, fixed: true },
};

export const MenuTop: Story = {
  name: 'Menu top content',
  parameters: {
    docs: {
      description: {
        story:
          'Application content in the `menuTop` place renders at the top of the scrolling nav above the item list; the list stays below it.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, ...menuStateFor(args) },
    template: `
      <div class="flex h-screen bg-gray-50 dark:bg-gray-950">
        <ngx-decaf-imenu [contentId]="contentId" [items]="items" [(collapsed)]="collapsed" [(fixed)]="fixed">
          <div menuHeader class="px-4 py-5 font-bold text-gray-900 dark:text-white">Decaf</div>
          <div menuTop class="px-3 pb-2">
            <input
              type="search"
              placeholder="Filter menu"
              class="w-full rounded-md border border-gray-200 bg-white px-2 py-1 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
            />
          </div>
          <div menuFooter class="px-4 py-2 text-xs text-gray-500">v1.0.0</div>
        </ngx-decaf-imenu>
        <main [attr.id]="contentId" class="flex-1 p-8 text-gray-900 dark:text-white">Page</main>
      </div>
    `,
  }),
  args: { contentId: 'imenu-menu-top-content', collapsed: false, fixed: true, items: imenuItems },
};

export const TokenOverride: Story = {
  name: 'Colour and width tokens',
  parameters: {
    docs: {
      description: {
        story:
          'A consumer theme by token only: the four `--dcf-menu-*` colours and the open width set on ' +
          'an ancestor, with no CSS over the component. Compare with `Pinned` in both palettes.',
      },
    },
  },
  decorators: [
    componentWrapperDecorator(
      (story) =>
        `<div style="--dcf-menu-background:#102a43;--dcf-menu-text:#f0f4f8;--dcf-menu-hover:#243b53;` +
        `--dcf-menu-active:#334e68;--dcf-sidebar-width-expanded:280px">${story}</div>`
    ),
  ],
  args: {
    contentId: 'imenu-token-content',
    collapsed: false,
    fixed: true,
    collapsible: true,
    breakpoint: 1200,
    glassEffect: false,
    items: imenuItems,
  },
};
