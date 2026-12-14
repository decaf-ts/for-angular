import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import type { EvalCaseResultView, EvalComparisonRow, EvalRunView, EvalSuiteView } from './types';

function pct(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return '—';
  return `${Math.round(value * 100)}%`;
}

function money(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return '—';
  return `$${value.toFixed(2)}`;
}

/**
 * @description Eval-results decision page (`ngx-decaf-harness-eval-results-page`).
 * @summary Headline tiles (pass rate, weighted score, regression gate, cost),
 * the model/prompt comparison table on the same frozen dataset, a score trend
 * over recent runs, a score distribution with failures-by-grader, and the
 * failing-cases table. Supports export and promote intents. When the host sets
 * `loading` it renders a status line, and when it sets `error` an alert, above
 * the tiles.
 * @class HarnessEvalResultsPage
 * @category HarnessEvals
 */
@Component({
  selector: 'ngx-decaf-harness-eval-results-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  template: `
    <section class="rs" data-testid="eval-results-page">
      <header class="rs-top">
        <span class="rs-crumb"
          >{{ 'harness.evals.title' | translate }} / {{ suite()?.title || '—' }} /
          {{ 'harness.evals.results' | translate }} /</span
        >
        <h1 class="rs-top__title">{{ run()?.id || '—' }}</h1>
        <span
          class="rs-pill"
          [class.is-pass]="run()?.status === 'passed'"
          [class.is-fail]="run()?.status === 'failed'"
          >{{ run()?.status || '—' }}</span
        >
        <span class="rs-top__spacer"></span>
        <button type="button" class="rs-btn" data-testid="eval-results-export" (click)="exportReport.emit()">
          {{ 'harness.evals.export' | translate }}
        </button>
        <button
          type="button"
          class="rs-btn rs-btn--primary"
          data-testid="eval-results-promote"
          (click)="promote.emit()"
        >
          {{ 'harness.evals.promote' | translate }}
        </button>
      </header>

      <div class="rs-body">
        @if (error()) {
          <p class="rs-empty is-fail" role="alert" data-testid="eval-results-error">{{ error() }}</p>
        }
        @if (loading()) {
          <p class="rs-empty" role="status" data-testid="eval-results-loading">
            {{ 'harness.evals.loading' | translate }}
          </p>
        }
        <div class="rs-tiles" data-testid="eval-results-tiles">
          <article class="rs-tile" data-testid="eval-results-pass">
            <p class="rs-tile__k">{{ 'harness.evals.passRate' | translate }}</p>
            <p class="rs-tile__v is-pass">{{ pct(run()?.passRate) }}</p>
            <p class="rs-tile__s">{{ run()?.passedCases ?? 0 }} / {{ run()?.totalCases ?? 0 }}</p>
          </article>
          <article class="rs-tile" data-testid="eval-results-score">
            <p class="rs-tile__k">{{ 'harness.evals.weightedScore' | translate }}</p>
            <p class="rs-tile__v">{{ (run()?.weightedScore ?? 0).toFixed(2) }}</p>
            <p class="rs-tile__s">Δ {{ (run()?.deltaVsBaseline ?? 0).toFixed(2) }}</p>
          </article>
          <article class="rs-tile" data-testid="eval-results-gate">
            <p class="rs-tile__k">{{ 'harness.evals.regressionGate' | translate }}</p>
            <p class="rs-tile__v" [class.is-pass]="run()?.gate === 'pass'" [class.is-fail]="run()?.gate === 'fail'">
              {{ gateLabel(run()?.gate) }}
            </p>
            <p class="rs-tile__s">{{ 'harness.evals.gateNoDrop' | translate }}</p>
          </article>
          <article class="rs-tile" data-testid="eval-results-cost">
            <p class="rs-tile__k">{{ 'harness.evals.costPerRun' | translate }}</p>
            <p class="rs-tile__v">{{ money(bestRow()?.costUsd) }}</p>
            <p class="rs-tile__s">{{ bestRow()?.model || '—' }}</p>
          </article>
        </div>

        <section class="rs-card" data-testid="eval-results-comparison">
          <header class="rs-card__head">
            <h3 class="rs-card__title">{{ 'harness.evals.comparison' | translate }}</h3>
            <span class="rs-muted">{{ 'harness.evals.sameDataset' | translate }}</span>
          </header>
          <table class="rs-table">
            <thead>
              <tr>
                <th scope="col">{{ 'harness.evals.variant' | translate }}</th>
                <th scope="col">{{ 'harness.evals.runner' | translate }}</th>
                <th scope="col">{{ 'harness.evals.passRate' | translate }}</th>
                <th scope="col">{{ 'harness.evals.score' | translate }}</th>
                <th scope="col">{{ 'harness.evals.costPerRun' | translate }}</th>
                <th scope="col">{{ 'harness.evals.p50' | translate }}</th>
                <th scope="col">{{ 'harness.evals.delta' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              @for (row of comparison(); track row.id) {
                <tr [class.is-best]="row.best" [attr.data-testid]="'eval-compare-' + row.id">
                  <td class="rs-strong">{{ row.label }}</td>
                  <td>{{ row.runner || '—' }}</td>
                  <td>
                    <span
                      class="rs-pill"
                      [class.is-pass]="row.pass >= 0.9"
                      [class.is-warn]="row.pass < 0.9 && row.pass >= 0.75"
                      [class.is-fail]="row.pass < 0.75"
                      >{{ pct(row.pass) }}</span
                    >
                  </td>
                  <td class="rs-num">{{ row.score.toFixed(2) }}</td>
                  <td class="rs-num">{{ money(row.costUsd) }}</td>
                  <td class="rs-num">{{ row.p50Ms !== undefined ? (row.p50Ms / 1000).toFixed(1) + 's' : '—' }}</td>
                  <td class="rs-num" [class.is-pass]="(row.delta ?? 0) > 0" [class.is-fail]="(row.delta ?? 0) < 0">
                    {{ row.delta === undefined ? '—' : (row.delta > 0 ? '+' : '') + pct(row.delta) }}
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="rs-empty">{{ 'harness.evals.noComparison' | translate }}</td>
                </tr>
              }
            </tbody>
          </table>
        </section>

        <div class="rs-grid">
          <section class="rs-card" data-testid="eval-results-trend">
            <header class="rs-card__head">
              <h3 class="rs-card__title">{{ 'harness.evals.trend' | translate }}</h3>
            </header>
            <div class="rs-chart" role="img" [attr.aria-label]="'harness.evals.trend' | translate">
              @for (point of trend(); track point.id) {
                <div class="rs-chart__col">
                  <span class="rs-chart__bar" [class.is-pass]="point.pass" [style.height.%]="point.height"></span>
                  <span class="rs-chart__label">{{ point.value.toFixed(2) }}</span>
                </div>
              } @empty {
                <p class="rs-empty">{{ 'harness.evals.noTrend' | translate }}</p>
              }
            </div>
          </section>

          <section class="rs-card" data-testid="eval-results-distribution">
            <header class="rs-card__head">
              <h3 class="rs-card__title">{{ 'harness.evals.distribution' | translate }}</h3>
            </header>
            <div class="rs-card__body rs-stack">
              @for (bucket of distribution(); track bucket.label) {
                <div class="rs-dist">
                  <span class="rs-dist__label">{{ bucket.label }}</span>
                  <span class="rs-dist__bar"><span [style.width.%]="bucket.width" [class]="bucket.tone"></span></span>
                  <span class="rs-dist__n">{{ bucket.count }}</span>
                </div>
              }
              <div class="rs-divider"></div>
              <p class="rs-section">{{ 'harness.evals.failuresByGrader' | translate }}</p>
              @for (bucket of graderFailures(); track bucket.label) {
                <div class="rs-dist">
                  <span class="rs-dist__label">{{ bucket.label }}</span>
                  <span class="rs-dist__bar"><span [style.width.%]="bucket.width" [class]="bucket.tone"></span></span>
                  <span class="rs-dist__n">{{ bucket.count }}</span>
                </div>
              }
            </div>
          </section>
        </div>

        <section class="rs-card" data-testid="eval-results-failing">
          <header class="rs-card__head">
            <h3 class="rs-card__title">{{ 'harness.evals.failingCases' | translate }}</h3>
            <span class="rs-muted">{{ failing().length }} / {{ results().length }}</span>
          </header>
          <table class="rs-table">
            <thead>
              <tr>
                <th scope="col">{{ 'harness.evals.case' | translate }}</th>
                <th scope="col">{{ 'harness.evals.expected' | translate }}</th>
                <th scope="col">{{ 'harness.evals.actual' | translate }}</th>
                <th scope="col">{{ 'harness.evals.score' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              @for (result of failing(); track result.id) {
                <tr
                  class="rs-run"
                  [attr.data-testid]="'eval-failing-' + result.caseId"
                  (click)="openCase.emit(result.caseId)"
                >
                  <td>
                    <b>{{ result.caseId }}</b>
                  </td>
                  <td class="rs-mono">{{ result.expected || '—' }}</td>
                  <td class="rs-mono is-fail">{{ result.output || '—' }}</td>
                  <td class="rs-num is-fail">{{ result.score.toFixed(2) }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="rs-empty">{{ 'harness.evals.noFailures' | translate }}</td>
                </tr>
              }
            </tbody>
          </table>
        </section>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        overflow: auto;
        color: var(--dcf-alias-text-primary);
        background: var(--dcf-alias-bg-base, var(--dcf-alias-surface-canvas));
      }
      .rs-top {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 18px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        background: var(--dcf-alias-surface-elevated);
        flex-wrap: wrap;
        position: sticky;
        top: 0;
        z-index: 1;
      }
      .rs-top__title {
        margin: 0;
        font-size: 17px;
        font-weight: 700;
      }
      .rs-top__spacer {
        flex: 1;
      }
      .rs-crumb {
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
      }
      .rs-body {
        max-width: 1120px;
        margin: 0 auto;
        padding: 16px 18px 28px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .rs-tiles {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr));
        gap: 12px;
      }
      .rs-tile,
      .rs-card {
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: var(--dcf-alias-radius-lg, 12px);
        background: var(--dcf-alias-surface-elevated);
      }
      .rs-tile {
        padding: 13px 15px;
      }
      .rs-tile__k {
        margin: 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .rs-tile__v {
        margin: 4px 0 0;
        font-size: 22px;
        font-weight: 750;
      }
      .rs-tile__s {
        margin: 2px 0 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
      }
      .rs-card__head {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 11px 14px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
      }
      .rs-card__title {
        margin: 0;
        font-size: 12.5px;
        font-weight: 700;
      }
      .rs-card__body {
        padding: 14px;
      }
      .rs-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
      }
      .rs-table th,
      .rs-table td {
        padding: 9px 12px;
        text-align: left;
        border-bottom: 1px solid var(--dcf-alias-border-default);
      }
      .rs-table th {
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .rs-table tr.is-best td {
        background: var(--dcf-alias-state-success-soft, #dafbe1);
      }
      .rs-run {
        cursor: pointer;
      }
      .rs-strong {
        font-weight: 650;
      }
      .rs-num {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .rs-mono {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      .rs-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
        gap: 14px;
      }
      .rs-chart {
        display: flex;
        align-items: flex-end;
        gap: 6px;
        height: 120px;
        padding: 12px 14px;
      }
      .rs-chart__col {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: center;
        gap: 4px;
        height: 100%;
      }
      .rs-chart__bar {
        width: 100%;
        min-height: 2px;
        border-radius: 5px 5px 0 0;
        background: var(--dcf-alias-brand-primary);
      }
      .rs-chart__bar.is-pass {
        background: var(--dcf-alias-state-success-strong, #15803d);
      }
      .rs-chart__label {
        color: var(--dcf-alias-text-secondary);
        font-size: 9px;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      .rs-stack {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .rs-dist {
        display: flex;
        align-items: center;
        gap: 9px;
        font-size: 11px;
      }
      .rs-dist__label {
        width: 84px;
        flex: none;
      }
      .rs-dist__bar {
        flex: 1;
        height: 8px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2);
        overflow: hidden;
      }
      .rs-dist__bar > span {
        display: block;
        height: 100%;
        background: var(--dcf-alias-brand-primary);
      }
      .rs-dist__bar > .is-pass {
        background: var(--dcf-alias-state-success-strong, #15803d);
      }
      .rs-dist__bar > .is-warn {
        background: var(--dcf-alias-state-warning-strong, #92400e);
      }
      .rs-dist__bar > .is-fail {
        background: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .rs-dist__n {
        width: 28px;
        text-align: right;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        color: var(--dcf-alias-text-secondary);
      }
      .rs-divider {
        height: 1px;
        background: var(--dcf-alias-border-default);
      }
      .rs-section {
        margin: 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .rs-pill {
        display: inline-flex;
        align-items: center;
        height: 18px;
        padding: 0 8px;
        border-radius: 6px;
        background: var(--dcf-alias-surface-layer-2);
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
        font-weight: 650;
      }
      .rs-btn {
        height: 28px;
        padding: 0 11px;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 7px;
        background: var(--dcf-alias-surface-elevated);
        color: inherit;
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
      .rs-btn--primary {
        border-color: transparent;
        background: var(--dcf-alias-brand-primary);
        color: var(--dcf-alias-text-inverse, #fff);
        font-weight: 650;
      }
      .rs-muted {
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
      }
      .rs-empty {
        padding: 16px;
        color: var(--dcf-alias-text-secondary);
        font-size: 12px;
        text-align: center;
      }
      .is-pass {
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .is-fail {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .is-warn {
        color: var(--dcf-alias-state-warning-strong, #92400e);
      }
    `,
  ],
})
export class HarnessEvalResultsPage {
  readonly suite = input<EvalSuiteView | null>(null);
  readonly run = input<EvalRunView | null>(null);
  readonly runs = input<readonly EvalRunView[]>([]);
  readonly results = input<readonly EvalCaseResultView[]>([]);
  readonly comparison = input<readonly EvalComparisonRow[]>([]);
  /** Renders a `role="status"` line while the results load. */
  readonly loading = input(false);
  /** Renders a `role="alert"` line carrying the error text when the results fail. */
  readonly error = input<string | null>(null);

  readonly exportReport = output<void>();
  readonly promote = output<void>();
  readonly openCase = output<string>();

  protected readonly failing = computed(() => this.results().filter((result) => !result.passed));

  protected readonly bestRow = computed(() => this.comparison().find((row) => row.best));

  protected readonly trend = computed(() => {
    const runs = [...this.runs()].slice(-10);
    if (!runs.length) return [];
    const max = Math.max(...runs.map((run) => run.weightedScore), 0.0001);
    return runs.map((run) => ({
      id: run.id,
      value: run.weightedScore,
      height: Math.max(4, Math.round((run.weightedScore / max) * 100)),
      pass: run.gate === 'pass' || run.status === 'passed',
    }));
  });

  protected readonly distribution = computed(() => {
    const buckets = [
      { label: '0.9 – 1.0', tone: 'is-pass', min: 0.9, max: 1.01 },
      { label: '0.8 – 0.9', tone: 'is-pass', min: 0.8, max: 0.9 },
      { label: '0.6 – 0.8', tone: 'is-warn', min: 0.6, max: 0.8 },
      { label: '< 0.6', tone: 'is-fail', min: 0, max: 0.6 },
    ];
    const total = Math.max(this.results().length, 1);
    return buckets.map((bucket) => {
      const count = this.results().filter((result) => result.score >= bucket.min && result.score < bucket.max).length;
      return { ...bucket, count, width: Math.round((count / total) * 100) };
    });
  });

  protected readonly graderFailures = computed(() => {
    const counts = new Map<string, number>();
    for (const result of this.results()) {
      for (const score of result.graderScores) {
        if (score.passed) continue;
        counts.set(score.kind, (counts.get(score.kind) ?? 0) + 1);
      }
    }
    const max = Math.max(...counts.values(), 1);
    return [...counts.entries()].map(([label, count]) => ({
      label,
      count,
      width: Math.round((count / max) * 100),
      tone: count ? 'is-fail' : 'is-pass',
    }));
  });

  protected pct(value: number | undefined): string {
    return pct(value);
  }

  protected money(value: number | undefined): string {
    return money(value);
  }

  protected gateLabel(value: EvalRunView['gate'] | undefined): string {
    return value ? value.toUpperCase() : '—';
  }
}
