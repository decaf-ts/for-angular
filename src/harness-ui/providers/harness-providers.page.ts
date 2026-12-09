import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from "@angular/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import type {
  HarnessContributionCatalogLike,
  HarnessModelProvider,
  HarnessProviderSettingField,
  HarnessProviderSettingsSave,
} from "../ai/types";
import { collectModelProviders } from "../ai/types";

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
  imports: [DecafTranslatePipe],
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
        <span class="harness-ai-page__count">
          <span class="harness-ai-visually-hidden">
            {{ "harness.ai.providers.count" | translate }}
          </span>
          {{ providers().length }}
        </span>
      </header>

      @if (providers().length === 0) {
        <p class="harness-ai-empty" role="status">
          {{ "harness.ai.providers.empty" | translate }}
        </p>
      } @else {
        <ul class="harness-ai-cards" role="list">
          @for (provider of providers(); track provider.id; let index = $index) {
            <li class="harness-ai-card">
              <article [attr.aria-labelledby]="providerHeadingId(index)">
                <header class="harness-ai-card__header">
                  <h3
                    class="harness-ai-card__title"
                    [id]="providerHeadingId(index)"
                  >
                    {{ provider.label || provider.id }}
                  </h3>
                  <code class="harness-ai-card__id">{{ provider.id }}</code>
                </header>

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
        width: 1.125rem;
        height: 1.125rem;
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
  /** Normalized, deduplicated providers sorted for display. */
  readonly providers = computed<HarnessModelProvider[]>(() =>
    collectModelProviders(this.catalog(), this.modelProviders()),
  );

  /** Emits the coerced settings values for a provider when its form submits. */
  readonly settingsSave = output<HarnessProviderSettingsSave>();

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
