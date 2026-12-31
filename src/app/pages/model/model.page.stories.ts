/**
 * @module stories/model.page.stories
 * @description Storybook stories for the production ModelPage in the standard meta pattern
 * (helper-owned shell, no hand-rolled decorators).
 * @summary Exercises the Category list and CRUD form states on the real SessionRamAdapter seed
 * (the upstream `stories/seed.ts` pattern): the same bootstrap chain the demo app uses —
 * SessionRamAdapter flavour and idempotent canonical seed live in the helper's `providers`
 * argument — minus the router, whose route parameters the page accepts as component inputs, and
 * minus the environment contract, which `preview.ts` provides globally. The page already renders
 * its own `ion-content` page chrome, so the helper's bare `ion-app` frame (the `component` shell)
 * is its exact routed habitat: the `page` shell would nest `ion-content` inside `ion-content`,
 * which collapses (`contain: size` + `height: 100%` against an auto-height card). The closing
 * `Dark mode` story enters in dark (a story decorator forces `dcf-palette-dark` on mount); the
 * page fills the canvas, so it renders without the `darkModeTemplate` frame — the toolbar Theme
 * global flips back to light.
 */
import { CommonModule } from '@angular/common';
import { inject, provideAppInitializer } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { TranslateService } from '@ngx-translate/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { ModelPage } from './model.page';
import { seedRamData } from '../../ram/seed';
import en from '../../../assets/i18n/en.json';
import libEn from '../../../lib/i18n/data/en.json';
import {
  DcfCrudFieldComponent,
  DcfCrudFormComponent,
  DcfInputFieldComponent,
  DcfLayoutComponent,
  DcfPasswordFieldComponent,
  DcfRadioComponent,
  DcfTextAreaComponent,
} from '../../../lib/components';
import { NgxRenderingEngine, provideDecafDbAdapter, SessionRamAdapter } from '../../../lib/engine';
import { getStoryMeta } from 'src/stories/utils/story-meta';

// Ensure production components are registered in the dynamic engine for canvas rendering,
// mirroring ModelPage's constructor pins (defense-in-depth against storybook hot reloads).
NgxRenderingEngine.registerComponent('ngx-decaf-crud-form', DcfCrudFormComponent, true);
NgxRenderingEngine.registerComponent('ngx-decaf-crud-field', DcfCrudFieldComponent, true);
NgxRenderingEngine.registerComponent('ngx-decaf-layout', DcfLayoutComponent, true);
NgxRenderingEngine.registerComponent('ngx-decaf-input', DcfInputFieldComponent, true);
NgxRenderingEngine.registerComponent('ngx-decaf-text-area', DcfTextAreaComponent, true);
NgxRenderingEngine.registerComponent('ngx-decaf-radio', DcfRadioComponent, true);
NgxRenderingEngine.registerComponent('ngx-decaf-password-field', DcfPasswordFieldComponent, true);

const meta: Meta<ModelPage> = {
  title: 'For Angular/Pages/Model',
  component: ModelPage,
  ...getStoryMeta(
    [CommonModule],
    [
      provideDecafDbAdapter(SessionRamAdapter),
      // Bootstrap parity with app.config.ts: seed the canonical Category records once the
      // translate service is ready, so list/form stories render deterministic data.
      // Component translations live in the bundled lib catalog; the app catalog layers on top.
      provideAppInitializer(async () => {
        const translate = inject(TranslateService);
        translate.setTranslation('en', libEn, true);
        translate.setTranslation('en', en, true);
        translate.use('en');
        await seedRamData();
      }),
    ],
    {
      render: (args) => ({
        props: args,
        template: `<app-model class="ion-page h-full" [modelName]="modelName" [operation]="operation" [modelId]="modelId" />`,
      }),
    }
  ),
};

export default meta;
type Story = StoryObj<ModelPage>;

export const CategoryList: Story = {
  name: 'Category list',
  args: { modelName: 'CategoryModel', route: '/Demos/categories' },
};

export const CategoryCreate: Story = {
  name: 'Category create',
  args: { modelName: 'CategoryModel', route: '/Demos/categories', operation: OperationKeys.CREATE },
};

export const CategoryRead: Story = {
  name: 'Category read',
  args: { modelName: 'CategoryModel', route: '/Demos/categories', operation: OperationKeys.READ, modelId: '1' },
};

export const CategoryUpdate: Story = {
  name: 'Category update',
  args: { modelName: 'CategoryModel', route: '/Demos/categories', operation: OperationKeys.UPDATE, modelId: '1' },
};

export const CategoryDelete: Story = {
  name: 'Category delete',
  args: { modelName: 'CategoryModel', route: '/Demos/categories', operation: OperationKeys.DELETE, modelId: '1' },
};

/**
 * Dark mode: the routed model page (list or CRUD form, per the story args) under the dark
 * palette. Enters in dark — the story decorator applies `dcf-palette-dark` on mount (the same
 * contract the toolbar global uses). The page fills the canvas, so it renders without the
 * `darkModeTemplate` frame; the toolbar Theme global flips back to light.
 */
export const DarkMode: Story = {
  name: 'Dark mode',
  args: { modelName: 'CategoryModel', route: '/Demos/categories' },
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: (args) => ({
    props: args,
    template: `<app-model class="ion-page h-full" [modelName]="modelName" [operation]="operation" [modelId]="modelId" />`,
  }),
};
