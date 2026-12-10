/**
 * @module stories/dashboard.page
 * @description Storybook stories for the demo app DashboardPage in the standard meta pattern
 * (helper-owned shell, no hand-rolled decorators).
 * @summary The routed dashboard page host is the meta component and `Default` renders it with no
 * extra wiring: the layout model's metadata drives the canvas (empty states plus the seeded
 * child CRUD forms), the dynamic registry resolves the rendered components, and every i18n key
 * (`layouts.dashboard.*`) comes from the app catalogs loaded by `preview.ts` — the legacy
 * story-level i18n config provider was a duplicate of that global wiring and is gone. The
 * page already renders its own `ion-content` page chrome, so the helper's bare `ion-app` frame
 * (the `component` shell) is its exact routed habitat: the `page` shell would nest `ion-content`
 * inside `ion-content`, which collapses (`contain: size` + `height: 100%` against an auto-height
 * card). The closing `Dark mode` story enters in dark (a story decorator forces
 * `dcf-palette-dark` on mount); the page fills the canvas, so it renders without the
 * `darkModeTemplate` frame — the toolbar Theme global flips back to light.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DashboardPage } from '../app/pages/dashboard/dashboard.page';
import { getStoryMeta } from './utils/story-meta';

const meta: Meta<DashboardPage> = {
  title: 'Pages/Dashboard',
  component: DashboardPage,
  ...getStoryMeta(
    [],
    [],
    {
      render: () => ({
        props: {},
        template: `<app-dashboard class="ion-page h-full" />`,
      }),
    }
  ),
};
export default meta;
type Story = StoryObj<DashboardPage>;

export const Default: Story = {};

/**
 * Dark mode: the routed dashboard page under the dark palette. Enters in dark — the story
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
    template: `<app-dashboard class="ion-page h-full" />`,
  }),
};
