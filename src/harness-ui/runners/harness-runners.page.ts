import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from "@angular/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import type {
  HarnessAgentRunner,
  HarnessContributionCatalogLike,
} from "../ai/types";
import { collectAgentRunners } from "../ai/types";

let nextRunnersId = 0;

/**
 * @description Harness agent-runners page (`ngx-decaf-harness-runners-page`).
 * @summary Lists the normalized agent runners collected from a contribution
 * catalog and/or a supplied runner list via {@link collectAgentRunners}, showing
 * each runner's description, advertised capabilities, and ordering/plugin
 * metadata. Renders an empty state when nothing is registered.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-runners-page
 *   [catalog]="catalog"
 * ></ngx-decaf-harness-runners-page>
 * ```
 *
 * @class HarnessRunnersPage
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-runners-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  template: `
    <section class="harness-ai-page" [attr.aria-labelledby]="headingId">
      <header class="harness-ai-page__header">
        <div class="harness-ai-page__heading">
          <h2 class="harness-ai-page__title" [id]="headingId">
            {{ "harness.ai.runners.title" | translate }}
          </h2>
          <p class="harness-ai-page__subtitle">
            {{ "harness.ai.runners.subtitle" | translate }}
          </p>
        </div>
        <span class="harness-ai-page__count">
          <span class="harness-ai-visually-hidden">
            {{ "harness.ai.runners.count" | translate }}
          </span>
          {{ visibleRunners().length }}
        </span>
      </header>

      @if (visibleRunners().length === 0) {
        <p class="harness-ai-empty" role="status">
          {{ "harness.ai.runners.empty" | translate }}
        </p>
      } @else {
        <ul class="harness-ai-cards" role="list">
          @for (runner of visibleRunners(); track runner.id; let index = $index) {
            <li class="harness-ai-card">
              <article [attr.aria-labelledby]="runnerHeadingId(index)">
                <header class="harness-ai-card__header">
                  <h3
                    class="harness-ai-card__title"
                    [id]="runnerHeadingId(index)"
                  >
                    {{ runner.label || runner.id }}
                  </h3>
                  <code class="harness-ai-card__id">{{ runner.id }}</code>
                </header>

                @if (runner.description) {
                  <p class="harness-ai-card__description">
                    {{ runner.description }}
                  </p>
                }

                <div class="harness-ai-block">
                  <h4 class="harness-ai-block__title">
                    {{ "harness.ai.runners.capabilities" | translate }}
                  </h4>
                  @if (runner.capabilities.length) {
                    <ul class="harness-ai-chips" role="list">
                      @for (capability of runner.capabilities; track capability) {
                        <li class="harness-ai-chip">{{ capability }}</li>
                      }
                    </ul>
                  } @else {
                    <p class="harness-ai-muted">
                      {{ "harness.ai.runners.noCapabilities" | translate }}
                    </p>
                  }
                </div>

                <dl class="harness-ai-meta">
                  @if (runner.order !== undefined) {
                    <div class="harness-ai-meta__row">
                      <dt>{{ "harness.ai.runners.order" | translate }}</dt>
                      <dd>{{ runner.order }}</dd>
                    </div>
                  }
                  @if (runner.pluginId) {
                    <div class="harness-ai-meta__row">
                      <dt>{{ "harness.ai.runners.plugin" | translate }}</dt>
                      <dd>
                        <code class="harness-ai-code">{{
                          runner.pluginId
                        }}</code>
                      </dd>
                    </div>
                  }
                </dl>
              </article>
            </li>
          }
        </ul>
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
      .harness-ai-cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-ai-card {
        display: block;
      }
      .harness-ai-card > article {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        height: 100%;
        padding: var(--dcf-alias-space-4, 1rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-ai-card__header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .harness-ai-card__title {
        margin: 0;
        font-size: 1rem;
        font-weight: 650;
      }
      .harness-ai-card__id {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
      }
      .harness-ai-card__description {
        margin: 0;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.875rem;
      }
      .harness-ai-block {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-ai-block__title {
        margin: 0;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .harness-ai-meta {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
      }
      .harness-ai-meta__row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--dcf-alias-space-3, 0.75rem);
        flex-wrap: wrap;
      }
      .harness-ai-meta__row > dt {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .harness-ai-meta__row > dd {
        margin: 0;
        min-width: 0;
        text-align: right;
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
      .harness-ai-code {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.8125rem;
        word-break: break-word;
      }
      .harness-ai-muted {
        margin: 0;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.8125rem;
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
    `,
  ],
})
export class HarnessRunnersPage {
  private readonly uid = `harness-runners-${nextRunnersId++}`;
  readonly headingId = `${this.uid}-title`;

  /** Contribution catalog whose agent-runner entries are rendered. */
  readonly catalog = input<HarnessContributionCatalogLike | null>(null);
  /** Additional raw agent-runner entries merged with the catalog. */
  readonly runners = input<readonly unknown[]>([]);
  /** Normalized, deduplicated runners sorted for display. */
  readonly visibleRunners = computed<HarnessAgentRunner[]>(() =>
    collectAgentRunners(this.catalog(), this.runners()),
  );

  /**
   * @description Build a stable DOM id for a runner card heading.
   * @param {number} index - the runner's index in the rendered list.
   * @returns {string} the heading element id.
   */
  runnerHeadingId(index: number): string {
    return `${this.uid}-runner-${index}`;
  }
}

export { HarnessRunnersPage as HarnessRunnersComponent };
