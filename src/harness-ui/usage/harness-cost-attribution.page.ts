import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import type { HarnessCostRow, HarnessCostTotals } from '../ai/types';
import { summarizeCostRows } from '../ai/types';

/**
 * @description A provider monthly allowance shown beside project spend.
 * @summary `used` and `limit` are in `unit` (defaulting to the provider's
 * billing unit) and drive the per-provider quota meter so a monthly allowance is
 * visible before it throttles a run.
 * @interface HarnessProviderLimit
 * @memberOf module:for-angular/harness-ui/usage
 */
export interface HarnessProviderLimit {
  id: string;
  label: string;
  used: number;
  limit: number;
  unit?: string;
}

interface AttributionRow {
  key: string;
  projectId: string;
  model: string;
  provider: string;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  currency: string;
}

interface Budget {
  currency: string;
  limit: number;
  spent: number;
}

/**
 * @description Optional spend guardrails shown beside the budget meter.
 * @summary Mirrors the proposal's "Budgets & guardrails" controls: a per-run
 * cap plus the hard-stop, ask-first, alert and fallback preferences. Omitted
 * flags fall back to the safe defaults documented on {@link guardrailFlag}.
 * @interface HarnessBudgetGuardrails
 * @memberOf module:for-angular/harness-ui/usage
 */
export interface HarnessBudgetGuardrails {
  perRunCap?: number;
  hardStop?: boolean;
  askFirst?: boolean;
  alertAt?: number;
  fallback?: boolean;
}

interface SpendPoint {
  day: string;
  label: string;
  cost: number;
  currency: string;
}

interface BreakdownRow {
  key: string;
  label: string;
  cost: number;
  currency: string;
}

interface SpendChart {
  points: string;
  area: string;
  budgetY: number | null;
}

interface StackProject {
  key: string;
  label: string;
  color: string;
}

interface StackSegment {
  projectKey: string;
  label: string;
  color: string;
  heightPct: number;
  cost: number;
}

interface StackDay {
  key: string;
  label: string;
  total: number;
  segments: StackSegment[];
}

interface DrillAgent {
  key: string;
  agentId: string;
  calls: number;
  cost: number;
  currency: string;
}

interface DrillTask {
  key: string;
  taskId: string;
  calls: number;
  cost: number;
  currency: string;
  agents: DrillAgent[];
}

interface DrillProject {
  key: string;
  projectId: string;
  calls: number;
  cost: number;
  currency: string;
  tasks: DrillTask[];
}

/**
 * @description Chart palette for the stacked-spend segments. Uses the theme's
 * defined `--dcf-alias-chart-*` aliases so the segments flip with light/dark
 * instead of pinning a light-only colour.
 * @type {readonly string[]}
 * @const STACK_COLORS
 * @memberOf module:for-angular/harness-ui/usage
 */
const STACK_COLORS = [
  'var(--dcf-alias-chart-1, #4f46e5)',
  'var(--dcf-alias-chart-2, #8b5cf6)',
  'var(--dcf-alias-chart-3, #0891b2)',
  'var(--dcf-alias-chart-4, #16a34a)',
  'var(--dcf-alias-chart-5, #d97706)',
  'var(--dcf-alias-chart-6, #db2777)',
] as const;

function slug(value: string): string {
  return value.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'x';
}

function dayKey(value: number | string | Date): number | null {
  const date = value instanceof Date ? value : new Date(value);
  const time = date.getTime();
  return Number.isFinite(time) ? time : null;
}

function money(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function count(value: number): string {
  return new Intl.NumberFormat().format(value);
}

/**
 * @description Stable CSV header, one entry per exported {@link HarnessCostRow}
 * field; the export writes these columns in this order so downstream tooling
 * can rely on the layout.
 * @type {readonly string[]}
 * @const EXPORT_COLUMNS
 * @memberOf module:for-angular/harness-ui/usage
 */
const EXPORT_COLUMNS = [
  'id',
  'createdAt',
  'projectId',
  'taskId',
  'agentId',
  'runId',
  'sessionId',
  'stepId',
  'provider',
  'model',
  'inputTokens',
  'outputTokens',
  'cacheReadTokens',
  'cacheWriteTokens',
  'totalCost',
  'currency',
] as const;

/**
 * @description Matches a cell whose text a spreadsheet would interpret as a
 * formula: a leading `=`, `+`, `-`, `@`, tab, or carriage return, optionally
 * preceded by whitespace.
 * @summary Used to neutralize CSV formula injection (OWASP "CSV Injection"):
 * an attacker-controlled provider, model, or id value that starts with one of
 * these characters would otherwise execute when the export is opened in Excel
 * or Sheets.
 * @type {RegExp}
 * @const FORMULA_TRIGGER
 * @memberOf module:for-angular/harness-ui/usage
 */
const FORMULA_TRIGGER = /^\s*[=+\-@\t\r]/;

/**
 * @description Serialize one value as a CSV cell.
 * @summary Defuses spreadsheet formula injection by prefixing a leading `'`
 * when {@link FORMULA_TRIGGER} matches, so `=HYPERLINK(...)`, `+1`, `@cmd`, and
 * tab/CR-prefixed values are treated as literal text rather than formulas. The
 * cell is then RFC 4180 quoted when it contains a quote, comma, or line break;
 * embedded quotes are doubled. `Date` values become ISO strings and objects are
 * JSON-encoded.
 * @param {unknown} value The field value to serialize.
 * @returns {string} the safe, optionally quoted CSV cell text.
 * @function csvCell
 * @memberOf module:for-angular/harness-ui/usage
 */
function csvCell(value: unknown): string {
  if (value === undefined || value === null) return '';
  const raw =
    value instanceof Date ? value.toISOString() : typeof value === 'object' ? JSON.stringify(value) : String(value);
  const text = FORMULA_TRIGGER.test(raw) ? `'${raw}` : raw;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * @description Usage and cost-attribution page (`ngx-decaf-harness-cost-page`).
 * @summary Implements proposal §5.8.1: headline spend/token/call KPIs, a budget
 * meter with hard-stop semantics, a project → model attribution table (cost,
 * tokens, calls, per-call cost), pet project budget, and provider usage limits
 * so a monthly allowance is visible before it throttles a run. Purely
 * presentational; the host supplies the folded cost rows.
 * @class HarnessCostAttributionPage
 * @category HarnessAI
 */
@Component({
  selector: 'ngx-decaf-harness-cost-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  template: `
    <section class="ct" data-testid="usage-cost-page">
      <header class="ct-head">
        <div>
          <h1 class="ct-title">{{ 'harness.ai.usage.title' | translate }}</h1>
          <p class="ct-sub">{{ 'harness.ai.usage.costSubtitle' | translate }}</p>
        </div>
        <span class="ct-spacer"></span>
        <div
          class="ct-export"
          role="group"
          [attr.aria-label]="'harness.ai.usage.export' | translate"
          data-testid="usage-export"
        >
          <span class="ct-export__label" [title]="'harness.ai.usage.exportHint' | translate">
            {{ 'harness.ai.usage.export' | translate }}
          </span>
          <button
            type="button"
            class="ct-export__button"
            data-testid="usage-export-csv"
            [disabled]="!rows().length"
            (click)="exportUsage('csv')"
          >
            {{ 'harness.ai.usage.exportCsv' | translate }}
          </button>
          <button
            type="button"
            class="ct-export__button"
            data-testid="usage-export-json"
            [disabled]="!rows().length"
            (click)="exportUsage('json')"
          >
            {{ 'harness.ai.usage.exportJson' | translate }}
          </button>
        </div>
        <span class="ct-calls" data-testid="usage-cost-calls"
          >{{ count(totals().reduce(sum, 0)) }} {{ 'harness.ai.usage.calls' | translate }}</span
        >
      </header>

      <nav
        class="ct-chrome"
        data-testid="usage-cost-chrome"
        tabindex="0"
        [attr.aria-label]="'harness.ai.usage.views' | translate"
      >
        @for (view of usageViews; track view) {
          <span
            class="ct-tab"
            [class.is-active]="view === 'overview'"
            [attr.aria-current]="view === 'overview' ? 'page' : null"
            [attr.data-testid]="'usage-cost-view-' + view"
          >
            {{ 'harness.ai.usage.view.' + view | translate }}
          </span>
        }
        <span class="ct-spacer"></span>
        <span class="ct-range" data-testid="usage-cost-range">{{ 'harness.ai.usage.lastDays' | translate }}</span>
      </nav>

      @if (error()) {
        <p class="ct-error" role="alert">{{ error() }}</p>
      }

      <div class="ct-tiles" data-testid="usage-cost-tiles">
        @for (total of totals(); track total.currency) {
          <article class="ct-tile" [attr.data-testid]="'usage-cost-total-' + total.currency">
            <p class="ct-k">{{ 'harness.ai.usage.total' | translate }} · {{ total.currency }}</p>
            <p class="ct-v">{{ money(total.totalCost, total.currency) }}</p>
            <p class="ct-s">
              {{ count(total.calls) }} {{ 'harness.ai.usage.calls' | translate }} ·
              {{ count(total.inputTokens + total.outputTokens) }} tok
            </p>
          </article>
        }
        <article class="ct-tile" data-testid="usage-cost-tokens">
          <p class="ct-k">{{ 'harness.ai.usage.tokens' | translate }}</p>
          <p class="ct-v">{{ count(inTokens()) }} in / {{ count(outTokens()) }} out</p>
          <p class="ct-s">{{ 'harness.ai.usage.cacheSavings' | translate }}: {{ count(cacheTokens()) }}</p>
        </article>
        <article class="ct-tile" data-testid="usage-cost-avg">
          <p class="ct-k">{{ 'harness.ai.usage.costPerCall' | translate }}</p>
          <p class="ct-v">{{ avgCost() }}</p>
          <p class="ct-s">{{ 'harness.ai.usage.perCall' | translate }}</p>
        </article>
        <article class="ct-tile" data-testid="usage-cost-today">
          <p class="ct-k">{{ 'harness.ai.usage.today' | translate }}</p>
          <p class="ct-v">{{ money(todaySpend(), currency()) }}</p>
          <p class="ct-s">{{ 'harness.ai.usage.todayHint' | translate }}</p>
        </article>
        <article class="ct-tile" data-testid="usage-cost-mtd">
          <p class="ct-k">{{ 'harness.ai.usage.monthToDate' | translate }}</p>
          <p class="ct-v">{{ money(mtdSpend(), currency()) }}</p>
          @if (budget(); as b) {
            <p class="ct-s">
              {{ 'harness.ai.usage.budgetUsed' | translate }} {{ budgetPct() }}% · {{ money(b.limit, b.currency) }}
            </p>
          } @else {
            <p class="ct-s">{{ 'harness.ai.usage.monthToDateHint' | translate }}</p>
          }
        </article>
        <article class="ct-tile" data-testid="usage-cost-cache-savings">
          <p class="ct-k">{{ 'harness.ai.usage.savedByCache' | translate }}</p>
          <p class="ct-v">{{ cacheHitRate() }}%</p>
          <p class="ct-s">{{ 'harness.ai.usage.cacheTokens' | translate }}: {{ count(cacheTokens()) }}</p>
        </article>
        <article class="ct-tile" data-testid="usage-cost-projected">
          <p class="ct-k">{{ 'harness.ai.usage.projected' | translate }}</p>
          <p class="ct-v">{{ money(projectedSpend(), currency()) }}</p>
          <p class="ct-s">{{ 'harness.ai.usage.projectedHint' | translate }}</p>
        </article>
      </div>

      @if (dailySeries().length) {
        <div class="ct-grid" data-testid="usage-cost-trends">
          <section class="ct-card ct-chart" data-testid="usage-cost-daily-spend">
            <header class="ct-card__head">
              <h2 class="ct-card__title">{{ 'harness.ai.usage.dailySpend' | translate }}</h2>
              <span class="ct-spacer"></span>
              <div
                class="ct-seg"
                role="group"
                data-testid="usage-cost-breakdown"
                [attr.aria-label]="'harness.ai.usage.breakdown' | translate"
              >
                @for (scope of breakdownScopes; track scope) {
                  <button
                    type="button"
                    class="ct-seg__btn"
                    [class.is-active]="breakdownScope() === scope"
                    [attr.aria-pressed]="breakdownScope() === scope"
                    [attr.data-testid]="'usage-cost-scope-' + scope"
                    (click)="setBreakdownScope(scope)"
                  >
                    {{ 'harness.ai.usage.scope.' + scope | translate }}
                  </button>
                }
              </div>
              @if (dailyBudget() > 0 && breakdownScope() === 'day') {
                <span class="ct-pill"
                  >{{ 'harness.ai.usage.budgetLine' | translate }} {{ money(dailyBudget(), currency()) }}/{{
                    'harness.ai.usage.day' | translate
                  }}</span
                >
              }
            </header>
            <div class="ct-card__body">
              <svg
                class="ct-chart__svg"
                viewBox="0 0 640 200"
                preserveAspectRatio="none"
                role="img"
                [attr.aria-label]="'harness.ai.usage.dailySpend' | translate"
              >
                <defs>
                  <linearGradient id="ct-spend-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--ct-chart-accent, #4f46e5)" stop-opacity="0.28"></stop>
                    <stop offset="100%" stop-color="var(--ct-chart-accent, #4f46e5)" stop-opacity="0"></stop>
                  </linearGradient>
                </defs>
                <path [attr.d]="chart().area" fill="url(#ct-spend-fill)"></path>
                <polyline
                  [attr.points]="chart().points"
                  fill="none"
                  stroke="var(--ct-chart-accent, #4f46e5)"
                  stroke-width="2.5"
                  stroke-linejoin="round"
                  stroke-linecap="round"
                ></polyline>
                @if (chart().budgetY !== null) {
                  <line
                    x1="6"
                    [attr.y1]="chart().budgetY"
                    x2="634"
                    [attr.y2]="chart().budgetY"
                    stroke="var(--dcf-alias-state-warning, #9a6700)"
                    stroke-width="1.5"
                    stroke-dasharray="6 5"
                  ></line>
                }
              </svg>
              <div class="ct-chart__axis">
                <span>{{ firstDayLabel() }}</span>
                <span>{{ lastDayLabel() }}</span>
              </div>
              <ul class="ct-legend" role="list">
                <li><span class="ct-dot ct-dot--spend"></span>{{ 'harness.ai.usage.actualSpend' | translate }}</li>
                @if (dailyBudget() > 0 && breakdownScope() === 'day') {
                  <li><span class="ct-dot ct-dot--budget"></span>{{ 'harness.ai.usage.dailyBudget' | translate }}</li>
                }
              </ul>
            </div>
          </section>

          <div class="ct-side">
            <section class="ct-card" data-testid="usage-cost-by-project">
              <header class="ct-card__head">
                <h2 class="ct-card__title">{{ 'harness.ai.usage.byProject' | translate }}</h2>
              </header>
              <div class="ct-card__body ct-breakdown">
                @for (row of byProject(); track row.key) {
                  <div class="ct-breakdown__row" [attr.data-testid]="'usage-cost-project-' + row.key">
                    <span class="ct-breakdown__label">{{ row.label }}</span>
                    <span class="ct-breakdown__bar"
                      ><span class="ct-breakdown__fill" [style.width.%]="barWidth(row, byProjectMax())"></span
                    ></span>
                    <span class="ct-breakdown__value">{{ money(row.cost, row.currency) }}</span>
                  </div>
                }
              </div>
            </section>
            <section class="ct-card" data-testid="usage-cost-by-model">
              <header class="ct-card__head">
                <h2 class="ct-card__title">{{ 'harness.ai.usage.byModel' | translate }}</h2>
              </header>
              <div class="ct-card__body ct-breakdown">
                @for (row of byModel(); track row.key) {
                  <div class="ct-breakdown__row" [attr.data-testid]="'usage-cost-model-' + row.key">
                    <span class="ct-breakdown__label">{{ row.label }}</span>
                    <span class="ct-breakdown__bar"
                      ><span class="ct-breakdown__fill" [style.width.%]="barWidth(row, byModelMax())"></span
                    ></span>
                    <span class="ct-breakdown__value">{{ money(row.cost, row.currency) }}</span>
                  </div>
                }
              </div>
            </section>
          </div>
        </div>
      }

      @if (stackedDays().length) {
        <section class="ct-card" data-testid="usage-cost-daily-stacked">
          <header class="ct-card__head">
            <h2 class="ct-card__title">{{ 'harness.ai.usage.dailySpendByProject' | translate }}</h2>
            <span class="ct-spacer"></span>
            <span class="ct-muted">{{ firstDayLabel() }} – {{ lastDayLabel() }}</span>
          </header>
          <div class="ct-card__body">
            <div class="ct-stacked" role="img" [attr.aria-label]="'harness.ai.usage.dailySpendByProject' | translate">
              @for (day of stackedDays(); track day.key) {
                <div class="ct-stacked__col" [attr.data-testid]="'usage-cost-stacked-' + day.key">
                  <div class="ct-stacked__bars">
                    @for (seg of day.segments; track seg.projectKey) {
                      <span
                        class="ct-stacked__seg"
                        [style.height.%]="seg.heightPct"
                        [style.background]="seg.color"
                      ></span>
                    }
                  </div>
                  <span class="ct-stacked__label">{{ day.label }}</span>
                </div>
              }
            </div>
            <ul class="ct-legend" role="list">
              @for (project of stackedProjects(); track project.key) {
                <li><span class="ct-dot" [style.background]="project.color"></span>{{ project.label }}</li>
              }
            </ul>
          </div>
        </section>
      }

      @if (drilldown().length) {
        <section class="ct-card" data-testid="usage-cost-drilldown">
          <header class="ct-card__head">
            <h2 class="ct-card__title">{{ 'harness.ai.usage.costDrilldown' | translate }}</h2>
            <span class="ct-muted">{{ 'harness.ai.usage.drilldownHint' | translate }}</span>
          </header>
          <div class="ct-card__body ct-drill">
            @for (project of drilldown(); track project.key) {
              <details class="ct-drill__project" [attr.data-testid]="'usage-cost-drill-project-' + project.key">
                <summary class="ct-drill__summary">
                  <span class="ct-drill__name">{{ project.projectId }}</span>
                  <span class="ct-spacer"></span>
                  <span class="ct-muted">{{ count(project.calls) }} {{ 'harness.ai.usage.calls' | translate }}</span>
                  <span class="ct-drill__cost">{{ money(project.cost, project.currency) }}</span>
                </summary>
                <div class="ct-drill__body">
                  @for (task of project.tasks; track task.key) {
                    <details class="ct-drill__task" [attr.data-testid]="'usage-cost-drill-task-' + task.key">
                      <summary class="ct-drill__summary ct-drill__summary--sub">
                        <span class="ct-drill__taskid">{{ task.taskId }}</span>
                        <span class="ct-spacer"></span>
                        <span class="ct-muted">{{ count(task.calls) }} {{ 'harness.ai.usage.calls' | translate }}</span>
                        <span class="ct-drill__cost">{{ money(task.cost, task.currency) }}</span>
                      </summary>
                      <ul class="ct-drill__agents" role="list">
                        @for (agent of task.agents; track agent.key) {
                          <li class="ct-drill__agent" [attr.data-testid]="'usage-cost-drill-agent-' + agent.key">
                            <span>{{ agent.agentId }}</span>
                            <span class="ct-spacer"></span>
                            <span class="ct-muted"
                              >{{ count(agent.calls) }} {{ 'harness.ai.usage.calls' | translate }}</span
                            >
                            <span class="ct-drill__cost">{{ money(agent.cost, agent.currency) }}</span>
                          </li>
                        }
                      </ul>
                    </details>
                  }
                </div>
              </details>
            }
          </div>
        </section>
      }

      @if (budget(); as b) {
        <section class="ct-card" data-testid="usage-cost-budget">
          <header class="ct-card__head">
            <h2 class="ct-card__title">{{ 'harness.ai.usage.budget' | translate }}</h2>
            <span class="ct-pill" [class.is-warn]="budgetRatio() >= 0.8" [class.is-fail]="budgetRatio() >= 1">
              {{
                budgetRatio() >= 1 ? ('harness.ai.usage.hardStop' | translate) : ('harness.ai.usage.ask' | translate)
              }}
            </span>
          </header>
          <div class="ct-card__body ct-guardrails">
            <div class="ct-budget">
              <span
                class="ct-budget__track"
                role="progressbar"
                [attr.aria-label]="'harness.ai.usage.budget' | translate"
                [attr.aria-valuenow]="budgetPct()"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <span
                  class="ct-budget__fill"
                  [class.is-warn]="budgetRatio() >= 0.8"
                  [class.is-fail]="budgetRatio() >= 1"
                  [style.width.%]="budgetPct()"
                ></span>
              </span>
              <span class="ct-budget__label">{{ money(b.spent, b.currency) }} / {{ money(b.limit, b.currency) }}</span>
            </div>
            @if (perRunCap() !== null) {
              <p class="ct-guardrails__run">
                <span>{{ 'harness.ai.usage.perRunCap' | translate }}</span>
                <span class="ct-budget__label">{{ money(perRunCap()!, b.currency) }}</span>
              </p>
            }
            <ul class="ct-guardrails__list" role="list">
              <li data-testid="usage-guardrail-hard-stop">
                <span>{{ 'harness.ai.usage.hardStopAtCap' | translate }}</span>
                <span class="ct-toggle" [class.is-on]="guardrailFlag('hardStop')">{{
                  (guardrailFlag('hardStop') ? 'harness.ai.usage.on' : 'harness.ai.usage.off') | translate
                }}</span>
              </li>
              <li data-testid="usage-guardrail-ask-first">
                <span>{{ 'harness.ai.usage.askBeforeExpensive' | translate }}</span>
                <span class="ct-toggle" [class.is-on]="guardrailFlag('askFirst')">{{
                  (guardrailFlag('askFirst') ? 'harness.ai.usage.on' : 'harness.ai.usage.off') | translate
                }}</span>
              </li>
              <li data-testid="usage-guardrail-alert">
                <span>{{ 'harness.ai.usage.alertAt' | translate }} {{ guardrailAlert() }}%</span>
                <span class="ct-toggle is-on">{{ 'harness.ai.usage.on' | translate }}</span>
              </li>
              <li data-testid="usage-guardrail-fallback">
                <span>{{ 'harness.ai.usage.fallbackCheaper' | translate }}</span>
                <span class="ct-toggle" [class.is-on]="guardrailFlag('fallback')">{{
                  (guardrailFlag('fallback') ? 'harness.ai.usage.on' : 'harness.ai.usage.off') | translate
                }}</span>
              </li>
            </ul>
          </div>
        </section>
      }

      <section class="ct-card" data-testid="usage-cost-attribution">
        <header class="ct-card__head">
          <h2 class="ct-card__title">{{ 'harness.ai.usage.attribution' | translate }}</h2>
          <span class="ct-muted">{{ 'harness.ai.usage.attributionHint' | translate }}</span>
        </header>
        <table class="ct-table">
          <thead>
            <tr>
              <th scope="col">{{ 'harness.ai.usage.project' | translate }}</th>
              <th scope="col">{{ 'harness.ai.usage.model' | translate }}</th>
              <th scope="col">{{ 'harness.ai.usage.provider' | translate }}</th>
              <th scope="col">{{ 'harness.ai.usage.calls' | translate }}</th>
              <th scope="col">{{ 'harness.ai.usage.inputTokens' | translate }}</th>
              <th scope="col">{{ 'harness.ai.usage.outputTokens' | translate }}</th>
              <th scope="col">{{ 'harness.ai.usage.cost' | translate }}</th>
              <th scope="col">{{ 'harness.ai.usage.costPerCall' | translate }}</th>
            </tr>
          </thead>
          <tbody>
            @for (row of attribution(); track row.key) {
              <tr [attr.data-testid]="'usage-cost-row-' + row.key">
                <td>{{ row.projectId }}</td>
                <td>
                  <code>{{ row.model }}</code>
                </td>
                <td>{{ row.provider }}</td>
                <td class="ct-num">{{ count(row.calls) }}</td>
                <td class="ct-num">{{ count(row.inputTokens) }}</td>
                <td class="ct-num">{{ count(row.outputTokens) }}</td>
                <td class="ct-num">{{ money(row.cost, row.currency) }}</td>
                <td class="ct-num">{{ money(row.calls ? row.cost / row.calls : 0, row.currency) }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="8" class="ct-empty" data-testid="usage-cost-empty">
                  {{ 'harness.ai.usage.empty' | translate }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </section>

      @if (providerLimits().length) {
        <section class="ct-card" data-testid="usage-cost-provider-limits">
          <header class="ct-card__head">
            <h2 class="ct-card__title">{{ 'harness.ai.usage.providerLimits' | translate }}</h2>
          </header>
          <div class="ct-card__body ct-limits">
            @for (limit of providerLimits(); track limit.id) {
              <div class="ct-limit" [attr.data-testid]="'usage-cost-limit-' + limit.id">
                <span class="ct-limit__label">{{ limit.label }}</span>
                <span class="ct-budget__track"
                  ><span
                    class="ct-budget__fill"
                    [class.is-warn]="ratio(limit) >= 0.75"
                    [class.is-fail]="ratio(limit) >= 0.95"
                    [style.width.%]="pct(limit)"
                  ></span
                ></span>
                <span class="ct-num">{{ pct(limit) }}%</span>
              </div>
            }
          </div>
        </section>
      }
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
      .ct {
        max-width: 1120px;
        margin: 0 auto;
        padding: 20px 18px 28px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .ct-head {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        flex-wrap: wrap;
      }
      .ct-title {
        margin: 0;
        font-size: 20px;
        font-weight: 700;
      }
      .ct-sub {
        margin: 3px 0 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 12.5px;
        max-width: 64ch;
      }
      .ct-spacer {
        flex: 1;
      }
      .ct-chrome {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: var(--dcf-alias-radius-lg, 12px);
        background: var(--dcf-alias-surface-elevated);
        overflow-x: auto;
      }
      .ct-tab {
        padding: 5px 12px;
        border-radius: var(--dcf-alias-radius-md, 8px);
        color: var(--dcf-alias-text-secondary);
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
      }
      .ct-tab.is-active {
        background: var(--dcf-alias-surface-layer-2);
        color: var(--dcf-alias-text-primary);
      }
      .ct-seg {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 3px;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: var(--dcf-alias-radius-md, 8px);
        background: var(--dcf-alias-surface-elevated);
      }
      .ct-seg__btn {
        border: 0;
        background: transparent;
        color: var(--dcf-alias-text-secondary);
        font-size: 11.5px;
        font-weight: 600;
        padding: 4px 10px;
        border-radius: var(--dcf-alias-radius-sm, 6px);
        cursor: pointer;
        white-space: nowrap;
      }
      .ct-seg__btn.is-active {
        background: var(--dcf-alias-surface-layer-2);
        color: var(--dcf-alias-text-primary);
      }
      .ct-seg__btn:focus-visible {
        outline: 2px solid var(--dcf-alias-state-focus, #4f46e5);
        outline-offset: 1px;
      }
      .ct-range {
        padding: 5px 12px;
        color: var(--dcf-alias-text-secondary);
        font-size: 11.5px;
        white-space: nowrap;
      }
      .ct-calls {
        align-self: center;
        padding: 3px 10px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2);
        font-size: 12px;
      }
      .ct-export {
        display: flex;
        align-items: center;
        gap: 6px;
        align-self: center;
      }
      .ct-export__label {
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .ct-export__button {
        padding: 4px 10px;
        border-radius: var(--dcf-alias-radius-md, 8px);
        border: 1px solid var(--dcf-alias-border-default);
        background: var(--dcf-alias-surface-elevated);
        color: inherit;
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
      .ct-export__button:hover:not(:disabled) {
        background: var(--dcf-alias-surface-interactive-hover, var(--dcf-alias-surface-layer-2));
      }
      .ct-export__button:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .ct-export__button:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .ct-tiles {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));
        gap: 12px;
      }
      .ct-tile,
      .ct-card {
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: var(--dcf-alias-radius-lg, 12px);
        background: var(--dcf-alias-surface-elevated);
      }
      .ct-tile {
        padding: 13px 15px;
      }
      .ct-k {
        margin: 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .ct-v {
        margin: 4px 0 0;
        font-size: 20px;
        font-weight: 750;
        font-variant-numeric: tabular-nums;
      }
      .ct-s {
        margin: 2px 0 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
      }
      .ct-card__head {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 11px 14px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
      }
      .ct-card__title {
        margin: 0;
        font-size: 12.5px;
        font-weight: 700;
      }
      .ct-card__body {
        padding: 14px;
      }
      .ct-budget {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .ct-budget__track {
        flex: 1;
        height: 10px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2);
        overflow: hidden;
      }
      .ct-budget__fill {
        display: block;
        height: 100%;
        background: var(--dcf-alias-brand-primary);
      }
      .ct-budget__fill.is-warn {
        background: var(--dcf-alias-state-warning, #9a6700);
      }
      .ct-budget__fill.is-fail {
        background: var(--dcf-alias-state-danger, #cf222e);
      }
      .ct-budget__label {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 11.5px;
        white-space: nowrap;
      }
      .ct-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
      }
      .ct-table th,
      .ct-table td {
        padding: 9px 12px;
        text-align: left;
        border-bottom: 1px solid var(--dcf-alias-border-default);
      }
      .ct-table th {
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .ct-num {
        text-align: right;
        font-variant-numeric: tabular-nums;
        font-size: 11.5px;
      }
      .ct-limits {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ct-limit {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 12px;
      }
      .ct-limit__label {
        width: 150px;
        flex: none;
      }
      .ct-pill {
        margin-left: auto;
        padding: 2px 8px;
        border-radius: 6px;
        background: var(--dcf-alias-surface-layer-2);
        font-size: 10.5px;
        font-weight: 650;
      }
      .ct-pill.is-warn {
        color: var(--dcf-alias-state-warning, #9a6700);
      }
      .ct-pill.is-fail {
        color: var(--dcf-alias-state-danger, #cf222e);
      }
      .ct-muted {
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
      }
      .ct-empty {
        padding: 16px;
        color: var(--dcf-alias-text-secondary);
        font-size: 12px;
        text-align: center;
      }
      .ct-error {
        margin: 0;
        padding: 10px 12px;
        border: 1px solid var(--dcf-alias-state-danger, #cf222e);
        border-radius: 8px;
        background: var(--dcf-alias-state-danger-soft, #ffebe9);
        font-size: 12px;
      }
      .ct {
        --ct-chart-accent: var(--dcf-alias-brand-primary, #4f46e5);
      }
      .ct-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
        gap: 14px;
        align-items: stretch;
      }
      .ct-side {
        display: flex;
        flex-direction: column;
        gap: 14px;
        min-width: 0;
      }
      .ct-chart__svg {
        display: block;
        width: 100%;
        height: 200px;
      }
      .ct-chart__axis {
        display: flex;
        justify-content: space-between;
        margin-top: 4px;
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
      }
      .ct-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 14px;
        margin: 10px 0 0;
        padding: 0;
        list-style: none;
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
      }
      .ct-legend li {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .ct-dot {
        width: 9px;
        height: 9px;
        border-radius: 999px;
      }
      .ct-dot--spend {
        background: var(--ct-chart-accent, #4f46e5);
      }
      .ct-dot--budget {
        background: var(--dcf-alias-state-warning, #9a6700);
      }
      .ct-breakdown {
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .ct-breakdown__row {
        display: grid;
        grid-template-columns: minmax(0, 92px) minmax(0, 1fr) auto;
        align-items: center;
        gap: 10px;
        font-size: 11.5px;
      }
      .ct-breakdown__label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--dcf-alias-text-secondary);
      }
      .ct-breakdown__bar {
        height: 7px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2);
        overflow: hidden;
      }
      .ct-breakdown__fill {
        display: block;
        height: 100%;
        border-radius: 999px;
        background: var(--ct-chart-accent, #4f46e5);
      }
      .ct-breakdown__value {
        font-variant-numeric: tabular-nums;
        font-size: 11px;
        white-space: nowrap;
      }
      .ct-stacked {
        display: flex;
        align-items: flex-end;
        gap: 8px;
        height: 180px;
        padding-top: 6px;
      }
      .ct-stacked__col {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 5px;
        flex: 1 1 0;
        min-width: 0;
        height: 100%;
      }
      .ct-stacked__bars {
        display: flex;
        flex-direction: column-reverse;
        justify-content: flex-start;
        gap: 1px;
        flex: 1;
        min-height: 0;
      }
      .ct-stacked__seg {
        display: block;
        width: 100%;
        min-height: 2px;
        border-radius: 3px;
      }
      .ct-stacked__label {
        color: var(--dcf-alias-text-secondary);
        font-size: 9.5px;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ct-drill {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ct-drill__project,
      .ct-drill__task {
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 8px;
        background: var(--dcf-alias-surface-layer-1);
        overflow: hidden;
      }
      .ct-drill__task {
        margin: 4px 0 4px 10px;
      }
      .ct-drill__summary {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 11px;
        cursor: pointer;
        font-size: 12px;
      }
      .ct-drill__summary--sub {
        font-size: 11.5px;
        color: var(--dcf-alias-text-secondary);
      }
      .ct-drill__summary:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus);
        outline-offset: -2px;
      }
      .ct-drill__name {
        font-weight: 650;
      }
      .ct-drill__taskid {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 11px;
      }
      .ct-drill__cost {
        font-variant-numeric: tabular-nums;
        font-size: 11.5px;
        min-width: 64px;
        text-align: right;
      }
      .ct-drill__body {
        padding: 2px 8px 8px;
      }
      .ct-drill__agents {
        margin: 0 0 0 10px;
        padding: 4px 8px;
        list-style: none;
        border-left: 2px solid var(--dcf-alias-border-default);
      }
      .ct-drill__agent {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px 0;
        font-size: 11px;
        color: var(--dcf-alias-text-secondary);
      }
      .ct-guardrails {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .ct-guardrails__run {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: 0;
        font-size: 12px;
      }
      .ct-guardrails__list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin: 0;
        padding: 10px 0 0;
        border-top: 1px solid var(--dcf-alias-border-default);
        list-style: none;
      }
      .ct-guardrails__list li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-size: 12px;
      }
      .ct-toggle {
        padding: 1px 9px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2);
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
        font-weight: 650;
      }
      .ct-toggle.is-on {
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, #4f46e5 16%, transparent));
        color: var(--dcf-alias-brand-primary, #4f46e5);
      }
      @media (max-width: 720px) {
        .ct-grid {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
})
export class HarnessCostAttributionPage {
  readonly rows = input<readonly HarnessCostRow[]>([]);
  readonly error = input<string | null>(null);
  readonly budget = input<Budget | null>(null);
  readonly providerLimits = input<readonly HarnessProviderLimit[]>([]);
  readonly guardrails = input<HarnessBudgetGuardrails | null>(null);

  protected readonly sum = (total: number, entry: HarnessCostTotals): number => total + entry.calls;

  protected readonly totals = computed(() => summarizeCostRows(this.rows()));

  protected readonly inTokens = computed(() => this.rows().reduce((total, row) => total + (row.inputTokens ?? 0), 0));

  protected readonly outTokens = computed(() => this.rows().reduce((total, row) => total + (row.outputTokens ?? 0), 0));

  protected readonly cacheTokens = computed(() =>
    this.rows().reduce((total, row) => total + (row.cacheReadTokens ?? 0) + (row.cacheWriteTokens ?? 0), 0)
  );

  /** Cache-read tokens only, used to derive the cache hit rate. */
  protected readonly cacheReadTokens = computed(() =>
    this.rows().reduce((total, row) => total + (row.cacheReadTokens ?? 0), 0)
  );

  /**
   * @description Cache hit rate as a whole percentage.
   * @summary `cacheReadTokens / (cacheReadTokens + inputTokens)`, rounded. It is
   * the share of prompt tokens served from cache, so the "Saved by cache" tile
   * shows an honest ratio instead of a raw token count when the host does not
   * supply a cache price to convert into dollars.
   * @type {number}
   */
  protected readonly cacheHitRate = computed(() => {
    const read = this.cacheReadTokens();
    const total = read + this.inTokens();
    return total > 0 ? Math.round((read / total) * 100) : 0;
  });

  /** Grouping of the spend trend: daily, monthly or quarterly buckets. */
  protected readonly breakdownScopes = ['day', 'month', 'quarter'] as const;

  protected readonly breakdownScope = signal<'day' | 'month' | 'quarter'>('day');

  protected setBreakdownScope(scope: 'day' | 'month' | 'quarter'): void {
    this.breakdownScope.set(scope);
  }

  /** Views shown in the usage toolbar; only `overview` has a live surface. */
  protected readonly usageViews = ['overview', 'sessions', 'agents', 'budgets', 'invoices'] as const;

  protected readonly todaySpend = computed(() => this.spendWithin('day'));

  protected readonly mtdSpend = computed(() => this.spendWithin('month'));

  /**
   * @description Projected month-end spend at the current daily rate.
   * @summary Month-to-date spend divided by the elapsed days of the month, then
   * multiplied by the number of days in the month. Zero before any spend.
   * @type {number}
   */
  protected readonly projectedSpend = computed(() => {
    const now = new Date();
    const elapsed = now.getDate();
    if (!elapsed) return 0;
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return (this.mtdSpend() / elapsed) * daysInMonth;
  });

  protected readonly avgCost = computed(() => {
    const totals = this.totals();
    if (!totals.length) return '—';
    const primary = totals[0];
    if (!primary.calls) return '—';
    return money(primary.totalCost / primary.calls, primary.currency);
  });

  protected readonly attribution = computed<AttributionRow[]>(() => {
    const groups = new Map<string, AttributionRow>();
    for (const row of this.rows()) {
      const projectId = row.projectId || '—';
      const key = `${projectId}::${row.provider}::${row.model}`;
      const entry =
        groups.get(key) ??
        ({
          key: key.replace(/[^a-z0-9]+/gi, '-').toLowerCase(),
          projectId,
          model: row.model,
          provider: row.provider,
          calls: 0,
          inputTokens: 0,
          outputTokens: 0,
          cost: 0,
          currency: row.currency,
        } as AttributionRow);
      entry.calls += 1;
      entry.inputTokens += row.inputTokens ?? 0;
      entry.outputTokens += row.outputTokens ?? 0;
      entry.cost += row.totalCost ?? 0;
      groups.set(key, entry);
    }
    return [...groups.values()].sort((left, right) => right.cost - left.cost);
  });

  protected readonly currency = computed(() => this.totals()[0]?.currency ?? 'USD');

  protected readonly dailySeries = computed<SpendPoint[]>(() => {
    const scope = this.breakdownScope();
    const byBucket = new Map<string, SpendPoint>();
    for (const row of this.rows()) {
      const time = dayKey(row.createdAt);
      if (time === null) continue;
      const date = new Date(time);
      let bucket: string;
      let label: string;
      if (scope === 'month') {
        bucket = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        label = date.toLocaleDateString(undefined, {
          month: 'short',
          year: 'numeric',
        });
      } else if (scope === 'quarter') {
        const quarter = Math.floor(date.getMonth() / 3) + 1;
        bucket = `${date.getFullYear()}-Q${quarter}`;
        label = `Q${quarter} ${date.getFullYear()}`;
      } else {
        bucket = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        label = date.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        });
      }
      const entry =
        byBucket.get(bucket) ??
        ({
          day: bucket,
          label,
          cost: 0,
          currency: row.currency,
        } as SpendPoint);
      entry.cost += row.totalCost ?? 0;
      byBucket.set(bucket, entry);
    }
    return [...byBucket.values()].sort((left, right) => left.day.localeCompare(right.day));
  });

  protected readonly firstDayLabel = computed(() => this.dailySeries()[0]?.label ?? '');

  protected readonly lastDayLabel = computed(() => {
    const series = this.dailySeries();
    return series[series.length - 1]?.label ?? '';
  });

  protected readonly dailyMax = computed(() => Math.max(1, ...this.dailySeries().map((point) => point.cost)));

  protected readonly dailyBudget = computed(() => {
    const budget = this.budget();
    return budget && budget.limit > 0 ? budget.limit / 30 : 0;
  });

  protected readonly chart = computed<SpendChart>(() => {
    const series = this.dailySeries();
    const width = 640;
    const height = 200;
    const padX = 6;
    const padY = 12;
    const max = Math.max(this.dailyMax(), this.breakdownScope() === 'day' ? this.dailyBudget() : 0) * 1.12 || 1;
    const count = series.length;
    const x = (index: number): number => (count <= 1 ? width / 2 : padX + (index * (width - 2 * padX)) / (count - 1));
    const y = (value: number): number => height - padY - (value / max) * (height - 2 * padY);
    const coords = series.map((point, index) => ({
      x: x(index),
      y: y(point.cost),
    }));
    const points = coords.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
    const area = coords.length
      ? `M ${coords[0].x.toFixed(1)},${(height - padY).toFixed(1)} L ${coords
          .map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
          .join(' L ')} L ${coords[coords.length - 1].x.toFixed(1)},${(height - padY).toFixed(1)} Z`
      : '';
    return {
      points,
      area,
      budgetY: this.breakdownScope() === 'day' && this.dailyBudget() > 0 ? y(this.dailyBudget()) : null,
    };
  });

  protected readonly byProject = computed<BreakdownRow[]>(() => this.breakdown((row) => row.projectId || '—'));

  protected readonly byModel = computed<BreakdownRow[]>(() => this.breakdown((row) => row.model));

  protected readonly byProjectMax = computed(() => Math.max(1, ...this.byProject().map((row) => row.cost)));

  protected readonly byModelMax = computed(() => Math.max(1, ...this.byModel().map((row) => row.cost)));

  /**
   * @description Projects that appear in the stacked daily-spend chart, ranked
   * by total cost and assigned a theme chart colour so the legend and the
   * segments agree.
   * @type {StackProject[]}
   */
  protected readonly stackedProjects = computed<StackProject[]>(() =>
    this.byProject().map((row, index) => ({
      key: row.key,
      label: row.label,
      color: STACK_COLORS[index % STACK_COLORS.length],
    }))
  );

  /**
   * @description Per-day spend split into one stacked segment per project.
   * @summary Uses the day bucket regardless of the toolbar breakdown scope so
   * the "Daily spend by project" chart is always daily; each segment height is
   * the project's share of the busiest day, so column heights compare across
   * days. Derived only from the supplied cost rows (no fabricated data).
   * @type {StackDay[]}
   */
  protected readonly stackedDays = computed<StackDay[]>(() => {
    const projects = this.stackedProjects();
    if (!projects.length) return [];
    const order = new Map(projects.map((project, index) => [project.key, index]));
    const byDay = new Map<string, { label: string; totals: Map<string, number>; currency: string }>();
    for (const row of this.rows()) {
      const time = dayKey(row.createdAt);
      if (time === null) continue;
      const date = new Date(time);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const label = date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      });
      const projectKey = slug(row.projectId || '—');
      const entry = byDay.get(key) ?? { label, totals: new Map<string, number>(), currency: row.currency };
      entry.totals.set(projectKey, (entry.totals.get(projectKey) ?? 0) + (row.totalCost ?? 0));
      byDay.set(key, entry);
    }
    const days = [...byDay.entries()].sort((left, right) => left[0].localeCompare(right[0]));
    const maxTotal = Math.max(
      1,
      ...days.map(([, day]) => [...day.totals.values()].reduce((total, value) => total + value, 0))
    );
    const projectByKey = new Map(projects.map((project) => [project.key, project]));
    return days.map(([key, day]) => {
      const segments: StackSegment[] = [...day.totals.entries()]
        .sort((left, right) => (order.get(left[0]) ?? 99) - (order.get(right[0]) ?? 99))
        .map(([projectKey, cost]) => {
          const project = projectByKey.get(projectKey);
          return {
            projectKey,
            label: project?.label ?? projectKey,
            color: project?.color ?? STACK_COLORS[STACK_COLORS.length - 1],
            heightPct: Math.max(0, (cost / maxTotal) * 100),
            cost,
          };
        });
      return {
        key,
        label: day.label,
        total: [...day.totals.values()].reduce((total, value) => total + value, 0),
        segments,
      };
    });
  });

  /**
   * @description Project → task → agent cost breakdown for the drill-down tree.
   * @summary Groups the same cost rows the attribution table aggregates, so the
   * expanded rows always reconcile with the flat totals. Rows with no task or
   * agent id are kept under an explicit placeholder rather than dropped.
   * @type {DrillProject[]}
   */
  protected readonly drilldown = computed<DrillProject[]>(() => {
    const projects = new Map<
      string,
      DrillProject & { taskMap: Map<string, DrillTask & { agentMap: Map<string, DrillAgent> }> }
    >();
    for (const row of this.rows()) {
      const projectId = row.projectId || '—';
      const projectKey = slug(projectId);
      const cost = row.totalCost ?? 0;
      const project = projects.get(projectKey) ?? {
        key: projectKey,
        projectId,
        calls: 0,
        cost: 0,
        currency: row.currency,
        tasks: [],
        taskMap: new Map(),
      };
      project.calls += 1;
      project.cost += cost;
      const taskId = row.taskId || '—';
      const taskKey = `${projectKey}::${slug(taskId)}`;
      const task = project.taskMap.get(taskKey) ?? {
        key: `${projectKey}-${slug(taskId)}`,
        taskId,
        calls: 0,
        cost: 0,
        currency: row.currency,
        agents: [],
        agentMap: new Map(),
      };
      task.calls += 1;
      task.cost += cost;
      const agentId = row.agentId || '—';
      const agentKey = `${taskKey}::${slug(agentId)}`;
      const agent =
        task.agentMap.get(agentKey) ??
        ({
          key: `${projectKey}-${slug(taskId)}-${slug(agentId)}`,
          agentId,
          calls: 0,
          cost: 0,
          currency: row.currency,
        } as DrillAgent);
      agent.calls += 1;
      agent.cost += cost;
      task.agentMap.set(agentKey, agent);
      project.taskMap.set(taskKey, task);
      projects.set(projectKey, project);
    }
    return [...projects.values()]
      .sort((left, right) => right.cost - left.cost)
      .map((project) => ({
        key: project.key,
        projectId: project.projectId,
        calls: project.calls,
        cost: project.cost,
        currency: project.currency,
        tasks: [...project.taskMap.values()]
          .sort((left, right) => right.cost - left.cost)
          .map((task) => ({
            key: task.key,
            taskId: task.taskId,
            calls: task.calls,
            cost: task.cost,
            currency: task.currency,
            agents: [...task.agentMap.values()].sort((left, right) => right.cost - left.cost),
          })),
      }));
  });

  protected readonly perRunCap = computed(() => {
    const guardrails = this.guardrails();
    return guardrails?.perRunCap ?? null;
  });

  protected readonly guardrailAlert = computed(() => this.guardrails()?.alertAt ?? 80);

  protected readonly budgetRatio = computed(() => {
    const budget = this.budget();
    if (!budget || !budget.limit) return 0;
    return budget.spent / budget.limit;
  });

  protected readonly budgetPct = computed(() => Math.min(100, Math.round(this.budgetRatio() * 100)));

  private spendWithin(scope: 'day' | 'month'): number {
    const now = new Date();
    return this.rows().reduce((total, row) => {
      const time = dayKey(row.createdAt);
      if (time === null) return total;
      const date = new Date(time);
      const sameDay =
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate();
      const sameMonth = date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
      if (scope === 'day' ? sameDay : sameMonth) {
        return total + (row.totalCost ?? 0);
      }
      return total;
    }, 0);
  }

  private breakdown(pick: (row: HarnessCostRow) => string): BreakdownRow[] {
    const groups = new Map<string, BreakdownRow>();
    for (const row of this.rows()) {
      const label = pick(row) || '—';
      const key = label.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      const entry = groups.get(key) ?? ({ key, label, cost: 0, currency: row.currency } as BreakdownRow);
      entry.cost += row.totalCost ?? 0;
      groups.set(key, entry);
    }
    return [...groups.values()].sort((left, right) => right.cost - left.cost).slice(0, 5);
  }

  /**
   * @description Resolve a guardrail flag, defaulting to the proposal's safe
   * posture when the host does not supply one.
   * @param {"hardStop"|"askFirst"|"fallback"} flag - the guardrail to read.
   * @returns {boolean} the resolved flag (hardStop and askFirst default on,
   * fallback defaults off).
   * @method
   */
  protected guardrailFlag(flag: 'hardStop' | 'askFirst' | 'fallback'): boolean {
    const guardrails = this.guardrails();
    if (guardrails && typeof guardrails[flag] === 'boolean') {
      return guardrails[flag] as boolean;
    }
    return flag !== 'fallback';
  }

  protected barWidth(row: BreakdownRow, max: number): number {
    return max > 0 ? Math.max(2, Math.round((row.cost / max) * 100)) : 0;
  }

  protected count(value: number): string {
    return count(value);
  }

  protected money(value: number, currency: string): string {
    return money(value, currency);
  }

  protected ratio(limit: HarnessProviderLimit): number {
    return limit.limit ? limit.used / limit.limit : 0;
  }

  protected pct(limit: HarnessProviderLimit): number {
    return Math.min(100, Math.round(this.ratio(limit) * 100));
  }

  /**
   * @description Export the attributed usage rows as a CSV or JSON download.
   * @summary Writes the same {@link HarnessCostRow} data the attribution view
   * aggregates, so the exported file always matches what the user sees. CSV is
   * one row per model call with a stable header, and every cell is passed
   * through {@link csvCell} so spreadsheet formula injection is neutralized.
   * JSON wraps the rows with the per-currency totals and an export timestamp.
   * No-op outside a browser that supports `Blob`/`URL.createObjectURL` (for
   * example SSR or jsdom).
   * @param {"csv"|"json"} format - target file format.
   * @returns {void}
   * @method
   * @memberOf HarnessCostAttributionPage
   */
  protected exportUsage(format: 'csv' | 'json'): void {
    const rows = this.rows();
    if (!rows.length) return;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    if (format === 'json') {
      const payload = {
        exportedAt: new Date().toISOString(),
        totals: this.totals(),
        rows,
      };
      this.downloadFile(`harness-usage-${stamp}.json`, 'application/json', JSON.stringify(payload, null, 2));
      return;
    }
    const header = EXPORT_COLUMNS.join(',');
    const body = rows.map((row) =>
      EXPORT_COLUMNS.map((column) => csvCell((row as unknown as Record<string, unknown>)[column])).join(',')
    );
    this.downloadFile(`harness-usage-${stamp}.csv`, 'text/csv', [header, ...body].join('\r\n'));
  }

  private downloadFile(filename: string, mime: string, content: string): void {
    if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return;
    }
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = 'noopener';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    if (typeof URL.revokeObjectURL === 'function') {
      setTimeout(() => URL.revokeObjectURL(url), 0);
    }
  }
}
