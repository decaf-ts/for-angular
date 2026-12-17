import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { AngularEngineKeys, DcfTranslatePipe, Dynamic, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type {
  HarnessProviderConnectionTestResult,
  HarnessProviderDefault,
  HarnessProviderDraft,
  HarnessProviderRemovalResult,
  HarnessProviderUpdateRequest,
  HarnessProviderValidationErrors,
  HarnessProviderView,
  HarnessProviderWriteRequest,
} from '../../ai/types';
import type { IHarnessProviderManagerTheme } from './theme';
import { harnessProviderManagerTheme } from './theme';

/**
 * @description Valid shape for a custom provider id.
 * @summary One lowercase letter followed by 1–62 lowercase letters, digits,
 * dots, dashes, or underscores; the whole id is 2–63 characters.
 * @const {RegExp} PROVIDER_ID_PATTERN
 * @memberOf module:for-angular/harness-ui/providers/harness-provider-manager
 */
export const PROVIDER_ID_PATTERN = /^[a-z][a-z0-9._-]{1,62}$/;
/**
 * @description Provider ids a custom provider may not claim.
 * @summary Reserved for the built-in providers so a custom entry cannot shadow
 * or replace them.
 * @const {string[]} RESERVED_PROVIDER_IDS
 * @memberOf module:for-angular/harness-ui/providers/harness-provider-manager
 */
export const RESERVED_PROVIDER_IDS: readonly string[] = ['deepseek', 'mock'];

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
 * @memberOf module:for-angular/harness-ui/providers/harness-provider-manager
 */
export function slugifyProviderId(label: string): string {
  const slug = (label ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^[._-]+|[._-]+$/g, '')
    .replace(/^[^a-z]+/, '')
    .slice(0, 63);
  const normalized = slug.length >= 2 ? slug : `provider-${slug || 'custom'}`;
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
 * @memberOf module:for-angular/harness-ui/providers/harness-provider-manager
 */
export function parseProviderModels(raw: string): string[] {
  const seen = new Set<string>();
  const models: string[] = [];
  for (const entry of (raw ?? '').split(/[\n,]+/)) {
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
 * @memberOf module:for-angular/harness-ui/providers/harness-provider-manager
 */
export function normalizeCredentialReference(value: string): string | undefined {
  const trimmed = (value ?? '').trim();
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
 * @memberOf module:for-angular/harness-ui/providers/harness-provider-manager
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
 * @memberOf module:for-angular/harness-ui/providers/harness-provider-manager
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
 * @memberOf module:for-angular/harness-ui/providers/harness-provider-manager
 */
export function validateProviderDraft(
  draft: HarnessProviderDraft,
  options: ProviderDraftValidationOptions = {}
): HarnessProviderValidationErrors {
  const errors: HarnessProviderValidationErrors = {};
  const id = (draft.id ?? '').trim();
  const reserved = new Set(RESERVED_PROVIDER_IDS);
  if (!id) {
    errors.id = 'id.required';
  } else if (!PROVIDER_ID_PATTERN.test(id) || reserved.has(id)) {
    errors.id = 'id.invalid';
  } else if ((options.existingIds ?? []).includes(id)) {
    errors.id = 'id.duplicate';
  }

  if (!(draft.label ?? '').trim()) {
    errors.label = 'label.required';
  }

  const baseUrl = (draft.baseUrl ?? '').trim();
  let url: URL | null;
  try {
    url = baseUrl ? new URL(baseUrl) : null;
  } catch {
    url = null;
  }
  if (!baseUrl) {
    errors.baseUrl = 'baseUrl.required';
  } else if (!url || url.protocol !== 'https:' || Boolean(url.username) || Boolean(url.password)) {
    errors.baseUrl = 'baseUrl.invalid';
  }

  const models = [...(draft.models ?? [])];
  if (!models.length) {
    errors.models = 'models.required';
  } else if (models.some((model) => !model.trim() || /\s/.test(model) || model.length > 200)) {
    errors.models = 'models.invalid';
  }

  const defaultModel = (draft.defaultModel ?? '').trim();
  if (defaultModel && !models.includes(defaultModel)) {
    errors.defaultModel = 'defaultModel.invalid';
  }

  const credential = (draft.credentialRef ?? '').trim();
  const apiKey = (draft.apiKey ?? '').trim();
  if (credential && apiKey) {
    errors.credential = 'credential.conflict';
  } else if (credential) {
    if (!normalizeCredentialReference(credential)) {
      errors.credential = 'credential.invalid';
    }
  } else if (!apiKey && options.requireCredential && !options.hasStoredCredential) {
    errors.credential = 'credential.required';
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
 * a success message. Every visual class comes from
 * {@link harnessProviderManagerTheme}.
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
 * The component implements {@link IDecafComponent}, carries `@Dynamic()` so the
 * engine registry can render it by tag, and follows the media service's dark
 * palette through {@link AngularEngineKeys.DARK_PALETTE_CLASS}.
 *
 * @class HarnessProviderManagerComponent
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-provider-manager',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  templateUrl: './harness-provider-manager.component.html',
  styleUrl: './harness-provider-manager.component.scss',
})
export class HarnessProviderManagerComponent implements IDecafComponent, OnInit {
  /** Theme slots of the provider management surface. */
  protected readonly theme: IHarnessProviderManagerTheme = harnessProviderManagerTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id; feeds every generated DOM id. */
  readonly uid = input(`harness-provider-manager-${nextManagerId++}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Unique title id for `aria-labelledby`. */
  readonly headingId = computed(() => `${this.uid()}-title`);
  /** Unique removal-confirmation title id. */
  readonly removalTitleId = computed(() => `${this.uid()}-removal`);
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  /** Persisted custom providers rendered as rows. */
  readonly records = input<readonly HarnessProviderView[]>([]);
  /** Current default provider/model, used to badge a row as default. */
  readonly defaultSelection = input<HarnessProviderDefault | null>(null);
  /** Secret-safe connection-test outcomes keyed by provider id. */
  readonly testResults = input<Readonly<Record<string, HarnessProviderConnectionTestResult>>>({});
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
  readonly formId = signal('');
  /** Raw label input value. */
  readonly formLabel = signal('');
  /** Raw base-URL input value. */
  readonly formBaseUrl = signal('');
  /** Raw comma-/newline-separated model text. */
  readonly formModels = signal('');
  /** Selected default model id. */
  readonly formDefaultModel = signal('');
  /** Enabled toggle state. */
  readonly formEnabled = signal(true);
  /** Raw credential-reference input value (never key material). */
  readonly formCredential = signal('');
  /** Raw provider API key input; sent once and cleared after a reset. */
  readonly formApiKey = signal('');
  /** Whether the form has been submitted, gating inline error display. */
  readonly submitted = signal(false);

  /** `true` when either the add or edit form is open. */
  readonly formOpen = computed(() => this.adding() || this.editingId() !== null);
  /** Current form mode: `"add"` or `"edit"`. */
  readonly formMode = computed<'add' | 'edit'>(() => (this.adding() ? 'add' : 'edit'));
  /** Model ids parsed from {@link formModels}. */
  readonly parsedModels = computed(() => parseProviderModels(this.formModels()));
  /** The record being edited, or `null`. */
  readonly editingRecord = computed(() => this.records().find((record) => record.id === this.editingId()) ?? null);
  /** Whether the provider being edited already has a stored credential. */
  readonly hasStoredCredential = computed(() => this.editingRecord()?.hasCredential ?? false);
  /** The draft assembled from the current form values. */
  readonly draft = computed<HarnessProviderDraft>(() => ({
    id: this.adding() ? this.formId().trim() || slugifyProviderId(this.formLabel()) : (this.editingId() ?? ''),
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
    })
  );
  /** Whether inline field errors are shown (after first submit). */
  readonly showErrors = computed(() => this.submitted());
  /** Whether the current {@link draft} has any validation error. */
  readonly hasErrors = computed(() => Object.keys(this.errors()).length > 0);

  /**
   * @description Reset the open form after the host publishes a success, and
   * follow the media service's dark palette.
   * @summary Watches {@link successMessage}; while the form is open and a
   * success message is present, the draft is cleared in an untracked update.
   * The second effect toggles {@link AngularEngineKeys.DARK_PALETTE_CLASS} on
   * the host from `NgxMediaService.isDarkModeSignal()` while
   * {@link enableDarkMode} is set, inside `untracked`.
   * @method
   */
  constructor() {
    effect(() => {
      if (this.successMessage() && this.formOpen()) {
        untracked(() => this.resetForm());
      }
    });
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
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
   * @description Whether a draft field currently carries a shown validation
   * error, driving the invalid control classes.
   * @param {keyof HarnessProviderValidationErrors} key - the draft field key.
   * @returns {boolean} `true` while the field error is visible.
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  invalid(key: keyof HarnessProviderValidationErrors): boolean {
    return Boolean(this.showErrors() && this.errors()[key]);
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
    if (preset.models?.length) this.formModels.set(preset.models.join(', '));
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
    this.formModels.set(record.models.join(', '));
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
        ...(draft.credentialRef ? { credentialRef: draft.credentialRef } : {}),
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
          ...(draft.credentialRef ? { credentialRef: draft.credentialRef } : {}),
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
    return `${this.uid()}-field-${key}`;
  }

  /**
   * @description Build a stable DOM id for a field hint.
   * @param {string} key - the field key.
   * @returns {string} the hint element id.
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  fieldHintId(key: string): string {
    return `${this.uid()}-hint-${key}`;
  }

  /**
   * @description Build a stable DOM id for a row's default-model select.
   * @param {string} providerId - the provider id.
   * @returns {string} the select element id.
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  defaultModelId(providerId: string): string {
    return `${this.uid()}-default-${providerId}`;
  }

  /**
   * @description Resolve the i18n error key for an id validation token.
   * @param {string} [error] - the `errors().id` token.
   * @returns {string} the corresponding `harness.ai.providers.*` message key.
   * @method
   * @memberOf HarnessProviderManagerComponent
   */
  idErrorKey(error: string | undefined): string {
    if (error === 'id.duplicate') return 'harness.ai.providers.duplicateId';
    if (error === 'id.invalid') return 'harness.ai.providers.invalidId';
    return 'harness.ai.providers.required';
  }

  /**
   * @description Clear every form signal and close the add/edit form.
   * @returns {void}
   * @method
   */
  private resetForm(): void {
    this.adding.set(false);
    this.editingId.set(null);
    this.formId.set('');
    this.formLabel.set('');
    this.formBaseUrl.set('');
    this.formModels.set('');
    this.formDefaultModel.set('');
    this.formEnabled.set(true);
    this.formCredential.set('');
    this.formApiKey.set('');
    this.submitted.set(false);
  }
}

export { HarnessProviderManagerComponent as HarnessProviderManager };
