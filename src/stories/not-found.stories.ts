import { provideRouter } from '@angular/router';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfCardComponent } from '../lib/components/card/card.component';
import { DcfNotFoundComponent } from '../lib/components/utils/not-found/not-found.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/not-found
 * @description Storybook stories for DcfNotFoundComponent (404 page) in the standard meta
 * pattern (real component as the meta target, helper-owned shell, no hand-rolled decorators).
 * @summary Covers the default 404 rendering (footer hidden while `appName` is empty) and the
 * branded variant with `appName`, plus the closing `Dark mode` story — it enters in dark (a
 * story decorator forces `dcf-palette-dark` on mount) and carries the in-canvas theme toggle
 * button over both variants. The `notFound.*` i18n keys drive the title, message and
 * back-button copy. The home-navigation button resolves through the router: the story-level
 * provider adds a home/catch-all route target so `navigateByUrl('/')` does not reject (the old
 * `DummyPageComponent` idea is banned — the standalone, already-imported `DcfCardComponent` is
 * the harmless target; nothing renders since no `router-outlet` exists in the canvas).
 */

const meta: Meta<DcfNotFoundComponent> = {
  title: 'For Angular/Feedback/Not Found',
  component: DcfNotFoundComponent,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    [
      // The home button navigates programmatically, so the router needs a match for '/' —
      // story-local component classes are banned by the meta pattern, so the (already
      // standalone, already imported) card component is the harmless navigation target.
      provideRouter([
        { path: '', component: DcfCardComponent },
        { path: '**', component: DcfCardComponent },
      ]),
    ],
    {
      parameters: {
        layout: 'fullscreen',
        docs: {
          description: {
            component:
              '404 page with the error illustration, translated title and a home button navigating to `homeRoute`. Uses the `notFound.*` i18n keys.',
          },
        },
      },
      args: {
        theme: undefined,
        appName: '',
        homeRoute: '/',
      },
    }
  ),
};

export default meta;
type Story = StoryObj<DcfNotFoundComponent>;

export const Default: Story = {
  name: 'Default',
};

export const WithAppName: Story = {
  name: 'With app name',
  args: {
    appName: 'SaaSKit',
    homeRoute: '/',
  },
};

/**
 * Dark mode: the unbranded and branded 404 variants under the dark palette. Enters in dark
 * mode — the story decorator applies `dcf-palette-dark` on mount (the same contract the
 * toolbar global uses) — and the in-canvas theme toggle button flips to light and back inside
 * the story.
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
      <div class="space-y-6">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Default</h4>
          <div class="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
            <ngx-decaf-not-found appName="" homeRoute="/" />
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">With app name</h4>
          <div class="relative overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
            <ngx-decaf-not-found appName="SaaSKit" homeRoute="/" />
          </div>
        </div>
      </div>
    `,
      'Not Found Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-not-found [theme]="theme"></ngx-decaf-not-found>`,
  }),
};
