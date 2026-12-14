import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import type { EvalRunView, EvalSuiteView } from './types';

type EvalTab = 'overview' | 'cases' | 'runs' | 'datasets' | 'graders' | 'settings';

function pct(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return '—';
  return `${Math.round(value * 100)}%`;
}

function relative(timestamp: number | undefined): string {
  if (!timestamp) return '—';
  const delta = Date.now() - timestamp;
  const minutes = Math.round(delta / 60000);
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  return `${days}d`;
}

function gateClass(value: EvalRunView['gate']): string {
  if (value === 'pass') return 'is-pass';
  if (value === 'fail') return 'is-fail';
  if (value === 'warn') return 'is-warn';
  return '';
}

/**
 * @description Evals management page (`ngx-decaf-harness-evals-page`).
 * @summary Two-pane eval suites surface: a searchable suite list (pass-rate
 * badges, target kind, last-run age) and a tabbed suite detail with headline
 * tiles, the suite definition (target, model, frozen dataset, graders,
 * regression gate, schedule) and the recent run table. Purely presentational;
 * the host supplies suites, the selected suite and its runs, and reacts to the
 * emitted intents. When the host sets `loading` it renders a status line, and
 * when it sets `error` an alert, above the panes.
 * @class HarnessEvalsPage
 * @category HarnessEvals
 */
@Component({
  selector: 'ngx-decaf-harness-evals-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  template: `
    <section class="ev" data-testid="evals-page">
      <aside class="ev-list" data-testid="evals-suite-list">
        <div class="ev-list__head">
          <h2 class="ev-list__title">{{ 'harness.evals.title' | translate }}</h2>
          <input
            class="ev-search"
            type="search"
            data-testid="evals-search"
            [value]="query()"
            (input)="onSearch($event)"
            [attr.placeholder]="'harness.evals.search' | translate"
            [attr.aria-label]="'harness.evals.search' | translate"
          />
        </div>
        <div class="ev-list__scroll" role="list">
          @for (suite of filteredSuites(); track suite.id) {
            <button
              type="button"
              class="ev-item"
              role="listitem"
              [class.is-active]="suite.id === selected()?.id"
              [attr.data-testid]="'evals-suite-' + suite.id"
              [attr.data-target-kind]="suite.targetKind"
              (click)="selectSuite.emit(suite.id)"
            >
              <span class="ev-item__row">
                <span class="ev-item__glyph" aria-hidden="true">⚗</span>
                <span class="ev-item__name">{{ suite.title }}</span>
                <span class="ev-item__rate" [class]="gateClass(runFor(suite.id)?.gate)">
                  {{ pct(runFor(suite.id)?.passRate) }}
                </span>
              </span>
              <span class="ev-item__meta">
                <span>{{ suite.targetKind }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ suite.datasetRevision }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ relative(suite.updatedAt) }}</span>
              </span>
            </button>
          } @empty {
            <p class="ev-empty" role="status" data-testid="evals-empty">
              {{ 'harness.evals.empty' | translate }}
            </p>
          }
        </div>
      </aside>

      <div class="ev-main">
        @if (error()) {
          <p class="ev-empty is-fail" role="alert" data-testid="evals-error">{{ error() }}</p>
        }
        @if (loading()) {
          <p class="ev-empty" role="status" data-testid="evals-loading">
            {{ 'harness.evals.loading' | translate }}
          </p>
        }
        @if (selected(); as suite) {
          <header class="ev-top">
            <span class="ev-crumb">{{ 'harness.evals.title' | translate }} /</span>
            <h1 class="ev-top__title">{{ suite.title }}</h1>
            <span class="ev-pill" [class]="gateClass(latest()?.gate)">
              {{ latest()?.gate || 'pending' | translate }}
            </span>
            <span class="ev-top__spacer"></span>
            <button type="button" class="ev-btn" data-testid="evals-duplicate" (click)="duplicateSuite.emit(suite.id)">
              {{ 'harness.evals.duplicate' | translate }}
            </button>
            <button
              type="button"
              class="ev-btn ev-btn--primary"
              data-testid="evals-new-run"
              (click)="newRun.emit(suite.id)"
            >
              {{ 'harness.evals.newRun' | translate }}
            </button>
          </header>

          <div class="ev-body">
            <nav class="ev-tabs" role="tablist" data-testid="evals-tabs">
              @for (tab of tabs; track tab) {
                <button
                  type="button"
                  role="tab"
                  class="ev-tab"
                  [class.is-active]="activeTab() === tab"
                  [attr.aria-selected]="activeTab() === tab"
                  [attr.data-testid]="'evals-tab-' + tab"
                  (click)="activeTab.set(tab)"
                >
                  {{ 'harness.evals.tab.' + tab | translate }}
                </button>
              }
            </nav>

            @if (activeTab() === 'overview') {
              <div class="ev-tiles" data-testid="evals-tiles">
                <article class="ev-tile" data-testid="evals-tile-pass">
                  <p class="ev-tile__k">{{ 'harness.evals.passRate' | translate }}</p>
                  <p class="ev-tile__v is-pass">{{ pct(latest()?.passRate) }}</p>
                  <p class="ev-tile__s">{{ latest()?.passedCases ?? 0 }} / {{ latest()?.totalCases ?? 0 }}</p>
                </article>
                <article class="ev-tile" data-testid="evals-tile-score">
                  <p class="ev-tile__k">{{ 'harness.evals.avgScore' | translate }}</p>
                  <p class="ev-tile__v">{{ (latest()?.weightedScore ?? 0).toFixed(2) }}</p>
                  <p class="ev-tile__s">{{ suite.graders.length }} graders</p>
                </article>
                <article class="ev-tile" data-testid="evals-tile-gate">
                  <p class="ev-tile__k">{{ 'harness.evals.regressionGate' | translate }}</p>
                  <p class="ev-tile__v" [class]="gateClass(latest()?.gate)">
                    {{ latest()?.gate || 'pending' | translate }}
                  </p>
                  <p class="ev-tile__s">±{{ (suite.regressionThreshold * 100).toFixed(0) }}%</p>
                </article>
                <article class="ev-tile" data-testid="evals-tile-cases">
                  <p class="ev-tile__k">{{ 'harness.evals.cases' | translate }}</p>
                  <p class="ev-tile__v">{{ latest()?.totalCases ?? 0 }}</p>
                  <p class="ev-tile__s">{{ suite.datasetRevision }}</p>
                </article>
              </div>

              <section class="ev-card" data-testid="evals-definition">
                <header class="ev-card__head">
                  <h3 class="ev-card__title">{{ 'harness.evals.definition' | translate }}</h3>
                  <span class="ev-tag">{{ suite.targetKind }}</span>
                </header>
                <table class="ev-table">
                  <tbody>
                    <tr>
                      <th scope="row">{{ 'harness.evals.target' | translate }}</th>
                      <td>{{ suite.targetId || '—' }}</td>
                    </tr>
                    <tr>
                      <th scope="row">{{ 'harness.evals.dataset' | translate }}</th>
                      <td>{{ suite.datasetId }} · {{ suite.datasetRevision }}</td>
                    </tr>
                    <tr>
                      <th scope="row">{{ 'harness.evals.graders' | translate }}</th>
                      <td>{{ graderList(suite) }}</td>
                    </tr>
                    <tr>
                      <th scope="row">{{ 'harness.evals.gatePolicy' | translate }}</th>
                      <td>{{ suite.gatePolicy }} · {{ suite.regressionThreshold }}</td>
                    </tr>
                    <tr>
                      <th scope="row">{{ 'harness.evals.schedule' | translate }}</th>
                      <td>{{ suite.schedule || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </section>

              <section class="ev-card" data-testid="evals-recent-runs">
                <header class="ev-card__head">
                  <h3 class="ev-card__title">{{ 'harness.evals.recentRuns' | translate }}</h3>
                </header>
                @if (runs().length) {
                  <table class="ev-table ev-table--grid">
                    <thead>
                      <tr>
                        <th scope="col">{{ 'harness.evals.run' | translate }}</th>
                        <th scope="col">{{ 'harness.evals.model' | translate }}</th>
                        <th scope="col">{{ 'harness.evals.dataset' | translate }}</th>
                        <th scope="col">{{ 'harness.evals.score' | translate }}</th>
                        <th scope="col">{{ 'harness.evals.passRate' | translate }}</th>
                        <th scope="col">{{ 'harness.evals.when' | translate }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (run of runs(); track run.id) {
                        <tr
                          class="ev-run"
                          tabindex="0"
                          [attr.data-testid]="'evals-run-' + run.id"
                          (click)="openRun.emit(run.id)"
                          (keydown.enter)="openRun.emit(run.id)"
                        >
                          <td>
                            <code>{{ run.id }}</code>
                          </td>
                          <td>{{ run.model || '—' }}</td>
                          <td>{{ run.datasetRevision }}</td>
                          <td class="ev-num">{{ run.weightedScore.toFixed(2) }}</td>
                          <td>
                            <span class="ev-pill" [class]="gateClass(run.gate)">{{ pct(run.passRate) }}</span>
                          </td>
                          <td class="ev-dim">{{ relative(run.startedAt) }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                } @else {
                  <p class="ev-empty" data-testid="evals-no-runs">{{ 'harness.evals.noRuns' | translate }}</p>
                }
              </section>
            } @else {
              <section class="ev-card ev-card--panel" [attr.data-testid]="'evals-panel-' + activeTab()">
                <h3 class="ev-card__title">{{ 'harness.evals.tab.' + activeTab() | translate }}</h3>
                <p class="ev-muted">{{ 'harness.evals.tabHint.' + activeTab() | translate }}</p>
              </section>
            }
          </div>
        } @else {
          <div class="ev-empty ev-empty--full" role="status" data-testid="evals-no-selection">
            {{ 'harness.evals.selectSuite' | translate }}
          </div>
        }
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
      .ev {
        display: flex;
        height: 100%;
        min-height: 0;
        background: var(--dcf-alias-bg-base, var(--dcf-alias-surface-canvas));
      }
      .ev-list {
        display: flex;
        flex-direction: column;
        width: 300px;
        flex: none;
        min-height: 0;
        border-right: 1px solid var(--dcf-alias-border-default);
        background: var(--dcf-alias-surface-elevated);
      }
      .ev-list__head {
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ev-list__title {
        margin: 0;
        font-size: 15px;
        font-weight: 650;
      }
      .ev-search {
        height: 30px;
        padding: 0 10px;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: var(--dcf-alias-radius-md, 9px);
        background: var(--dcf-alias-surface-layer-1, transparent);
        color: inherit;
        font: inherit;
        font-size: 12px;
      }
      .ev-list__scroll {
        flex: 1;
        overflow: auto;
        padding-bottom: 12px;
      }
      .ev-item {
        display: flex;
        flex-direction: column;
        gap: 3px;
        width: calc(100% - 16px);
        margin: 2px 8px;
        padding: 9px 11px;
        border: 1px solid transparent;
        border-radius: 9px;
        background: transparent;
        color: inherit;
        text-align: left;
        cursor: pointer;
      }
      .ev-item:hover {
        background: var(--dcf-alias-surface-layer-2, color-mix(in srgb, currentColor 6%, transparent));
      }
      .ev-item.is-active {
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
      }
      .ev-item__row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .ev-item__glyph {
        color: var(--dcf-alias-state-accent, #7c5cff);
      }
      .ev-item__name {
        flex: 1;
        font-size: 12.5px;
        font-weight: 650;
      }
      .ev-item__rate {
        font-size: 11px;
        font-weight: 700;
      }
      .ev-item__meta {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
      }
      .ev-main {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
        min-height: 0;
      }
      .ev-top {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 18px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        background: var(--dcf-alias-surface-elevated);
        flex-wrap: wrap;
      }
      .ev-top__title {
        margin: 0;
        font-size: 17px;
        font-weight: 700;
      }
      .ev-top__spacer {
        flex: 1;
      }
      .ev-crumb {
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
      }
      .ev-body {
        flex: 1;
        overflow: auto;
        padding: 16px 18px 24px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .ev-tabs {
        display: flex;
        gap: 2px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        padding: 0 2px;
        flex-wrap: wrap;
      }
      .ev-tab {
        padding: 8px 11px;
        border: 0;
        border-bottom: 2px solid transparent;
        background: transparent;
        color: var(--dcf-alias-text-secondary);
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
      .ev-tab.is-active {
        border-bottom-color: var(--dcf-alias-brand-primary);
        color: var(--dcf-alias-text-primary);
        font-weight: 650;
      }
      .ev-tiles {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr));
        gap: 12px;
      }
      .ev-tile,
      .ev-card {
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: var(--dcf-alias-radius-lg, 12px);
        background: var(--dcf-alias-surface-elevated);
        box-shadow: var(--dcf-alias-shadow-1, 0 1px 2px rgba(0, 0, 0, 0.08));
      }
      .ev-tile {
        padding: 13px 15px;
      }
      .ev-tile__k {
        margin: 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .ev-tile__v {
        margin: 4px 0 0;
        font-size: 22px;
        font-weight: 750;
      }
      .ev-tile__s {
        margin: 2px 0 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
      }
      .ev-card__head {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 11px 14px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
      }
      .ev-card__title {
        margin: 0;
        font-size: 12.5px;
        font-weight: 700;
      }
      .ev-card--panel {
        padding: 16px;
      }
      .ev-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
      }
      .ev-table th,
      .ev-table td {
        padding: 9px 12px;
        text-align: left;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        vertical-align: top;
      }
      .ev-table th[scope='row'] {
        width: 200px;
        color: var(--dcf-alias-text-secondary);
        font-weight: 650;
      }
      .ev-table--grid th {
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .ev-run {
        cursor: pointer;
      }
      .ev-run:hover {
        background: var(--dcf-alias-surface-layer-2, color-mix(in srgb, currentColor 6%, transparent));
      }
      .ev-num {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .ev-pill {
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
      .is-warn {
        color: var(--dcf-alias-state-warning-strong, #92400e);
      }
      .ev-tag {
        padding: 0 7px;
        border-radius: 5px;
        background: var(--dcf-alias-surface-layer-2);
        font-size: 10px;
        font-weight: 600;
      }
      .ev-btn {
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
      .ev-btn--primary {
        border-color: transparent;
        background: var(--dcf-alias-brand-primary);
        color: var(--dcf-alias-text-inverse, #fff);
        font-weight: 650;
      }
      .ev-muted,
      .ev-dim {
        color: var(--dcf-alias-text-secondary);
      }
      .ev-empty {
        padding: 16px;
        color: var(--dcf-alias-text-secondary);
        font-size: 12px;
        text-align: center;
      }
      .ev-empty--full {
        margin: auto;
      }
      @media (max-width: 820px) {
        .ev {
          flex-direction: column;
        }
        .ev-list {
          width: auto;
          max-height: 40%;
          border-right: 0;
          border-bottom: 1px solid var(--dcf-alias-border-default);
        }
      }
    `,
  ],
})
export class HarnessEvalsPage {
  readonly suites = input<readonly EvalSuiteView[]>([]);
  readonly selected = input<EvalSuiteView | null>(null);
  readonly runs = input<readonly EvalRunView[]>([]);
  readonly latest = input<EvalRunView | null>(null);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly activeTab = model<EvalTab>('overview');

  readonly selectSuite = output<string>();
  readonly newRun = output<string>();
  readonly duplicateSuite = output<string>();
  readonly openRun = output<string>();

  protected readonly tabs: readonly EvalTab[] = ['overview', 'cases', 'runs', 'datasets', 'graders', 'settings'];

  protected readonly query = signal('');
  protected readonly filteredSuites = computed(() => {
    const term = this.query().trim().toLowerCase();
    if (!term) return this.suites();
    return this.suites().filter(
      (suite) =>
        suite.title.toLowerCase().includes(term) ||
        suite.targetKind.toLowerCase().includes(term) ||
        suite.datasetId.toLowerCase().includes(term)
    );
  });

  protected pct(value: number | undefined): string {
    return pct(value);
  }

  protected relative(value: number | undefined): string {
    return relative(value);
  }

  protected gateClass(value: EvalRunView['gate']): string {
    return gateClass(value);
  }

  protected graderList(suite: EvalSuiteView): string {
    if (!suite.graders.length) return '—';
    return suite.graders.map((grader) => grader.kind).join(' · ');
  }

  protected runFor(suiteId: string): EvalRunView | undefined {
    return this.runs().find((run) => run.suiteId === suiteId);
  }

  protected onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement | null)?.value ?? '';
    this.query.set(value);
    this.searchChange.emit(value);
  }

  readonly searchChange = output<string>();
}
