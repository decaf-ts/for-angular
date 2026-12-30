import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfGanttComponent } from '@decaf-ts/for-angular/gantt';
import type { GanttConfig } from '@decaf-ts/for-angular/gantt';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/**
 * @module stories/gantt-verification
 * @description Browser interaction fixtures for the Gantt adapter.
 * @summary Retains normal, read-only, disabled, loading and error verification states.
 */
interface VerificationTask {
  id: string;
  title: string;
  start: string;
  end: string;
  progress: number;
  dependencies?: string[];
  milestone?: boolean;
}

const TASKS: VerificationTask[] = [
  { id: 'a', title: 'Alpha', start: '2026-10-01', end: '2026-10-03', progress: 0.2 },
  { id: 'b', title: 'Bravo', start: '2026-10-05', end: '2026-10-08', progress: 0.4, dependencies: ['a'] },
  { id: 'm', title: 'Milestone', start: '2026-10-10', end: '2026-10-10', progress: 0, milestone: true },
];
const CONFIG: GanttConfig<VerificationTask> = {
  id: (task) => task.id,
  title: (task) => task.title,
  start: (task) => task.start,
  end: (task) => task.end,
  progress: (task) => task.progress,
  dependencies: (task) => task.dependencies,
  milestone: (task) => Boolean(task.milestone),
};

const meta: Meta<DcfGanttComponent<VerificationTask>> = {
  title: 'Libraries/Gantt/Verification',
  component: DcfGanttComponent,
  ...getStoryMeta([DcfGanttComponent], [], {
    parameters: { dcfFrame: 'full' },
    args: {
      items: TASKS,
      config: CONFIG,
      selectedId: 'b',
      viewType: 'week',
      readonlyState: false,
      disabled: false,
      loading: false,
      error: null,
      label: 'Verification timeline',
      taskSelectedEvent: fn(),
      taskEditRequestedEvent: fn(),
      taskDateChangedEvent: fn(),
      taskDateChangeRejectedEvent: fn(),
      taskProgressChangedEvent: fn(),
      taskProgressChangeRejectedEvent: fn(),
      modelIssuesChangeEvent: fn(),
      retryRequestedEvent: fn(),
      viewTypeChange: fn(),
    } as Meta<DcfGanttComponent<VerificationTask>>['args'],
    argTypes: {
      config: { control: false, table: { disable: true } },
      items: { control: false, table: { disable: true } },
    },
  }),
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-gantt [items]="items" [config]="config" [selectedId]="selectedId"
      [readonly]="readonlyState" [disabled]="disabled" [loading]="loading" [error]="error"
      [label]="label" [viewType]="viewType" (viewTypeChange)="viewTypeChange($event)"
      (taskSelectedEvent)="taskSelectedEvent($event)" (taskEditRequestedEvent)="taskEditRequestedEvent($event)"
      (taskDateChangedEvent)="taskDateChangedEvent($event)" (taskDateChangeRejectedEvent)="taskDateChangeRejectedEvent($event)"
      (taskProgressChangedEvent)="taskProgressChangedEvent($event)" (taskProgressChangeRejectedEvent)="taskProgressChangeRejectedEvent($event)"
      (modelIssuesChangeEvent)="modelIssuesChangeEvent($event)" (retryRequestedEvent)="retryRequestedEvent()" />`,
  }),
};
export default meta;
type Story = StoryObj<DcfGanttComponent<VerificationTask>>;

export const Verification: Story = {};
export const VerificationReadOnly: Story = { args: { readonlyState: true } as Story['args'] };
export const VerificationDisabled: Story = { args: { disabled: true } };
export const VerificationLoading: Story = { args: { loading: true } };
export const VerificationError: Story = { args: { error: 'Verification timeline failed' } };
