import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import {
  DcfGanttComponent,
  DcfGanttBarDirective,
  DcfGanttEmptyDirective,
  DcfGanttTaskDetailDirective,
} from '@decaf-ts/for-angular/gantt';
import type {
  GanttConfig,
  GanttTaskDateChangeEvent,
  GanttTaskProgressChangeEvent,
  GanttTaskSelectionEvent,
  GanttViewScale,
} from '@decaf-ts/for-angular/gantt';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { TODAY_ANCHORED_DAY_ARGS, TODAY_ANCHORED_TASKS } from './gantt-story-range';

/**
 * @module stories/gantt
 * @description Controlled Gantt examples.
 * @summary Retains the upstream states and adds the day, hour and grouped timelines, the today
 * marker on/off states, templates, the task detail panel (normal, milestone, read-only and
 * rejection states), locale, caller-class and palette coverage.
 */
export interface DemoTask {
  id: string;
  title: string;
  start: string;
  end: string;
  progress: number;
  parentId?: string;
  dependencies?: string[];
  milestone?: boolean;
  locked?: boolean;
  group?: string;
}

const TASKS: DemoTask[] = [
  { id: 'discovery', title: 'Discovery and compatibility gate', start: '2026-10-05', end: '2026-10-09', progress: 1 },
  {
    id: 'adapter',
    title: 'Typed Gantt adapter',
    start: '2026-10-12',
    end: '2026-10-20',
    progress: 0.65,
    parentId: 'discovery',
    dependencies: ['discovery'],
  },
  {
    id: 'mapping',
    title: 'Task and dependency mapping',
    start: '2026-10-14',
    end: '2026-10-23',
    progress: 0.4,
    parentId: 'discovery',
    dependencies: ['adapter'],
  },
  {
    id: 'theme',
    title: 'Theme adapter and stylesheet isolation',
    start: '2026-10-21',
    end: '2026-10-27',
    progress: 0.2,
    dependencies: ['adapter'],
  },
  {
    id: 'review',
    title: 'Compatibility review',
    start: '2026-10-28',
    end: '2026-10-28',
    progress: 0,
    milestone: true,
    dependencies: ['mapping', 'theme'],
  },
  {
    id: 'docs',
    title: 'Install documentation',
    start: '2026-10-26',
    end: '2026-10-30',
    progress: 0,
    dependencies: ['theme'],
    locked: true,
  },
];

const HOUR_TASKS: DemoTask[] = [
  { id: 'setup', title: 'Night setup', start: '2026-10-12T20:00', end: '2026-10-12T21:30', progress: 0.3 },
  { id: 'batch', title: 'Batch window', start: '2026-10-12T21:30', end: '2026-10-12T23:30', progress: 0.55 },
  {
    id: 'handover',
    title: 'Morning handover',
    start: '2026-10-13T00:00',
    end: '2026-10-13T00:00',
    progress: 0,
    milestone: true,
  },
  { id: 'cleanup', title: 'Weekend cleanup', start: '2026-10-18T20:00', end: '2026-10-18T22:00', progress: 0.1 },
];

const GROUPED_TASKS: DemoTask[] = TASKS.map((task) => ({
  ...task,
  group: task.id === 'theme' || task.id === 'review' ? 'Release' : 'Delivery',
}));

const CONFIG: GanttConfig<DemoTask> = {
  id: (task) => task.id,
  title: (task) => task.title,
  start: (task) => task.start,
  end: (task) => task.end,
  progress: (task) => task.progress,
  parent: (task) => task.parentId,
  dependencies: (task) => task.dependencies,
  milestone: (task) => Boolean(task.milestone),
  editable: (task) => !task.locked,
  tooltip: (task) => `${task.title} (${task.progress * 100}%)`,
};

const GROUPED_CONFIG: GanttConfig<DemoTask> = {
  ...CONFIG,
  group: (task) => task.group,
};

const meta: Meta<DcfGanttComponent<DemoTask>> = {
  title: 'Libraries/Gantt',
  component: DcfGanttComponent,
  ...getStoryMeta([DcfGanttComponent, DcfGanttBarDirective, DcfGanttTaskDetailDirective, DcfGanttEmptyDirective], [], {
    args: {
      items: TASKS,
      config: CONFIG,
      selectedId: 'adapter',
      readonlyState: false,
      disabled: false,
      loading: false,
      error: null,
      viewType: 'week',
      start: '2026-10-01',
      end: '2026-11-01',
      showToolbar: true,
      draggable: true,
      selectable: true,
      showTodayLine: true,
      showTodayMarker: true,
      sideWidth: 280,
      label: '',
      emptyLabel: '',
      loadingLabel: '',
      retryLabel: '',
      taskColumnLabel: '',
      progressColumnLabel: '',
      toolbarLabel: '',
      keyboardHelp: '',
      showHelp: true,
      autoHeight: false,
      theme: undefined,
      instanceId: 'gantt-story',
      className: '',
      uid: 'gantt-story-uid',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      viewTypeLabels: {},
      taskSelectedEvent: fn(),
      taskEditRequestedEvent: fn(),
      taskDateChangedEvent: fn(),
      taskDateChangeRejectedEvent: fn(),
      taskProgressChangedEvent: fn(),
      taskProgressChangeRejectedEvent: fn(),
      modelIssuesChangeEvent: fn(),
      retryRequestedEvent: fn(),
      viewTypeChange: fn(),
    } as Meta<DcfGanttComponent<DemoTask>>['args'],
    argTypes: {
      config: { control: false, table: { disable: true } },
      items: { control: false, table: { disable: true } },
      viewTypeLabels: { control: false, table: { disable: true } },
    },
  }),
};
export default meta;
type Story = StoryObj<DcfGanttComponent<DemoTask>>;

function controlledRender(args: Story['args'], templateContent = '') {
  const items = signal((args?.items ?? TASKS).map((task) => ({ ...task })));
  const selectedId = signal(args?.selectedId ?? null);
  const viewType = signal<GanttViewScale>((args?.viewType as GanttViewScale) ?? 'week');
  const taskSelectedEvent = (event: GanttTaskSelectionEvent<DemoTask>): void => {
    args?.taskSelectedEvent?.(event);
    selectedId.set(event.taskId);
  };
  const taskDateChangedEvent = (event: GanttTaskDateChangeEvent<DemoTask>): void => {
    args?.taskDateChangedEvent?.(event);
    items.update((rows) =>
      rows.map((task) =>
        task.id === event.taskId
          ? { ...task, start: event.current.startDate ?? task.start, end: event.current.endDate ?? task.end }
          : task
      )
    );
  };
  const taskProgressChangedEvent = (event: GanttTaskProgressChangeEvent<DemoTask>): void => {
    args?.taskProgressChangedEvent?.(event);
    items.update((rows) =>
      rows.map((task) => (task.id === event.taskId ? { ...task, progress: event.current } : task))
    );
  };
  const viewTypeChange = (scale: GanttViewScale): void => {
    args?.viewTypeChange?.(scale);
    viewType.set(scale);
  };
  return {
    props: { ...args, items, selectedId, viewType, viewTypeChange, taskSelectedEvent, taskDateChangedEvent, taskProgressChangedEvent },
    template: `<ngx-decaf-gantt
      [items]="items()" [config]="config" [selectedId]="selectedId()"
      [readonly]="readonlyState" [disabled]="disabled" [loading]="loading" [error]="error"
      [viewType]="viewType()" (viewTypeChange)="viewTypeChange($event)"
      [start]="start" [end]="end" [showToolbar]="showToolbar" [draggable]="draggable"
      [selectable]="selectable" [showTodayLine]="showTodayLine" [showTodayMarker]="showTodayMarker" [sideWidth]="sideWidth"
      [label]="label" [emptyLabel]="emptyLabel" [loadingLabel]="loadingLabel" [retryLabel]="retryLabel"
      [taskColumnLabel]="taskColumnLabel" [progressColumnLabel]="progressColumnLabel"
      [toolbarLabel]="toolbarLabel" [keyboardHelp]="keyboardHelp" [showHelp]="showHelp" [autoHeight]="autoHeight" [theme]="theme" [instanceId]="instanceId"
      [viewTypeLabels]="viewTypeLabels" [className]="className" [uid]="uid" [locale]="locale"
      [refreshing]="refreshing" [enableDarkMode]="enableDarkMode"
      (taskSelectedEvent)="taskSelectedEvent($event)" (taskEditRequestedEvent)="taskEditRequestedEvent($event)"
      (taskDateChangedEvent)="taskDateChangedEvent($event)" (taskDateChangeRejectedEvent)="taskDateChangeRejectedEvent($event)"
      (taskProgressChangedEvent)="taskProgressChangedEvent($event)" (taskProgressChangeRejectedEvent)="taskProgressChangeRejectedEvent($event)"
      (modelIssuesChangeEvent)="modelIssuesChangeEvent($event)" (retryRequestedEvent)="retryRequestedEvent()">
      ${templateContent}
    </ngx-decaf-gantt>`,
  };
}

export const Default: Story = { render: (args) => controlledRender(args) };
export const Empty: Story = { args: { items: [] }, render: (args) => controlledRender(args) };
export const ReadOnly: Story = {
  args: { readonlyState: true } as Story['args'],
  render: (args) => controlledRender(args),
};
export const Disabled: Story = { args: { disabled: true }, render: (args) => controlledRender(args) };
export const Loading: Story = { args: { loading: true }, render: (args) => controlledRender(args) };
export const ErrorState: Story = {
  args: { error: 'The timeline could not be loaded. Try again.' },
  render: (args) => controlledRender(args),
};
export const Milestones: Story = { args: { viewType: 'month' }, render: (args) => controlledRender(args) };
export const Dependencies: Story = {
  args: { viewType: 'month', selectedId: 'review' },
  render: (args) => controlledRender(args),
};
export const DayScale: Story = {
  name: 'Day scale',
  // range and fixtures anchored to today so the today marker and the bars render deterministically
  args: { ...TODAY_ANCHORED_DAY_ARGS, items: TODAY_ANCHORED_TASKS as DemoTask[] },
  render: (args) => controlledRender(args),
};
export const HourScale: Story = {
  name: 'Hour scale',
  args: {
    items: HOUR_TASKS,
    viewType: 'hour',
    selectedId: 'setup',
    start: '2026-10-12T20:00',
    end: '2026-10-13T00:00',
    label: 'Night shift',
  },
  render: (args) => controlledRender(args),
};
export const GroupedRows: Story = {
  name: 'Grouped rows',
  args: { items: GROUPED_TASKS, config: GROUPED_CONFIG, viewType: 'month' },
  render: (args) => controlledRender(args),
};
export const ReadOnlyAutoHeight: Story = {
  name: 'Read only, height by rows',
  args: {
    items: GROUPED_TASKS.slice(1, 4),
    config: GROUPED_CONFIG,
    readonlyState: true,
    autoHeight: true,
    showToolbar: false,
  } as Story['args'],
  render: (args) => controlledRender(args),
};
export const AutoHeightMaximum: Story = {
  name: 'Height by rows, over the maximum',
  args: {
    items: Array.from({ length: 40 }, (_, index) => ({
      id: `task-${index + 1}`,
      title: `Task ${index + 1}`,
      start: `2026-10-${String(1 + (index % 14)).padStart(2, '0')}`,
      end: `2026-10-${String(4 + (index % 14)).padStart(2, '0')}`,
      progress: (index % 10) / 10,
    })),
    selectedId: null,
    autoHeight: true,
  },
  render: (args) => controlledRender(args),
};
export const ThemeAndHiddenHelp: Story = {
  name: 'Theme slot and hidden help',
  args: {
    showHelp: false,
    autoHeight: true,
    theme: { title: 'text-lg font-bold text-primary-500 dark:text-primary-300' },
  },
  render: (args) => controlledRender(args),
};
export const TodayMarkerOff: Story = {
  name: 'Today marker off',
  args: { showTodayMarker: false },
  render: (args) => controlledRender(args),
};
export const CustomTemplates: Story = {
  render: (args) =>
    controlledRender(
      args,
      `<ng-template ngx-decaf-gantt-bar let-task let-progressPercent="progressPercent"><span>{{ task.title }} · {{ progressPercent }}%</span></ng-template><ng-template ngx-decaf-gantt-task-detail let-task><p>{{ task.title }} details</p></ng-template><ng-template ngx-decaf-gantt-empty><p>No scheduled work</p></ng-template>`
    ),
};
async function openTaskDetail(canvasElement: HTMLElement): Promise<HTMLElement> {
  const edit = Array.from(canvasElement.querySelectorAll('button')).find((button) =>
    (button.textContent ?? '').trim().startsWith('Edit ')
  );
  expect(edit, 'toolbar Edit button for the selected task').toBeTruthy();
  await userEvent.click(edit as HTMLButtonElement);
  await waitFor(() => {
    expect(canvasElement.querySelectorAll('.dcf-gantt-detail-fields ngx-decaf-date-picker').length).toBeGreaterThan(0);
  });
  return canvasElement.querySelector('.dcf-gantt-detail-fields') as HTMLElement;
}

export const TaskDetail: Story = {
  name: 'Task detail',
  args: { selectedId: 'adapter' },
  render: (args) => controlledRender(args),
  play: async ({ canvasElement }) => {
    const fields = await openTaskDetail(canvasElement);
    expect(fields.querySelectorAll('ngx-decaf-date-picker')).toHaveLength(2);
    expect(fields.querySelectorAll('ngx-decaf-input')).toHaveLength(1);
    expect(fields.querySelector('ngx-decaf-field-error')).toBeNull();
    const submit = fields.querySelector('ngx-decaf-crud-form button[type="submit"]') as HTMLElement | null;
    expect(submit).not.toBeNull();
    expect((submit as HTMLElement).offsetParent).toBeNull();
  },
};

export const TaskDetailMilestone: Story = {
  name: 'Task detail - milestone',
  args: { viewType: 'month', selectedId: 'review' },
  render: (args) => controlledRender(args),
  play: async ({ canvasElement }) => {
    const fields = await openTaskDetail(canvasElement);
    expect(fields.querySelectorAll('ngx-decaf-date-picker')).toHaveLength(1);
    expect(fields.querySelectorAll('ngx-decaf-input')).toHaveLength(1);
  },
};

export const TaskDetailReadOnly: Story = {
  name: 'Task detail - read only',
  args: { readonlyState: true } as Story['args'],
  render: (args) => controlledRender(args),
  play: async ({ canvasElement }) => {
    // read-only hides the toolbar Edit button; the bar keyboard shortcut still opens the detail
    let bar: HTMLElement | null = null;
    await waitFor(() => {
      bar = canvasElement.querySelector('.gantt-bar-content[data-gantt-task-id="adapter"]') as HTMLElement | null;
      expect(bar).not.toBeNull();
    });
    (bar as unknown as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true }));
    await waitFor(() => {
      expect(canvasElement.querySelectorAll('.dcf-gantt-detail-fields ngx-decaf-date-picker').length).toBeGreaterThan(0);
    });
    const fields = canvasElement.querySelector('.dcf-gantt-detail-fields') as HTMLElement;
    expect(fields.querySelectorAll('ngx-decaf-date-picker input, ngx-decaf-input input')).toHaveLength(0);
    expect(fields.textContent).toContain('2026-10-12');
    expect(fields.textContent).toContain('65');
  },
};

export const TaskDetailRejected: Story = {
  name: 'Task detail - rejection',
  args: { selectedId: 'adapter' },
  render: (args) => controlledRender(args),
  play: async ({ canvasElement }) => {
    const fields = await openTaskDetail(canvasElement);
    const input = fields.querySelector('ngx-decaf-date-picker input[type="text"]') as HTMLInputElement;
    expect(input).not.toBeNull();
    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, '10/02/2026');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => {
      expect(fields.querySelector('ngx-decaf-field-error [role="alert"]')).not.toBeNull();
    });
    const error = fields.querySelector('ngx-decaf-field-error [role="alert"]') as HTMLElement;
    expect(error.textContent).toContain('Change rejected');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
  },
};

export const Locales: Story = { args: { locale: 'pt-BR' }, render: (args) => controlledRender(args) };
export const CallerClasses: Story = {
  args: { className: 'rounded-xl border border-gray-200 p-4 dark:border-gray-700' },
  render: (args) => controlledRender(args),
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
  render: (args) => {
    const controlled = controlledRender(args);
    return { ...darkModeTemplate(controlled.template), props: controlled.props };
  },
};

export const DarkModeTodayMarkerOff: Story = {
  name: 'Dark mode - today marker off',
  args: { showTodayMarker: false },
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: (args) => {
    const controlled = controlledRender(args);
    return { ...darkModeTemplate(controlled.template), props: controlled.props };
  },
};
