import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfHeaderComponent } from '../lib/components/structure/header/header.component';
import { DcfLangToggleButtonComponent } from '../lib/components/utils/lang-toggle/lang-toggle-button.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/lang-toggle
 * @description Storybook stories for DcfLangToggleButtonComponent in the standard meta pattern
 * (real component as the meta target, helper-owned shell).
 * @summary Covers the default canvas (icon mode, Controls-driven), the bordered icon-only
 * toggle, the full-label mode and the header placement, where the toggle renders inside
 * `ngx-decaf-header` next to the theme toggle. The closing `Dark mode` story enters in dark (a
 * story decorator forces `dcf-palette-dark` on mount) and carries the in-canvas theme toggle
 * button. Selecting a language in any story calls `TranslateService.use` — every translated
 * string re-renders reactively — and persists the choice to local storage under `dcf-lang`.
 * The `languages`, `fill`, `size`, `shape` and `className` inputs stay Controls-driven on the
 * Default canvas.
 */

const meta: Meta<DcfLangToggleButtonComponent> = {
  title: 'For Angular/Utils/Lang Toggle',
  component: DcfLangToggleButtonComponent,
  ...getStoryMeta([DcfHeaderComponent, DcfThemeToggleButtonComponent], [], {
    parameters: {
      layout: 'centered',
      docs: {
        description: {
          component:
            'Language toggle with an icon mode (default) and a full-label mode. Opens the library dropdown listing the available languages; switching reactively re-translates the UI and persists the choice under the `dcf-lang` storage key.',
        },
      },
    },
    args: {
      theme: undefined,
      mode: 'icon',
      borders: false,
    },
    argTypes: {
      mode: {
        control: 'inline-radio',
        options: ['icon', 'full'],
        description: 'Icon-only button or the active language label',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfLangToggleButtonComponent>;

export const Default: Story = {};

export const Icon: Story = {
  name: 'Icon',
  args: {
    mode: 'icon',
    borders: true,
  },
};

export const Full: Story = {
  name: 'Full',
  args: {
    mode: 'full',
    borders: true,
  },
};

export const InHeader: Story = {
  name: 'In header',
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<ngx-decaf-header title="Dashboard" style="width: 100%" />`,
  }),
};

/**
 * Dark mode: both display modes under the dark palette. Enters in dark mode — the story
 * decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global uses) —
 * and the in-canvas theme toggle button flips to light and back inside the story.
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
      <div class="flex flex-wrap items-center gap-6">
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-lang-toggle-button mode="icon" [borders]="true" />
          <small class="text-gray-500">icon mode</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-lang-toggle-button mode="full" [borders]="true" />
          <small class="text-gray-500">full mode</small>
        </div>
        <div class="flex flex-col items-center gap-1">
          <ngx-decaf-lang-toggle-button mode="full" [borders]="false" />
          <small class="text-gray-500">full, borderless (fill clear)</small>
        </div>
      </div>
      <p class="mt-4 text-xs text-gray-500 dark:text-gray-400">
        Click a toggle to open the language dropdown; selecting an entry re-translates the UI and
        persists the choice under <code>dcf-lang</code>.
      </p>
    `,
      'Lang Toggle Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-header [theme]="theme"></ngx-decaf-header>`,
  }),
};
