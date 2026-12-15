/**
 * @module app/pages/harness/evals/evals.page
 * @description Harness evals management demo page.
 * @summary Hosts `HarnessEvalsPage` with deterministic eval suites and runs, plus local page
 * state for suite selection, overview/runs tabs, search, new run, duplicate suite and open run
 * without a backend.
 */
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { HarnessEvalsPage } from '../../../../harness-ui/evals/harness-evals.page';
import type { EvalRunView, EvalSuiteView } from '../../../../harness-ui/evals/types';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';

const DEMO_NOW = 1_700_000_000_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

/** Tabs of the hosted evals page. */
type EvalTab = 'overview' | 'cases' | 'runs' | 'datasets' | 'graders' | 'settings';

/** Deterministic eval suites. */
function initialSuites(): EvalSuiteView[] {
  return [
    {
      id: 'suite-ops-triage',
      projectId: 'project-ops',
      title: 'Ops ticket triage',
      description: 'Checks ticket routing across billing, shipping and returns.',
      targetKind: 'agent',
      targetId: 'ops-triage',
      datasetId: 'ops-golden',
      datasetRevision: 'rev-3',
      graders: [
        { id: 'g-exact', kind: 'exact', weight: 1 },
        { id: 'g-schema', kind: 'schema', weight: 0.5, config: { requiredKeys: ['category'] } },
      ],
      regressionThreshold: 0.05,
      gatePolicy: 'block',
      schedule: '0 6 * * *',
      createdAt: DEMO_NOW - 5 * DAY,
      updatedAt: DEMO_NOW - HOUR,
    },
    {
      id: 'suite-ops-digest',
      projectId: 'project-ops',
      title: 'Digest quality',
      description: 'Checks the weekly digest for missing high-priority tickets.',
      targetKind: 'agent',
      targetId: 'ops-analyst',
      datasetId: 'ops-digest',
      datasetRevision: 'rev-1',
      graders: [{ id: 'g-contains', kind: 'contains', weight: 1 }],
      regressionThreshold: 0.1,
      gatePolicy: 'off',
      createdAt: DEMO_NOW - 3 * DAY,
      updatedAt: DEMO_NOW - 4 * HOUR,
    },
  ];
}

/** Deterministic eval runs for the demo suites. */
function initialRuns(): EvalRunView[] {
  return [
    {
      id: 'ops-run-14',
      suiteId: 'suite-ops-triage',
      datasetRevision: 'rev-3',
      status: 'passed',
      model: 'gpt-5-mini',
      provider: 'openai',
      passRate: 0.67,
      weightedScore: 0.78,
      gate: 'pass',
      baselineRunId: 'ops-run-13',
      deltaVsBaseline: 0.12,
      totalCases: 3,
      passedCases: 2,
      failedCases: 1,
      startedAt: DEMO_NOW - 2 * HOUR,
      finishedAt: DEMO_NOW - 2 * HOUR + 42_000,
    },
    {
      id: 'ops-run-13',
      suiteId: 'suite-ops-triage',
      datasetRevision: 'rev-2',
      status: 'failed',
      model: 'gpt-5-mini',
      provider: 'openai',
      passRate: 0.33,
      weightedScore: 0.42,
      gate: 'fail',
      totalCases: 3,
      passedCases: 1,
      failedCases: 2,
      startedAt: DEMO_NOW - DAY,
      finishedAt: DEMO_NOW - DAY + 38_000,
    },
    {
      id: 'ops-run-15',
      suiteId: 'suite-ops-digest',
      datasetRevision: 'rev-1',
      status: 'running',
      model: 'claude-haiku-4.5',
      provider: 'anthropic',
      passRate: 0.5,
      weightedScore: 0.55,
      gate: 'off',
      totalCases: 2,
      passedCases: 1,
      failedCases: 0,
      startedAt: DEMO_NOW - 15 * 60_000,
    },
  ];
}

/** Harness evals management demo page. */
@Component({
  selector: 'app-evals-page',
  templateUrl: './evals.page.html',
  styleUrl: './evals.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, HarnessEvalsPage, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EvalsPage {
  private readonly translate = inject(TranslateService);
  private nextRunSequence = 16;
  private nextSuiteSequence = 3;

  /** Eval suites rendered in the left list. */
  protected readonly suites = signal<EvalSuiteView[]>(initialSuites());
  /** Currently selected suite. */
  protected readonly selected = signal<EvalSuiteView | null>(initialSuites()[0]);
  /** Runs across the demo suites. */
  protected readonly runs = signal<EvalRunView[]>(initialRuns());
  /** Active detail tab. */
  protected readonly activeTab = signal<EvalTab>('overview');
  /** Last search term emitted by the hosted page. */
  protected readonly searchTerm = signal('');
  /** Last page action confirmation. */
  protected readonly status = signal<string | null>(null);

  /** Latest run for the selected suite. */
  protected readonly latest = computed<EvalRunView | null>(() => {
    const suite = this.selected();
    if (!suite) return null;
    return this.runs().find((run) => run.suiteId === suite.id) ?? null;
  });

  /**
   * Select a suite from the left list.
   * @param {string} suiteId - Selected suite id.
   * @returns {void}
   */
  handleSelectSuite(suiteId: string): void {
    const suite = this.suites().find((item) => item.id === suiteId) ?? null;
    if (suite) {
      this.selected.set(suite);
      this.status.set(this.translate.instant('harnessDemo.evals.selected', { title: suite.title }));
    }
  }

  /**
   * Sync the active detail tab.
   * @param {EvalTab} tab - Requested tab.
   * @returns {void}
   */
  handleActiveTabChange(tab: EvalTab): void {
    this.activeTab.set(tab);
  }

  /**
   * Record the search term emitted by the hosted page.
   * @param {string} value - Current search query.
   * @returns {void}
   */
  handleSearchChange(value: string): void {
    this.searchTerm.set(value);
  }

  /**
   * Start a new queued/running run for a suite and add it to the run list.
   * @param {string} suiteId - Suite the run belongs to.
   * @returns {void}
   */
  handleNewRun(suiteId: string): void {
    const suite = this.suites().find((item) => item.id === suiteId);
    if (!suite) return;
    const id = `ops-run-${this.nextRunSequence++}`;
    const run: EvalRunView = {
      id,
      suiteId: suite.id,
      datasetRevision: suite.datasetRevision,
      status: 'running',
      model: 'gpt-5-mini',
      provider: 'openai',
      passRate: 0,
      weightedScore: 0,
      gate: 'off',
      totalCases: 3,
      passedCases: 0,
      failedCases: 0,
      startedAt: DEMO_NOW,
    };
    this.runs.update((runs) => [run, ...runs]);
    this.activeTab.set('overview');
    this.status.set(this.translate.instant('harnessDemo.evals.newRun', { id }));
  }

  /**
   * Duplicate a suite, add the copy to the list and select it.
   * @param {string} suiteId - Suite to duplicate.
   * @returns {void}
   */
  handleDuplicateSuite(suiteId: string): void {
    const suite = this.suites().find((item) => item.id === suiteId);
    if (!suite) return;
    const copy: EvalSuiteView = {
      ...suite,
      id: `${suite.id}-copy-${this.nextSuiteSequence++}`,
      title: `${suite.title} (copy)`,
      createdAt: DEMO_NOW,
      updatedAt: DEMO_NOW,
    };
    this.suites.update((suites) => [...suites, copy]);
    this.selected.set(copy);
    this.status.set(this.translate.instant('harnessDemo.evals.duplicated', { title: copy.title }));
  }

  /**
   * Acknowledge an open-run intent.
   * @param {string} runId - Run requested for opening.
   * @returns {void}
   */
  handleOpenRun(runId: string): void {
    this.status.set(this.translate.instant('harnessDemo.evals.openedRun', { id: runId }));
  }
}
