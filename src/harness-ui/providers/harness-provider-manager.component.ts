import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
} from "@angular/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import type {
  HarnessProviderConnectionTestResult,
  HarnessProviderDefault,
  HarnessProviderDraft,
  HarnessProviderRemovalResult,
  HarnessProviderUpdateRequest,
  HarnessProviderValidationErrors,
  HarnessProviderView,
  HarnessProviderWriteRequest,
} from "../ai/types";

/**
 * @description Valid shape for a custom provider id.
 * @summary One lowercase letter followed by 1–62 lowercase letters, digits,
 * dots, dashes, or underscores; the whole id is 2–63 characters.
 * @const {RegExp} PROVIDER_ID_PATTERN
 * @memberOf module:for-angular/harness-ui/providers
 */
export const PROVIDER_ID_PATTERN = /^[a-z][a-z0-9._-]{1,62}$/;
/**
 * @description Provider ids a custom provider may not claim.
 * @summary Reserved for the built-in providers so a custom entry cannot shadow
 * or replace them.
 * @const {string[]} RESERVED_PROVIDER_IDS
 * @memberOf module:for-angular/harness-ui/providers
 */
export const RESERVED_PROVIDER_IDS: readonly string[] = ["deepseek", "mock"];

const CREDENTIAL_TOKEN = /^\$\{credential:[^}\s]+\}$/;
const LEGACY_CREDENTIAL_TOKEN = /^secretRef:([^\s]+)$/i;

/**
 * @description Derive a valid provider id from a human label.
 * @summary Lowercases, trims, replaces unsupported punctuation runs with a
 * single dash, preserves interior dots, strips leading punctuation/non-letters,
 * and slices to 63 characters. A slug shorter than two characters is prefixed
 * with `provider-` so the result always satisfies {@link PROVIDER_ID_PATTERN}.
 * @param {string} label - the human-facing provider label.
 * @returns {string} a provider id safe to submit as `id`.
 * @function slugifyProviderId
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/providers
 */
export function slugifyProviderId(label: string): string {
  const slug = (label ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[._-]+|[._-]+$/g, "")
    .replace(/^[^a-z]+/, "")
    .slice(0, 63);
  const normalized = slug.length >= 2 ? slug : `provider-${slug || "custom"}`;
  return normalized.slice(0, 63);
}

/**
 * @description Parse the free-text model list into normalized ids.
 * @summary Splits on commas and newlines, trims each entry, drops blanks, and
 * deduplicates while preserving first-seen order.
 * @param {string} raw - the comma-/newline-separated model text.
 * @returns {string[]} the trimmed, unique model ids in input order.
 * @function parseProviderModels
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/providers
 */
export function parseProviderModels(raw: string): string[] {
  const seen = new Set<string>();
  const models: string[] = [];
  for (const entry of (raw ?? "").split(/[\n,]+/)) {
    const model = entry.trim();
    if (!model || seen.has(model)) continue;
    seen.add(model);
    models.push(model);
  }
  return models;
}

/**
 * @description Normalize a credential reference to the canonical token.
 * @summary Accepts an already-canonical `${credential:NAME}` token or the legacy
 * `secretRef:NAME` form (case-insensitive) and rewrites the latter to
 * `${credential:NAME}`. Any other value yields `undefined`; raw API keys are
 * handled separately by {@link validateProviderDraft} and are not returned as
 * references.
 * @param {string} value - the raw credential reference.
 * @returns {string|undefined} the canonical reference, or `undefined` when the
 * input is blank or not a recognized reference.
 * @function normalizeCredentialReference
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/providers
 */
export function normalizeCredentialReference(value: string): string | undefined {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return undefined;
  if (CREDENTIAL_TOKEN.test(trimmed)) return trimmed;
  const legacy = LEGACY_CREDENTIAL_TOKEN.exec(trimmed);
  return legacy ? `\${credential:${legacy[1]}}` : undefined;
}

/**
 * @description Test whether a value is an acceptable credential reference.
 * @param {string} value - the raw credential reference.
 * @returns {boolean} `true` when {@link normalizeCredentialReference} resolves it.
 * @function isValidCredentialReference
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/providers
 */
export function isValidCredentialReference(value: string): boolean {
  return Boolean(normalizeCredentialReference(value));
}

/**
 * @description Context that tunes provider draft validation.
 * @summary `existingIds` enables the duplicate check (pass the ids other than
 * the one being edited), `requireCredential` demands a credential on create
 * (a reference or a raw `apiKey`), and `hasStoredCredential` suppresses that
 * requirement while editing a provider whose credential already exists.
 * @interface ProviderDraftValidationOptions
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/providers
 */
export interface ProviderDraftValidationOptions {
  existingIds?: readonly string[];
  requireCredential?: boolean;
  hasStoredCredential?: boolean;
}

/**
 * @description Validate an in-memory provider draft before submission.
 * @summary Checks the id against {@link PROVIDER_ID_PATTERN} and
 * {@link RESERVED_PROVIDER_IDS}, the label, the `https://` base URL (no embedded
 * credentials), a non-empty model list without whitespace or overlong ids, a
 * default model that is in the list, and credential input. A raw `apiKey` is
 * accepted instead of a reference unless both are supplied, which yields
 * `credential.conflict`; when a credential is required the draft must carry a
 * well-formed reference, a raw key, or an existing stored credential. Returns
 * one i18n error token per invalid field; an empty object means the draft is
 * valid.
 * @param {HarnessProviderDraft} draft - the draft to validate.
 * @param {ProviderDraftValidationOptions} [options] - duplicate, credential and
 * editing context.
 * @returns {HarnessProviderValidationErrors} error tokens keyed by field, empty
 * when valid.
 * @function validateProviderDraft
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/providers
 */
export function validateProviderDraft(
  draft: HarnessProviderDraft,
  options: ProviderDraftValidationOptions = {},
): HarnessProviderValidationErrors {
  const errors: HarnessProviderValidationErrors = {};
  const id = (draft.id ?? "").trim();
  const reserved = new Set(RESERVED_PROVIDER_IDS);
  if (!id) {
    errors.id = "id.required";
  } else if (!PROVIDER_ID_PATTERN.test(id) || reserved.has(id)) {
    errors.id = "id.invalid";
  } else if ((options.existingIds ?? []).includes(id)) {
    errors.id = "id.duplicate";
  }

  if (!(draft.label ?? "").trim()) {
    errors.label = "label.required";
  }

  const baseUrl = (draft.baseUrl ?? "").trim();
  let url: URL | null;
  try {
    url = baseUrl ? new URL(baseUrl) : null;
  } catch {
    url = null;
  }
  if (!baseUrl) {
    errors.baseUrl = "baseUrl.required";
  } else if (
    !url ||
    url.protocol !== "https:" ||
    Boolean(url.username) ||
    Boolean(url.password)
  ) {
    errors.baseUrl = "baseUrl.invalid";
  }

  const models = [...(draft.models ?? [])];
  if (!models.length) {
    errors.models = "models.required";
  } else if (
    models.some((model) => !model.trim() || /\s/.test(model) || model.length > 200)
  ) {
    errors.models = "models.invalid";
  }

  const defaultModel = (draft.defaultModel ?? "").trim();
  if (defaultModel && !models.includes(defaultModel)) {
    errors.defaultModel = "defaultModel.invalid";
  }

  const credential = (draft.credentialRef ?? "").trim();
  const apiKey = (draft.apiKey ?? "").trim();
  if (credential && apiKey) {
    errors.credential = "credential.conflict";
  } else if (credential) {
    if (!normalizeCredentialReference(credential)) {
      errors.credential = "credential.invalid";
    }
  } else if (!apiKey && options.requireCredential && !options.hasStoredCredential) {
    errors.credential = "credential.required";
  }

  return errors;
}

let nextManagerId = 0;

/**
 * @description Custom provider management surface
 * (`ngx-decaf-harness-provider-manager`).
 * @summary Renders the add/edit form, the persisted-provider list with
 * per-record Test / Edit / Remove / Set-as-default actions, the removal
 * confirmation, and the secret-safe test result line. The component is
 * presentation-only: it validates drafts locally with
 * {@link validateProviderDraft} and emits intent outputs; the host performs the
 * `/providers` writes. Credential input accepts either a reference
 * (`${credential:NAME}` or legacy `secretRef:NAME`) or a raw API key that is
 * sent once for server-side encryption and never echoed back; an existing
 * reference is described as configured rather than shown. It can auto-open the
 * add form from a host preset and resets the open form when the host publishes
 * a success message.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-provider-manager
 *   [records]="providers"
 *   [defaultSelection]="defaultProvider"
 *   [removal]="pendingRemoval"
 *   (create)="createProvider($event)"
 *   (update)="updateProvider($event)"
 *   (removeRequest)="requestRemoval($event)"
 *   (removeConfirm)="confirmRemoval($event)"
 *   (test)="testProvider($event)"
 *   (defaultSet)="setDefault($event)"
 * ></ngx-decaf-harness-provider-manager>
 * ```
 *
 * @mermaid
 * sequenceDiagram
 *   autonumber
 *   actor Operator
 *   participant Manager as HarnessProviderManagerComponent
 *   participant Host as Provider host
 *   Operator->>Manager: add/edit + Save
 *   Manager->>Manager: validateProviderDraft(draft)
 *   alt draft invalid
 *     Manager-->>Operator: inline field errors
 *   else draft valid
 *     Manager->>Host: create / update(draft)
 *   end
 *   Operator->>Manager: Test
 *   Manager->>Host: test(providerId)
 *   Host-->>Manager: testResults[providerId] (secret-safe)
 *   Operator->>Manager: Set as default
 *   Manager->>Host: defaultSet({provider, model})
 *   Operator->>Manager: Remove
 *   Manager->>Host: removeRequest(providerId)
 *   Host-->>Manager: removal (with pinned sessions)
 *   Operator->>Manager: Confirm
 *   Manager->>Host: removeConfirm(providerId)
 *
 * @class HarnessProviderManagerComponent
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-provider-manager",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  template: `
    <section
      class="hpm"
      data-testid="provider-manager"
      [attr.aria-labelledby]="headingId"
    >
      <header class="hpm__header">
        <div class="hpm__heading">
          <h3 class="hpm__title" [id]="headingId">
            {{ "harness.ai.providers.manageTitle" | translate }}
          </h3>
          <p class="hpm__hint">{{ "harness.ai.providers.manageHint" | translate }}</p>
        </div>
        @if (!formOpen()) {
          <button
            type="button"
            class="hpm__button"
            data-testid="provider-add-custom"
            (click)="startAdd()"
          >
            {{ "harness.ai.providers.addCustom" | translate }}
          </button>
        }
      </header>

      @if (submitError(); as message) {
        <p class="hpm__error" role="alert" data-testid="provider-submit-error">
          {{
            "harness.ai.providers.submitError" | translate: { message: message }
          }}
        </p>
      }

      @if (successMessage(); as message) {
        <p class="hpm__success" role="status" data-testid="provider-submit-success">
          {{ message }}
        </p>
      }

      @if (formOpen()) {
        <form
          class="hpm__form"
          data-testid="provider-form"
          (submit)="submit($event)"
        >
          <h4 class="hpm__form-title">
            {{
              (formMode() === "add"
                ? "harness.ai.providers.newProvider"
                : "harness.ai.providers.editProvider"
              ) | translate
            }}
          </h4>

          <div class="hpm__field">
            <label class="hpm__label" [for]="fieldId('id')">
              {{ "harness.ai.providers.idLabel" | translate }}
            </label>
            <input
              class="hpm__input"
              type="text"
              autocomplete="off"
              [id]="fieldId('id')"
              data-testid="provider-form-id"
              [value]="formId()"
              [attr.aria-describedby]="fieldHintId('id')"
              [attr.aria-invalid]="showErrors() && errors().id ? 'true' : null"
              [attr.readonly]="formMode() === 'edit' ? '' : null"
              (input)="formId.set($any($event.target).value)"
            />
            <p class="hpm__field-hint" [id]="fieldHintId('id')">
              {{ "harness.ai.providers.idHint" | translate }}
            </p>
            @if (showErrors() && errors().id) {
              <p class="hpm__field-error" role="alert">
                {{ idErrorKey(errors().id) | translate }}
              </p>
            }
          </div>

          <div class="hpm__field">
            <label class="hpm__label" [for]="fieldId('label')">
              {{ "harness.ai.providers.labelLabel" | translate }}
            </label>
            <input
              class="hpm__input"
              type="text"
              autocomplete="off"
              [id]="fieldId('label')"
              data-testid="provider-form-label"
              [value]="formLabel()"
              [attr.aria-invalid]="showErrors() && errors().label ? 'true' : null"
              (input)="formLabel.set($any($event.target).value)"
            />
            @if (showErrors() && errors().label) {
              <p class="hpm__field-error" role="alert">
                {{ "harness.ai.providers.required" | translate }}
              </p>
            }
          </div>

          <div class="hpm__field">
            <label class="hpm__label" [for]="fieldId('baseUrl')">
              {{ "harness.ai.providers.baseUrlLabel" | translate }}
            </label>
            <input
              class="hpm__input"
              type="url"
              inputmode="url"
              autocomplete="off"
              [id]="fieldId('baseUrl')"
              data-testid="provider-form-base-url"
              [value]="formBaseUrl()"
              [attr.aria-describedby]="fieldHintId('baseUrl')"
              [attr.aria-invalid]="showErrors() && errors().baseUrl ? 'true' : null"
              (input)="formBaseUrl.set($any($event.target).value)"
            />
            <p class="hpm__field-hint" [id]="fieldHintId('baseUrl')">
              {{ "harness.ai.providers.baseUrlHint" | translate }}
            </p>
            @if (showErrors() && errors().baseUrl) {
              <p class="hpm__field-error" role="alert">
                {{ "harness.ai.providers.invalidBaseUrl" | translate }}
              </p>
            }
          </div>

          <div class="hpm__field">
            <label class="hpm__label" [for]="fieldId('models')">
              {{ "harness.ai.providers.models" | translate }}
            </label>
            <textarea
              class="hpm__input hpm__textarea"
              rows="2"
              [id]="fieldId('models')"
              data-testid="provider-form-models"
              [value]="formModels()"
              [attr.aria-describedby]="fieldHintId('models')"
              [attr.aria-invalid]="showErrors() && errors().models ? 'true' : null"
              (input)="formModels.set($any($event.target).value)"
            ></textarea>
            <p class="hpm__field-hint" [id]="fieldHintId('models')">
              {{ "harness.ai.providers.modelsHint" | translate }}
            </p>
            @if (showErrors() && errors().models) {
              <p class="hpm__field-error" role="alert">
                {{ "harness.ai.providers.invalidModels" | translate }}
              </p>
            }
          </div>

          <div class="hpm__field">
            <label class="hpm__label" [for]="fieldId('defaultModel')">
              {{ "harness.ai.providers.defaultModel" | translate }}
            </label>
            <select
              class="hpm__input"
              [id]="fieldId('defaultModel')"
              data-testid="provider-form-default-model"
              [value]="formDefaultModel()"
              [attr.aria-invalid]="
                showErrors() && errors().defaultModel ? 'true' : null
              "
              (change)="formDefaultModel.set($any($event.target).value)"
            >
              <option value=""></option>
              @for (model of parsedModels(); track model) {
                <option [value]="model">{{ model }}</option>
              }
            </select>
            @if (showErrors() && errors().defaultModel) {
              <p class="hpm__field-error" role="alert">
                {{ "harness.ai.providers.invalidDefaultModel" | translate }}
              </p>
            }
          </div>

          <div class="hpm__field">
            <label class="hpm__label" [for]="fieldId('apiKey')">
              {{ "harness.ai.providers.apiKeyLabel" | translate }}
            </label>
            <input
              class="hpm__input"
              type="password"
              autocomplete="new-password"
              [id]="fieldId('apiKey')"
              data-testid="provider-form-api-key"
              [value]="formApiKey()"
              [placeholder]="'harness.ai.providers.apiKeyPlaceholder' | translate"
              [attr.aria-describedby]="fieldHintId('apiKey')"
              [attr.aria-invalid]="showErrors() && errors().credential ? 'true' : null"
              (input)="formApiKey.set($any($event.target).value)"
            />
            <p class="hpm__field-hint" [id]="fieldHintId('apiKey')">
              {{
                (hasStoredCredential()
                  ? "harness.ai.providers.apiKeyKeepHint"
                  : "harness.ai.providers.apiKeyHint"
                ) | translate
              }}
            </p>
          </div>

          <div class="hpm__field">
            <label class="hpm__label" [for]="fieldId('credential')">
              {{ "harness.ai.providers.credentialLabel" | translate }}
            </label>
            <input
              class="hpm__input"
              type="password"
              autocomplete="new-password"
              [id]="fieldId('credential')"
              data-testid="provider-form-credential"
              [value]="formCredential()"
              [placeholder]="
                'harness.ai.providers.credentialPlaceholder' | translate
              "
              [attr.aria-describedby]="fieldHintId('credential')"
              [attr.aria-invalid]="
                showErrors() && errors().credential ? 'true' : null
              "
              (input)="formCredential.set($any($event.target).value)"
            />
            <p class="hpm__field-hint" [id]="fieldHintId('credential')">
              {{
                (hasStoredCredential()
                  ? "harness.ai.providers.credentialKeepHint"
                  : "harness.ai.providers.credentialHint"
                ) | translate
              }}
            </p>
            @if (showErrors() && errors().credential) {
              <p class="hpm__field-error" role="alert">
                {{
                  (errors().credential === "credential.required"
                    ? "harness.ai.providers.credentialRequired"
                    : errors().credential === "credential.conflict"
                      ? "harness.ai.providers.credentialConflict"
                      : "harness.ai.providers.invalidCredential"
                  ) | translate
                }}
              </p>
            }
          </div>

          <label class="hpm__toggle">
            <input
              type="checkbox"
              [checked]="formEnabled()"
              data-testid="provider-form-enabled"
              (change)="formEnabled.set($any($event.target).checked)"
            />
            <span>{{ "harness.ai.providers.enabledLabel" | translate }}</span>
          </label>

          <div class="hpm__actions">
            <button
              type="submit"
              class="hpm__button hpm__button--primary"
              data-testid="provider-form-save"
            >
              {{ "harness.ai.providers.save" | translate }}
            </button>
            <button
              type="button"
              class="hpm__button"
              data-testid="provider-form-cancel"
              (click)="cancel()"
            >
              {{ "harness.ai.providers.cancel" | translate }}
            </button>
          </div>
        </form>
      }

      @if (!records().length) {
        <p class="hpm__empty" role="status" data-testid="provider-empty">
          {{ "harness.ai.providers.emptyRecords" | translate }}
        </p>
        <p class="hpm__field-hint" data-testid="provider-empty-hint">
          {{ "harness.ai.providers.emptyRecordsHint" | translate }}
        </p>
      } @else {
        <ul class="hpm__list" role="list" data-testid="provider-records">
          @for (record of records(); track record.id) {
            <li class="hpm__row" [attr.data-testid]="'provider-record-' + record.id">
              <header class="hpm__row-header">
                <h4 class="hpm__row-title">{{ record.label || record.id }}</h4>
                <code class="hpm__code">{{ record.id }}</code>
                <span class="hpm__badges">
                  @if (isDefault(record)) {
                    <span class="hpm__badge" data-state="default">
                      {{ "harness.ai.providers.defaultBadge" | translate }}
                    </span>
                  }
                  <span
                    class="hpm__badge"
                    [attr.data-state]="record.enabled ? 'enabled' : 'disabled'"
                  >
                    {{
                      (record.enabled
                        ? "harness.ai.providers.enabledBadge"
                        : "harness.ai.providers.disabledBadge"
                      ) | translate
                    }}
                  </span>
                  <span
                    class="hpm__badge"
                    [attr.data-state]="record.hasCredential ? 'ok' : 'missing'"
                  >
                    {{
                      (record.hasCredential
                        ? "harness.ai.providers.credentialConfigured"
                        : "harness.ai.providers.credentialMissing"
                      ) | translate
                    }}
                  </span>
                </span>
              </header>

              <p class="hpm__row-url">
                <code class="hpm__code">{{ record.baseUrl }}</code>
              </p>
              <p class="hpm__row-meta">
                {{
                  "harness.ai.providers.modelsCount"
                    | translate: { count: record.models.length }
                }}
                · {{ "harness.ai.providers.defaultModel" | translate }}:
                <code class="hpm__code">{{ record.defaultModel }}</code>
              </p>

              <div class="hpm__row-actions">
                <button
                  type="button"
                  class="hpm__button"
                  [attr.data-testid]="'provider-test-' + record.id"
                  [disabled]="busyId() === record.id"
                  (click)="runTest(record.id)"
                >
                  {{
                    (busyId() === record.id
                      ? "harness.ai.providers.testing"
                      : "harness.ai.providers.test"
                    ) | translate
                  }}
                </button>
                <button
                  type="button"
                  class="hpm__button"
                  [attr.data-testid]="'provider-edit-' + record.id"
                  (click)="startEdit(record)"
                >
                  {{ "harness.ai.providers.edit" | translate }}
                </button>
                <button
                  type="button"
                  class="hpm__button hpm__button--danger"
                  [attr.data-testid]="'provider-remove-' + record.id"
                  (click)="requestRemove(record.id)"
                >
                  {{ "harness.ai.providers.remove" | translate }}
                </button>

                <span class="hpm__default">
                  <label
                    class="hpm__label hpm__label--inline"
                    [for]="defaultModelId(record.id)"
                  >
                    {{ "harness.ai.providers.defaultModel" | translate }}
                  </label>
                  <select
                    class="hpm__input hpm__input--inline"
                    [id]="defaultModelId(record.id)"
                    #dm
                    [value]="record.defaultModel"
                  >
                    @for (model of record.models; track model) {
                      <option [value]="model">{{ model }}</option>
                    }
                  </select>
                  <button
                    type="button"
                    class="hpm__button"
                    [attr.data-testid]="'provider-set-default-' + record.id"
                    (click)="setDefault(record, dm.value)"
                  >
                    {{ "harness.ai.providers.setDefault" | translate }}
                  </button>
                </span>
              </div>

              @if (testResults()[record.id]; as result) {
                <p
                  class="hpm__test"
                  role="status"
                  aria-live="polite"
                  [attr.data-state]="result.ok ? 'ok' : 'error'"
                  [attr.data-testid]="'provider-test-result-' + record.id"
                >
                  @if (result.ok) {
                    {{
                      "harness.ai.providers.testSuccess"
                        | translate
                          : { models: result.models ?? 0, latency: result.latencyMs }
                    }}
                  } @else if (result.timedOut) {
                    {{ "harness.ai.providers.testTimeout" | translate }}
                  } @else {
                    {{
                      "harness.ai.providers.testFailure"
                        | translate: { reason: result.reason || "—" }
                    }}
                  }
                </p>
              }
            </li>
          }
        </ul>
      }

      @if (removal(); as pending) {
        <section
          class="hpm__confirm"
          role="alertdialog"
          aria-modal="false"
          data-testid="provider-remove-confirm"
          [attr.aria-labelledby]="removalTitleId"
        >
          <h4 class="hpm__form-title" [id]="removalTitleId">
            {{
              "harness.ai.providers.removeTitle"
                | translate: { provider: pending.providerId }
            }}
          </h4>
          @if (pending.sessionsPinned.length) {
            <p>
              {{
                "harness.ai.providers.removePinned"
                  | translate: { count: pending.sessionsPinned.length }
              }}
            </p>
            <ul class="hpm__pinned" role="list">
              @for (session of pending.sessionsPinned; track session.sessionId) {
                <li>
                  <code class="hpm__code">{{ session.sessionId }}</code>
                  — {{ session.title || session.model }}
                </li>
              }
            </ul>
          } @else {
            <p>{{ "harness.ai.providers.removeNoPinned" | translate }}</p>
          }
          <div class="hpm__actions">
            <button
              type="button"
              class="hpm__button hpm__button--danger"
              data-testid="provider-remove-confirm-button"
              (click)="confirmRemove()"
            >
              {{ "harness.ai.providers.removeConfirm" | translate }}
            </button>
            <button
              type="button"
              class="hpm__button"
              data-testid="provider-remove-cancel"
              (click)="cancelRemoval()"
            >
              {{ "harness.ai.providers.removeKeep" | translate }}
            </button>
          </div>
        </section>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .hpm {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
      }
      .hpm__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .hpm__heading {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .hpm__title {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 650;
      }
      .hpm__form-title {
        margin: 0;
        font-size: 0.9rem;
        font-weight: 650;
      }
      .hpm__hint,
      .hpm__field-hint,
      .hpm__row-meta {
        margin: 0;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.75rem;
      }
      .hpm__form {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
      }
      .hpm__field {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .hpm__label {
        font-size: 0.75rem;
        font-weight: 600;
      }
      .hpm__label--inline {
        font-weight: 500;
      }
      .hpm__input {
        width: 100%;
        min-height: 2.25rem;
        padding: 0 var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
        color: var(--dcf-alias-text-primary, CanvasText);
        font: inherit;
      }
      .hpm__input--inline {
        width: auto;
        min-width: 8rem;
      }
      .hpm__textarea {
        padding: var(--dcf-alias-space-1, 0.25rem) var(--dcf-alias-space-2, 0.5rem);
        resize: vertical;
      }
      .hpm__input:focus-visible,
      .hpm__button:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .hpm__input[aria-invalid="true"] {
        border-color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .hpm__field-error,
      .hpm__error {
        margin: 0;
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
        font-size: 0.75rem;
      }
      .hpm__error {
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-danger-soft, color-mix(in srgb, CanvasText 8%, transparent));
      }
      .hpm__success {
        margin: 0;
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        color: var(--dcf-alias-state-success-strong, #15803d);
        background: var(--dcf-alias-success-soft, color-mix(in srgb, Highlight 12%, transparent));
        font-size: 0.78rem;
      }
      .hpm__button {
        min-height: 2rem;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-layer-2, Canvas);
        color: var(--dcf-alias-text-primary, CanvasText);
        font: inherit;
        font-weight: 600;
        cursor: pointer;
      }
      .hpm__button--primary {
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
        color: var(--dcf-alias-brand-primary, CanvasText);
      }
      .hpm__button--danger {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .hpm__button[disabled] {
        cursor: progress;
        opacity: 0.7;
      }
      .hpm__toggle {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        font-size: 0.8125rem;
      }
      .hpm__actions {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .hpm__empty {
        margin: 0;
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px dashed var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.8125rem;
      }
      .hpm__list {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .hpm__row {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .hpm__row-header {
        display: flex;
        align-items: baseline;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .hpm__row-title {
        margin: 0;
        font-size: 0.875rem;
        font-weight: 650;
      }
      .hpm__badges {
        display: inline-flex;
        gap: var(--dcf-alias-space-1, 0.25rem);
        flex-wrap: wrap;
      }
      .hpm__badge {
        padding: 0.0625rem 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: 999px;
        font-size: 0.6875rem;
        font-weight: 650;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .hpm__badge[data-state="default"] {
        border-color: var(--dcf-alias-success-border, color-mix(in srgb, Highlight 45%, transparent));
        background: var(--dcf-alias-success-soft, color-mix(in srgb, Highlight 14%, transparent));
      }
      .hpm__badge[data-state="missing"],
      .hpm__badge[data-state="disabled"] {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .hpm__row-actions {
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .hpm__default {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-1, 0.25rem);
        flex-wrap: wrap;
      }
      .hpm__code {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        word-break: break-word;
      }
      .hpm__test {
        margin: 0;
        font-size: 0.75rem;
        font-weight: 600;
      }
      .hpm__test[data-state="ok"] {
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .hpm__test[data-state="error"] {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .hpm__confirm {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-state-danger-strong, #b91c1c);
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-danger-soft, color-mix(in srgb, CanvasText 6%, transparent));
      }
      .hpm__pinned {
        margin: 0;
        padding-left: 1.1rem;
        font-size: 0.8125rem;
      }
    `,
  ],
})
export class HarnessProviderManagerComponent implements OnInit {
  private readonly uid = `harness-provider-manager-${nextManagerId++}`;
  readonly headingId = `${this.uid}-title`;
  readonly removalTitleId = `${this.uid}-removal`;

  /** Persisted custom providers rendered as rows. */
  readonly records = input<readonly HarnessProviderView[]>([]);
  /** Current default provider/model, used to badge a row as default. */
  readonly defaultSelection = input<HarnessProviderDefault | null>(null);
  /** Secret-safe connection-test outcomes keyed by provider id. */
  readonly testResults = input<
    Readonly<Record<string, HarnessProviderConnectionTestResult>>
  >({});
  /** Provider id whose Test action is in flight; disables that Test button. */
  readonly busyId = input<string | null>(null);
  /** Pending removal confirmation (with pinned sessions) or `null`. */
  readonly removal = input<HarnessProviderRemovalResult | null>(null);
  /** Message from the last failed save, rendered as an alert above the list. */
  readonly submitError = input<string | null>(null);
  /**
   * Whether a credential reference is required when creating a provider. While
   * editing a provider that already has one, the requirement is relaxed through
   * `hasStoredCredential`.
   */
  readonly requireCredential = input(true);
  /** Host-published success message; clears the open form when it changes. */
  readonly successMessage = input<string | null>(null);
  /** Whether {@link ngOnInit} opens the add form automatically. */
  readonly autoOpen = input(false);
  /** Optional fields pre-filled into the add form when it opens. */
  readonly initialDraft = input<Partial<HarnessProviderDraft> | null>(null);

  /** Emits a valid create draft when the add form submits. */
  readonly create = output<HarnessProviderWriteRequest>();
  /** Emits a valid update body and the edited id when the edit form submits. */
  readonly update = output<{
    id: string;
    body: HarnessProviderUpdateRequest;
  }>();
  /** Emits a provider id when the operator opens the removal confirmation. */
  readonly removeRequest = output<string>();
  /** Emits a provider id when the operator confirms the pending removal. */
  readonly removeConfirm = output<string>();
  /** Emits when the operator cancels the pending removal. */
  readonly removeCancel = output<void>();
  /** Emits a provider id when the operator runs a connection test. */
  readonly test = output<string>();
  /** Emits the provider/model pair when the operator sets a default. */
  readonly defaultSet = output<{ provider: string; model: string }>();

  /** `true` while the add form is open. */
  readonly adding = signal(false);
  /** Id of the provider being edited, or `null` when not editing. */
  readonly editingId = signal<string | null>(null);
  /** Raw provider-id input value. */
  readonly formId = signal("");
  /** Raw label input value. */
  readonly formLabel = signal("");
  /** Raw base-URL input value. */
  readonly formBaseUrl = signal("");
  /** Raw comma-/newline-separated model text. */
  readonly formModels = signal("");
  /** Selected default model id. */
  readonly formDefaultModel = signal("");
  /** Enabled toggle state. */
  readonly formEnabled = signal(true);
  /** Raw credential-reference input value (never key material). */
  readonly formCredential = signal("");
  /** Raw provider API key input; sent once and cleared after a reset. */
  readonly formApiKey = signal("");
  /** Whether the form has been submitted, gating inline error display. */
  readonly submitted = signal(false);

  /** `true` when either the add or edit form is open. */
  readonly formOpen = computed(
    () => this.adding() || this.editingId() !== null,
  );
  /** Current form mode: `"add"` or `"edit"`. */
  readonly formMode = computed<"add" | "edit">(() =>
    this.adding() ? "add" : "edit",
  );
  /** Model ids parsed from {@link formModels}. */
  readonly parsedModels = computed(() => parseProviderModels(this.formModels()));
  /** The record being edited, or `null`. */
  readonly editingRecord = computed(
    () => this.records().find((record) => record.id === this.editingId()) ?? null,
  );
  /** Whether the provider being edited already has a stored credential. */
  readonly hasStoredCredential = computed(
    () => this.editingRecord()?.hasCredential ?? false,
  );
  /** The draft assembled from the current form values. */
  readonly draft = computed<HarnessProviderDraft>(() => ({
    id: this.adding()
      ? this.formId().trim() || slugifyProviderId(this.formLabel())
      : (this.editingId() ?? ""),
    label: this.formLabel().trim(),
    baseUrl: this.formBaseUrl().trim(),
    models: this.parsedModels(),
    defaultModel: this.formDefaultModel().trim() || undefined,
    enabled: this.formEnabled(),
    credentialRef: this.formCredential().trim() || undefined,
    apiKey: this.formApiKey().trim() || undefined,
  }));
  /** Ids available for the duplicate check (excludes the edited provider). */
  readonly existingIds = computed(() => {
    const editing = this.editingId();
    return this.records()
      .map((record) => record.id)
      .filter((id) => id !== editing);
  });
  /** Validation tokens for the current {@link draft}. */
  readonly errors = computed(() =>
    validateProviderDraft(this.draft(), {
      existingIds: this.existingIds(),
      requireCredential: this.requireCredential(),
      hasStoredCredential: this.hasStoredCredential(),
    }),
  );
  /** Whether inline field errors are shown (after first submit). */
  readonly showErrors = computed(() => this.submitted());
  /** Whether the current {@link draft} has any validation error. */
  readonly hasErrors = computed(
    () => Object.keys(this.errors()).length > 0,
  );

  /**
   * @description Reset the open form after the host publishes a success.
   * @summary Watches {@link successMessage}; while the form is open and a
   * success message is present, the draft is cleared in an untracked update.
   * @method
   */
  constructor() {
    effect(() => {
      if (this.successMessage() && this.formOpen()) {
        untracked(() => this.resetForm());
      }
    });
  }

  /**
   * @description Angular lifecycle hook that optionally opens the add form.
   * @summary When {@link autoOpen} is `true` and no form is open, starts the
   * add flow pre-filled from {@link initialDraft}.
   * @returns {void}
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  ngOnInit(): void {
    if (this.autoOpen() && !this.formOpen()) {
      this.startAdd(this.initialDraft() ?? undefined);
    }
  }

  /**
   * @description Open the add form on a blank draft, optionally pre-filled.
   * @summary Resets any prior draft, switches to add mode, and copies the
   * supplied preset fields into the form signals; fields omitted from the
   * preset keep their reset defaults.
   * @param {Partial<HarnessProviderDraft>} [preset] - optional values to seed
   * the add form.
   * @returns {void}
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  startAdd(preset?: Partial<HarnessProviderDraft>): void {
    this.resetForm();
    this.adding.set(true);
    if (!preset) return;
    if (preset.id) this.formId.set(preset.id);
    if (preset.label) this.formLabel.set(preset.label);
    if (preset.baseUrl) this.formBaseUrl.set(preset.baseUrl);
    if (preset.models?.length) this.formModels.set(preset.models.join(", "));
    if (preset.defaultModel) this.formDefaultModel.set(preset.defaultModel);
    if (preset.enabled !== undefined) this.formEnabled.set(preset.enabled);
  }

  /**
   * @description Open the edit form pre-filled from an existing record.
   * @param {HarnessProviderView} record - the provider to edit.
   * @returns {void}
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  startEdit(record: HarnessProviderView): void {
    this.resetForm();
    this.editingId.set(record.id);
    this.formId.set(record.id);
    this.formLabel.set(record.label);
    this.formBaseUrl.set(record.baseUrl);
    this.formModels.set(record.models.join(", "));
    this.formDefaultModel.set(record.defaultModel);
    this.formEnabled.set(record.enabled);
  }

  /**
   * @description Close the form and discard its draft.
   * @returns {void}
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  cancel(): void {
    this.resetForm();
  }

  /**
   * @description Validate the draft and emit the corresponding create/update
   * intent.
   * @summary Prevents the native submit, marks the form submitted so inline
   * errors appear, and returns without emitting while {@link hasErrors} is set.
   * A valid draft emits {@link create} in add mode or {@link update} in edit
   * mode; the form stays open with its values so a save error can be surfaced
   * inline, and resets when the host publishes a success message.
   * @param {Event} event - the form submit event.
   * @returns {void}
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    if (this.hasErrors()) return;
    const draft = this.draft();
    if (this.adding()) {
      this.create.emit({
        id: draft.id,
        label: draft.label,
        baseUrl: draft.baseUrl,
        models: [...draft.models],
        ...(draft.defaultModel ? { defaultModel: draft.defaultModel } : {}),
        enabled: draft.enabled,
        ...(draft.credentialRef
          ? { credentialRef: draft.credentialRef }
          : {}),
        ...(draft.apiKey ? { apiKey: draft.apiKey } : {}),
      });
    } else {
      const id = this.editingId();
      if (!id) return;
      this.update.emit({
        id,
        body: {
          label: draft.label,
          baseUrl: draft.baseUrl,
          models: [...draft.models],
          ...(draft.defaultModel ? { defaultModel: draft.defaultModel } : {}),
          enabled: draft.enabled,
          ...(draft.credentialRef
            ? { credentialRef: draft.credentialRef }
            : {}),
          ...(draft.apiKey ? { apiKey: draft.apiKey } : {}),
        },
      });
    }
  }

  /**
   * @description Request a connection test for a provider.
   * @param {string} id - the provider id.
   * @returns {void}
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  runTest(id: string): void {
    this.test.emit(id);
  }

  /**
   * @description Open the removal confirmation for a provider.
   * @param {string} id - the provider id.
   * @returns {void}
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  requestRemove(id: string): void {
    this.removeRequest.emit(id);
  }

  /**
   * @description Confirm the pending removal, if any.
   * @returns {void}
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  confirmRemove(): void {
    const pending = this.removal();
    if (pending) this.removeConfirm.emit(pending.providerId);
  }

  /**
   * @description Cancel the pending removal.
   * @returns {void}
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  cancelRemoval(): void {
    this.removeCancel.emit();
  }

  /**
   * @description Set the given provider/model as the default.
   * @param {HarnessProviderView} record - the provider row.
   * @param {string} model - the chosen model; falls back to the record default
   * when blank.
   * @returns {void}
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  setDefault(record: HarnessProviderView, model: string): void {
    this.defaultSet.emit({
      provider: record.id,
      model: model || record.defaultModel,
    });
  }

  /**
   * @description Test whether a provider is the current default.
   * @param {HarnessProviderView} record - the provider row.
   * @returns {boolean} `true` when {@link defaultSelection} targets the provider.
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  isDefault(record: HarnessProviderView): boolean {
    return this.defaultSelection()?.provider === record.id;
  }

  /**
   * @description Build a stable DOM id for a form field input.
   * @param {string} key - the field key.
   * @returns {string} the input element id.
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  fieldId(key: string): string {
    return `${this.uid}-field-${key}`;
  }

  /**
   * @description Build a stable DOM id for a field hint.
   * @param {string} key - the field key.
   * @returns {string} the hint element id.
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  fieldHintId(key: string): string {
    return `${this.uid}-hint-${key}`;
  }

  /**
   * @description Build a stable DOM id for a row's default-model select.
   * @param {string} providerId - the provider id.
   * @returns {string} the select element id.
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  defaultModelId(providerId: string): string {
    return `${this.uid}-default-${providerId}`;
  }

  /**
   * @description Resolve the i18n error key for an id validation token.
   * @param {string} [error] - the `errors().id` token.
   * @returns {string} the corresponding `harness.ai.providers.*` message key.
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  idErrorKey(error: string | undefined): string {
    if (error === "id.duplicate") return "harness.ai.providers.duplicateId";
    if (error === "id.invalid") return "harness.ai.providers.invalidId";
    return "harness.ai.providers.required";
  }

  /**
   * @description Clear every form signal and close the add/edit form.
   * @returns {void}
   * @method
   */
  private resetForm(): void {
    this.adding.set(false);
    this.editingId.set(null);
    this.formId.set("");
    this.formLabel.set("");
    this.formBaseUrl.set("");
    this.formModels.set("");
    this.formDefaultModel.set("");
    this.formEnabled.set(true);
    this.formCredential.set("");
    this.formApiKey.set("");
    this.submitted.set(false);
  }
}

export { HarnessProviderManagerComponent as HarnessProviderManager };
