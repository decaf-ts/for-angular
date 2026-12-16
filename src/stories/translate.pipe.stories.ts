import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfTranslatePipe } from '../lib/pipes/translate/translate.pipe';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/translate-pipe
 * @description Storybook stories for {@link DcfTranslatePipe} in the standard meta pattern
 * (helper meta built by `getStoryMeta`, no hand-rolled `moduleMetadata`).
 * @summary Ports the upstream `translate.pipe.stories.ts` (ExistingKey, WeeklyKey, MissingKey).
 * The pipe resolves keys through the global translate/i18n wiring from `preview.ts` — the
 * translated keys below exist in `src/lib/i18n/data/*.json` (the upstream `cron_selector` keys
 * do not exist in this repository's catalogs, so `cron_builder` keys stand in) and the missing
 * key renders raw, which is the covered failure state. Adds the closing `Dark mode` story. The
 * meta is typed against a plain args interface because the pipe is not a component and Storybook
 * cannot infer its transform arguments.
 */
interface TranslateStoryArgs {
  /** Translation key passed through the pipe. */
  key: string;
}

const meta: Meta<TranslateStoryArgs> = {
  title: 'For Angular/Pipes/Translate',
  component: DcfTranslatePipe,
  ...getStoryMeta<TranslateStoryArgs>([DcfThemeToggleButtonComponent, DcfTranslatePipe], [], {
    render: (args) => ({
      props: { ...args },
      template: `
        <div class="flex flex-col gap-2 p-6">
          <code class="rounded-md bg-gray-100 px-2 py-1 text-sm text-gray-900 dark:bg-gray-800 dark:text-gray-100">{{ key | translate }}</code>
          <p class="text-xs text-gray-500 dark:text-gray-400">raw key: <code>{{ key }}</code></p>
        </div>
      `,
    }),
    args: {
      key: 'component.cron_builder.daily_at',
    } as Partial<TranslateStoryArgs>,
  }),
};
export default meta;
type Story = StoryObj<TranslateStoryArgs>;

/**
 * @description A key present in the catalogs resolves to its translation.
 */
export const ExistingKey: Story = {};

/**
 * @description A second cataloged key resolves too.
 */
export const WeeklyKey: Story = {
  args: {
    key: 'component.cron_builder.weekdays_preset',
  },
};

/**
 * @description An unknown key falls back to the raw key string — the covered missing-key state.
 */
export const MissingKey: Story = {
  args: {
    key: 'app.some.untranslated.key',
  },
};

/**
 * Dark mode: translated output on the dark palette surface. Enters in dark mode — the story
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
  render: (args) => ({
    props: { ...args },
    ...darkModeTemplate(
      `
      <div class="flex flex-col gap-3">
        <span class="text-sm text-gray-900 dark:text-white">{{ key | translate }}</span>
        <span class="text-sm text-gray-500 dark:text-gray-400">{{ 'app.some.untranslated.key' | translate }}</span>
      </div>
    `,
      'Translate Pipe Theme Colors'
    ).template,
  }),
};
