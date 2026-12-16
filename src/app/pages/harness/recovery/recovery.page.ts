/**
 * @module app/pages/harness/recovery/recovery.page
 * @description Recovery card demo page for interrupted sessions.
 * @summary Hosts `HarnessRecoveryCardComponent` with a deterministic recovery view and local page
 * state that simulates resume, dismiss, resume-all, dismiss-all, acknowledge, busy, error and
 * partial-failure outcomes without a backend.
 */
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { HarnessRecoveryCardComponent } from '../../../../harness-ui/recovery/harness-recovery-card/harness-recovery-card.component';
import type {
  SessionAutoResumeItem,
  SessionAutoResumeView,
} from '../../../../harness-ui/recovery/harness-recovery.types';
import { DcfButtonComponent } from '../../../../lib/components/button/button.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';

const DEMO_NOW = 1_700_000_000_000;
const DAY = 86_400_000;
const FAILING_SESSION = 'ops-session-2';

/** Builds a fresh deterministic recovery view. */
function initialView(): SessionAutoResumeView {
  return {
    previousRun: 'unsettled',
    policy: 'ask',
    unsettledPolicy: 'off',
    selectionLimit: 5,
    items: [
      { sessionId: 'ops-session-1', title: 'Ops triage run', status: 'awaiting-decision' },
      { sessionId: FAILING_SESSION, title: 'Ops digest review', status: 'awaiting-decision' },
      { sessionId: 'ops-session-3', title: 'Ops indexing job', status: 'queued' },
      { sessionId: 'ops-session-4', title: 'Ops policy sync', status: 'resuming' },
      { sessionId: 'ops-session-5', title: 'Ops release notes', status: 'resumed' },
      {
        sessionId: 'ops-session-6',
        title: 'Ops policy review',
        status: 'failed',
        error: 'Session log is unreadable',
        errorCode: 'LOG_UNREADABLE',
      },
    ],
    earlierRuns: [
      {
        runId: 'ops-earlier-1',
        startedAt: DEMO_NOW - 2 * DAY,
        items: [
          { sessionId: 'ops-old-1', title: 'Ops weekly import', status: 'resumed' },
          {
            sessionId: 'ops-old-2',
            title: 'Ops batch sync',
            status: 'failed',
            error: 'Timed out while restoring the workspace',
            errorCode: 'TIMEOUT',
          },
        ],
      },
    ],
  };
}

/** Recovery card demo page. */
@Component({
  selector: 'app-recovery-page',
  templateUrl: './recovery.page.html',
  styleUrl: './recovery.page.scss',
  imports: [
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfButtonComponent,
    HarnessRecoveryCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecoveryPage {
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private destroyed = false;
  private pendingTimer: ReturnType<typeof setTimeout> | null = null;

  /** Current recovery view rendered by the card. */
  protected readonly view = signal<SessionAutoResumeView>(initialView());
  /** Whether a decision request is in flight (or simulated busy). */
  protected readonly busy = signal(false);
  /** Server error text shown above the rows. */
  protected readonly error = signal<string | null>(null);
  /** Last page action confirmation. */
  protected readonly status = signal<string | null>(null);

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.clearPending();
    });
  }

  /**
   * Resume a single interrupted session; the configured failing session ends failed.
   * @param {string} sessionId - Session id chosen for resume.
   * @returns {void}
   */
  handleResume(sessionId: string): void {
    if (this.busy()) return;
    const item = this.view().items.find((entry) => entry.sessionId === sessionId);
    const title = item?.title ?? sessionId;
    this.error.set(null);
    this.busy.set(true);
    this.updateItem(sessionId, { status: 'resuming' });
    this.schedule(() => {
      if (sessionId === FAILING_SESSION) {
        this.updateItem(sessionId, {
          status: 'failed',
          error: 'Could not restore the interrupted turn.',
          errorCode: 'RESTORE_FAILED',
        });
        this.error.set(this.translate.instant('harnessDemo.recovery.resumeFailed', { title }));
        this.status.set(this.translate.instant('harnessDemo.recovery.resumeFailed', { title }));
      } else {
        this.updateItem(sessionId, { status: 'resumed' });
        this.status.set(this.translate.instant('harnessDemo.recovery.resumed', { title }));
      }
      this.busy.set(false);
    });
  }

  /**
   * Dismiss an undecided session or clear a settled (resumed/failed) row.
   * @param {string} sessionId - Session id chosen for dismissal.
   * @returns {void}
   */
  handleDismiss(sessionId: string): void {
    if (this.busy()) return;
    const item = this.view().items.find((entry) => entry.sessionId === sessionId);
    const title = item?.title ?? sessionId;
    this.removeItems([sessionId]);
    this.status.set(this.translate.instant('harnessDemo.recovery.dismissed', { title }));
  }

  /**
   * Resume every undecided session; the failing session makes the batch partially fail.
   * @returns {void}
   */
  handleResumeAll(): void {
    if (this.busy()) return;
    const undecided = this.view().items.filter((item) => item.status === 'awaiting-decision');
    if (!undecided.length) return;
    this.error.set(null);
    this.busy.set(true);
    const ids = undecided.map((item) => item.sessionId);
    this.view.update((view) => ({
      ...view,
      items: view.items.map((item) =>
        ids.includes(item.sessionId) ? { ...item, status: 'resuming' } : item
      ),
    }));
    this.schedule(() => {
      let resumed = 0;
      let failed = 0;
      this.view.update((view) => ({
        ...view,
        items: view.items.map((item) => {
          if (!ids.includes(item.sessionId)) return item;
          if (item.sessionId === FAILING_SESSION) {
            failed += 1;
            return {
              ...item,
              status: 'failed',
              error: 'Could not restore the interrupted turn.',
              errorCode: 'RESTORE_FAILED',
            };
          }
          resumed += 1;
          return { ...item, status: 'resumed' };
        }),
      }));
      if (failed) {
        const message = this.translate.instant('harnessDemo.recovery.partialFailure');
        this.error.set(message);
        this.status.set(message);
      } else {
        this.status.set(this.translate.instant('harnessDemo.recovery.resumedAll', { count: resumed }));
      }
      this.busy.set(false);
    });
  }

  /**
   * Dismiss every undecided session, leaving progress rows intact.
   * @returns {void}
   */
  handleDismissAll(): void {
    if (this.busy()) return;
    const undecidedIds = this.view()
      .items.filter((item) => item.status === 'awaiting-decision')
      .map((item) => item.sessionId);
    if (!undecidedIds.length) return;
    this.removeItems(undecidedIds);
    this.status.set(this.translate.instant('harnessDemo.recovery.dismissedAll'));
  }

  /**
   * Acknowledge and delete an earlier run report.
   * @param {string} runId - Earlier run id.
   * @returns {void}
   */
  handleAcknowledge(runId: string): void {
    if (this.busy()) return;
    this.view.update((view) => ({
      ...view,
      earlierRuns: view.earlierRuns.filter((run) => run.runId !== runId),
    }));
    this.status.set(this.translate.instant('harnessDemo.recovery.acknowledged', { runId }));
  }

  /**
   * Toggle the simulated error alert.
   * @returns {void}
   */
  handleToggleError(): void {
    const next = this.error() ? null : 'Could not reach the recovery service.';
    this.error.set(next);
    this.status.set(
      this.translate.instant(
        next ? 'harnessDemo.recovery.errorOn' : 'harnessDemo.recovery.errorOff'
      )
    );
  }

  /**
   * Toggle the simulated busy lockout.
   * @returns {void}
   */
  handleToggleBusy(): void {
    const next = !this.busy();
    this.busy.set(next);
    this.status.set(
      this.translate.instant(next ? 'harnessDemo.recovery.busyOn' : 'harnessDemo.recovery.busyOff')
    );
  }

  /**
   * Restore the deterministic demo view.
   * @returns {void}
   */
  handleReset(): void {
    this.clearPending();
    this.view.set(initialView());
    this.busy.set(false);
    this.error.set(null);
    this.status.set(this.translate.instant('harnessDemo.recovery.resetDone'));
  }

  private updateItem(sessionId: string, patch: Partial<SessionAutoResumeItem>): void {
    this.view.update((view) => ({
      ...view,
      items: view.items.map((item) =>
        item.sessionId === sessionId ? { ...item, ...patch } : item
      ),
    }));
  }

  private removeItems(sessionIds: readonly string[]): void {
    this.view.update((view) => ({
      ...view,
      items: view.items.filter((item) => !sessionIds.includes(item.sessionId)),
    }));
  }

  private schedule(callback: () => void): void {
    this.clearPending();
    this.pendingTimer = setTimeout(() => {
      this.pendingTimer = null;
      if (this.destroyed) return;
      callback();
    }, 0);
  }

  private clearPending(): void {
    if (this.pendingTimer !== null) {
      clearTimeout(this.pendingTimer);
      this.pendingTimer = null;
    }
  }
}
