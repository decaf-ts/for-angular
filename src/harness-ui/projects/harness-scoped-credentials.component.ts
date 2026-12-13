import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import { catchError, forkJoin, of } from "rxjs";
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import type {
  BindingScopeType,
  CredentialBindingView,
  EffectiveCredentialBinding,
} from "../api/types";
import {
  MAX_CREDENTIAL_KEY_LENGTH,
  MAX_PROVIDER_LENGTH,
  isValidCredentialKey,
  isValidProvider,
  isSecretReference,
} from "./scoping-validation";

type ScopedKind = "project" | "workspace";

interface CredentialRow {
  key: string;
  direct?: CredentialBindingView;
  inherited: { binding: CredentialBindingView; scopeType: BindingScopeType }[];
  effective: EffectiveCredentialBinding | null;
}

interface DraftState {
  key: string;
  secretRef: string;
  provider: string;
  description: string;
}

function emptyDraft(): DraftState {
  return { key: "", secretRef: "", provider: "", description: "" };
}

/**
 * @description Scoped credential bindings (`ngx-decaf-harness-scoped-credentials`).
 * @summary Lists, adds, overrides, and removes credential bindings at a project
 * or workspace scope through the P9-N scoping API, and shows each key's
 * effective runtime source (project override, inherited workspace, or inherited
 * organization). Secret values are never rendered — only the `secretRef`
 * reference token.
 * @class HarnessScopedCredentialsComponent
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-scoped-credentials",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  host: { class: "harness-credentials" },
  template: `
    <section
      class="harness-credentials"
      data-testid="credentials-section"
      [attr.data-scope-kind]="scopeKind()"
      [attr.aria-busy]="loading()"
    >
      <header class="harness-credentials__head">
        <div>
          <h3 class="harness-credentials__title">
            {{ "harness.credentials.title" | translate }}
          </h3>
          <p class="harness-credentials__subtitle">
            {{ "harness.credentials.subtitle" | translate }}
          </p>
        </div>
        <button
          type="button"
          class="harness-credentials__button"
          data-testid="credential-add"
          [disabled]="loading() || !scopeId()"
          (click)="startAdd()"
        >
          {{ "harness.credentials.add" | translate }}
        </button>
      </header>

      @if (error()) {
        <div class="harness-credentials__error" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-credentials__link" (click)="load()">
            {{ "harness.common.retry" | translate }}
          </button>
        </div>
      }

      @if (adding()) {
        <form class="harness-credentials__form" (submit)="save($event)">
          <label class="harness-credentials__field">
            <span>{{ "harness.credentials.field.key" | translate }}</span>
            <input
              type="text"
              class="harness-credentials__input"
              data-testid="credential-key-input"
              [value]="draft().key"
              [readOnly]="prefillKey() !== null"
              [attr.maxlength]="maxKeyLength"
              (input)="patchDraft('key', $event)"
            />
          </label>
          <label class="harness-credentials__field">
            <span>{{ "harness.credentials.field.secretRef" | translate }}</span>
            <input
              type="text"
              class="harness-credentials__input is-mono"
              data-testid="credential-secretref-input"
              [value]="draft().secretRef"
              placeholder="secretRef:OPENAI_API_KEY"
              (input)="patchDraft('secretRef', $event)"
            />
          </label>
          <label class="harness-credentials__field">
            <span>{{ "harness.credentials.field.provider" | translate }}</span>
            <input
              type="text"
              class="harness-credentials__input"
              data-testid="credential-provider-input"
              [value]="draft().provider"
              [attr.maxlength]="maxProviderLength"
              (input)="patchDraft('provider', $event)"
            />
          </label>
          <label class="harness-credentials__field">
            <span>{{ "harness.credentials.field.description" | translate }}</span>
            <input
              type="text"
              class="harness-credentials__input"
              data-testid="credential-description-input"
              [value]="draft().description"
              maxlength="240"
              (input)="patchDraft('description', $event)"
            />
          </label>
          @if (formError()) {
            <p class="harness-credentials__error" role="alert" data-testid="credential-form-error">
              {{ formError() | translate }}
            </p>
          }
          <div class="harness-credentials__form-actions">
            <button
              type="submit"
              class="harness-credentials__button"
              data-testid="credential-save"
              [disabled]="saving()"
            >
              {{ "harness.common.save" | translate }}
            </button>
            <button
              type="button"
              class="harness-credentials__link"
              data-testid="credential-cancel"
              [disabled]="saving()"
              (click)="cancelAdd()"
            >
              {{ "harness.common.cancel" | translate }}
            </button>
          </div>
        </form>
      }

      @if (loading()) {
        <p class="harness-credentials__state" role="status">
          {{ "harness.credentials.loading" | translate }}
        </p>
      } @else if (!rows().length) {
        <p class="harness-credentials__state" role="status" data-testid="credentials-empty">
          {{ "harness.credentials.empty" | translate }}
        </p>
      } @else {
        <ul class="harness-credentials__list" role="list">
          @for (row of rows(); track row.key) {
            <li class="harness-credentials__row" [attr.data-testid]="'credential-row-' + row.key">
              <div class="harness-credentials__row-main">
                <span class="harness-credentials__key">{{ row.key }}</span>
                @if (row.direct?.provider || row.effective?.binding.provider) {
                  <span class="harness-credentials__provider">
                    {{ row.direct?.provider || row.effective?.binding.provider }}
                  </span>
                }
                <span
                  class="harness-credentials__source"
                  [attr.data-source]="sourceOf(row)"
                  [attr.data-testid]="'credential-effective-' + row.key"
                >
                  {{ sourceLabelKey(row) | translate }}
                </span>
              </div>

              <div class="harness-credentials__row-meta">
                <span class="harness-credentials__label">
                  {{ "harness.credentials.runtimeRef" | translate }}
                </span>
                <span class="is-mono" [attr.data-testid]="'credential-runtime-' + row.key">
                  {{ row.effective?.binding.secretRef || ("harness.credentials.unresolved" | translate) }}
                </span>
              </div>

              @if (row.inherited.length) {
                <ul class="harness-credentials__inherited" role="list">
                  @for (inherited of row.inherited; track inherited.binding.id) {
                    <li>
                      <span class="harness-credentials__label">
                        {{ "harness.credentials.level." + inherited.scopeType | translate }}:
                      </span>
                      <span class="is-mono">{{ inherited.binding.secretRef }}</span>
                    </li>
                  }
                </ul>
              }

              <div class="harness-credentials__row-actions">
                @if (row.direct) {
                  @if (pendingRemoveKey() === row.key) {
                    <div
                      class="harness-credentials__confirm"
                      role="alert"
                      aria-live="polite"
                      [attr.data-testid]="'credential-remove-confirm-' + row.key"
                    >
                      <p class="harness-credentials__confirm-text">
                        {{
                          "harness.credentials.removeConfirm"
                            | translate: { key: row.key }
                        }}
                      </p>
                      <div class="harness-credentials__form-actions">
                        <button
                          type="button"
                          class="harness-credentials__link"
                          [attr.data-testid]="'credential-remove-confirm-button-' + row.key"
                          [disabled]="saving()"
                          (click)="confirmRemove(row)"
                        >
                          {{ "harness.common.confirm" | translate }}
                        </button>
                        <button
                          type="button"
                          class="harness-credentials__link"
                          [attr.data-testid]="'credential-remove-cancel-' + row.key"
                          [disabled]="saving()"
                          (click)="cancelRemove()"
                        >
                          {{ "harness.common.cancel" | translate }}
                        </button>
                      </div>
                    </div>
                  } @else {
                    <button
                      type="button"
                      class="harness-credentials__link"
                      [attr.data-testid]="'credential-remove-' + row.key"
                      [disabled]="saving()"
                      (click)="requestRemove(row)"
                    >
                      {{ "harness.credentials.removeOverride" | translate }}
                    </button>
                  }
                } @else if (row.effective) {
                  <button
                    type="button"
                    class="harness-credentials__link"
                    [attr.data-testid]="'credential-override-' + row.key"
                    (click)="startOverride(row)"
                  >
                    {{ "harness.credentials.overrideHere" | translate }}
                  </button>
                } @else {
                  <button
                    type="button"
                    class="harness-credentials__link"
                    [attr.data-testid]="'credential-bind-' + row.key"
                    (click)="startOverride(row)"
                  >
                    {{ "harness.credentials.bindHere" | translate }}
                  </button>
                }
              </div>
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
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-credentials {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
      }
      .harness-credentials__head {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-credentials__title {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 600;
      }
      .harness-credentials__subtitle {
        margin: 0.1rem 0 0;
        font-size: 0.78rem;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-credentials__button {
        min-height: 34px;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-brand-primary, Highlight);
        color: var(--dcf-alias-text-inverse, #ffffff);
        font: inherit;
        cursor: pointer;
      }
      .harness-credentials__button:disabled,
      .harness-credentials__link:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-credentials__button:focus-visible,
      .harness-credentials__link:focus-visible,
      .harness-credentials__input:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-credentials__link {
        min-height: 30px;
        padding: 0 var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-sm, 0.5rem);
        background: transparent;
        color: var(--dcf-alias-brand-primary, Highlight);
        font: inherit;
        font-size: 0.8rem;
        cursor: pointer;
      }
      .harness-credentials__form {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-credentials__form .harness-credentials__form-actions,
      .harness-credentials__form .harness-credentials__error {
        grid-column: 1 / -1;
      }
      .harness-credentials__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.8rem;
      }
      .harness-credentials__input {
        min-height: 34px;
        padding: 0.35rem 0.5rem;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 20%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-credentials__form-actions {
        display: flex;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-credentials__state {
        margin: 0;
        font-size: 0.85rem;
        opacity: 0.85;
      }
      .harness-credentials__error {
        margin: 0;
        color: var(--dcf-alias-state-danger-strong, color-mix(in srgb, ActiveText 55%, CanvasText));
        font-size: 0.82rem;
      }
      .harness-credentials__list {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-credentials__row {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
      }
      .harness-credentials__row-main {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-credentials__key {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-weight: 600;
        font-size: 0.85rem;
      }
      .harness-credentials__provider {
        font-size: 0.75rem;
        opacity: 0.8;
      }
      .harness-credentials__source {
        margin-inline-start: auto;
        display: inline-flex;
        align-items: center;
        padding: 0.05rem 0.5rem;
        border-radius: 999px;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        font-size: 0.72rem;
        font-weight: 600;
      }
      .harness-credentials__source[data-source="project"] {
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 14%, transparent));
        color: var(--dcf-alias-brand-strong, Highlight);
      }
      .harness-credentials__source[data-source="workspace"] {
        background: var(--dcf-alias-state-success-soft, transparent);
        color: var(--dcf-alias-state-success-strong, LinkText);
      }
      .harness-credentials__source[data-source="organization"] {
        background: var(--dcf-alias-surface-layer-2, Canvas);
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-credentials__source[data-source="unresolved"] {
        background: var(--dcf-alias-state-warning-soft, transparent);
        color: var(--dcf-alias-state-warning-strong, Mark);
      }
      .harness-credentials__row-meta,
      .harness-credentials__inherited li {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        font-size: 0.78rem;
      }
      .harness-credentials__inherited {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-credentials__label {
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-credentials__row-actions {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-credentials__confirm {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-state-warning, Mark);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-state-warning-soft, transparent);
      }
      .harness-credentials__confirm-text {
        margin: 0;
        font-size: 0.82rem;
      }
      .is-mono {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      @media (max-width: 480px) {
        .harness-credentials__form {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
})
export class HarnessScopedCredentialsComponent {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly scopeKind = input<ScopedKind>("project");
  readonly scopeId = input<string | null>(null);
  /** Workspace assigned to the project, consulted for inherited bindings. */
  readonly workspaceId = input<string | null>(null);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly formError = signal<string | null>(null);
  /** Whether the add/override form is open. */
  readonly adding = signal(false);
  /** Credential key being overridden, prefilled into the form. */
  readonly prefillKey = signal<string | null>(null);
  /** Key whose direct binding delete is awaiting inline confirmation. */
  readonly pendingRemoveKey = signal<string | null>(null);
  readonly draft = signal<DraftState>(emptyDraft());
  readonly rows = signal<CredentialRow[]>([]);
  readonly maxKeyLength = MAX_CREDENTIAL_KEY_LENGTH;
  readonly maxProviderLength = MAX_PROVIDER_LENGTH;

  constructor() {
    effect(() => {
      const scopeId = this.scopeId();
      this.scopeKind();
      this.workspaceId();
      if (!scopeId) {
        this.rows.set([]);
        return;
      }
      this.load();
    });
  }

  /**
   * @description Load direct, inherited, and effective bindings for the scope.
   * @summary Direct bindings come from the current scope; inherited bindings
   * come from the project's workspace (project scope only) and the
   * organization. The effective source of each key is resolved per key.
   * @returns {void}
   */
  load(): void {
    const scopeId = this.scopeId();
    if (!scopeId) {
      this.rows.set([]);
      return;
    }
    const kind = this.scopeKind();
    const directScope =
      kind === "project" ? { projectId: scopeId } : { workspaceId: scopeId };
    const effectiveScope = directScope;
    this.pendingRemoveKey.set(null);
    this.loading.set(true);
    this.error.set(null);
    const ancestors$ = forkJoin({
      workspace:
        kind === "project" && this.workspaceId()
          ? this.api.credentials({ workspaceId: this.workspaceId() as string }).pipe(
              catchError(() => of([] as CredentialBindingView[]))
            )
          : of([] as CredentialBindingView[]),
      organization: this.api
        .credentials({})
        .pipe(catchError(() => of([] as CredentialBindingView[]))),
    });

    forkJoin({
      direct: this.api.credentials(directScope),
      ancestors: ancestors$,
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ direct, ancestors }) => {
          const directByKey = new Map(direct.map((binding) => [binding.key, binding]));
          const inheritedByKey = new Map<string, CredentialRow["inherited"]>();
          const addInherited = (
            list: CredentialBindingView[],
            scopeType: BindingScopeType
          ) => {
            for (const binding of list) {
              const entry = inheritedByKey.get(binding.key) ?? [];
              entry.push({ binding, scopeType });
              inheritedByKey.set(binding.key, entry);
            }
          };
          addInherited(ancestors.workspace, "workspace");
          addInherited(ancestors.organization, "organization");
          const keys = new Set<string>([
            ...directByKey.keys(),
            ...inheritedByKey.keys(),
          ]);
          if (!keys.size) {
            this.rows.set([]);
            this.loading.set(false);
            return;
          }
          const effectiveChecks = Array.from(keys).map((key) =>
            this.api.effectiveCredential(effectiveScope, key).pipe(
              catchError(() => of(null as EffectiveCredentialBinding | null))
            )
          );
          forkJoin(effectiveChecks)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: (effectiveList) => {
                const effectiveByKey = new Map<string, EffectiveCredentialBinding | null>();
                Array.from(keys).forEach((key, index) => {
                  effectiveByKey.set(key, effectiveList[index] ?? null);
                });
                this.rows.set(
                  Array.from(keys)
                    .sort((left, right) => left.localeCompare(right))
                    .map((key) => ({
                      key,
                      direct: directByKey.get(key),
                      inherited: inheritedByKey.get(key) ?? [],
                      effective: effectiveByKey.get(key) ?? null,
                    }))
                );
                this.loading.set(false);
              },
              error: (failure: unknown) => {
                this.error.set(harnessErrorMessage(failure));
                this.loading.set(false);
              },
            });
        },
        error: (failure: unknown) => {
          this.error.set(harnessErrorMessage(failure));
          this.loading.set(false);
        },
      });
  }

  /**
   * @description Workspace id used for inherited project lookups.
   * @summary Reserved for callers that resolve the workspace from the project;
   * currently returns null so inherited lookups rely on the `workspaceId` input.
   * @returns {string | null} the inherited workspace id, or null.
   */
  private workspaceIdOfProject(): string | null {
    return this.scopeKind() === "project" ? null : null;
  }

  /**
   * @description Open the add form with an empty draft.
   * @returns {void}
   */
  startAdd(): void {
    this.prefillKey.set(null);
    this.draft.set(emptyDraft());
    this.formError.set(null);
    this.adding.set(true);
  }

  /**
   * @description Open the form prefilled to override an existing key.
   * @param {CredentialRow} row - the row whose effective binding is copied.
   * @returns {void}
   */
  startOverride(row: CredentialRow): void {
    this.prefillKey.set(row.key);
    this.draft.set({
      key: row.key,
      secretRef: row.effective?.binding.secretRef ?? "",
      provider: row.effective?.binding.provider ?? "",
      description: "",
    });
    this.formError.set(null);
    this.adding.set(true);
  }

  /**
   * @description Close the add/override form and clear its state.
   * @returns {void}
   */
  cancelAdd(): void {
    this.adding.set(false);
    this.prefillKey.set(null);
    this.formError.set(null);
  }

  /**
   * @description Patch one field of the draft from an input event.
   * @param {string} field - the draft field name to update.
   * @param {Event} event - the input/change event carrying the new value.
   * @returns {void}
   */
  patchDraft(field: keyof DraftState, event: Event): void {
    const value = (event.target as HTMLInputElement | null)?.value ?? "";
    this.draft.update((current) => ({ ...current, [field]: value }));
  }

  /**
   * @description Validate the draft and create the credential binding.
   * @summary Requires a key and a `secretRef`-style reference; on success it
   * closes the form and reloads the scope. Validation and API failures surface
   * as the form error.
   * @param {Event} event - the submit event.
   * @returns {void}
   */
  save(event: Event): void {
    event.preventDefault();
    if (this.saving()) return;
    const scopeId = this.scopeId();
    if (!scopeId) return;
    const draft = this.draft();
    const key = draft.key.trim();
    const secretRef = draft.secretRef.trim();
    const provider = draft.provider.trim();
    if (!key) {
      this.formError.set("harness.credentials.validation.key");
      return;
    }
    if (!isValidCredentialKey(key)) {
      this.formError.set("harness.credentials.validation.keyFormat");
      return;
    }
    if (!isSecretReference(secretRef)) {
      this.formError.set("harness.credentials.validation.secretRef");
      return;
    }
    if (provider && !isValidProvider(provider)) {
      this.formError.set("harness.credentials.validation.provider");
      return;
    }
    const scope =
      this.scopeKind() === "project"
        ? { projectId: scopeId }
        : { workspaceId: scopeId };
    this.saving.set(true);
    this.formError.set(null);
    this.api
      .createCredential(scope, {
        key,
        secretRef,
        provider: provider || undefined,
        description: draft.description.trim() || undefined,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.cancelAdd();
          this.load();
        },
        error: (failure: unknown) => {
          this.saving.set(false);
          this.formError.set(harnessErrorMessage(failure));
        },
      });
  }

  requestRemove(row: CredentialRow): void {
    if (!row.direct || this.saving()) return;
    this.pendingRemoveKey.set(row.key);
  }

  confirmRemove(row: CredentialRow): void {
    this.pendingRemoveKey.set(null);
    this.remove(row);
  }

  cancelRemove(): void {
    this.pendingRemoveKey.set(null);
  }

  /**
   * @description Delete a direct binding owned by this scope.
   * @param {CredentialRow} row - the row whose direct binding is removed.
   * @returns {void}
   */
  remove(row: CredentialRow): void {
    if (!row.direct || this.saving()) return;
    this.saving.set(true);
    this.error.set(null);
    this.api
      .deleteCredential(row.direct.id, row.direct.organizationId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.load();
        },
        error: (failure: unknown) => {
          this.saving.set(false);
          this.error.set(harnessErrorMessage(failure));
        },
      });
  }

  /**
   * @description Effective scope type a credential comes from for a row.
   * @param {CredentialRow} row - the row to resolve.
   * @returns {string} the direct or effective scope, falling back to `unresolved`.
   */
  sourceOf(row: CredentialRow): string {
    if (row.direct) return this.scopeKind() === "workspace" ? "workspace" : "project";
    return row.effective?.effectiveScope ?? "unresolved";
  }

  /**
   * @description Translation key describing the source of a credential row.
   * @param {CredentialRow} row - the row to resolve.
   * @returns {string} the i18n key for the row's source label.
   */
  sourceLabelKey(row: CredentialRow): string {
    if (row.direct) {
      return this.scopeKind() === "workspace"
        ? "harness.credentials.source.workspaceOverride"
        : "harness.credentials.source.projectOverride";
    }
    const source = row.effective?.effectiveScope ?? "unresolved";
    if (source === "workspace") return "harness.credentials.source.inheritedWorkspace";
    if (source === "organization") return "harness.credentials.source.inheritedOrganization";
    if (source === "project") return "harness.credentials.source.projectOverride";
    return "harness.credentials.source.unresolved";
  }
}
