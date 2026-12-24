/**
 * @module stories/login.page.stories
 * @description Storybook stories for the production LoginPage in the standard meta pattern
 * (helper-owned shell, no hand-rolled decorators).
 * @summary Renders the real page (the `LoginForm` model through the unified renderer) with the
 * production engine pins kept verbatim at module level — the private test fixtures claim the
 * same renderer selectors and the engine keeps a single global registration, so the pins stay
 * exactly where the original story had them (the page's own constructor pins are commented out
 * upstream). The router comes from the helper, and the legacy `TranslateModule.forRoot()`
 * import is gone: a second root module would shadow the preview's configured TranslateService
 * and the pipes would render raw keys — `preview.ts` already boots translation with the app
 * catalogs. The page already renders its own `ion-content` page chrome, so the helper's bare
 * `ion-app` frame (the `component` shell) is its exact routed habitat. The closing `Dark mode`
 * story enters in dark (a story decorator forces `dcf-palette-dark` on mount); the page fills
 * the canvas, so it renders without the `darkModeTemplate` frame — the toolbar Theme global
 * flips back to light.
 */
import { CommonModule } from '@angular/common';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { LoginPage } from './login.page';
import { DcfCrudFormComponent } from '../../../lib/components/crud-form/crud-form.component';
import { DcfCrudFieldComponent } from '../../../lib/components/crud-field/crud-field.component';
import { DcfLayoutComponent } from '../../../lib/components/layout/layout.component';
import { DcfInputFieldComponent } from '../../../lib/components/form-elements/input-field/input-field.component';
import { DcfPasswordFieldComponent } from '../../../lib/components/form-elements/password-field/password-field.component';
import { NgxRenderingEngine } from '../../../lib/engine/NgxRenderingEngine';
import { getStoryMeta } from 'src/stories/utils/story-meta';

// Ensure production components are registered in dynamic engine for canvas rendering
NgxRenderingEngine.registerComponent('ngx-decaf-crud-form', DcfCrudFormComponent, true);
NgxRenderingEngine.registerComponent('ngx-decaf-crud-field', DcfCrudFieldComponent, true);
NgxRenderingEngine.registerComponent('ngx-decaf-layout', DcfLayoutComponent, true);
NgxRenderingEngine.registerComponent('ngx-decaf-input', DcfInputFieldComponent, true);
NgxRenderingEngine.registerComponent('ngx-decaf-password-field', DcfPasswordFieldComponent, true);

const meta: Meta<LoginPage> = {
  title: 'For Angular/Pages/Login',
  component: LoginPage,
  ...getStoryMeta([CommonModule], [], {
    render: () => ({
      props: {},
      template: `<app-login class="ion-page h-full" />`,
    }),
  }),
};

export default meta;
type Story = StoryObj<LoginPage>;

export const Default: Story = {};

/**
 * Dark mode: the routed login page under the dark palette. Enters in dark — the story
 * decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global uses). The
 * page fills the canvas, so it renders without the `darkModeTemplate` frame; the toolbar Theme
 * global flips back to light.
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
    props: {},
    template: `<app-login class="ion-page h-full" />`,
  }),
};
