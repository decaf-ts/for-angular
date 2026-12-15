/**
 * @module app/pages/kanban/kanban.page
 * @description Kanban demo page for the controlled board component.
 */
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import {
  DcfKanbanBoardComponent,
  type KanbanConfig,
  type TaskMoveEvent,
  type TaskReorderEvent,
} from '../../../kanban/public-api';
import { DcfBadgeComponent } from '../../../lib/components/badge/badge.component';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfCheckboxComponent } from '../../../lib/components/form-elements/checkbox/checkbox.component';
import { DcfSearchbarComponent } from '../../../lib/components/searchbar/searchbar.component';

interface KanbanTask {
  id: string;
  title: string;
  status: string;
}

const COLUMNS = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'In progress', wipLimit: 2 },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
];

const DEFAULT_TASKS: KanbanTask[] = [
  { id: '1', title: 'Write project brief', status: 'todo' },
  { id: '2', title: 'Review requirements', status: 'todo' },
  { id: '3', title: 'Build navigation', status: 'doing' },
  { id: '4', title: 'Add keyboard support', status: 'doing' },
  { id: '5', title: 'Check contrast', status: 'review' },
  { id: '6', title: 'Update documentation', status: 'review' },
  { id: '7', title: 'Publish release', status: 'done' },
];

const BOARD_CONFIG: KanbanConfig<KanbanTask> = {
  id: (task) => task.id,
  title: (task) => task.title,
  status: (task) => task.status,
  columns: COLUMNS,
};

/** Kanban demo page. */
@Component({
  selector: 'app-kanban',
  templateUrl: './kanban.page.html',
  imports: [
    IonContent,
    TranslatePipe,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfButtonComponent,
    DcfSearchbarComponent,
    DcfCheckboxComponent,
    DcfBadgeComponent,
    DcfKanbanBoardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KanbanPage {
  protected readonly tasks = signal<KanbanTask[]>(DEFAULT_TASKS.map((task) => ({ ...task })));
  protected readonly selectedId = signal<string | null>(null);
  protected readonly readOnly = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly search = signal('');
  protected readonly lastEvent = signal('Ready');

  protected readonly config: KanbanConfig<KanbanTask> = BOARD_CONFIG;

  protected readonly filter = (): ((task: KanbanTask) => boolean) | null => {
    const term = this.search().trim().toLowerCase();
    if (!term) return null;
    return (task) => task.title.toLowerCase().includes(term);
  };

  /** Commits a moved or reordered task into the items signal. */
  private commitTaskPosition(task: KanbanTask, column: string, index: number): void {
    this.tasks.update((all) => {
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
  }

  protected onMoved(event: TaskMoveEvent<KanbanTask>): void {
    this.commitTaskPosition(event.task, event.toColumn, event.currentIndex);
    this.lastEvent.set(`Moved ${event.task.title} → ${event.toColumn}`);
  }

  protected onReordered(event: TaskReorderEvent<KanbanTask>): void {
    this.commitTaskPosition(event.task, event.column, event.currentIndex);
    this.lastEvent.set(`Reordered ${event.task.title} in ${event.column}`);
  }

  protected onSelected(event: { task: KanbanTask }): void {
    this.selectedId.set(event.task.id);
    this.lastEvent.set(`Selected ${event.task.title}`);
  }

  protected onSelectionCleared(): void {
    this.selectedId.set(null);
    this.lastEvent.set('Selection cleared');
  }

  protected onRejected(): void {
    this.lastEvent.set('Move rejected (WIP limit)');
  }

  protected toggleLoading(): void {
    this.loading.update((value) => !value);
  }

  protected toggleError(): void {
    this.error.update((value) => (value ? null : 'error'));
  }

  protected toggleReadOnly(): void {
    this.readOnly.update((value) => !value);
    this.lastEvent.set(this.readOnly() ? 'Read-only on' : 'Read-only off');
  }

  protected reset(): void {
    this.tasks.set(DEFAULT_TASKS.map((task) => ({ ...task })));
    this.selectedId.set(null);
    this.search.set('');
    this.readOnly.set(false);
    this.loading.set(false);
    this.error.set(null);
    this.lastEvent.set('Board reset');
  }
}
