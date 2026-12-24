import { Component, inject } from '@angular/core';
import { provideRouter, ROUTES, withDisabledInitialNavigation } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig, moduleMetadata } from '@storybook/angular-vite';
import { DcfIconComponent } from '../../icon/icon.component';
import { DcfShellComponent } from './shell.component';
import { ShellModel } from './ShellModel';
import { NgxMenuService } from '../../../services/menu/menu.service';
import { provideDecafMenu } from '../../../shared/providers';
import type { IDcfRouteOptions } from '../../../shared/types';

/**
 * @module stories/shell
 * @description Storybook stories for DcfShellComponent, the routed application shell layout.
 * @summary Covers the shell hosted around its outlet (route-driven menu, shared header, content outlet), the
 * full-width content when `NgxMenuService.visible()` is false, and a customized
 * {@link ShellModel} record proving the model fields drive the hosted inputs.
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
          'Shell with class defaults: glass sidebar with the brand logo in the menuHeader slot, ' +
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
