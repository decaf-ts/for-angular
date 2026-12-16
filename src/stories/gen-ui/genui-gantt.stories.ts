import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import {
  GenuiBlockState,
  GenuiGanttComponent,
  type GenuiGantt,
  type GenuiNode,
} from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-gantt
 * @description Storybook stories for `GenuiGanttComponent` (`ngx-decaf-genui-gantt`).
 * @summary Covers the date roadmap with a progress group, a milestone, a now marker and a bare
 * action task wired to `fn()`, the group collapse with its summary bracket, a group with its own
 * clock axis and now marker, the empty state, and the closing `Dark mode` story — it enters in
 * dark and carries the in-canvas theme toggle.
 */
const action = fn();

const ROADMAP: GenuiGantt = {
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
        { label: 'QA pass', start: '2026-11-03', end: '2026-11-04', progress: 55, tone: 'accent', hint: 'regression' },
        { label: 'GA launch', start: '2026-11-06', end: '2026-11-06', milestone: true, tone: 'warning' },
      ],
    },
    { label: 'Publish notes', start: '2026-11-05', end: '2026-11-06', progress: 40, action: 'publish-notes' },
  ],
};

const NIGHTLY: GenuiGantt = {
  type: 'gantt',
  title: 'Nightly windows',
  rows: [
    {
      group: 'Nightly',
      axis: { start: '22:00', end: '24:00' },
      now: '23:00',
      nowLabel: 'Current run',
      items: [
        { label: 'Nightly run', start: '22:30', end: '24:00', progress: 30, hint: 'full suite' },
        { label: 'Report', start: '23:00', end: '23:30' },
      ],
    },
  ],
};

function state(): GenuiBlockState {
  const value = new GenuiBlockState();
  value.configure({ items: [] }, { sessionId: 'story', blockId: 'gantt', specId: 'genui-gantt' }, new Set());
  value.onAction = action;
  return value;
}

const meta: Meta<GenuiGanttComponent> = {
  title: 'Components/Gen UI/Gantt',
  component: GenuiGanttComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      node: { control: false },
      state: { control: false },
    },
    args: {
      node: ROADMAP as GenuiNode,
      state: state(),
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiGanttComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const publish = Array.from(canvasElement.querySelectorAll('.genui-gantt__bar')).find((bar) =>
      bar.getAttribute('aria-label')?.startsWith('Publish notes')
    ) as HTMLButtonElement | undefined;
    expect(publish).not.toBeUndefined();
    await userEvent.click(publish as HTMLButtonElement);
    await waitFor(() =>
      expect(action).toHaveBeenCalledWith('publish-notes', {
        type: 'gantt',
        label: 'Publish notes',
        start: '2026-11-05',
        end: '2026-11-06',
      })
    );

    expect(canvasElement.querySelector('.genui-gantt__summary-bracket')).toBeNull();
    const toggle = canvasElement.querySelector('.genui-gantt__group-toggle') as HTMLButtonElement | null;
    expect(toggle).not.toBeNull();
    await userEvent.click(toggle as HTMLButtonElement);
    await waitFor(() => expect(canvasElement.querySelector('.genui-gantt__summary-bracket')).not.toBeNull());
    expect(toggle?.getAttribute('aria-expanded')).toBe('false');
  },
};

export const GroupedAxis: Story = {
  name: 'Grouped axis',
  args: {
    node: NIGHTLY as GenuiNode,
  },
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelector('.genui-gantt__group-axis-row')).not.toBeNull();
    expect(canvasElement.querySelectorAll('.genui-gantt__now-line').length).toBeGreaterThan(0);
  },
};

export const Empty: Story = {
  args: {
    node: { type: 'gantt', axis: { start: '08:00', end: '12:00' }, rows: [] } as GenuiNode,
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
      '<ngx-decaf-genui-gantt [node]="node" [state]="state"></ngx-decaf-genui-gantt>',
      'Gen UI Gantt Theme Colors'
    ),
    props: { ...args },
  }),
};
