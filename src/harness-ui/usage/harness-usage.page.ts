import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from "@angular/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import type {
  HarnessContributionCatalogLike,
  HarnessCostRow,
  HarnessCostTotals,
  HarnessUsageWidget,
} from "../ai/types";
import { collectUsageWidgets, summarizeCostRows } from "../ai/types";

let nextUsageId = 0;

/**
 * @description Harness AI usage page (`ngx-decaf-harness-usage-page`).
 * @summary Presents AI cost/usage data: per-currency totals from
 * {@link summarizeCostRows}, an optional list of registered usage widgets from
 * {@link collectUsageWidgets}, and a table of the supplied cost rows. Supports
 * loading and error states and formats numbers, currency, and timestamps
 * locale-aware.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-usage-page
 *   [rows]="costRows"
 *   [catalog]="catalog"
 *   [loading]="loading"
 *   [error]="error"
 * ></ngx-decaf-harness-usage-page>
 * ```
 *
 * @class HarnessUsagePage
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-usage-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  template: `
    <section class="harness-ai-page" [attr.aria-labelledby]="headingId">
      <header class="harness-ai-page__header">
        <div class="harness-ai-page__heading">
          <h2 class="harness-ai-page__title" [id]="headingId">
            {{ "harness.ai.usage.title" | translate }}
          </h2>
          <p class="harness-ai-page__subtitle">
            {{ "harness.ai.usage.subtitle" | translate }}
          </p>
        </div>
        <span class="harness-ai-page__count">
          <span class="harness-ai-visually-hidden">
            {{ "harness.ai.usage.calls" | translate }}
          </span>
          {{ rows().length }}
        </span>
      </header>

      @if (loading()) {
        <p class="harness-ai-status" role="status">
          {{ "harness.ai.usage.loading" | translate }}
        </p>
      }

      @if (error()) {
        <p class="harness-ai-error" role="alert">{{ error() }}</p>
      }

      @if (totals().length) {
        <ul class="harness-ai-totals" role="list">
          @for (total of totals(); track total.currency) {
            <li class="harness-ai-total">
              <article>
                <p class="harness-ai-total__currency">{{ total.currency }}</p>
                <p class="harness-ai-total__value">
                  {{ formatCost(total.totalCost, total.currency) }}
                </p>
                <dl class="harness-ai-total__stats">
                  <div>
                    <dt>{{ "harness.ai.usage.calls" | translate }}</dt>
                    <dd>{{ formatNumber(total.calls) }}</dd>
                  </div>
                  <div>
                    <dt>{{ "harness.ai.usage.inputTokens" | translate }}</dt>
                    <dd>{{ formatNumber(total.inputTokens) }}</dd>
                  </div>
                  <div>
                    <dt>{{ "harness.ai.usage.outputTokens" | translate }}</dt>
                    <dd>{{ formatNumber(total.outputTokens) }}</dd>
                  </div>
                </dl>
              </article>
            </li>
          }
        </ul>
      }

      @if (widgets().length) {
        <section
          class="harness-ai-widgets"
          [attr.aria-labelledby]="widgetsHeadingId"
        >
          <h3 class="harness-ai-widgets__title" [id]="widgetsHeadingId">
            {{ "harness.ai.usage.widgets" | translate }}
          </h3>
          <ul class="harness-ai-chips" role="list">
            @for (widget of widgets(); track widget.id) {
              <li class="harness-ai-chip" [title]="widget.description || ''">
                {{ widget.label || widget.id }}
              </li>
            }
          </ul>
        </section>
      }

      @if (rows().length === 0 && !loading() && !error()) {
        <p class="harness-ai-empty" role="status">
          {{ "harness.ai.usage.empty" | translate }}
        </p>
      } @else if (rows().length) {
        <div
          class="harness-ai-table__scroll"
          tabindex="0"
          role="region"
          [attr.aria-label]="'harness.ai.usage.tableCaption' | translate"
        >
          <table class="harness-ai-table">
            <caption class="harness-ai-visually-hidden">
              {{ "harness.ai.usage.tableCaption" | translate }}
            </caption>
            <thead>
              <tr>
                <th scope="col">{{ "harness.ai.usage.createdAt" | translate }}</th>
                <th scope="col">{{ "harness.ai.usage.provider" | translate }}</th>
                <th scope="col">{{ "harness.ai.usage.model" | translate }}</th>
                <th scope="col">{{ "harness.ai.usage.project" | translate }}</th>
                <th scope="col">{{ "harness.ai.usage.task" | translate }}</th>
                <th scope="col">{{ "harness.ai.usage.agent" | translate }}</th>
                <th scope="col" class="harness-ai-col-secondary">
                  {{ "harness.ai.usage.run" | translate }}
                </th>
                <th scope="col" class="harness-ai-col-secondary">
                  {{ "harness.ai.usage.session" | translate }}
                </th>
                <th scope="col" class="harness-ai-num">
                  {{ "harness.ai.usage.inputTokens" | translate }}
                </th>
                <th scope="col" class="harness-ai-num">
                  {{ "harness.ai.usage.outputTokens" | translate }}
                </th>
                <th scope="col" class="harness-ai-num">
                  {{ "harness.ai.usage.cost" | translate }}
                </th>
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track row.id ?? $index) {
                <tr>
                  <td>{{ formatTimestamp(row.createdAt) }}</td>
                  <td>{{ row.provider }}</td>
                  <td>{{ row.model }}</td>
                  <td>{{ row.projectId || "—" }}</td>
                  <td>{{ row.taskId || "—" }}</td>
                  <td>{{ row.agentId || "—" }}</td>
                  <td class="harness-ai-col-secondary">{{ row.runId || "—" }}</td>
                  <td class="harness-ai-col-secondary">
                    {{ row.sessionId || "—" }}
                  </td>
                  <td class="harness-ai-num">
                    {{ formatNumber(row.inputTokens) }}
                  </td>
                  <td class="harness-ai-num">
                    {{ formatNumber(row.outputTokens) }}
                  </td>
                  <td class="harness-ai-num">
                    {{ formatCost(row.totalCost, row.currency) }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .harness-ai-page {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-4, 1rem);
        padding: var(--dcf-alias-space-4, 1rem);
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-ai-page__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--dcf-alias-space-3, 0.75rem);
        flex-wrap: wrap;
      }
      .harness-ai-page__heading {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .harness-ai-page__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 650;
        line-height: 1.25;
      }
      .harness-ai-page__subtitle {
        margin: 0;
        max-width: 60ch;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.875rem;
      }
      .harness-ai-page__count {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 2rem;
        height: 2rem;
        padding: 0 var(--dcf-alias-space-2, 0.5rem);
        border-radius: 999px;
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
        color: var(--dcf-alias-brand-primary, CanvasText);
        font-variant-numeric: tabular-nums;
        font-weight: 600;
      }
      .harness-ai-status {
        margin: 0;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-ai-error {
        margin: 0;
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-state-danger, ActiveText);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-state-danger-soft, color-mix(in srgb, ActiveText 16%, transparent));
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-ai-totals {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-ai-total > article {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        height: 100%;
        padding: var(--dcf-alias-space-4, 1rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-ai-total__currency {
        margin: 0;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 0.04em;
      }
      .harness-ai-total__value {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        line-height: 1.2;
      }
      .harness-ai-total__stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
      }
      .harness-ai-total__stats > div {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
        min-width: 0;
      }
      .harness-ai-total__stats dt {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.6875rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .harness-ai-total__stats dd {
        margin: 0;
        font-variant-numeric: tabular-nums;
        font-size: 0.875rem;
      }
      .harness-ai-widgets {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-ai-widgets__title {
        margin: 0;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .harness-ai-chips {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dcf-alias-space-1, 0.25rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-ai-chip {
        padding: 0.125rem 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, Canvas);
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
      }
      .harness-ai-table__scroll {
        overflow-x: auto;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-ai-table__scroll:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-ai-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.8125rem;
        white-space: nowrap;
      }
      .harness-ai-table th,
      .harness-ai-table td {
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        text-align: left;
        border-bottom: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
      }
      .harness-ai-table thead th {
        position: sticky;
        top: 0;
        background: var(--dcf-alias-surface-layer-2, Canvas);
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.6875rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .harness-ai-table tbody tr:last-child td {
        border-bottom: 0;
      }
      .harness-ai-table tbody tr:hover {
        background: var(--dcf-alias-surface-interactive-hover, color-mix(in srgb, CanvasText 8%, transparent));
      }
      .harness-ai-num {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .harness-ai-empty {
        margin: 0;
        padding: var(--dcf-alias-space-4, 1rem);
        border: 1px dashed var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-ai-visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      @media (max-width: 760px) {
        .harness-ai-col-secondary {
          display: none;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .harness-ai-table tbody tr {
          transition: none;
        }
      }
    `,
  ],
})
export class HarnessUsagePage {
  private readonly uid = `harness-usage-${nextUsageId++}`;
  readonly headingId = `${this.uid}-title`;
  readonly widgetsHeadingId = `${this.uid}-widgets`;

  /** Cost rows to display and aggregate. */
  readonly rows = input<readonly HarnessCostRow[]>([]);
  /** Contribution catalog whose usage-widget entries are rendered. */
  readonly catalog = input<HarnessContributionCatalogLike | null>(null);
  /** Additional raw usage-widget entries merged with the catalog. */
  readonly usageWidgets = input<readonly HarnessUsageWidget[]>([]);
  /** Whether a cost fetch is in flight (shows a status message). */
  readonly loading = input(false);
  /** Optional error message to surface instead of the row table. */
  readonly error = input<string | null>(null);

  /** Per-currency totals derived from {@link HarnessUsagePage.rows}. */
  readonly totals = computed<HarnessCostTotals[]>(() =>
    summarizeCostRows(this.rows()),
  );

  /** Normalized, deduplicated usage widgets sorted for display. */
  readonly widgets = computed<HarnessUsageWidget[]>(() =>
    collectUsageWidgets(this.catalog(), this.usageWidgets()),
  );

  /**
   * @description Format an integer-ish count for display.
   * @param {number} value - the value to format; non-finite input renders as 0.
   * @returns {string} the locale-formatted number.
   */
  formatNumber(value: number): string {
    return new Intl.NumberFormat().format(Number.isFinite(value) ? value : 0);
  }

  /**
   * @description Format a cost amount as currency.
   * @param {number} value - the amount; non-finite input renders as 0.
   * @param {string} currency - the ISO currency code (defaults to `USD`).
   * @returns {string} the locale-formatted currency, falling back to
   * `amount code` when the currency code is not recognized.
   */
  formatCost(value: number, currency: string): string {
    const amount = Number.isFinite(value) ? value : 0;
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: currency || "USD",
      }).format(amount);
    } catch {
      return `${amount.toFixed(2)} ${currency || "USD"}`;
    }
  }

  /**
   * @description Format a timestamp with medium date and short time.
   * @param {number|string|Date} value - the timestamp to format.
   * @returns {string} the locale-formatted timestamp, or an em dash when the
   * value does not parse into a valid date.
   */
  formatTimestamp(value: number | string | Date): string {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  }
}

export { HarnessUsagePage as HarnessUsageComponent };
