/**
 * @module app/pages/harness/eval-results/eval-results.page
 * @description Harness eval results demo page.
 * @summary Hosts `HarnessEvalResultsPage` with deterministic suite, run history, per-case results
 * and comparison rows, plus local page state for the export report, promote and open case
 * outcomes without a backend.
 */
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { HarnessEvalResultsPage } from '../../../../harness-ui/evals/harness-eval-results.page';
import type {
  EvalCaseResultView,
  EvalComparisonRow,
  EvalRunView,
  EvalSuiteView,
} from '../../../../harness-ui/evals/types';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';

const DEMO_NOW = 1_700_000_000_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

/** Deterministic eval suite. */
function initialSuite(): EvalSuiteView {
  return {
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
  };
}

/** Deterministic run history. */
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

/** Deterministic per-case results of the selected run. */
function initialResults(): EvalCaseResultView[] {
  return [
    {
      id: 'ops-result-1',
      runId: 'ops-run-14',
      suiteId: 'suite-ops-triage',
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
      runId: 'ops-run-14',
      suiteId: 'suite-ops-triage',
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
      runId: 'ops-run-14',
      suiteId: 'suite-ops-triage',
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

/** Deterministic model/prompt comparison rows on the same frozen dataset. */
function initialComparison(): EvalComparisonRow[] {
  return [
    {
      id: 'ops-cmp-a',
      label: 'A · baseline',
      model: 'gpt-5-mini',
      runner: 'openai',
      pass: 0.6,
      score: 0.62,
      costUsd: 0.12,
      p50Ms: 1800,
      delta: 0,
      best: false,
    },
    {
      id: 'ops-cmp-b',
      label: 'B · few-shot + rules',
      model: 'gpt-5-mini',
      runner: 'openai',
      pass: 0.85,
      score: 0.88,
      costUsd: 0.16,
      p50Ms: 1900,
      delta: 0.25,
      best: true,
    },
    {
      id: 'ops-cmp-c',
      label: 'C · concise prompt',
      model: 'claude-haiku-4.5',
      runner: 'anthropic',
      pass: 0.78,
      score: 0.8,
      costUsd: 0.07,
      p50Ms: 1100,
      delta: 0.18,
      best: false,
    },
  ];
}

/** Harness eval results demo page. */
@Component({
  selector: 'app-eval-results-page',
  templateUrl: './eval-results.page.html',
  styleUrl: './eval-results.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, HarnessEvalResultsPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EvalResultsPage {
  private readonly translate = inject(TranslateService);

  /** Eval suite the run belongs to. */
  protected readonly suite = signal<EvalSuiteView>(initialSuite());
  /** Run history rendered in the trend. */
  protected readonly runs = initialRuns();
  /** Selected eval run. */
  protected readonly run = signal<EvalRunView>(initialRuns()[0]);
  /** Per-case results of the selected run. */
  protected readonly results = initialResults();
  /** Model/prompt comparison rows. */
  protected readonly comparison = initialComparison();
  /** Last page action confirmation. */
  protected readonly status = signal<string | null>(null);

  /**
   * Acknowledge an export-report intent.
   * @returns {void}
   */
  handleExportReport(): void {
    const id = this.run().id;
    this.status.set(this.translate.instant('harnessDemo.evalResults.exported', { id }));
  }

  /**
   * Promote the selected run as the suite baseline.
   * @returns {void}
   */
  handlePromote(): void {
    const id = this.run().id;
    this.suite.update((suite) => ({ ...suite, baselineRunId: id }));
    this.status.set(this.translate.instant('harnessDemo.evalResults.promoted', { id }));
  }

  /**
   * Record an open-case intent from the failing-cases table.
   * @param {string} caseId - Failing case id requested for opening.
   * @returns {void}
   */
  handleOpenCase(caseId: string): void {
    this.status.set(this.translate.instant('harnessDemo.evalResults.caseOpened', { caseId }));
  }
}
