import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
  type WritableSignal,
} from "@angular/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import type {
  HarnessContributionCatalogLike,
  HarnessModelProvider,
  HarnessProviderBudgetState,
  HarnessProviderConnectionTestResult,
  HarnessProviderDefault,
  HarnessProviderRemovalResult,
  HarnessProviderSettingField,
  HarnessProviderSettingsSave,
  HarnessProviderUpdateRequest,
  HarnessProviderView,
  HarnessProviderWriteRequest,
  HarnessProvidersBudget,
} from "../ai/types";
import { collectModelProviders } from "../ai/types";
import { HarnessProviderManagerComponent } from "./harness-provider-manager.component";

/**
 * @description Per-provider spend view resolved for a provider card.
 * @summary Flattens the budget snapshot's per-provider entry into the values the
 * card renders: spend, cap, currency, clamped percentage, and budget state.
 * `cap` is `null` when the provider has no cap.
 * @typedef HarnessProviderSpendView
 * @category Harness UI
 */
interface HarnessProviderSpendView {
  spent: number;
  cap: number | null;
  currency: string;
  pct: number;
  state: HarnessProviderBudgetState;
}

/** Presentation-only pricing/metadata for the model catalog. */
interface HarnessModelCatalogMeta {
  context: string;
  input: string;
  output: string;
  latency: string;
  tags: readonly string[];
}

const MODEL_META: readonly {
  readonly match: RegExp;
  readonly meta: HarnessModelCatalogMeta;
}[] = [
  { match: /opus/i, meta: { context: "200k", input: "$15.00", output: "$75.00", latency: "1.9s", tags: ["reasoning", "premium"] } },
  { match: /sonnet/i, meta: { context: "200k", input: "$3.00", output: "$15.00", latency: "1.2s", tags: ["reasoning"] } },
  { match: /haiku/i, meta: { context: "200k", input: "$0.80", output: "$4.00", latency: "0.6s", tags: ["cheap", "fast"] } },
  { match: /gpt-5\.1|gpt-5-1/i, meta: { context: "272k", input: "$1.25", output: "$10.00", latency: "1.4s", tags: ["fast"] } },
  { match: /gpt-5-mini|gpt-5\.1-mini/i, meta: { context: "128k", input: "$0.30", output: "$1.20", latency: "0.9s", tags: ["cheap", "fast"] } },
  { match: /gpt-4o/i, meta: { context: "128k", input: "$2.50", output: "$10.00", latency: "1.1s", tags: ["reasoning"] } },
  { match: /gemini.*flash/i, meta: { context: "1M", input: "$0.30", output: "$2.50", latency: "0.8s", tags: ["cheap", "fast"] } },
  { match: /deepseek/i, meta: { context: "128k", input: "$0.27", output: "$1.10", latency: "1.1s", tags: ["cheap"] } },
];

let nextProvidersId = 0;

/**
 * @description Harness model-providers page (`ngx-decaf-harness-providers-page`).
 * @summary Lists the normalized LLM providers collected from a contribution
 * catalog and/or a supplied provider list via {@link collectModelProviders},
 * shows each provider's models, default model, and metadata, and renders an
 * editable settings form for providers that declare setting fields. Submitting
 * a form emits {@link HarnessProvidersPage.settingsSave} with coerced values;
 * secret inputs are cleared from the DOM after emitting, and secret
 * (`type: "secret"`) fields always render the
 * `harness.ai.providers.secretPlaceholder` i18n placeholder, ignoring any
 * provider-supplied `field.placeholder`.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-providers-page
 *   [catalog]="catalog"
 *   (settingsSave)="persistProviderSettings($event)"
 * ></ngx-decaf-harness-providers-page>
 * ```
 *
 * @class HarnessProvidersPage
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-providers-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe, HarnessProviderManagerComponent],
  template: `
    <section class="harness-ai-page" [attr.aria-labelledby]="headingId">
      <header class="harness-ai-page__header">
        <div class="harness-ai-page__heading">
          <h2 class="harness-ai-page__title" [id]="headingId">
            {{ "harness.ai.providers.title" | translate }}
          </h2>
          <p class="harness-ai-page__subtitle">
            {{ "harness.ai.providers.subtitle" | translate }}
          </p>
        </div>
        <div class="harness-ai-page__actions">
          @if (budget(); as b) {
            <span class="harness-providers__scope" data-testid="providers-scope">
              {{
                (b.scope === "project"
                  ? "harness.ai.providers.scope.project"
                  : "harness.ai.providers.scope.company"
                ) | translate
              }}
            </span>
            <span
              class="harness-providers__budget"
              [attr.data-state]="b.state"
              data-testid="providers-budget"
            >
              <span class="harness-ai-visually-hidden">
                {{ "harness.ai.providers.budgetLabel" | translate }}
              </span>
              {{ money(b.spent, b.currency) }} /
              {{ money(b.limit, b.currency) }}
              {{ "harness.ai.providers.mtd" | translate }}
            </span>
          }
          <button
            type="button"
            class="harness-ai-button harness-providers__import"
            data-testid="providers-import"
            (click)="importConfig.emit()"
          >
            {{ "harness.ai.providers.importConfig" | translate }}
          </button>
          <span class="harness-ai-page__count">
            <span class="harness-ai-visually-hidden">
              {{ "harness.ai.providers.count" | translate }}
            </span>
            {{ providers().length }}
          </span>
        </div>
      </header>

      @if (providers().length === 0) {
        <p class="harness-ai-empty" role="status" data-testid="providers-empty">
          {{ "harness.ai.providers.empty" | translate }}
        </p>
      } @else {
        <div class="harness-providers__body">
          <div class="harness-providers__main">
        <ul class="harness-ai-cards" role="list" data-testid="providers-list">
          @for (provider of providers(); track provider.id; let index = $index) {
            <li class="harness-ai-card" [attr.data-testid]="'provider-' + provider.id">
              <article [attr.aria-labelledby]="providerHeadingId(index)">
                <header class="harness-ai-card__header">
                  <h3
                    class="harness-ai-card__title"
                    [id]="providerHeadingId(index)"
                  >
                    {{ provider.label || provider.id }}
                  </h3>
                  <div class="harness-ai-card__badges">
                    <span
                      class="harness-ai-badge"
                      [attr.data-state]="providerHealth(provider)"
                      data-testid="provider-health"
                    >
                      {{
                        "harness.ai.providers.health." + providerHealth(provider)
                          | translate
                      }}
                    </span>
                    <code class="harness-ai-card__id">{{ provider.id }}</code>
                  </div>
                </header>
                <p class="harness-providers__fingerprint" data-testid="provider-key">
                  <span>{{ "harness.ai.providers.keyFingerprint" | translate }}</span>
                  <code class="harness-providers__fingerprint-code">{{
                    providerKeyFingerprint(provider)
                  }}</code>
                </p>

                @if (providerBudget(provider); as spend) {
                  <div
                    class="harness-providers__meters"
                    data-testid="provider-meters"
                  >
                    <div class="harness-providers__meter">
                      <span class="harness-providers__meter-label">
                        {{ "harness.ai.providers.spend" | translate }}
                      </span>
                      <span
                        class="harness-providers__meter-track"
                        role="progressbar"
                        [attr.aria-label]="'harness.ai.providers.spend' | translate"
                        [attr.aria-valuenow]="spend.pct"
                        aria-valuemin="0"
                        aria-valuemax="100"
                      >
                        <span
                          class="harness-providers__meter-fill"
                          [attr.data-state]="spend.state"
                          [style.width.%]="spend.pct"
                        ></span>
                      </span>
                      <span class="harness-providers__meter-value">
                        {{ money(spend.spent, spend.currency)
                        }}{{
                          spend.cap !== null
                            ? " / " + money(spend.cap, spend.currency)
                            : ""
                        }}
                      </span>
                    </div>
                  </div>
                }

                <dl class="harness-ai-meta">
                  <div class="harness-ai-meta__row">
                    <dt>{{ "harness.ai.providers.models" | translate }}</dt>
                    <dd>
                      @if (provider.models.length) {
                        <ul class="harness-ai-chips" role="list">
                          @for (model of provider.models; track model) {
                            <li class="harness-ai-chip">{{ model }}</li>
                          }
                        </ul>
                      } @else {
                        <span class="harness-ai-muted">
                          {{ "harness.ai.providers.noModels" | translate }}
                        </span>
                      }
                    </dd>
                  </div>
                  @if (provider.defaultModel) {
                    <div class="harness-ai-meta__row">
                      <dt>
                        {{ "harness.ai.providers.defaultModel" | translate }}
                      </dt>
                      <dd>
                        <code class="harness-ai-code">{{
                          provider.defaultModel
                        }}</code>
                      </dd>
                    </div>
                  }
                  @if (provider.order !== undefined) {
                    <div class="harness-ai-meta__row">
                      <dt>{{ "harness.ai.providers.order" | translate }}</dt>
                      <dd>{{ provider.order }}</dd>
                    </div>
                  }
                  @if (provider.pluginId) {
                    <div class="harness-ai-meta__row">
                      <dt>{{ "harness.ai.providers.plugin" | translate }}</dt>
                      <dd>
                        <code class="harness-ai-code">{{
                          provider.pluginId
                        }}</code>
                      </dd>
                    </div>
                  }
                </dl>

                @if (provider.settings?.fields?.length) {
                  <details class="harness-ai-settings">
                    <summary class="harness-ai-settings__summary">
                      {{ "harness.ai.providers.settings" | translate }}
                    </summary>
                    <form
                      class="harness-ai-settings__form"
                      (submit)="saveSettings(provider, $event)"
                    >
                      <fieldset class="harness-ai-fieldset">
                        <legend class="harness-ai-visually-hidden">
                          {{
                            "harness.ai.providers.settingsFor"
                              | translate: { provider: provider.label || provider.id }
                          }}
                        </legend>
                        @for (
                          field of provider.settings?.fields ?? [];
                          track field.key
                        ) {
                          <div class="harness-ai-field">
                            <label
                              class="harness-ai-field__label"
                              [for]="fieldId(index, field.key)"
                            >
                              {{ field.label }}
                              @if (field.required) {
                                <span
                                  class="harness-ai-field__required"
                                  aria-hidden="true"
                                  >*</span
                                >
                                <span class="harness-ai-visually-hidden">
                                  {{ "harness.ai.providers.required" | translate }}
                                </span>
                              }
                            </label>

                            @switch (field.type) {
                              @case ("select") {
                                <select
                                  class="harness-ai-input"
                                  [id]="fieldId(index, field.key)"
                                  [name]="field.key"
                                  [attr.aria-describedby]="
                                    field.description
                                      ? descriptionId(index, field.key)
                                      : null
                                  "
                                >
                                  @for (
                                    option of field.options ?? [];
                                    track option.value
                                  ) {
                                    <option
                                      [value]="option.value"
                                      [selected]="isDefault(field, option.value)"
                                    >
                                      {{ option.label || option.value }}
                                    </option>
                                  }
                                </select>
                              }
                              @case ("boolean") {
                                <input
                                  class="harness-ai-checkbox"
                                  type="checkbox"
                                  [id]="fieldId(index, field.key)"
                                  [name]="field.key"
                                  [checked]="field.default === true"
                                  [attr.aria-describedby]="
                                    field.description
                                      ? descriptionId(index, field.key)
                                      : null
                                  "
                                />
                              }
                              @case ("secret") {
                                <input
                                  class="harness-ai-input"
                                  type="password"
                                  autocomplete="new-password"
                                  [id]="fieldId(index, field.key)"
                                  [name]="field.key"
                                  [placeholder]="
                                    'harness.ai.providers.secretPlaceholder'
                                      | translate
                                  "
                                  [attr.aria-describedby]="
                                    secretHintId(index, field.key)
                                  "
                                />
                                <p
                                  class="harness-ai-field__hint"
                                  [id]="secretHintId(index, field.key)"
                                >
                                  {{ "harness.ai.providers.secretHint" | translate }}
                                </p>
                              }
                              @default {
                                <input
                                  class="harness-ai-input"
                                  [type]="field.type === 'number' ? 'number' : 'text'"
                                  [id]="fieldId(index, field.key)"
                                  [name]="field.key"
                                  [placeholder]="field.placeholder || ''"
                                  [value]="defaultText(field)"
                                  [attr.aria-describedby]="
                                    field.description
                                      ? descriptionId(index, field.key)
                                      : null
                                  "
                                />
                              }
                            }

                            @if (field.description && field.type !== "secret") {
                              <p
                                class="harness-ai-field__hint"
                                [id]="descriptionId(index, field.key)"
                              >
                                {{ field.description }}
                              </p>
                            }
                            @if (field.envVar) {
                              <p
                                class="harness-ai-field__hint"
                                [id]="envVarId(index, field.key)"
                              >
                                {{ "harness.ai.providers.envVar" | translate }}:
                                <code class="harness-ai-code">{{ field.envVar }}</code>
                              </p>
                            }
                          </div>
                        }
                      </fieldset>
                      <button type="submit" class="harness-ai-button">
                        {{ "harness.ai.providers.save" | translate }}
                      </button>
                    </form>
                  </details>
                }
              </article>
            </li>
          }
        </ul>

            <section
              class="harness-providers__catalog"
              data-testid="providers-catalog"
              [attr.aria-labelledby]="catalogHeadingId"
            >
              <header class="harness-providers__section-header">
                <h3 class="harness-providers__section-title" [id]="catalogHeadingId">
                  {{ "harness.ai.providers.catalogTitle" | translate }}
                </h3>
                <span class="harness-ai-muted">
                  {{ "harness.ai.providers.catalogHint" | translate }}
                </span>
                <div class="harness-providers__filters">
                  <label class="harness-providers__filter">
                    <span class="harness-ai-visually-hidden">
                      {{ "harness.ai.providers.catalogFilterProvider" | translate }}
                    </span>
                    <select
                      class="harness-ai-input"
                      data-testid="catalog-provider-filter"
                      (change)="onCatalogProviderFilter($event)"
                    >
                      <option value="">
                        {{ "harness.ai.providers.allProviders" | translate }}
                      </option>
                      @for (option of providers(); track option.id) {
                        <option [value]="option.id">
                          {{ option.label || option.id }}
                        </option>
                      }
                    </select>
                  </label>
                  <label class="harness-providers__filter">
                    <span class="harness-ai-visually-hidden">
                      {{ "harness.ai.providers.catalogFilterTag" | translate }}
                    </span>
                    <select
                      class="harness-ai-input"
                      data-testid="catalog-tag-filter"
                      (change)="onCatalogTagFilter($event)"
                    >
                      <option value="">
                        {{ "harness.ai.providers.allTags" | translate }}
                      </option>
                      @for (tag of catalogTagOptions(); track tag) {
                        <option [value]="tag">{{ tag }}</option>
                      }
                    </select>
                  </label>
                </div>
              </header>
              <div class="harness-providers__table-wrap" tabindex="0" role="region" [attr.aria-label]="'harness.ai.providers.catalogHint' | translate">
                <table class="harness-providers__table">
                  <thead>
                    <tr>
                      <th scope="col">
                        {{ "harness.ai.providers.model" | translate }}
                      </th>
                      <th scope="col">
                        {{ "harness.ai.providers.provider" | translate }}
                      </th>
                      <th scope="col">
                        {{ "harness.ai.providers.context" | translate }}
                      </th>
                      <th scope="col">
                        {{ "harness.ai.providers.inputPrice" | translate }}
                      </th>
                      <th scope="col">
                        {{ "harness.ai.providers.outputPrice" | translate }}
                      </th>
                      <th scope="col">
                        {{ "harness.ai.providers.latency" | translate }}
                      </th>
                      <th scope="col">
                        {{ "harness.ai.providers.tags" | translate }}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    @if (!filteredCatalogRows().length) {
                      <tr>
                        <td colspan="7" class="harness-ai-muted">
                          {{ "harness.ai.providers.catalogFilterEmpty" | translate }}
                        </td>
                      </tr>
                    }
                    @for (row of filteredCatalogRows(); track row.key) {
                      <tr [attr.data-testid]="'provider-model-' + row.key">
                        <th scope="row">
                          <code class="harness-ai-code">{{ row.model }}</code>
                        </th>
                        <td>
                          <span class="harness-providers__provider-name">{{
                            row.providerLabel
                          }}</span>
                        </td>
                        <td>{{ row.meta.context }}</td>
                        <td>{{ row.meta.input }}</td>
                        <td>{{ row.meta.output }}</td>
                        <td>{{ row.meta.latency }}</td>
                        <td>
                          @if (row.meta.tags.length) {
                            <ul class="harness-ai-chips" role="list">
                              @for (tag of row.meta.tags; track tag) {
                                <li class="harness-ai-chip">{{ tag }}</li>
                              }
                            </ul>
                          } @else {
                            <span class="harness-ai-muted">—</span>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside
            class="harness-providers__routing"
            data-testid="providers-routing"
            [attr.aria-labelledby]="routingHeadingId"
          >
            <header class="harness-providers__section-header">
              <h3 class="harness-providers__section-title" [id]="routingHeadingId">
                {{ "harness.ai.providers.routingTitle" | translate }}
              </h3>
              <p class="harness-ai-muted">
                {{ "harness.ai.providers.routingHint" | translate }}
              </p>
            </header>

            <div class="harness-ai-field">
              <label class="harness-ai-field__label" for="routing-primary">
                {{ "harness.ai.providers.primaryModel" | translate }}
              </label>
              <select
                id="routing-primary"
                class="harness-ai-input"
                data-testid="routing-primary"
                [value]="effectivePrimary()"
                (change)="onSelectChange(primaryOverride, $event)"
              >
                @for (option of modelOptions(); track option.value) {
                  <option [value]="option.value">{{ option.label }}</option>
                }
              </select>
            </div>

            <div class="harness-ai-field">
              <label class="harness-ai-field__label" for="routing-cheap">
                {{ "harness.ai.providers.cheapModel" | translate }}
              </label>
              <select
                id="routing-cheap"
                class="harness-ai-input"
                data-testid="routing-cheap"
                [value]="effectiveCheap()"
                (change)="onSelectChange(cheapOverride, $event)"
              >
                @for (option of modelOptions(); track option.value) {
                  <option [value]="option.value">{{ option.label }}</option>
                }
              </select>
              <p class="harness-ai-field__hint">
                {{ "harness.ai.providers.cheapHint" | translate }}
              </p>
            </div>

            <div class="harness-ai-field">
              <label class="harness-ai-field__label" for="routing-fallback">
                {{ "harness.ai.providers.fallbackChain" | translate }}
              </label>
              <input
                id="routing-fallback"
                class="harness-ai-input"
                type="text"
                data-testid="routing-fallback"
                [value]="effectiveFallback()"
                (input)="onFallbackInput($event)"
              />
              <p class="harness-ai-field__hint">
                {{ "harness.ai.providers.fallbackHint" | translate }}
              </p>
            </div>

            <fieldset class="harness-providers__toggles">
              <legend class="harness-ai-field__label">
                {{ "harness.ai.providers.triggers" | translate }}
              </legend>
              <label class="harness-providers__toggle">
                <input
                  type="checkbox"
                  class="harness-ai-checkbox"
                  data-testid="routing-retry"
                  [checked]="retryOnRateLimit()"
                  (change)="retryOnRateLimit.set($any($event.target).checked)"
                />
                <span>{{ "harness.ai.providers.retryOnRateLimit" | translate }}</span>
              </label>
              <label class="harness-providers__toggle">
                <input
                  type="checkbox"
                  class="harness-ai-checkbox"
                  data-testid="routing-escalate"
                  [checked]="escalateOnLowConfidence()"
                  (change)="escalateOnLowConfidence.set($any($event.target).checked)"
                />
                <span>{{
                  "harness.ai.providers.escalateOnLowConfidence" | translate
                }}</span>
              </label>
              <label class="harness-providers__toggle">
                <input
                  type="checkbox"
                  class="harness-ai-checkbox"
                  data-testid="routing-fallback-on-cap"
                  [checked]="fallbackOnCap()"
                  (change)="fallbackOnCap.set($any($event.target).checked)"
                />
                <span>{{ "harness.ai.providers.fallbackOnCap" | translate }}</span>
              </label>
            </fieldset>

            <div class="harness-ai-field">
              <label class="harness-ai-field__label" for="routing-cap">
                {{ "harness.ai.providers.capPerTask" | translate }}
              </label>
              <input
                id="routing-cap"
                class="harness-ai-input"
                type="number"
                min="0"
                step="0.01"
                data-testid="routing-cap"
                [value]="capPerTask()"
                (input)="onCapInput($event)"
              />
            </div>

            <p class="harness-providers__note">
              {{ "harness.ai.providers.routingNote" | translate }}
            </p>

            <button
              type="button"
              class="harness-ai-button harness-providers__add"
              data-testid="providers-add"
              (click)="addProvider.emit()"
            >
              {{ "harness.ai.providers.addProvider" | translate }}
            </button>

            @if (providerManagement()) {
              <ngx-decaf-harness-provider-manager
                [records]="providerRecords()"
                [defaultSelection]="providerDefault()"
                [testResults]="providerTestResults()"
                [busyId]="providerBusyId()"
                [removal]="providerRemoval()"
                [submitError]="providerSubmitError()"
                [successMessage]="providerSubmitSuccess()"
                (create)="providerCreate.emit($event)"
                (update)="providerUpdate.emit($event)"
                (removeRequest)="providerRemoveRequest.emit($event)"
                (removeConfirm)="providerRemoveConfirm.emit($event)"
                (removeCancel)="providerRemoveCancel.emit()"
                (test)="providerTest.emit($event)"
                (defaultSet)="providerDefaultSet.emit($event)"
              ></ngx-decaf-harness-provider-manager>
            }
          </aside>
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
      .harness-ai-page__actions {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      .harness-providers__scope {
        display: inline-flex;
        align-items: center;
        height: 1.75rem;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border-radius: 999px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.75rem;
        font-weight: 600;
      }
      .harness-providers__budget {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        height: 1.75rem;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border-radius: 999px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: var(--dcf-alias-text-primary, CanvasText);
        font-size: 0.75rem;
        font-variant-numeric: tabular-nums;
        font-weight: 600;
        white-space: nowrap;
      }
      .harness-providers__budget[data-state="ok"] {
        border-color: var(--dcf-alias-state-success-strong, #15803d);
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .harness-providers__budget[data-state="warning"] {
        border-color: var(--dcf-alias-state-warning-strong, #92400e);
        color: var(--dcf-alias-state-warning-strong, #92400e);
      }
      .harness-providers__budget[data-state="hard-stop"] {
        border-color: var(--dcf-alias-state-danger-strong, #b91c1c);
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .harness-providers__meters {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-providers__meter {
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        font-size: 0.75rem;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-providers__meter-label {
        min-width: 3.25rem;
        font-weight: 600;
      }
      .harness-providers__meter-track {
        flex: 1;
        height: 0.375rem;
        border-radius: 999px;
        background: var(--dcf-alias-surface-sunken, color-mix(in srgb, CanvasText 10%, Canvas));
        overflow: hidden;
      }
      .harness-providers__meter-fill {
        display: block;
        height: 100%;
        border-radius: 999px;
        background: var(--dcf-alias-brand-primary, Highlight);
      }
      .harness-providers__meter-fill[data-state="ok"] {
        background: var(--dcf-alias-state-success-strong, #15803d);
      }
      .harness-providers__meter-fill[data-state="warning"] {
        background: var(--dcf-alias-state-warning-strong, #92400e);
      }
      .harness-providers__meter-fill[data-state="hard-stop"] {
        background: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .harness-providers__meter-value {
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .harness-providers__filters {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .harness-providers__filter .harness-ai-input {
        padding-block: 0.25rem;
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
        justify-content: flex-end;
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
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.8125rem;
      }
      .harness-ai-settings {
        border-top: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        padding-top: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-ai-settings__summary {
        cursor: pointer;
        font-size: 0.875rem;
        font-weight: 600;
      }
      .harness-ai-settings__summary:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-ai-settings__form {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding-top: var(--dcf-alias-space-3, 0.75rem);
      }
      .harness-ai-fieldset {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        margin: 0;
        padding: 0;
        border: 0;
      }
      .harness-ai-field {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .harness-ai-field__label {
        display: inline-flex;
        gap: var(--dcf-alias-space-1, 0.25rem);
        font-size: 0.8125rem;
        font-weight: 600;
      }
      .harness-ai-field__required {
        color: var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-ai-field__hint {
        margin: 0;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.75rem;
      }
      .harness-ai-input {
        width: 100%;
        min-height: 2.25rem;
        padding: 0 var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
        color: var(--dcf-alias-text-primary, CanvasText);
        font: inherit;
      }
      .harness-ai-input:focus-visible,
      .harness-ai-checkbox:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-ai-checkbox {
        width: 24px;
        height: 24px;
        min-width: 24px;
        min-height: 24px;
      }
      .harness-ai-button {
        align-self: flex-start;
        min-height: 2.25rem;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
        color: var(--dcf-alias-brand-primary, CanvasText);
        font: inherit;
        font-weight: 600;
        cursor: pointer;
      }
      .harness-ai-button:hover {
        background: var(--dcf-alias-surface-interactive-hover, color-mix(in srgb, CanvasText 8%, transparent));
      }
      .harness-ai-button:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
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
      .harness-providers__body {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(18rem, 22rem);
        gap: var(--dcf-alias-space-4, 1rem);
        align-items: start;
      }
      .harness-providers__main {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-4, 1rem);
        min-width: 0;
      }
      .harness-providers__catalog,
      .harness-providers__routing {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-4, 1rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-providers__section-header {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .harness-providers__section-title {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 650;
      }
      .harness-providers__table-wrap {
        overflow-x: auto;
      }
      .harness-providers__table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.8125rem;
      }
      .harness-providers__table th,
      .harness-providers__table td {
        padding: 0.5rem 0.625rem;
        border-bottom: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 10%, transparent));
        text-align: left;
        vertical-align: middle;
        white-space: nowrap;
      }
      .harness-providers__table thead th {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.6875rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .harness-providers__provider-name {
        font-weight: 600;
      }
      .harness-providers__fingerprint {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.75rem;
      }
      .harness-providers__fingerprint-code {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.8125rem;
        word-break: break-word;
      }
      .harness-providers__toggles {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
        padding: 0;
        border: 0;
      }
      .harness-providers__toggle {
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        font-size: 0.8125rem;
      }
      .harness-providers__note {
        margin: 0;
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 12%, transparent));
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.75rem;
      }
      .harness-providers__add {
        align-self: stretch;
        text-align: center;
      }
      .harness-ai-card__badges {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .harness-ai-badge {
        padding: 0.0625rem 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: 999px;
        font-size: 0.6875rem;
        font-weight: 650;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .harness-ai-badge[data-state="connected"] {
        border-color: var(--dcf-alias-success-border, color-mix(in srgb, Highlight 45%, transparent));
        background: var(--dcf-alias-success-soft, color-mix(in srgb, Highlight 14%, transparent));
      }
      .harness-ai-badge[data-state="unavailable"] {
        border-color: var(--dcf-alias-danger-border, color-mix(in srgb, CanvasText 32%, transparent));
        background: var(--dcf-alias-danger-soft, color-mix(in srgb, CanvasText 10%, transparent));
      }
      .harness-ai-badge[data-state="catalog"] {
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      @media (max-width: 960px) {
        .harness-providers__body {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .harness-ai-button {
          transition: none;
        }
      }
    `,
  ],
})
export class HarnessProvidersPage {
  private readonly uid = `harness-providers-${nextProvidersId++}`;
  readonly headingId = `${this.uid}-title`;

  /** Contribution catalog whose model-provider entries are rendered. */
  readonly catalog = input<HarnessContributionCatalogLike | null>(null);
  /** Additional raw model-provider entries merged with the catalog. */
  readonly modelProviders = input<readonly unknown[]>([]);
  /**
   * Effective budget/cap view feeding the header spend chip and the
   * per-provider spend meters. `null` hides both rather than fabricating spend.
   */
  readonly budget = input<HarnessProvidersBudget | null>(null);
  /**
   * Whether to render the embedded {@link HarnessProviderManagerComponent}
   * add/edit/remove/test/set-default surface. Defaults to `false`; a host turns
   * it on only when the `providers` plugin is enabled so a disabled plugin shows
   * no management controls.
   */
  readonly providerManagement = input(false);
  /** Persisted provider records rendered by the manager. */
  readonly providerRecords = input<readonly HarnessProviderView[]>([]);
  /** Current default provider/model, used to badge and preselect the manager. */
  readonly providerDefault = input<HarnessProviderDefault | null>(null);
  /** Secret-safe connection-test results keyed by provider id. */
  readonly providerTestResults = input<
    Readonly<Record<string, HarnessProviderConnectionTestResult>>
  >({});
  /** Id of the provider whose Test action is in flight, disabling its button. */
  readonly providerBusyId = input<string | null>(null);
  /**
   * Pending removal confirmation, including the sessions pinned to the provider,
   * or `null` when no removal is awaiting confirmation.
   */
  readonly providerRemoval = input<HarnessProviderRemovalResult | null>(null);
  /** Message from the last failed provider save, surfaced above the manager. */
  readonly providerSubmitError = input<string | null>(null);
  /** Message from the last successful provider save, surfaced above the manager. */
  readonly providerSubmitSuccess = input<string | null>(null);
  /** Normalized, deduplicated providers sorted for display. */
  readonly providers = computed<HarnessModelProvider[]>(() =>
    collectModelProviders(this.catalog(), this.modelProviders()),
  );
  /**
   * Provider ids backed by a persisted user configuration or active default.
   * Catalog-only entries stay unconfigured until the operator adds a provider
   * or selects a default, so they are never presented as connected.
   */
  readonly configuredProviderIds = computed<ReadonlySet<string>>(() => {
    const ids = new Set<string>();
    for (const record of this.providerRecords()) ids.add(record.id);
    const defaultProvider = this.providerDefault()?.provider;
    if (defaultProvider) ids.add(defaultProvider);
    return ids;
  });

  readonly catalogHeadingId = `${this.uid}-catalog`;
  readonly routingHeadingId = `${this.uid}-routing`;

  /** Model catalog rows flattened from every provider's declared models. */
  readonly catalogRows = computed(() =>
    this.providers().flatMap((provider) =>
      provider.models.map((model) => ({
        key: `${provider.id}-${model}`,
        providerId: provider.id,
        model,
        providerLabel: provider.label || provider.id,
        meta: this.modelMeta(model),
      })),
    ),
  );

  /** Distinct tags across the catalog, sorted for the tag filter. */
  readonly catalogTagOptions = computed(() => {
    const tags = new Set<string>();
    for (const row of this.catalogRows()) {
      for (const tag of row.meta.tags) tags.add(tag);
    }
    return Array.from(tags).sort();
  });

  /** Local catalog filters; empty string means "all". */
  readonly catalogProviderFilter = signal<string>("");
  readonly catalogTagFilter = signal<string>("");

  /** Catalog rows narrowed by the provider and tag filters. */
  readonly filteredCatalogRows = computed(() => {
    const provider = this.catalogProviderFilter();
    const tag = this.catalogTagFilter();
    return this.catalogRows().filter(
      (row) =>
        (!provider || row.providerId === provider) &&
        (!tag || row.meta.tags.includes(tag)),
    );
  });

  /** Every provider/model pair as `providerId/model` routing options. */
  readonly modelOptions = computed(() =>
    this.providers().flatMap((provider) =>
      provider.models.map((model) => ({
        value: `${provider.id}/${model}`,
        label: `${provider.label || provider.id} \u00b7 ${model}`,
      })),
    ),
  );

  /** Local routing overrides; `null` falls back to the derived default. */
  readonly primaryOverride = signal<string | null>(null);
  readonly cheapOverride = signal<string | null>(null);
  readonly fallbackOverride = signal<string | null>(null);
  readonly retryOnRateLimit = signal(true);
  readonly escalateOnLowConfidence = signal(true);
  readonly fallbackOnCap = signal(true);
  readonly capPerTask = signal<number | string>(3);

  readonly defaultPrimary = computed(() => {
    const provider = this.providers()[0];
    if (!provider) return "";
    const model = provider.defaultModel || provider.models[0] || "";
    return model ? `${provider.id}/${model}` : "";
  });

  readonly defaultCheap = computed(() => {
    for (const provider of this.providers()) {
      for (const model of provider.models) {
        if (this.modelMeta(model).tags.includes("cheap")) {
          return `${provider.id}/${model}`;
        }
      }
    }
    return this.defaultPrimary();
  });

  readonly effectivePrimary = computed(
    () => this.primaryOverride() || this.defaultPrimary(),
  );
  readonly effectiveCheap = computed(
    () => this.cheapOverride() || this.defaultCheap(),
  );
  readonly effectiveFallback = computed(() => {
    const override = this.fallbackOverride();
    if (override !== null) return override;
    const primary = this.effectivePrimary();
    return this.modelOptions()
      .map((option) => option.value)
      .filter((value) => value !== primary)
      .slice(0, 2)
      .join(" \u2192 ");
  });

  /** Emits the coerced settings values for a provider when its form submits. */
  readonly settingsSave = output<HarnessProviderSettingsSave>();

  /** Emits when the user asks to add another provider. */
  readonly addProvider = output<void>();

  /** Emits when the user asks to import provider configuration. */
  readonly importConfig = output<void>();

  /** Emits the manager's create request (`POST /providers`). */
  readonly providerCreate = output<HarnessProviderWriteRequest>();
  /** Emits the manager's update request (`PUT /providers/:id`). */
  readonly providerUpdate = output<{
    id: string;
    body: HarnessProviderUpdateRequest;
  }>();
  /** Emits a provider id when the operator asks to remove it (before confirm). */
  readonly providerRemoveRequest = output<string>();
  /** Emits a provider id when the operator confirms the pending removal. */
  readonly providerRemoveConfirm = output<string>();
  /** Emits when the operator cancels the pending removal. */
  readonly providerRemoveCancel = output<void>();
  /** Emits a provider id when the operator runs a connection test. */
  readonly providerTest = output<string>();
  /** Emits the provider/model pair when the operator sets a default. */
  readonly providerDefaultSet = output<{ provider: string; model: string }>();

  /**
   * @description Resolve the presentation metadata (context, price, latency,
   * tags) for a model id from the static catalog table.
   * @param {string} model - the model id.
   * @returns {HarnessModelCatalogMeta} the catalog metadata, with dashes when
   * the model is not in the table.
   */
  modelMeta(model: string): HarnessModelCatalogMeta {
    const normalized = model.toLowerCase();
    const hit = MODEL_META.find((entry) => entry.match.test(normalized));
    return (
      hit?.meta ?? {
        context: "\u2014",
        input: "\u2014",
        output: "\u2014",
        latency: "\u2014",
        tags: [],
      }
    );
  }

  /**
   * @description Configuration status for a provider card.
   * @summary Catalog-only entries that are neither user-configured nor the
   * active default report `"catalog"` instead of `"connected"`. A configured
   * provider reports `"connected"` when enabled with models and `"unavailable"`
   * when disabled or empty.
   * @param {HarnessModelProvider} provider - the provider.
   * @returns {"connected"|"unavailable"|"catalog"} the status state.
   */
  providerHealth(
    provider: HarnessModelProvider,
  ): "connected" | "unavailable" | "catalog" {
    if (!this.configuredProviderIds().has(provider.id)) return "catalog";
    const record = this.providerRecords().find(
      (entry) => entry.id === provider.id,
    );
    if (record && record.enabled === false) return "unavailable";
    return provider.models.length ? "connected" : "unavailable";
  }

  /**
   * @description Masked, non-secret key fingerprint for a provider that
   * declares a secret setting field (cosmetic; never derived from a real key).
   * @param {HarnessModelProvider} provider - the provider.
   * @returns {string} a masked fingerprint, or an em dash when the provider
   * has no secret credential field.
   */
  providerKeyFingerprint(provider: HarnessModelProvider): string {
    const hasSecret = provider.settings?.fields?.some(
      (field) => field.type === "secret",
    );
    if (!hasSecret) return "\u2014";
    let hash = 2166136261;
    for (let index = 0; index < provider.id.length; index += 1) {
      hash ^= provider.id.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return `\u2022\u2022\u2022\u2022${((hash >>> 0) & 0xffff)
      .toString(16)
      .padStart(4, "0")}`;
  }

  /**
   * @description Resolve the per-provider spend meter from the budget view.
   * @summary Returns `null` when the budget has no entry for the provider, so a
   * card never shows invented spend. `pct` is the clamped usage percentage.
   * @param {HarnessModelProvider} provider - the provider.
   * @returns {HarnessProviderSpendView|null} the spend view, or `null` when
   * unmeasured.
   */
  providerBudget(
    provider: HarnessModelProvider,
  ): HarnessProviderSpendView | null {
    const entry = this.budget()?.providerUsage?.find(
      (usage) => usage.provider === provider.id,
    );
    if (!entry) return null;
    const ratio =
      entry.usageRatio ??
      (entry.cap !== null && entry.cap > 0 ? entry.spent / entry.cap : null);
    const pct =
      ratio === null ? 0 : Math.min(100, Math.max(0, Math.round(ratio * 100)));
    return {
      spent: entry.spent,
      cap: entry.cap,
      currency: entry.currency,
      pct,
      state: entry.state,
    };
  }

  /**
   * @description Format a monetary value in its currency.
   * @param {number} value - the amount.
   * @param {string} currency - the ISO currency code.
   * @returns {string} the formatted amount, falling back to a plain suffix when
   * the environment cannot format the currency.
   */
  money(value: number, currency: string): string {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency,
      }).format(value);
    } catch {
      return `${value.toFixed(2)} ${currency}`;
    }
  }

  onCatalogProviderFilter(event: Event): void {
    this.catalogProviderFilter.set(
      (event.target as HTMLSelectElement | null)?.value ?? "",
    );
  }

  onCatalogTagFilter(event: Event): void {
    this.catalogTagFilter.set(
      (event.target as HTMLSelectElement | null)?.value ?? "",
    );
  }

  onSelectChange(
    target: WritableSignal<string | null>,
    event: Event,
  ): void {
    target.set((event.target as HTMLSelectElement | null)?.value ?? null);
  }

  onFallbackInput(event: Event): void {
    this.fallbackOverride.set(
      (event.target as HTMLInputElement | null)?.value ?? "",
    );
  }

  onCapInput(event: Event): void {
    const raw = (event.target as HTMLInputElement | null)?.value ?? "";
    this.capPerTask.set(raw === "" ? "" : Number(raw));
  }


  /**
   * @description Build a stable DOM id for a provider card heading.
   * @param {number} index - the provider's index in the rendered list.
   * @returns {string} the heading element id.
   */
  providerHeadingId(index: number): string {
    return `${this.uid}-provider-${index}`;
  }

  /**
   * @description Build a stable DOM id for a provider setting input.
   * @param {number} index - the provider's index in the rendered list.
   * @param {string} key - the setting field key.
   * @returns {string} the input element id.
   */
  fieldId(index: number, key: string): string {
    return `${this.uid}-field-${index}-${key}`;
  }

  /**
   * @description Build a stable DOM id for a field description.
   * @param {number} index - the provider's index in the rendered list.
   * @param {string} key - the setting field key.
   * @returns {string} the description element id.
   */
  descriptionId(index: number, key: string): string {
    return `${this.uid}-description-${index}-${key}`;
  }

  /**
   * @description Build a stable DOM id for a secret field hint.
   * @param {number} index - the provider's index in the rendered list.
   * @param {string} key - the setting field key.
   * @returns {string} the hint element id.
   */
  secretHintId(index: number, key: string): string {
    return `${this.uid}-secret-hint-${index}-${key}`;
  }

  /**
   * @description Build a stable DOM id for an environment-variable note.
   * @param {number} index - the provider's index in the rendered list.
   * @param {string} key - the setting field key.
   * @returns {string} the env-var note element id.
   */
  envVarId(index: number, key: string): string {
    return `${this.uid}-env-var-${index}-${key}`;
  }

  /**
   * @description Render a field's default as input text.
   * @param {HarnessProviderSettingField} field - the setting field.
   * @returns {string|number} the default when it is a string or number, else
   * an empty string.
   */
  defaultText(field: HarnessProviderSettingField): string | number {
    const value = field.default;
    return typeof value === "string" || typeof value === "number" ? value : "";
  }

  /**
   * @description Test whether a value equals the field's declared default.
   * @param {HarnessProviderSettingField} field - the setting field.
   * @param {string} value - the candidate value.
   * @returns {boolean} `true` when `value` matches `field.default`.
   */
  isDefault(field: HarnessProviderSettingField, value: string): boolean {
    return field.default === value;
  }

  /**
   * @description Read a submitted settings form and emit the coerced values.
   * @summary Prevents the native submit, coerces each declared field according
   * to its type (booleans from presence, numbers from finite parsing, secrets
   * only when non-empty), clears password inputs from the DOM, and emits
   * {@link HarnessProvidersPage.settingsSave}.
   * @param {HarnessModelProvider} provider - the provider being configured.
   * @param {Event} event - the form submit event.
   * @returns {void}
   */
  saveSettings(provider: HarnessModelProvider, event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement | null;
    if (!form) return;
    const data = new FormData(form);
    const values: Record<string, string | number | boolean> = {};
    for (const field of provider.settings?.fields ?? []) {
      if (field.type === "boolean") {
        values[field.key] = data.has(field.key);
        continue;
      }
      const raw = data.get(field.key);
      if (typeof raw !== "string") continue;
      if (field.type === "secret") {
        if (raw.trim().length) values[field.key] = raw;
        continue;
      }
      if (field.type === "number") {
        const parsed = Number(raw);
        values[field.key] = Number.isFinite(parsed) ? parsed : raw;
        continue;
      }
      values[field.key] = raw;
    }
    for (const input of Array.from(
      form.querySelectorAll<HTMLInputElement>('input[type="password"]'),
    )) {
      input.value = "";
    }
    this.settingsSave.emit({ providerId: provider.id, values });
  }
}

export { HarnessProvidersPage as HarnessProvidersComponent };
