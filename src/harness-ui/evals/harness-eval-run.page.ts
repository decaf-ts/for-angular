import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import type { EvalCaseResultView, EvalRunView, EvalSuiteView } from './types';

function pct(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return '—';
  return `${Math.round(value * 100)}%`;
}

/**
 * @description Eval-run execution page (`ngx-decaf-harness-eval-run-page`).
 * @summary Left case list (pass / fail / running / queued) and a right-hand
 * per-case trace: the frozen input, the model output versus ground truth, each
 * grader's score and the judge note, plus a run-trace event table. Purely
 * presentational; the host streams the results and reacts to the intents. When
 * the host sets `loading` it renders a status line, and when it sets `error` an
 * alert, above the header.
 * @class HarnessEvalRunPage
 * @category HarnessEvals
 */
@Component({
  selector: 'ngx-decaf-harness-eval-run-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  template: `
    <section class="er" data-testid="eval-run-page">
      <aside class="er-cases" data-testid="eval-run-cases">
        <header class="er-cases__head">
          <div class="er-cases__title">
            <span>{{ 'harness.evals.cases' | translate }}</span>
            <code>{{ run()?.id || '—' }}</code>
          </div>
          <div class="er-cases__counts">
            <span class="er-pill is-pass">{{ run()?.passedCases ?? 0 }} {{ 'harness.evals.pass' | translate }}</span>
            <span class="er-pill is-fail">{{ run()?.failedCases ?? 0 }} {{ 'harness.evals.fail' | translate }}</span>
          </div>
        </header>
        <div class="er-cases__scroll" role="list">
          @for (result of results(); track result.id) {
            <button
              type="button"
              role="listitem"
              class="er-case"
              [class.is-active]="isActive(result)"
              [attr.data-testid]="'eval-case-' + result.caseId"
              (click)="selectCase.emit(result.caseId)"
            >
              <span class="er-case__i" [class.is-pass]="result.passed" [class.is-fail]="!result.passed">
                {{ result.passed ? '✓' : '✕' }}
              </span>
              <span class="er-case__body">
                <span class="er-case__id">{{ result.caseId }}</span>
                <span class="er-case__name">{{ summary(result.input) }}</span>
              </span>
              <span class="er-case__score">{{ result.score.toFixed(2) }}</span>
            </button>
          } @empty {
            <p class="er-empty" role="status" data-testid="eval-run-empty">
              {{ 'harness.evals.noResults' | translate }}
            </p>
          }
        </div>
      </aside>

      <div class="er-main">
        @if (error()) {
          <p class="er-empty is-fail" role="alert" data-testid="eval-run-error">{{ error() }}</p>
        }
        @if (loading()) {
          <p class="er-empty" role="status" data-testid="eval-run-loading">
            {{ 'harness.evals.loading' | translate }}
          </p>
        }
        <header class="er-top">
          <span class="er-crumb"
            >{{ 'harness.evals.title' | translate }} / {{ suite()?.title || '—' }} /
            {{ 'harness.evals.run' | translate }} /</span
          >
          <h1 class="er-top__title">{{ run()?.id || '—' }}</h1>
          <span
            class="er-pill"
            [class.is-pass]="run()?.status === 'passed'"
            [class.is-fail]="run()?.status === 'failed'"
          >
            {{ run()?.status || 'queued' }}
          </span>
          <span class="er-top__spacer"></span>
          <button type="button" class="er-btn" data-testid="eval-run-stop" (click)="stop.emit()">
            {{ 'harness.evals.stop' | translate }}
          </button>
          <button type="button" class="er-btn" data-testid="eval-run-rerun" (click)="rerunFailed.emit()">
            {{ 'harness.evals.rerunFailed' | translate }}
          </button>
          <button
            type="button"
            class="er-btn er-btn--primary"
            data-testid="eval-run-results"
            (click)="openResults.emit()"
          >
            {{ 'harness.evals.openResults' | translate }}
          </button>
        </header>

        <div class="er-bar" data-testid="eval-run-bar">
          <span class="er-bar__label">{{ run()?.totalCases ?? 0 }} {{ 'harness.evals.cases' | translate }}</span>
          <span
            class="er-bar__track"
            role="progressbar"
            [attr.aria-label]="
              ('harness.evals.passRate' | translate) + ' ' + (run()?.passedCases ?? 0) + '/' + (run()?.totalCases ?? 0)
            "
            [attr.aria-valuenow]="pctNum(run()?.passRate)"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <span class="er-bar__fill" [style.width.%]="pctNum(run()?.passRate)"></span>
          </span>
          <span class="er-bar__label">{{ run()?.passedCases ?? 0 }} / {{ run()?.totalCases ?? 0 }}</span>
          <span class="er-pill">{{ run()?.model || '—' }}</span>
        </div>

        <div class="er-body" role="region" tabindex="0" [attr.aria-label]="'harness.evals.runTrace' | translate">
          @if (active(); as result) {
            <article class="er-card" data-testid="eval-case-trace">
              <header class="er-card__head">
                <h3 class="er-card__title">{{ result.caseId }} · {{ summary(result.input) }}</h3>
                <span class="er-pill" [class.is-pass]="result.passed" [class.is-fail]="!result.passed">
                  {{ result.passed ? ('harness.evals.pass' | translate) : ('harness.evals.fail' | translate) }} ·
                  {{ result.score.toFixed(2) }}
                </span>
              </header>
              <div class="er-card__body">
                <section class="er-panel">
                  <h4 class="er-panel__head">
                    <span class="er-tag is-cyan">INPUT</span> {{ 'harness.evals.caseInput' | translate }}
                  </h4>
                  <pre class="er-code">{{ result.input }}</pre>
                </section>
                <section class="er-panel">
                  <h4 class="er-panel__head">
                    <span class="er-tag is-violet">MODEL</span> {{ 'harness.evals.modelOutput' | translate }}
                  </h4>
                  <pre class="er-code" [class.is-fail]="!result.passed">{{ result.output || '—' }}</pre>
                  <p class="er-help">
                    {{ 'harness.evals.groundTruth' | translate }}: <code>{{ result.expected || '—' }}</code>
                  </p>
                </section>
                <section class="er-panel">
                  <h4 class="er-panel__head">
                    <span class="er-tag is-amber">GRADERS</span> {{ 'harness.evals.scoring' | translate }}
                  </h4>
                  @for (score of result.graderScores; track score.graderId) {
                    <div class="er-grade">
                      <span class="er-pill">{{ score.kind }}</span>
                      <span class="er-grade__reason">{{ score.reason || score.graderId }}</span>
                      <span class="er-grade__s" [class.is-pass]="score.passed" [class.is-fail]="!score.passed">{{
                        score.score.toFixed(2)
                      }}</span>
                    </div>
                  }
                  <div class="er-grade er-grade--total">
                    <b>{{ 'harness.evals.weightedScore' | translate }}</b>
                    <span class="er-grade__s" [class.is-pass]="result.passed" [class.is-fail]="!result.passed">{{
                      result.score.toFixed(2)
                    }}</span>
                  </div>
                  @if (result.reason) {
                    <p class="er-help">{{ result.reason }}</p>
                  }
                </section>
              </div>
            </article>
          } @else {
            <p class="er-empty" role="status">{{ 'harness.evals.selectCase' | translate }}</p>
          }

          <section class="er-card" data-testid="eval-run-trace">
            <header class="er-card__head">
              <h3 class="er-card__title">{{ 'harness.evals.runTrace' | translate }}</h3>
            </header>
            <table class="er-table">
              <thead>
                <tr>
                  <th scope="col">{{ 'harness.evals.case' | translate }}</th>
                  <th scope="col">{{ 'harness.evals.status' | translate }}</th>
                  <th scope="col">{{ 'harness.evals.score' | translate }}</th>
                  <th scope="col">{{ 'harness.evals.duration' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                @for (result of results(); track result.id) {
                  <tr>
                    <td>
                      <code>{{ result.caseId }}</code>
                    </td>
                    <td>
                      {{ result.passed ? ('harness.evals.pass' | translate) : ('harness.evals.fail' | translate) }}
                    </td>
                    <td class="er-num">{{ result.score.toFixed(2) }}</td>
                    <td class="er-num">{{ result.durationMs }} ms</td>
                  </tr>
                }
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        min-height: 0;
        color: var(--dcf-alias-text-primary);
      }
      .er {
        display: flex;
        height: 100%;
        min-height: 0;
        background: var(--dcf-alias-bg-base, var(--dcf-alias-surface-canvas));
      }
      .er-cases {
        display: flex;
        flex-direction: column;
        width: 320px;
        flex: none;
        min-height: 0;
        border-right: 1px solid var(--dcf-alias-border-default);
        background: var(--dcf-alias-surface-elevated);
      }
      .er-cases__head {
        padding: 12px 14px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .er-cases__title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12.5px;
        font-weight: 700;
      }
      .er-cases__counts {
        display: flex;
        gap: 6px;
      }
      .er-cases__scroll {
        flex: 1;
        overflow: auto;
      }
      .er-case {
        display: flex;
        align-items: center;
        gap: 9px;
        width: 100%;
        padding: 9px 14px;
        border: 0;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        background: transparent;
        color: inherit;
        text-align: left;
        font-size: 11.5px;
        cursor: pointer;
      }
      .er-case.is-active,
      .er-case:hover {
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
      }
      .er-case__i {
        display: grid;
        place-items: center;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        font-size: 10px;
        font-weight: 700;
        flex: none;
        background: var(--dcf-alias-surface-layer-2);
        color: var(--dcf-alias-text-secondary);
      }
      .er-case__i.is-pass {
        background: var(--dcf-alias-state-success-soft, #dafbe1);
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .er-case__i.is-fail {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-danger, #b91c1c) 14%,
          var(--dcf-alias-surface-canvas, #ffffff)
        );
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .er-case__body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .er-case__id {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 10.5px;
        color: var(--dcf-alias-text-secondary);
      }
      .er-case__name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .er-case__score {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 10.5px;
        color: var(--dcf-alias-text-secondary);
      }
      .er-main {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
        min-height: 0;
      }
      .er-top {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 18px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        background: var(--dcf-alias-surface-elevated);
        flex-wrap: wrap;
      }
      .er-top__title {
        margin: 0;
        font-size: 17px;
        font-weight: 700;
      }
      .er-top__spacer {
        flex: 1;
      }
      .er-crumb {
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
      }
      .er-bar {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 18px;
        background: var(--dcf-alias-surface-elevated);
        border-bottom: 1px solid var(--dcf-alias-border-default);
        flex-wrap: wrap;
      }
      .er-bar__label {
        font-size: 11px;
        font-variant-numeric: tabular-nums;
      }
      .er-bar__track {
        flex: 1;
        min-width: 120px;
        height: 8px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2);
        overflow: hidden;
      }
      .er-bar__fill {
        display: block;
        height: 100%;
        background: var(--dcf-alias-state-success-strong, #15803d);
      }
      .er-body {
        flex: 1;
        overflow: auto;
        padding: 16px 18px 24px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .er-body:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: -2px;
      }
      .er-card {
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: var(--dcf-alias-radius-lg, 12px);
        background: var(--dcf-alias-surface-elevated);
      }
      .er-card__head {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 11px 14px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
      }
      .er-card__title {
        margin: 0;
        font-size: 12.5px;
        font-weight: 700;
      }
      .er-card__body {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 14px;
      }
      .er-panel {
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 10px;
        background: var(--dcf-alias-surface-layer-1, transparent);
      }
      .er-panel__head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0;
        padding: 9px 12px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        font-size: 12px;
        font-weight: 700;
      }
      .er-tag {
        display: inline-flex;
        align-items: center;
        height: 18px;
        padding: 0 7px;
        border-radius: 5px;
        font-size: 10px;
        font-weight: 700;
      }
      .er-tag.is-cyan {
        background: color-mix(in srgb, #0891b2 18%, transparent);
        color: #0e7490;
      }
      .er-tag.is-violet {
        background: color-mix(in srgb, #7c3aed 18%, transparent);
        color: #6d28d9;
      }
      .er-tag.is-amber {
        background: color-mix(in srgb, #b45309 18%, transparent);
        color: #92400e;
      }
      .er-code {
        margin: 0;
        padding: 10px 12px;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 11px;
        line-height: 1.55;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .er-code.is-fail {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-danger, #b91c1c) 14%,
          var(--dcf-alias-surface-canvas, #ffffff)
        );
      }
      .er-help {
        margin: 0;
        padding: 0 12px 10px;
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
      }
      .er-grade {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 8px 12px;
        border-bottom: 1px dashed var(--dcf-alias-border-default);
        font-size: 11.5px;
      }
      .er-grade:last-child {
        border-bottom: 0;
      }
      .er-grade__reason {
        flex: 1;
        color: var(--dcf-alias-text-secondary);
      }
      .er-grade__s {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-weight: 700;
      }
      .er-grade--total {
        border-top: 1px solid var(--dcf-alias-border-default);
      }
      .er-pill {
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
      .is-pass {
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .is-fail {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .er-btn {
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
      .er-btn--primary {
        border-color: transparent;
        background: var(--dcf-alias-brand-primary);
        color: var(--dcf-alias-text-inverse, #fff);
        font-weight: 650;
      }
      .er-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
      }
      .er-table th,
      .er-table td {
        padding: 9px 12px;
        text-align: left;
        border-bottom: 1px solid var(--dcf-alias-border-default);
      }
      .er-table th {
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .er-num {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .er-empty {
        padding: 16px;
        color: var(--dcf-alias-text-secondary);
        font-size: 12px;
        text-align: center;
      }
      @media (max-width: 820px) {
        .er {
          flex-direction: column;
        }
        .er-cases {
          width: auto;
          max-height: 38%;
          border-right: 0;
          border-bottom: 1px solid var(--dcf-alias-border-default);
        }
      }
    `,
  ],
})
export class HarnessEvalRunPage {
  readonly suite = input<EvalSuiteView | null>(null);
  readonly run = input<EvalRunView | null>(null);
  readonly results = input<readonly EvalCaseResultView[]>([]);
  readonly activeId = model<string | null>(null);
  readonly loading = input(false);
  readonly error = input<string | null>(null);

  readonly selectCase = output<string>();
  readonly stop = output<void>();
  readonly rerunFailed = output<void>();
  readonly openResults = output<void>();

  protected readonly active = computed(() => {
    const id = this.activeId();
    const list = this.results();
    if (!list.length) return undefined;
    return list.find((result) => result.id === id || result.caseId === id) ?? list[0];
  });

  protected isActive(result: EvalCaseResultView): boolean {
    const id = this.activeId();
    if (!id) return false;
    return result.id === id || result.caseId === id;
  }

  protected pct(value: number | undefined): string {
    return pct(value);
  }

  protected pctNum(value: number | undefined): number {
    return value === undefined || !Number.isFinite(value) ? 0 : Math.round(value * 100);
  }

  protected summary(value: string | undefined): string {
    if (!value) return '—';
    const line = value.split('\n')[0] ?? value;
    return line.length > 60 ? `${line.slice(0, 57)}…` : line;
  }
}
