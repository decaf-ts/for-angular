import type { BadgeColor } from '../../../../lib/components/badge/theme';
import { DcfBadgeComponent } from '../../../../lib/components/badge/badge.component';
import { DcfButtonComponent } from '../../../../lib/components/button/button.component';
import { DcfCardComponent } from '../../../../lib/components/card/card.component';
import { DcfIconComponent } from '../../../../lib/components/icon/icon.component';
import { DcfListItemComponent } from '../../../../lib/components/list/list-item/list-item.component';
import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from 'src/lib/engine';
import type { IListItemCustomEvent } from 'src/lib/shared/interfaces';
import type { KeyValue } from 'src/lib/shared/types';
import type { IGraphRunItemTheme } from './theme';
import { graphRunItemTheme } from './theme';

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
  imports: [TranslatePipe, DcfBadgeComponent, DcfButtonComponent, DcfCardComponent, DcfIconComponent],
})
export class GraphRunItemComponent extends DcfListItemComponent {
  /** Binds the executions i18n subtree and the served row to the list item. */
  override readonly locale = input('graph.executions');
  readonly row = computed(() => (this.model() ?? this.item()) as KeyValue | undefined);

  /**
   * Tailwind class map of the row (`theme.ts`).
   * @description Distinct from the inherited `theme` input of `DcfListItemComponent`, which
   * configures the default list-item renderer this row replaces.
   */
  protected readonly viewTheme: IGraphRunItemTheme = graphRunItemTheme;

  /** Whether the row's run has finished, so it can be deleted. */
  readonly deletable = computed(() =>
    ['succeeded', 'failed', 'cancelled'].includes(String(this.row()?.['status'] ?? ''))
  );

  /**
   * Maps a run status to the semantic colour of its status badge.
   *
   * @param {string} status - The run lifecycle status reported by the backend.
   * @return {BadgeColor} The badge colour for the status (`success` for finished runs,
   * `error` for failed, `info` for running, `warning` for queued/cancelled, `light` otherwise).
   */
  statusColor(status: string): BadgeColor {
    switch (String(status ?? '').toLowerCase()) {
      case 'succeeded':
      case 'completed':
      case 'success':
        return 'success';
      case 'failed':
      case 'error':
        return 'error';
      case 'running':
      case 'started':
      case 'in_progress':
        return 'info';
      case 'queued':
      case 'pending':
      case 'cancelled':
      case 'canceled':
      case 'paused':
        return 'warning';
      default:
        return 'light';
    }
  }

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
