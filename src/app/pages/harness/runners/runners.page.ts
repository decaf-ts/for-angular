/**
 * @module app/pages/harness/runners/runners.page
 * @description Harness runners demo page.
 * @summary Hosts `HarnessRunnersPage` with deterministic catalog, raw runner contributions and an
 * authoritative snapshot, plus local page state for the normal, loading, error, catalog-only,
 * empty and pending states, snapshot refresh, register and assign/unassign outcomes.
 */
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import type {
  HarnessAgentRunner,
  HarnessContributionCatalogLike,
  HarnessRunnerAssignmentIntent,
  HarnessRunnerCatalogView,
  HarnessRunnerPending,
} from '../../../../harness-ui/ai/types';
import { HarnessRunnersPage } from '../../../../harness-ui/runners/harness-runners.page';
import { DcfButtonComponent } from '../../../../lib/components/button/button.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';

type RunnersMode = 'normal' | 'loading' | 'error' | 'catalogOnly' | 'empty' | 'pending';

const REGISTERED_AT = '2026-12-14T09:00:00.000Z';
const ASSIGNED_AT = '2026-12-14T09:05:00.000Z';
const ERROR_TEXT = 'Could not read the runner catalog: the harness API returned 500.';

/** Catalog contributions rendered when no snapshot is supplied. */
const CATALOG: HarnessContributionCatalogLike = {
  byKind: {
    agentRunner: [
      {
        id: 'ops-native',
        label: 'Ops Native Runner',
        description: 'In-process runner with streaming, tools and resume.',
        capabilities: ['stream', 'tools', 'resume'],
        order: 1,
        pluginId: 'plugin.runners',
        kind: 'native',
      } satisfies HarnessAgentRunner,
    ],
  },
};

/** Raw runner contributions merged with the catalog for catalog-only rendering. */
const RAW_RUNNERS: HarnessAgentRunner[] = [
  {
    id: 'ops-cli',
    label: 'Ops CLI Runner',
    description: 'Delegates each step to a local coding agent CLI.',
    capabilities: ['stream', 'tools'],
    order: 2,
    pluginId: 'plugin.runners',
    kind: 'cli',
  },
];

/** Builds a fresh authoritative runner snapshot. */
function initialSnapshot(): HarnessRunnerCatalogView {
  return {
    catalogRevision: 4,
    assignedRunnerId: 'ops-cli',
    runners: [
      {
        id: 'ops-native',
        label: 'Ops Native Runner',
        description: 'In-process runner with streaming, tools and resume.',
        capabilities: ['stream', 'tools', 'resume'],
        order: 1,
        pluginId: 'plugin.runners',
        plugin: { installed: true, id: 'plugin.runners', name: 'Runners', enabled: true, error: null },
        health: { state: 'healthy', reasons: [] },
        auth: {
          state: 'authenticated',
          required: [{ provider: 'openai', key: 'OPENAI_API_KEY' }],
          present: ['OPENAI_API_KEY'],
          missing: [],
        },
        registration: { registered: false, registeredAt: null },
        assignment: { assigned: false, assignedAt: null },
      },
      {
        id: 'ops-cli',
        label: 'Ops CLI Runner',
        description: 'Delegates each step to a local coding agent CLI.',
        capabilities: ['stream', 'tools'],
        order: 2,
        pluginId: 'plugin.runners',
        plugin: { installed: true, id: 'plugin.runners', name: 'Runners', enabled: true, error: null },
        health: { state: 'degraded', reasons: ['missing credential'] },
        auth: {
          state: 'missing',
          required: [{ provider: 'anthropic', key: 'ANTHROPIC_API_KEY' }],
          present: [],
          missing: ['ANTHROPIC_API_KEY'],
        },
        registration: { registered: true, registeredAt: REGISTERED_AT },
        assignment: { assigned: true, assignedAt: ASSIGNED_AT },
      },
    ],
  };
}

/** Harness runners demo page. */
@Component({
  selector: 'app-runners-page',
  templateUrl: './runners.page.html',
  styleUrl: './runners.page.scss',
  imports: [
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfButtonComponent,
    HarnessRunnersPage,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RunnersPage {
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private destroyed = false;
  private pendingTimer: ReturnType<typeof setTimeout> | null = null;

  /** Active demo state mode. */
  protected readonly mode = signal<RunnersMode>('normal');
  /** Authoritative snapshot mutated by register/assign/refresh intents. */
  protected readonly snapshotState = signal<HarnessRunnerCatalogView>(initialSnapshot());
  /** Whether a manual snapshot refresh is in flight. */
  protected readonly refreshing = signal(false);
  /** Pending mutation from a register or assign intent. */
  protected readonly pendingState = signal<HarnessRunnerPending | null>(null);
  /** Last page action confirmation. */
  protected readonly status = signal<string | null>(null);

  /** Catalog contribution source (absent in loading, error and empty modes). */
  protected readonly catalog = computed<HarnessContributionCatalogLike | null>(() =>
    this.mode() === 'normal' || this.mode() === 'catalogOnly' || this.mode() === 'pending' ? CATALOG : null
  );
  /** Raw runner contributions (absent in loading, error and empty modes). */
  protected readonly runners = computed<readonly unknown[]>(() =>
    this.mode() === 'normal' || this.mode() === 'catalogOnly' || this.mode() === 'pending' ? RAW_RUNNERS : []
  );
  /** Authoritative snapshot supplied to the hosted page. */
  protected readonly snapshot = computed<HarnessRunnerCatalogView | null>(() =>
    this.mode() === 'normal' || this.mode() === 'pending' ? this.snapshotState() : null
  );
  /** Loading state of the hosted page. */
  protected readonly loading = computed(() => this.mode() === 'loading' || this.refreshing());
  /** Error state of the hosted page. */
  protected readonly error = computed(() => (this.mode() === 'error' ? ERROR_TEXT : null));
  /** Pending mutation state of the hosted page. */
  protected readonly pending = computed<HarnessRunnerPending | null>(() =>
    this.mode() === 'pending' ? { runnerId: 'ops-native', action: 'register' } : this.pendingState()
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.clearPending();
    });
  }

  /**
   * Refresh the runner snapshot, recovering from the error state when active.
   * @returns {void}
   */
  handleRefresh(): void {
    if (this.mode() === 'loading' || this.refreshing()) return;
    if (this.mode() === 'error') this.mode.set('normal');
    this.refreshing.set(true);
    this.status.set(this.translate.instant('harnessDemo.runners.refreshing'));
    this.schedule(() => {
      this.refreshing.set(false);
      this.snapshotState.update((snapshot) => ({
        ...snapshot,
        catalogRevision: snapshot.catalogRevision + 1,
      }));
      this.status.set(this.translate.instant('harnessDemo.runners.refreshed'));
    });
  }

  /**
   * Mark a runner as registered after the pending state.
   * @param {string} runnerId - Runner id emitted by the hosted page.
   * @returns {void}
   */
  handleRegister(runnerId: string): void {
    if (this.pending() !== null) return;
    this.pendingState.set({ runnerId, action: 'register' });
    this.status.set(this.translate.instant('harnessDemo.runners.registering', { id: runnerId }));
    this.schedule(() => {
      this.snapshotState.update((snapshot) => ({
        ...snapshot,
        runners: snapshot.runners.map((runner) =>
          runner.id === runnerId
            ? { ...runner, registration: { registered: true, registeredAt: REGISTERED_AT } }
            : runner
        ),
      }));
      this.pendingState.set(null);
      this.status.set(this.translate.instant('harnessDemo.runners.registered', { id: runnerId }));
    });
  }

  /**
   * Apply an assign or unassign intent after the pending state.
   * @param {HarnessRunnerAssignmentIntent} intent - Requested assignment change.
   * @returns {void}
   */
  handleAssign(intent: HarnessRunnerAssignmentIntent): void {
    if (this.pending() !== null) return;
    this.pendingState.set({ runnerId: intent.id, action: intent.assigned ? 'assign' : 'unassign' });
    this.status.set(
      this.translate.instant(
        intent.assigned ? 'harnessDemo.runners.assigning' : 'harnessDemo.runners.unassigning',
        { id: intent.id }
      )
    );
    this.schedule(() => {
      this.snapshotState.update((snapshot) => ({
        ...snapshot,
        assignedRunnerId: intent.assigned
          ? intent.id
          : snapshot.assignedRunnerId === intent.id
            ? null
            : snapshot.assignedRunnerId,
        runners: snapshot.runners.map((runner) =>
          runner.id === intent.id
            ? {
                ...runner,
                assignment: { assigned: intent.assigned, assignedAt: intent.assigned ? ASSIGNED_AT : null },
              }
            : runner
        ),
      }));
      this.pendingState.set(null);
      this.status.set(
        this.translate.instant(
          intent.assigned ? 'harnessDemo.runners.assigned' : 'harnessDemo.runners.unassigned',
          { id: intent.id }
        )
      );
    });
  }

  /**
   * Switch to a demo state mode.
   * @param {RunnersMode} mode - Requested mode.
   * @returns {void}
   */
  handleMode(mode: RunnersMode): void {
    this.clearPending();
    this.refreshing.set(false);
    this.pendingState.set(null);
    this.mode.set(mode);
    if (mode === 'loading') this.status.set(this.translate.instant('harnessDemo.runners.loadingOn'));
    else if (mode === 'error') this.status.set(this.translate.instant('harnessDemo.runners.errorOn'));
    else if (mode === 'catalogOnly') this.status.set(this.translate.instant('harnessDemo.runners.catalogOn'));
    else if (mode === 'empty') this.status.set(this.translate.instant('harnessDemo.runners.emptyOn'));
    else if (mode === 'pending') this.status.set(this.translate.instant('harnessDemo.runners.pendingOn'));
    else this.status.set(this.translate.instant('harnessDemo.runners.resetDone'));
  }

  /**
   * Restore the deterministic demo snapshot.
   * @returns {void}
   */
  handleReset(): void {
    this.clearPending();
    this.refreshing.set(false);
    this.pendingState.set(null);
    this.snapshotState.set(initialSnapshot());
    this.mode.set('normal');
    this.status.set(this.translate.instant('harnessDemo.runners.resetDone'));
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
