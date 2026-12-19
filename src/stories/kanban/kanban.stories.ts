import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import {
  DcfKanbanBoardComponent,
  DcfKanbanCardDirective,
  DcfKanbanColumnHeaderDirective,
  DcfKanbanEmptyDirective,
} from '@decaf-ts/for-angular/kanban';
import type { KanbanConfig, TaskMoveEvent, TaskReorderEvent } from '@decaf-ts/for-angular/kanban';
import { getStoryMeta } from '../utils/story-meta';
import { darkModeTemplate } from '../utils/dark-mode';

interface Task {
  id: string;
  title: string;
  status: string;
}
const columns = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'In progress', wipLimit: 2 },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
];
const items: Task[] = [
  { id: '1', title: 'Write project brief', status: 'todo' },
  { id: '2', title: 'Review requirements', status: 'todo' },
  { id: '3', title: 'Build navigation', status: 'doing' },
  { id: '4', title: 'Add keyboard support', status: 'doing' },
  { id: '5', title: 'Check contrast', status: 'review' },
  { id: '6', title: 'Update documentation', status: 'review' },
  { id: '7', title: 'Publish release', status: 'done' },
];
const config: KanbanConfig<Task> = {
  id: (task) => task.id,
  title: (task) => task.title,
  status: (task) => task.status,
  columns,
};
const meta: Meta<DcfKanbanBoardComponent<Task>> = {
  title: 'Libraries/Kanban',
  component: DcfKanbanBoardComponent,
  ...getStoryMeta(
    [DcfKanbanBoardComponent, DcfKanbanColumnHeaderDirective, DcfThemeToggleButtonComponent],
    [DcfKanbanCardDirective, DcfKanbanEmptyDirective],
    {
      args: {
        items,
        config,
        selectedId: null,
        readOnly: false,
        disabled: false,
        loading: false,
        error: null,
        filter: null,
        label: '',
        emptyMessage: '',
        loadingMessage: '',
        errorMessage: '',
        retryLabel: '',
        keyboardHelp: '',
        showDragHandles: true,
        instanceId: 'kanban-story',
        className: '',
        uid: 'kanban-story-uid',
        refreshing: false,
        enableDarkMode: true,
        taskMovedEvent: fn(),
        taskReorderedEvent: fn(),
        taskSelectedEvent: fn(),
        taskEditRequestedEvent: fn(),
        selectionClearedEvent: fn(),
        taskMoveRejectedEvent: fn(),
        retryRequestedEvent: fn(),
      },
    }
  ),
};
export default meta;
type Story = StoryObj<DcfKanbanBoardComponent<Task>>;
function render(
  args: Story['args'],
  mode: 'normal' | 'empty' | 'readonly' | 'disabled' | 'loading' | 'error' | 'wip' | 'filtered' | 'templates' = 'normal'
) {
  const taskItems = signal(mode === 'empty' ? [] : (args?.items ?? items));
  const selectedId = signal(args?.selectedId ?? null);
  const commitTaskPosition = (task: Task, column: string, index: number): void => {
    taskItems.update((all) => {
      const remaining = all.filter((entry) => entry.id !== task.id);
      const destination = remaining.filter((entry) => entry.status === column);
      const nextTask = { ...task, status: column };
      destination.splice(Math.max(0, Math.min(index, destination.length)), 0, nextTask);
      const before = destination[destination.indexOf(nextTask) + 1];
      const insertionIndex = before
        ? remaining.indexOf(before)
        : remaining.reduce(
            (last, entry, position) => (entry.status === column ? position + 1 : last),
            remaining.length
          );
      remaining.splice(insertionIndex, 0, nextTask);
      return remaining;
    });
  };
  const taskMovedEvent = (event: TaskMoveEvent<Task>): void => {
    args?.taskMovedEvent?.(event);
    commitTaskPosition(event.task, event.toColumn, event.currentIndex);
  };
  const taskReorderedEvent = (event: TaskReorderEvent<Task>): void => {
    args?.taskReorderedEvent?.(event);
    commitTaskPosition(event.task, event.column, event.currentIndex);
  };
  const taskSelectedEvent = (event: { task: Task; column: string }): void => {
    args?.taskSelectedEvent?.(event);
    selectedId.set(event.task.id);
  };
  const templates =
    mode === 'templates'
      ? `<ng-template ngx-decaf-kanban-column-header let-column="column" let-count="count"><span>{{ column.title }} ({{ count }})</span></ng-template><ng-template ngx-decaf-kanban-empty let-column="column" let-count="count" let-board="board"><span>{{ board ? 'Board' : column.title }}: {{ count }}</span></ng-template>`
      : '';
  const storyArgs = { ...args };
  delete storyArgs.readOnly;
  return {
    props: {
      ...storyArgs,
      items: taskItems,
      selectedId,
      config: args?.config ?? config,
      readonly: mode === 'readonly' || !!args?.readOnly,
      disabled: mode === 'disabled' || !!args?.disabled,
      loading: mode === 'loading' || !!args?.loading,
      error: mode === 'error' ? 'The service is unavailable.' : (args?.error ?? null),
      filter: mode === 'filtered' ? (task: Task) => task.status === 'review' : (args?.filter ?? null),
      taskMovedEvent,
      taskReorderedEvent,
      taskSelectedEvent,
    },
    template: `<ngx-decaf-kanban-board [items]="items()" [config]="config" [selectedId]="selectedId()" [readonly]="readonly" [disabled]="disabled" [loading]="loading" [error]="error" [filter]="filter" [label]="label" [emptyMessage]="emptyMessage" [loadingMessage]="loadingMessage" [errorMessage]="errorMessage" [retryLabel]="retryLabel" [keyboardHelp]="keyboardHelp" [showDragHandles]="showDragHandles" [instanceId]="instanceId" [className]="className" [uid]="uid" [locale]="locale" [refreshing]="refreshing" [enableDarkMode]="enableDarkMode" (taskMovedEvent)="taskMovedEvent($event)" (taskReorderedEvent)="taskReorderedEvent($event)" (taskSelectedEvent)="taskSelectedEvent($event)" (taskEditRequestedEvent)="taskEditRequestedEvent($event)" (selectionClearedEvent)="selectionClearedEvent()" (taskMoveRejectedEvent)="taskMoveRejectedEvent($event)" (retryRequestedEvent)="retryRequestedEvent()"><ng-template ngx-decaf-kanban-card let-task><strong>{{ task.title }}</strong></ng-template>${templates}</ngx-decaf-kanban-board>`,
  };
}
export const Default: Story = { render: (args) => render(args) };
export const Empty: Story = { render: (args) => render(args, 'empty') };
export const ReadOnly: Story = { render: (args) => render(args, 'readonly') };
export const Disabled: Story = { render: (args) => render(args, 'disabled') };
export const Loading: Story = { render: (args) => render(args, 'loading') };
export const ErrorState: Story = { render: (args) => render(args, 'error') };
export const WipLimitReached: Story = {
  args: { items: [...items, { id: '8', title: 'Extra work', status: 'doing' }] },
  render: (args) => render(args, 'normal'),
};
export const Filtered: Story = { render: (args) => render(args, 'filtered') };
export const CustomTemplates: Story = { render: (args) => render(args, 'templates') };
export const CallerClasses: Story = {
  args: { className: 'rounded-xl ring-1 ring-gray-500' },
  render: (args) => render(args),
};
export const DarkMode: Story = {
  name: 'Dark mode',
  args: { enableDarkMode: true },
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
    const controlled = render(args);
    return { ...darkModeTemplate(controlled.template, 'Kanban theme'), props: controlled.props };
  },
};
