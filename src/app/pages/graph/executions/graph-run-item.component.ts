import { DcfIconComponent } from '../../../../lib/components/icon/icon.component';
import { DcfListItemComponent } from '../../../../lib/components/list/list-item/list-item.component';
import { Component, computed, input } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from 'src/lib/engine';
import type { IListItemCustomEvent } from 'src/lib/shared/interfaces';
import type { KeyValue } from 'src/lib/shared/types';

/**
 * Custom `ngx-decaf-list` item renderer for a workflow execution row
 * (SAA-68 D2): shows the run status plus its timestamps and exposes a play
 * action that asks the page to replay the execution. The `replay` action is
 * re-emitted as a `listenEvent` so the execution list page can replay the run
 * through mastra time travel (it navigates to the editor with the run's
 * `replayRun` query param). Bound to the list through `GraphRunListModel`'s
 * `@uilistmodel` tag.
 */
@Dynamic()
@Component({
  selector: 'app-graph-run-item',
  templateUrl: './graph-run-item.component.html',
  standalone: true,
  imports: [TranslatePipe, IonButton, DcfIconComponent],
})
export class GraphRunItemComponent extends DcfListItemComponent {
  /** Binds the executions i18n subtree and the served row to the list item. */
  override readonly locale = input('graph.executions');
  readonly row = computed(() => (this.model() ?? this.item()) as KeyValue | undefined);

  /** Whether the row's run has finished, so it can be deleted. */
  readonly deletable = computed(() =>
    ['succeeded', 'failed', 'cancelled'].includes(String(this.row()?.['status'] ?? ''))
  );

  /**
   * Emits the `delete` action with the row's `runId`; the page deletes the
   * run and reloads the list. Only offered for finished runs.
   */
  remove(event: Event): void {
    event.stopImmediatePropagation();
    const runId = this.row()?.['runId'];
    if (!runId || !this.deletable()) return;
    this.clickEvent.emit({
      action: 'delete',
      data: runId,
      pk: this.pk(),
      name: 'click',
      component: 'GraphRunItemComponent',
    } as IListItemCustomEvent);
  }

  /**
   * Emits the `replay` action with the row's `runId` so the executions page
   * replays the run through mastra time travel.
   */
  replay(event: Event): void {
    event.stopImmediatePropagation();
    const runId = this.row()?.['runId'];
    if (!runId) return;
    this.clickEvent.emit({
      action: 'replay',
      data: runId,
      pk: this.pk(),
      name: 'click',
      component: 'GraphRunItemComponent',
    } as IListItemCustomEvent);
  }
}
