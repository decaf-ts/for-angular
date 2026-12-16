import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import {
  GenuiBlockState,
  GenuiScheduleComponent,
  type GenuiNode,
  type GenuiSchedule,
} from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-schedule
 * @description Storybook stories for `GenuiScheduleComponent` (`ngx-decaf-genui-schedule`).
 * @summary Covers the week board with grouped and bare rows, tones, hints and an action event
 * wired to `fn()`; the shared-clock timeline layout with its rendered `data-view`; the empty
 * state; and the closing `Dark mode` story — it enters in dark and carries the in-canvas theme
 * toggle.
 */
const action = fn();

const WEEK_SCHEDULE: GenuiSchedule = {
  type: 'schedule',
  title: 'Class timetable',
  axis: { start: '08:00', end: '12:00' },
  rows: [
    {
      group: 'Monday',
      items: [
        { label: 'Lab', start: '09:00', end: '10:00', hint: 'Room 204', tone: 'accent', action: 'open-lab' },
        { label: 'Overlap', start: '09:30', end: '10:30', tone: 'warning' },
        { label: 'Studio', start: '08:30', end: '10:30', tone: 'success' },
      ],
    },
    { group: 'Tuesday', items: [] },
    { label: 'Review', start: '08:00', end: '08:30', tone: 'muted' },
  ],
};

function state(): GenuiBlockState {
  const value = new GenuiBlockState();
  value.configure({ items: [] }, { sessionId: 'story', blockId: 'schedule', specId: 'genui-schedule' }, new Set());
  value.onAction = action;
  return value;
}

const meta: Meta<GenuiScheduleComponent> = {
  title: 'Components/Gen UI/Schedule',
  component: GenuiScheduleComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      node: { control: false },
      state: { control: false },
    },
    args: {
      node: WEEK_SCHEDULE as GenuiNode,
      state: state(),
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiScheduleComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const event = canvasElement.querySelector('[aria-label="Lab, Monday, 09:00–10:00"]') as HTMLButtonElement | null;
    expect(event).not.toBeNull();
    await userEvent.click(event as HTMLButtonElement);
    await waitFor(() =>
      expect(action).toHaveBeenCalledWith('open-lab', {
        type: 'schedule',
        label: 'Lab',
        start: '09:00',
        end: '10:00',
        group: 'Monday',
      })
    );
    expect(canvasElement.querySelector('[role="tooltip"]')).toBeNull();
  },
};

export const Timeline: Story = {
  args: {
    node: { ...WEEK_SCHEDULE, view: 'timeline' } as GenuiNode,
  },
  play: async ({ canvasElement }) => {
    const figure = canvasElement.querySelector('[data-genui-schedule]');
    expect(figure).not.toBeNull();
    expect(figure?.getAttribute('data-view')).toBe('timeline');
    expect(canvasElement.querySelector('.genui-schedule__event')).not.toBeNull();
  },
};

export const Empty: Story = {
  args: {
    node: { type: 'schedule', axis: { start: '08:00', end: '12:00' }, rows: [] } as GenuiNode,
  },
};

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
    ...darkModeTemplate(
      '<ngx-decaf-genui-schedule [node]="node" [state]="state"></ngx-decaf-genui-schedule>',
      'Gen UI Schedule Theme Colors'
    ),
    props: { ...args },
  }),
};
