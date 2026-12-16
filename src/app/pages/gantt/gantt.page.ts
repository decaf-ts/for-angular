/**
 * @module app/pages/gantt/gantt.page
 * @description Gantt demo page for the controlled chart component.
 */
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import {
  DcfGanttBarDirective,
  DcfGanttComponent,
  type GanttConfig,
  type GanttTaskDateChangeEvent,
  type GanttTaskProgressChangeEvent,
  type GanttTaskSelectionEvent,
  type GanttViewScale,
} from '../../../gantt/public-api';
import { DcfBadgeComponent } from '../../../lib/components/badge/badge.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfSelectComponent } from '../../../lib/components/form-elements/select/select.component';

interface GanttTask {
  id: string;
  title: string;
  start: string;
  end: string;
  progress: number;
  parentId?: string;
  dependencies?: string[];
  milestone?: boolean;
}

const DEFAULT_TASKS: GanttTask[] = [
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
];

const GANTT_CONFIG: GanttConfig<GanttTask> = {
  id: (task) => task.id,
  title: (task) => task.title,
  start: (task) => task.start,
  end: (task) => task.end,
  progress: (task) => task.progress,
  parent: (task) => task.parentId,
  dependencies: (task) => task.dependencies,
  milestone: (task) => Boolean(task.milestone),
  editable: () => true,
  tooltip: (task) => `${task.title} (${task.progress * 100}%)`,
};

const VIEW_SCALES: GanttViewScale[] = ['day', 'week', 'month', 'quarter', 'year', 'hour'];

/** Gantt demo page. */
@Component({
  selector: 'app-gantt',
  templateUrl: './gantt.page.html',
  imports: [
    IonContent,
    TranslatePipe,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfBadgeComponent,
    DcfSelectComponent,
    DcfGanttBarDirective,
    DcfGanttComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GanttPage {
  protected readonly tasks = signal<GanttTask[]>(DEFAULT_TASKS.map((task) => ({ ...task })));
  protected readonly selectedId = signal<string | null>('adapter');
  protected readonly viewType = signal<GanttViewScale>('week');
  protected readonly lastEvent = signal('Ready');

  protected readonly config: GanttConfig<GanttTask> = GANTT_CONFIG;

  protected readonly viewTypeOptions = VIEW_SCALES.map((scale) => ({ value: scale, text: scale }));

  protected onSelected(event: GanttTaskSelectionEvent<GanttTask>): void {
    this.selectedId.set(event.taskId);
    this.lastEvent.set(`Selected ${event.taskId}`);
  }

  protected onDateChanged(event: GanttTaskDateChangeEvent<GanttTask>): void {
    this.tasks.update((rows) =>
      rows.map((task) =>
        task.id === event.taskId
          ? { ...task, start: event.current.startDate ?? task.start, end: event.current.endDate ?? task.end }
          : task
      )
    );
    this.lastEvent.set(`Moved ${event.taskId}`);
  }

  protected onProgressChanged(event: GanttTaskProgressChangeEvent<GanttTask>): void {
    this.tasks.update((rows) =>
      rows.map((task) => (task.id === event.taskId ? { ...task, progress: event.current } : task))
    );
    this.lastEvent.set(`Progress ${event.taskId} → ${Math.round(event.current * 100)}%`);
  }

  protected onViewTypeChange(scale: GanttViewScale): void {
    this.viewType.set(scale);
    this.lastEvent.set(`View: ${scale}`);
  }
}
