/**
 * @module app/pages/harness/eval-run/eval-run.page
 * @description Harness eval run demo page.
 * @summary Hosts `HarnessEvalRunPage` with deterministic suite, run and per-case results, plus
 * local page state for run progress, case selection, stop, rerun failed and open results without
 * a backend.
 */
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { HarnessEvalRunPage } from '../../../../harness-ui/evals/harness-eval-run.page';
import type {
  EvalCaseResultView,
  EvalRunView,
  EvalSuiteView,
} from '../../../../harness-ui/evals/types';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';

const DEMO_NOW = 1_700_000_000_000;

/** Deterministic eval suite. */
const SUITE: EvalSuiteView = {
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
  createdAt: DEMO_NOW - 5 * 86_400_000,
  updatedAt: DEMO_NOW - 3_600_000,
};

/** Initial run in progress with two passing cases and one failing case. */
function initialRun(): EvalRunView {
  return {
    id: 'ops-run-15',
    suiteId: SUITE.id,
    datasetRevision: 'rev-3',
    status: 'running',
    model: 'gpt-5-mini',
    provider: 'openai',
    passRate: 0.67,
    weightedScore: 0.78,
    gate: 'off',
    totalCases: 3,
    passedCases: 2,
    failedCases: 1,
    startedAt: DEMO_NOW - 15 * 60_000,
  };
}

/** Deterministic per-case results of the run. */
function initialResults(): EvalCaseResultView[] {
  return [
    {
      id: 'ops-result-1',
      runId: 'ops-run-15',
      suiteId: SUITE.id,
      caseId: 'ops-case-1',
      input: 'My package arrived damaged',
      expected: 'returns',
      output: 'returns',
      passed: true,
      score: 1,
      graderScores: [
        { graderId: 'g-exact', kind: 'exact', weight: 1, score: 1, passed: true, reason: 'exact match' },
        { graderId: 'g-schema', kind: 'schema', weight: 0.5, score: 1, passed: true, reason: 'required keys present' },
      ],
      durationMs: 180,
    },
    {
      id: 'ops-result-2',
      runId: 'ops-run-15',
      suiteId: SUITE.id,
      caseId: 'ops-case-2',
      input: 'I was charged twice',
      expected: 'billing',
      output: 'shipping',
      passed: false,
      score: 0.4,
      graderScores: [
        { graderId: 'g-exact', kind: 'exact', weight: 1, score: 0.4, passed: false, reason: 'expected billing' },
        { graderId: 'g-schema', kind: 'schema', weight: 0.5, score: 1, passed: true, reason: 'required keys present' },
      ],
      reason: 'expected billing',
      durationMs: 245,
    },
    {
      id: 'ops-result-3',
      runId: 'ops-run-15',
      suiteId: SUITE.id,
      caseId: 'ops-case-3',
      input: 'Where is my order?',
      expected: 'shipping',
      output: 'shipping',
      passed: true,
      score: 1,
      graderScores: [
        { graderId: 'g-exact', kind: 'exact', weight: 1, score: 1, passed: true, reason: 'exact match' },
        { graderId: 'g-schema', kind: 'schema', weight: 0.5, score: 1, passed: true, reason: 'required keys present' },
      ],
      durationMs: 310,
    },
  ];
}

/** Harness eval run demo page. */
@Component({
  selector: 'app-eval-run-page',
  templateUrl: './eval-run.page.html',
  styleUrl: './eval-run.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, HarnessEvalRunPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EvalRunPage {
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private destroyed = false;
  private timer: ReturnType<typeof setTimeout> | null = null;

  /** Eval suite the run belongs to. */
  protected readonly suite = SUITE;
  /** Current eval run, updated by stop and rerun-failed intents. */
  protected readonly run = signal<EvalRunView>(initialRun());
  /** Per-case results of the current run. */
  protected readonly results = signal<EvalCaseResultView[]>(initialResults());
  /** Selected case id in the trace pane. */
  protected readonly activeId = signal<string | null>('ops-case-1');
  /** Last page action confirmation. */
  protected readonly status = signal<string | null>(null);

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      if (this.timer !== null) clearTimeout(this.timer);
    });
  }

  /**
   * Select the case shown in the per-case trace.
   * @param {string} caseId - Selected case id.
   * @returns {void}
   */
  handleSelectCase(caseId: string): void {
    this.activeId.set(caseId);
  }

  /**
   * Stop the running eval run and mark it failed.
   * @returns {void}
   */
  handleStop(): void {
    const id = this.run().id;
    this.run.update((run) => ({ ...run, status: 'failed', error: 'Stopped by operator.', finishedAt: DEMO_NOW }));
    this.status.set(this.translate.instant('harnessDemo.evalRun.stopped', { id }));
  }

  /**
   * Rerun the failed cases as a new run and complete it with every case passing.
   * @returns {void}
   */
  handleRerunFailed(): void {
    if (this.timer !== null) return;
    const id = `ops-run-${16}`;
    this.results.update((results) =>
      results.map((result) =>
        result.passed
          ? { ...result, runId: id }
          : {
              ...result,
              runId: id,
              passed: true,
              score: 1,
              output: result.expected,
              reason: undefined,
              graderScores: result.graderScores.map((score) => ({
                ...score,
                passed: true,
                score: 1,
                reason: 'exact match',
              })),
            }
      )
    );
    this.run.update((run) => ({
      ...run,
      id,
      status: 'running',
      passRate: 0.33,
      weightedScore: 0.46,
      gate: 'off',
      passedCases: 1,
      failedCases: 1,
      startedAt: DEMO_NOW,
      finishedAt: undefined,
      error: undefined,
    }));
    this.status.set(this.translate.instant('harnessDemo.evalRun.rerunStarted', { id }));
    this.timer = setTimeout(() => {
      this.timer = null;
      if (this.destroyed) return;
      this.run.update((run) => ({
        ...run,
        status: 'passed',
        passRate: 1,
        weightedScore: 1,
        gate: 'pass',
        passedCases: run.totalCases,
        failedCases: 0,
        finishedAt: DEMO_NOW,
      }));
      this.status.set(this.translate.instant('harnessDemo.evalRun.rerunFinished', { id }));
    }, 0);
  }

  /**
   * Acknowledge an open-results intent.
   * @returns {void}
   */
  handleOpenResults(): void {
    const id = this.run().id;
    this.status.set(this.translate.instant('harnessDemo.evalRun.openResults', { id }));
  }
}
