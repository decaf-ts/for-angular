import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfTruncatePipe } from '../lib/pipes/truncate/truncate.pipe';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/truncate-pipe
 * @description Storybook stories for {@link DcfTruncatePipe} in the standard meta pattern
 * (helper meta built by `getStoryMeta`, no hand-rolled `moduleMetadata`).
 * @summary Ports the upstream `truncate.pipe.stories.ts` (Default, CustomTrail, ShortLimit,
 * EmptyValue, NoTruncationNeeded, StripsMarkup) and adds the closing `Dark mode` story. Covers
 * every transform branch: the default limit/trail, a custom trail, an aggressive limit, the
 * empty-value early return, values under the limit, and HTML markup stripped before
 * truncation. The meta is typed against a plain args interface because the pipe is not a
 * component and Storybook cannot infer its transform arguments.
 */
interface TruncateStoryArgs {
  /** Value passed through the pipe. */
  value: string;
  /** Character limit gating truncation. */
  limit: number;
  /** Trail appended when truncation happens. */
  trail: string;
}

const meta: Meta<TruncateStoryArgs> = {
  title: 'For Angular/Pipes/Truncate',
  component: DcfTruncatePipe,
  ...getStoryMeta<TruncateStoryArgs>([DcfThemeToggleButtonComponent, DcfTruncatePipe], [], {
    render: (args) => ({
      props: { ...args },
      template: `
        <div class="p-6">
          <code class="rounded-md bg-gray-100 px-2 py-1 text-sm text-gray-900 dark:bg-gray-800 dark:text-gray-100">{{ value | truncate:limit:trail }}</code>
        </div>
      `,
    }),
    args: {
      value: 'This is a fairly long text that will be cut off by the truncate pipe.',
      limit: 30,
      trail: '...',
    } as Partial<TruncateStoryArgs>,
  }),
};
export default meta;
type Story = StoryObj<TruncateStoryArgs>;

/**
 * @description Default limit (30) and trail (`...`).
 */
export const Default: Story = {};

/**
 * @description A custom trail replaces the default ellipsis.
 */
export const CustomTrail: Story = {
  args: {
    value: 'This is a fairly long text that will end with a custom trail.',
    trail: '…',
  },
};

/**
 * @description An aggressive limit truncates even short text.
 */
export const ShortLimit: Story = {
  args: {
    value: 'This text gets truncated very aggressively.',
    limit: 10,
  },
};

/**
 * @description The empty value returns an empty string — the covered empty state.
 */
export const EmptyValue: Story = {
  args: {
    value: '',
  },
};

/**
 * @description Text under the limit passes through unchanged.
 */
export const NoTruncationNeeded: Story = {
  args: {
    value: 'Short label',
    limit: 30,
  },
};

/**
 * @description HTML markup is stripped before the limit applies.
 */
export const StripsMarkup: Story = {
  args: {
    value: '<strong>Rich</strong> <em>marked up</em> text that is long enough to be truncated by the pipe.',
    limit: 24,
  },
};

/**
 * Dark mode: truncated output on the dark palette surface. Enters in dark mode — the story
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
        <span class="text-sm text-gray-900 dark:text-white">{{ value | truncate:limit:trail }}</span>
        <span class="text-sm text-gray-900 dark:text-white">{{ '<strong>Rich</strong> markup that is long enough to be truncated.' | truncate:24 }}</span>
      </div>
    `,
      'Truncate Pipe Theme Colors'
    ).template,
  }),
};
