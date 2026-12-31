import { Component, inject } from '@angular/core';
import { provideRouter, ROUTES, withDisabledInitialNavigation } from '@angular/router';
import { IonRouterOutlet } from '@ionic/angular';
import type { Decorator, Meta, StoryObj } from '@storybook/angular-vite';
import { enterDarkMode } from 'src/stories/utils/dark-mode';
import { applicationConfig, moduleMetadata } from '@storybook/angular-vite';
import { DcfIconComponent } from '../../icon/icon.component';
import { DcfShellComponent } from './shell.component';
import { ShellMenu, ShellModel } from './ShellModel';
import { NgxMenuService } from '../../../services/menu/menu.service';
import { provideDecafMenu } from '../../../shared/providers';
import type { IDcfRouteOptions } from '../../../shared/types';

/**
 * @module stories/shell
 * @description Storybook stories for DcfShellComponent, the routed application shell layout.
 * @summary Covers the shell hosted around its outlet (route-driven menu, shared header, content outlet), the
 * full-width content when `NgxMenuService.visible()` is false, a customized
 * {@link ShellModel} record proving the model fields drive the hosted inputs, and the inset
 * mode (`ShellModel.inset`) pinned and collapsed in both palettes.
 */

/**
 * @description Placeholder page rendered by the shell's router outlet.
 */
@Component({
  standalone: true,
  template: `
    <div class="p-8">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Page content</h1>
      <p class="mt-2 text-gray-600 dark:text-gray-400">Rendered inside the shell's <code>ion-router-outlet</code>.</p>
    </div>
  `,
})
class DummyPageComponent {}

/**
 * @description Route tree with `menu` metadata so the shell's imenu builds its tree from the
 * routes (the shell passes no `items` input — the menu stays route-driven).
 */
const storybookRoutes: IDcfRouteOptions[] = [
  {
    path: '',
    menu: { label: 'Workspace', separator: true },
    children: [
      { path: '', component: DummyPageComponent, menu: { label: 'Dashboard', icon: 'dashboard' } },
      { path: 'categories', component: DummyPageComponent, menu: { label: 'Categories', icon: 'tag' } },
    ],
  },
  {
    path: 'system',
    menu: { label: 'System', separator: true },
    children: [{ path: 'settings', component: DummyPageComponent, menu: { label: 'Settings', icon: 'settings' } }],
  },
];

@Component({
  standalone: true,
  imports: [DcfIconComponent],
  template: `
    <div
      class="flex items-center gap-3 px-3 py-2 text-theme-sm text-gray-700 dark:text-gray-200"
      [class.justify-center]="menuService.collapsed()"
    >
      <ngx-decaf-icon name="user-circle" [size]="24" />
      @if (!menuService.collapsed()) {
        <div class="flex flex-col min-w-0">
          <span class="font-medium truncate">Ada Lovelace</span>
          <span class="text-xs text-gray-500 dark:text-gray-400 truncate">ada&#64;decaf.dev</span>
        </div>
      }
    </div>
  `,
})
class ShellCustomFooterComponent {
  protected readonly menuService = inject(NgxMenuService);
}

const footerExtraRoutes: IDcfRouteOptions[] = [
  {
    path: 'help',
    component: DummyPageComponent,
    menu: { label: 'Help & Docs', icon: 'help', footer: true },
  },
];

/**
 * @description Story-level router provider shared by every shell story.
 * @summary `withDisabledInitialNavigation` keeps the canvas URL out of the in-canvas router,
 * mirroring imenu.stories.ts.
 */
const shellApplicationConfig = applicationConfig({
  providers: [provideRouter(storybookRoutes, withDisabledInitialNavigation())],
});

const meta: Meta<DcfShellComponent> = {
  title: 'For Angular/Shell',
  component: DcfShellComponent,
  decorators: [shellApplicationConfig, moduleMetadata({ imports: [DcfShellComponent] })],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Routed application shell: ion-split-pane hosting the route-driven lateral imenu ' +
          'beside a content column (shared header on top, router outlet below). Configuration ' +
          'arrives as a ShellModel — instance input, registered name or repository record via ' +
          'modelId — and maps 1:1 onto the hosted components. No ion-app inside: the app root ' +
          'keeps the single Ionic root.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<{ shellModel?: ShellModel }>;

export const Default: Story = {
  args: { theme: undefined },
  parameters: {
    docs: {
      description: {
        story:
          'Shell with class defaults: sidebar (glass only when opened over the page by hover) with the brand logo in the menuHeader slot, ' +
          'search + theme + language controls in the header, and the route-driven menu tree. ' +
          'Every default equals the application shell this component replaces.',
      },
    },
  },
  render: () => ({
    template: `<ngx-decaf-shell [theme]="theme" />`,
  }),
};

export const CustomModel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A customized ShellModel instance passed through the model input: opaque menu panel, ' +
          'search hidden, language toggle in full mode and a titled brand block in the menu ' +
          'header slot — proving model fields reach the matching hosted inputs.',
      },
    },
  },
  args: {
    shellModel: new ShellModel({
      menu: { when: '(min-width: 1200px)', glassEffect: false },
      header: { showSearch: false, showLangButton: 'full' },
      logo: { title: 'Decaf App', subtitle: 'v1.0.0' },
    }),
  },
  render: (args) => ({
    props: { model: args?.shellModel },
    template: `<ngx-decaf-shell [model]="model" />`,
  }),
};

export const MenuOptions: Story = {
  name: 'Menu options',
  parameters: {
    docs: {
      description: {
        story:
          'ShellMenu options forwarded to the hosted imenu: `hoverable: false` (open/closed only), ' +
          '`collapseButtonPosition: "below"` (stacked labelled button) and `borders: "top"` (line ' +
          'under the logo, kept even with the inline default).',
      },
    },
  },
  args: {
    shellModel: new ShellModel({
      menu: { hoverable: false, collapseButtonPosition: 'below', borders: 'top' },
    }),
  },
  render: (args) => ({
    props: { model: args?.shellModel },
    template: `<ngx-decaf-shell [model]="model" />`,
  }),
};

export const FooterItems: Story = {
  name: 'Footer items',
  decorators: [
    applicationConfig({
      providers: [{ provide: ROUTES, multi: true, useValue: footerExtraRoutes }],
    }),
  ],
  parameters: {
    docs: {
      description: {
        story:
          'Routes marked with `menu.footer: true` render in the sticky footer area while primary items stay above.',
      },
    },
  },
  render: () => ({
    template: `<ngx-decaf-shell />`,
  }),
};

export const CustomFooterComponent: Story = {
  name: 'Custom footer component',
  decorators: [
    applicationConfig({
      providers: [
        { provide: ROUTES, multi: true, useValue: footerExtraRoutes },
        provideDecafMenu({ footer: ShellCustomFooterComponent }),
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        story:
          'A custom footer component configured through `provideDecafMenu({ footer })` replaces fallback footer items and adapts to `NgxMenuService.collapsed()`.',
      },
    },
  },
  render: () => ({
    template: `<ngx-decaf-shell />`,
  }),
};

/**
 * @description Clears the persisted menu choice so a story starts in its configured state.
 * @summary The menu restores an explicit `collapsed`/`fixed` choice from `NgxStorage`
 * (`dcf-menu-state`); removing it before mount keeps the inset stories deterministic.
 * @return {Decorator} Story decorator clearing the stored menu state.
 */
const clearMenuState = (): Decorator => (Story) => {
  localStorage.removeItem('dcf-menu-state');
  return Story();
};

export const InsetPinned: Story = {
  name: 'Inset pinned',
  decorators: [clearMenuState()],
  parameters: {
    docs: {
      description: {
        story:
          'Inset mode (`inset: true`): the split pane paints the frame, the menu takes the frame ' +
          'colour with no vertical edge, and the page column becomes a rounded, ringed panel clipped ' +
          'around the shared header. `hoverable: false` starts it pinned open; switch the Storybook ' +
          'toolbar Theme to Dark to compare the palette.',
      },
    },
  },
  args: {
    shellModel: new ShellModel({ inset: true, menu: new ShellMenu({ hoverable: false }) }),
  },
  render: (args) => ({
    props: { model: args?.shellModel },
    template: `<ngx-decaf-shell [model]="model" />`,
  }),
};

export const InsetCollapsed: Story = {
  name: 'Inset collapsed',
  decorators: [clearMenuState()],
  parameters: {
    docs: {
      description: {
        story:
          'Inset mode with the default hoverable menu starting as the 48px rail: the panel sits beside ' +
          'the rail with the same gap as the frame; hovering the rail opens the glass menu over the panel.',
      },
    },
  },
  args: {
    shellModel: new ShellModel({ inset: true }),
  },
  render: (args) => ({
    props: { model: args?.shellModel },
    template: `<ngx-decaf-shell [model]="model" />`,
  }),
};

export const InsetPinnedDark: Story = {
  name: 'Inset pinned (dark)',
  decorators: [clearMenuState(), enterDarkMode()],
  parameters: {
    docs: {
      description: {
        story:
          'Inset mode pinned under the dark palette: the frame sits darker than the panel and the menu ' +
          'text keeps AA contrast over the frame.',
      },
    },
  },
  args: {
    shellModel: new ShellModel({ inset: true, menu: new ShellMenu({ hoverable: false }) }),
  },
  render: (args) => ({
    props: { model: args?.shellModel },
    template: `<ngx-decaf-shell [model]="model" />`,
  }),
};

export const InsetCollapsedDark: Story = {
  name: 'Inset collapsed (dark)',
  decorators: [clearMenuState(), enterDarkMode()],
  parameters: {
    docs: {
      description: {
        story: 'Inset mode in the dark palette with the collapsed rail and the panel beside it.',
      },
    },
  },
  args: {
    shellModel: new ShellModel({ inset: true }),
  },
  render: (args) => ({
    props: { model: args?.shellModel },
    template: `<ngx-decaf-shell [model]="model" />`,
  }),
};

export const MenuMain: Story = {
  name: 'Menu main content',
  parameters: {
    docs: {
      description: {
        story: 'Application content given as `menuMain` reaches the hosted menu and replaces its item list.',
      },
    },
  },
  render: () => ({
    template: `
      <ngx-decaf-shell>
        <div menuMain class="px-3 text-sm text-gray-700 dark:text-gray-200">3 tasks waiting for review</div>
      </ngx-decaf-shell>
    `,
  }),
};

export const MenuTop: Story = {
  name: 'Menu top content',
  parameters: {
    docs: {
      description: {
        story:
          'Application content given as `menuTop` reaches the hosted menu and renders above its item list; the item list stays.',
      },
    },
  },
  render: () => ({
    template: `
      <ngx-decaf-shell>
        <div menuTop class="px-3 pb-2 text-sm text-gray-700 dark:text-gray-200">3 tasks waiting for review</div>
      </ngx-decaf-shell>
    `,
  }),
};

export const MainContent: Story = {
  name: 'Main content',
  decorators: [moduleMetadata({ imports: [IonRouterOutlet] })],
  parameters: {
    docs: {
      description: {
        story:
          'Application panels around the routed page: the element with the `main` attribute replaces the ' +
          'shell outlet and brings its own `ion-router-outlet`; the header stays above.',
      },
    },
  },
  render: () => ({
    template: `
      <ngx-decaf-shell>
        <div main class="flex h-full">
          <div class="relative flex-1"><ion-router-outlet /></div>
          <aside class="w-64 border-l border-gray-200 p-4 text-sm text-gray-700 dark:border-gray-800 dark:text-gray-200">
            Details panel
          </aside>
        </div>
      </ngx-decaf-shell>
    `,
  }),
};
