/**
 * @module stories/dashboard.page
 * @description Storybook stories for the model-driven dashboard (`/dashboard` route) in the
 * standard meta pattern (helper-owned shell, no hand-rolled decorators).
 * @summary The route has no page component of its own: the default page renders the
 * `DashboardLayout` model through `ngx-decaf-renderer`. These stories do the same inside the
 * helper's `page` shell (`ion-content` + container + card, the default page habitat): the model's
 * `@uilayout` metadata drives the canvas (three titled rows of empty states and child CRUD
 * forms, spaced by the gap the layout declares), the dynamic registry resolves the rendered
 * components (the model module imports the library), and every i18n key (`layouts.dashboard.*`)
 * comes from the app catalogs loaded by `preview.ts`. The operation is CREATE, the operation the
 * route resolves for a form-only model. The closing `Dark mode` story enters in dark (a story
 * decorator forces `dcf-palette-dark` on mount); the toolbar Theme global flips back to light.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DashboardLayout } from '../app/layouts/DashboardLayout';
import { DcfRendererComponent } from '../lib/components/renderer/renderer.component';
import { getStoryMeta } from './utils/story-meta';

const render = (): { props: Record<string, unknown>; template: string } => ({
  props: { model: new DashboardLayout(), operation: OperationKeys.CREATE },
  template: `<ngx-decaf-renderer [model]="model" [operation]="operation" />`,
});

const meta: Meta<DcfRendererComponent> = {
  title: 'For Angular/Pages/Dashboard',
  component: DcfRendererComponent,
  ...getStoryMeta([], [], { render }, 'page'),
};
export default meta;
type Story = StoryObj<DcfRendererComponent>;

export const Default: Story = {};

/**
 * Dark mode: the model-driven dashboard under the dark palette. Enters in dark — the story
 * decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global uses); the
 * toolbar Theme global flips back to light.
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
  render,
};
