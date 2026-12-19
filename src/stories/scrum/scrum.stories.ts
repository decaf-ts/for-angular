import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import {
  DcfScrumBacklogComponent,
  DcfScrumSprintBoardComponent,
  DcfSprintSelectorComponent,
} from '@decaf-ts/for-angular/scrum';
import type {
  BacklogReorderEvent,
  ScrumConfig,
  ScrumSprint,
  SprintAssignmentRequestedEvent,
  SprintBoardMoveEvent,
} from '@decaf-ts/for-angular/scrum';
import { DcfKanbanCardDirective } from '@decaf-ts/for-angular/kanban';
import '../setup';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

interface DemoTask {
  id: string;
  title: string;
  status: string;
  sprintId: string | null;
  assignee: string;
}

const columns = [
  { id: 'todo', title: 'To do', wipLimit: 4 },
  { id: 'doing', title: 'In progress', wipLimit: 2 },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
];
const sprints: ScrumSprint[] = [
  { id: 'sprint-1', title: 'Sprint 1 — Now' },
  { id: 'sprint-2', title: 'Sprint 2 — Next' },
  { id: 'sprint-3', title: 'Sprint 3 — Later' },
];
const tasks: DemoTask[] = [
  { id: 't-1', title: 'Refine backlog ordering rules', status: 'todo', sprintId: null, assignee: 'Ada' },
  { id: 't-2', title: 'Document sprint scoping contract', status: 'todo', sprintId: null, assignee: 'Grace' },
  { id: 't-3', title: 'Triage sprint assignment feedback', status: 'todo', sprintId: null, assignee: 'Linus' },
  { id: 't-4', title: 'Compose sprint board from Kanban', status: 'done', sprintId: 'sprint-1', assignee: 'Ada' },
  { id: 't-5', title: 'Reuse Kanban drag/drop mechanics', status: 'doing', sprintId: 'sprint-1', assignee: 'Grace' },
  { id: 't-6', title: 'Sprint selector keyboard flow', status: 'review', sprintId: 'sprint-1', assignee: 'Linus' },
  { id: 't-7', title: 'Typed sprint assignment events', status: 'todo', sprintId: 'sprint-1', assignee: 'Ada' },
];
const config: ScrumConfig<DemoTask> = {
  id: (task) => task.id,
  title: (task) => task.title,
  status: (task) => task.status,
  sprint: (task) => task.sprintId,
  columns,
};

type Story = StoryObj<DcfScrumBacklogComponent<DemoTask>>;
type StoryArgs = Record<string, unknown>;

const meta: Meta<DcfScrumBacklogComponent<DemoTask>> = {
  title: 'Libraries/Scrum',
  component: DcfScrumBacklogComponent,
  ...getStoryMeta(
    [DcfScrumBacklogComponent, DcfScrumSprintBoardComponent, DcfSprintSelectorComponent, DcfKanbanCardDirective],
    [],
    {
      args: {
        items: tasks,
        config,
        sprints,
        selectedId: 't-5',
        readonly: false,
        disabled: false,
        loading: false,
        error: null,
        filter: null,
        label: '',
        columnTitle: '',
        emptyMessage: '',
        loadingMessage: '',
        errorMessage: '',
        retryLabel: '',
        assignmentLabel: '',
        assignmentPlaceholder: '',
        showDragHandles: true,
        instanceId: 'scrum-story',
        className: '',
        uid: 'scrum-story-uid',
        locale: '',
        refreshing: false,
        enableDarkMode: true,
        selectedSprintId: 'sprint-1',
        sprintSelectedEvent: fn(),
        backlogReorderedEvent: fn(),
        backlogReorderRejectedEvent: fn(),
        sprintAssignmentRequestedEvent: fn(),
        sprintAssignmentRejectedEvent: fn(),
        taskMovedEvent: fn(),
        taskReorderedEvent: fn(),
        taskSelectedEvent: fn(),
        taskEditRequestedEvent: fn(),
        selectionClearedEvent: fn(),
        taskMoveRejectedEvent: fn(),
        retryRequestedEvent: fn(),
      } as unknown as Meta<DcfScrumBacklogComponent<DemoTask>>['args'],
      argTypes: {
        config: { control: false, table: { disable: true } },
        items: { control: false, table: { disable: true } },
        filter: { control: false, table: { disable: true } },
        sprints: { control: false, table: { disable: true } },
      },
    }
  ),
};
export default meta;

function reorder<T extends { id: string }>(items: T[], event: BacklogReorderEvent<T>): T[] {
  const next = [...items];
  const index = next.findIndex((item) => item.id === event.task.id);
  if (index < 0) return items;
  const [task] = next.splice(index, 1);
  next.splice(Math.min(Math.max(event.currentIndex, 0), next.length), 0, task);
  return next;
}

function controlledRender(args: StoryArgs, view: 'overview' | 'backlog' | 'sprint' | 'selector' = 'overview') {
  const currentItems = signal([...((args['items'] as DemoTask[] | undefined) ?? tasks)]);
  const selectedId = signal<string | null>((args['selectedId'] as string | null | undefined) ?? 't-5');
  const selectedSprintId = signal<string | null>((args['selectedSprintId'] as string | null | undefined) ?? 'sprint-1');
  const emit = (name: string, event?: unknown): void => {
    const callback = args[name];
    if (typeof callback === 'function') (callback as (payload?: unknown) => void)(event);
  };
  const handleSprintSelected = (event: { sprintId: string | null }): void => {
    emit('sprintSelectedEvent', event);
    selectedSprintId.set(event.sprintId);
  };
  const handleAssignment = (event: SprintAssignmentRequestedEvent<DemoTask>): void => {
    emit('sprintAssignmentRequestedEvent', event);
    currentItems.update((list) =>
      list.map((task) => (task.id === event.task.id ? { ...task, sprintId: event.sprintId } : task))
    );
  };
  const handleBacklogReordered = (event: BacklogReorderEvent<DemoTask>): void => {
    emit('backlogReorderedEvent', event);
    currentItems.update((list) => reorder(list, event));
  };
  const handleMoved = (event: SprintBoardMoveEvent<DemoTask>): void => {
    emit('taskMovedEvent', event);
    currentItems.update((list) =>
      list.map((task) => (task.id === event.task.id ? { ...task, status: event.toColumn } : task))
    );
  };
  const handleReordered = (event: BacklogReorderEvent<DemoTask>): void => {
    emit('taskReorderedEvent', event);
    currentItems.update((list) => reorder(list, event));
  };
  const handleSelected = (event: { task: DemoTask }): void => {
    emit('taskSelectedEvent', event);
    selectedId.set(event.task.id);
  };
  const handleEdit = (event: unknown): void => emit('taskEditRequestedEvent', event);
  const handleSelectionCleared = (): void => {
    emit('selectionClearedEvent');
    selectedId.set(null);
  };
  const template = `
    <div class="grid min-w-0 gap-6">
      @if (view !== 'backlog') {
        <ngx-decaf-sprint-selector
          [sprints]="sprints" [selectedSprintId]="selectedSprintId()"
          [label]="''" [disabled]="disabled" [loading]="loading" [instanceId]="instanceId + '-selector'"
          (sprintSelectedEvent)="handleSprintSelected($event)" />
      }
      @if (view !== 'sprint' && view !== 'selector') {
        <ngx-decaf-scrum-backlog
          [items]="currentItems()" [config]="config" [sprints]="sprints" [selectedId]="selectedId()"
          [readonly]="readonly" [disabled]="disabled" [loading]="loading" [error]="error" [filter]="filter"
          [label]="label" [columnTitle]="columnTitle" [emptyMessage]="emptyMessage" [loadingMessage]="loadingMessage"
          [errorMessage]="errorMessage" [retryLabel]="retryLabel" [assignmentLabel]="assignmentLabel"
          [assignmentPlaceholder]="assignmentPlaceholder" [showDragHandles]="showDragHandles"
          [instanceId]="instanceId + '-backlog'" [className]="className" [uid]="uid" [locale]="locale"
          [refreshing]="refreshing" [enableDarkMode]="enableDarkMode"
          (backlogReorderedEvent)="handleBacklogReordered($event)" (backlogReorderRejectedEvent)="emit('backlogReorderRejectedEvent', $event)"
          (sprintAssignmentRequestedEvent)="handleAssignment($event)" (sprintAssignmentRejectedEvent)="emit('sprintAssignmentRejectedEvent', $event)"
          (taskSelectedEvent)="handleSelected($event)" (taskEditRequestedEvent)="handleEdit($event)"
          (selectionClearedEvent)="handleSelectionCleared()" (retryRequestedEvent)="emit('retryRequestedEvent')" />
      }
      @if (view !== 'backlog' && view !== 'selector' && selectedSprintId(); as sprintId) {
        <ngx-decaf-scrum-sprint-board
          [items]="currentItems()" [config]="config" [sprintId]="sprintId" [selectedId]="selectedId()"
          [readonly]="readonly" [disabled]="disabled" [loading]="loading" [error]="error" [filter]="filter"
          [label]="label" [emptyMessage]="emptyMessage" [loadingMessage]="loadingMessage" [errorMessage]="errorMessage"
          [retryLabel]="retryLabel" [showDragHandles]="showDragHandles" [instanceId]="instanceId + '-board'"
          [className]="className" [uid]="uid" [locale]="locale" [refreshing]="refreshing" [enableDarkMode]="enableDarkMode"
          (taskMovedEvent)="handleMoved($event)" (taskReorderedEvent)="handleReordered($event)" (taskSelectedEvent)="handleSelected($event)"
          (taskEditRequestedEvent)="handleEdit($event)" (selectionClearedEvent)="handleSelectionCleared()"
          (taskMoveRejectedEvent)="emit('taskMoveRejectedEvent', $event)" (retryRequestedEvent)="emit('retryRequestedEvent')" />
      }
    </div>
  `;
  return {
    props: {
      ...args,
      view,
      currentItems,
      selectedId,
      selectedSprintId,
      items: currentItems(),
      config: (args['config'] as ScrumConfig<DemoTask> | undefined) ?? config,
      sprints: (args['sprints'] as ScrumSprint[] | undefined) ?? sprints,
      handleSprintSelected,
      handleAssignment,
      handleBacklogReordered,
      handleMoved,
      handleReordered,
      handleSelected,
      handleEdit,
      handleSelectionCleared,
      emit,
    },
    template,
  };
}

export const Overview: Story = { render: (args) => controlledRender(args as StoryArgs) };
export const Default: Story = { name: 'Default', render: (args) => controlledRender(args as StoryArgs) };
export const Backlog: Story = { render: (args) => controlledRender(args as StoryArgs, 'backlog') };
export const SprintBoard: Story = { render: (args) => controlledRender(args as StoryArgs, 'sprint') };
export const SprintSelector: Story = { render: (args) => controlledRender(args as StoryArgs, 'selector') };
export const Empty: Story = { args: { items: [] } as Story['args'] };
export const ReadOnly: Story = { args: { readonly: true } as Story['args'] };
export const Loading: Story = { args: { loading: true } as Story['args'] };
export const ErrorState: Story = { args: { error: 'The sprint could not be loaded. Try again.' } as Story['args'] };
export const CallerClasses: Story = {
  name: 'Caller classes',
  args: { className: 'rounded-xl border border-gray-200 p-3 dark:border-gray-700' } as Story['args'],
};
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (StoryFn) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return StoryFn();
    },
  ],
  render: (args) => {
    const controlled = controlledRender(args as StoryArgs);
    return { ...darkModeTemplate(controlled.template, 'Scrum Theme Colors'), props: controlled.props };
  },
};
