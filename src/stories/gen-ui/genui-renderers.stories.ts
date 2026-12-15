/**
 * @module for-angular/stories/genui-renderers
 * @summary Storybook stories for the additive GenUI renderers.
 * @description Covers the `schedule`, `gantt`, `x-post` (single and thread) and
 * `linkedin-post` (desktop fold) blocks through the real
 * {@link GenuiBlockComponent} renderer, plus the dark-palette closing story.
 * Each story feeds a typed {@link GenuiSpec} so layout, i18n and sanitizers run
 * exactly as they do in an app. Migrated from
 * `src/gen-ui/components/renderers/additive-renderers.stories.ts` (removed).
 */
import { provideHttpClient } from '@angular/common/http';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import type { GenuiSchedule, GenuiSpec } from '@decaf-ts/for-angular/gen-ui';
import { GenuiBlockComponent } from '@decaf-ts/for-angular/gen-ui';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<GenuiBlockComponent> = {
  title: 'Components/Gen UI/Renderers',
  component: GenuiBlockComponent,
  ...getStoryMeta([], [provideHttpClient()], {
    args: {
      context: { sessionId: 'story', blockId: 'additive', specId: 'additive-renderers' },
      persist: false,
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiBlockComponent>;

const scheduleNode: GenuiSchedule = {
  type: 'schedule',
  title: 'Class timetable',
  axis: { start: '08:00', end: '12:00' },
  rows: [
    {
      group: 'Monday',
      items: [
        { label: 'Lab', start: '09:00', end: '10:00', hint: 'Room 204', color: '#fb923c' },
        { label: 'Studio', start: '08:30', end: '10:30', tone: 'accent' },
        { label: 'Workshop', start: '10:30', end: '11:30', tone: 'success' },
      ],
    },
    { group: 'Tuesday', items: [] },
    { label: 'Review', start: '08:00', end: '08:30', tone: 'warning' },
  ],
};

/** A week timetable in the default column view. */
export const ScheduleWeek: Story = { args: { spec: { items: [scheduleNode] } } };

/** The same timetable rendered as a timeline. */
export const ScheduleTimeline: Story = {
  args: { spec: { items: [{ ...scheduleNode, view: 'timeline' }] } },
};

/** A release roadmap with grouped rows, progress and a milestone. */
export const Gantt: Story = {
  args: {
    spec: {
      items: [
        {
          type: 'gantt',
          title: 'Release roadmap',
          axis: { start: '2026-11-01', end: '2026-11-08' },
          now: '2026-11-03',
          nowLabel: 'Today',
          rows: [
            {
              group: 'Core',
              items: [
                { label: 'API freeze', start: '2026-11-01', end: '2026-11-02', progress: 100, tone: 'success' },
                {
                  label: 'QA pass',
                  start: '2026-11-03',
                  end: '2026-11-04',
                  progress: 55,
                  tone: 'accent',
                  hint: 'regression',
                },
                { label: 'GA launch', start: '2026-11-06', end: '2026-11-06', milestone: true, tone: 'warning' },
              ],
            },
            {
              group: 'Nightly',
              axis: { start: '22:00', end: '24:00' },
              items: [
                { label: 'Nightly run', start: '22:30', end: '24:00', progress: 30, hint: 'full suite' },
                { label: 'Report', start: '23:00', end: '23:30' },
              ],
            },
            { label: 'Standalone task', start: '2026-11-02', end: '2026-11-05', progress: 70 },
          ],
        },
      ] as GenuiSpec['items'],
    },
  },
};

/** An X thread preview with a quote post and weighted counters. */
export const XPost: Story = {
  args: {
    spec: {
      items: [
        {
          type: 'x-post',
          author: { name: 'Alex Example', handle: 'alex', verified: true },
          timestamp: 'Draft',
          posts: [
            { text: 'Shipping social previews in DSH today.\n\nThread below 👇' },
            {
              text: 'Each post gets its own counter, weighted like X: links count as 23.\nhttps://example.com/a/very/long/path/that/is/shortened',
            },
            {
              text: 'Quote posts work too.',
              quote: { name: 'Someone', handle: 'someone', text: 'The original post.' },
            },
          ],
        },
      ] as GenuiSpec['items'],
    },
  },
};

/** A LinkedIn desktop post preview cut by the fold estimate. */
export const LinkedInPost: Story = {
  args: {
    spec: {
      items: [
        {
          type: 'linkedin-post',
          author: { name: 'Sam Sample', headline: 'Product designer' },
          device: 'desktop',
          timestamp: '1h',
          text: 'Most posts lose the reader before the fold.\n\nHere is what I changed in how I review drafts, and why the first three lines now get more attention than the rest of the post combined.',
        },
      ] as GenuiSpec['items'],
    },
  },
};

/** The renderers in dark palette, with the in-canvas theme toggle. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return story();
    },
  ],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-genui-block [spec]="spec" [context]="context" [persist]="persist" />',
      'Gen UI renderers'
    ),
    props: { ...args, spec: { items: [scheduleNode] } },
  }),
};
