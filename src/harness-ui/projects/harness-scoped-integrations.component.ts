import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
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
  EffectiveIntegrationBinding,
  IntegrationBindingView,
} from "../api/types";
import {
  MAX_PROVIDER_LENGTH,
  isValidProvider,
} from "./scoping-validation";

type ScopedKind = "project" | "workspace";

interface IntegrationRow {
  provider: string;
  direct?: IntegrationBindingView;
  inherited: { binding: IntegrationBindingView; scopeType: BindingScopeType }[];
  effective: EffectiveIntegrationBinding | null;
}

interface CredentialOption {
  binding: CredentialBindingView;
  scopeType: BindingScopeType;
}

interface IntegrationDraft {
  provider: string;
  credentialBindingId: string;
  description: string;
  enabled: boolean;
}

/** Common provider identifiers offered as `datalist` hints; a custom id is allowed. */
const PROVIDER_HINTS = [
  "jira",
  "github",
  "gitlab",
  "linear",
  "zendesk",
  "slack",
  "openai",
  "anthropic",
] as const;

function emptyDraft(): IntegrationDraft {
  return { provider: "", credentialBindingId: "", description: "", enabled: true };
}

/**
 * @description Scoped integration bindings (`ngx-decaf-harness-scoped-integrations`).
 * @summary Lists, adds, overrides, and removes integration bindings at a
 * project or workspace scope through the P9-N scoping API. Each row shows the
 * effective resolution source (project override, inherited workspace, or
 * inherited organization) and the credential binding used at runtime. The
 * provider list is a `datalist` hint, so a disabling plugin never renders a
 * placeholder row; only real backend bindings appear.
 * @class HarnessScopedIntegrationsComponent
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-scoped-integrations",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  host: { class: "harness-int-bindings" },
  template: `
    <section
      class="harness-int-bindings"
      data-testid="integrations-bindings-section"
      [attr.data-scope-kind]="scopeKind()"
      [attr.aria-busy]="loading()"
    >
      <header class="harness-int-bindings__head">
        <div>
          <h3 class="harness-int-bindings__title">
            {{ "harness.intBindings.title" | translate }}
          </h3>
          <p class="harness-int-bindings__subtitle">
            {{ "harness.intBindings.subtitle" | translate }}
          </p>
        </div>
        <button
          type="button"
          class="harness-int-bindings__button"
          data-testid="integration-binding-add"
          [disabled]="loading() || !scopeId()"
          (click)="startAdd()"
        >
          {{ "harness.intBindings.add" | translate }}
        </button>
      </header>

      @if (error()) {
        <div class="harness-int-bindings__error" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-int-bindings__link" (click)="load()">
            {{ "harness.common.retry" | translate }}
          </button>
        </div>
      }

      @if (adding()) {
        <form class="harness-int-bindings__form" (submit)="save($event)">
          <label class="harness-int-bindings__field">
            <span>{{ "harness.intBindings.field.provider" | translate }}</span>
            <input
              type="text"
              class="harness-int-bindings__input is-mono"
              data-testid="integration-binding-provider"
              [attr.list]="providerListId()"
              [value]="draft().provider"
              [attr.maxlength]="maxProviderLength"
              (input)="patchDraft('provider', $event)"
            />
            <datalist [id]="providerListId()">
              @for (provider of providerHints; track provider) {
                <option [value]="provider"></option>
              }
            </datalist>
          </label>
          <label class="harness-int-bindings__field">
            <span>{{ "harness.intBindings.field.credential" | translate }}</span>
            <select
              class="harness-int-bindings__input"
              data-testid="integration-binding-credential"
              [value]="draft().credentialBindingId"
              (change)="patchDraft('credentialBindingId', $event)"
            >
              <option
                value=""
                [selected]="draft().credentialBindingId === ''"
              >
                {{ "harness.intBindings.noCredential" | translate }}
              </option>
              @for (option of credentialOptions(); track option.binding.id) {
                <option
                  [value]="option.binding.id"
                  [selected]="option.binding.id === draft().credentialBindingId"
                >
                  {{ option.binding.key }} — {{ "harness.credentials.level." + option.scopeType | translate }}
                </option>
              }
            </select>
          </label>
          <label class="harness-int-bindings__field">
            <span>{{ "harness.intBindings.field.description" | translate }}</span>
            <input
              type="text"
              class="harness-int-bindings__input"
              data-testid="integration-binding-description"
              [value]="draft().description"
              maxlength="240"
              (input)="patchDraft('description', $event)"
            />
          </label>
          <label class="harness-int-bindings__toggle">
            <input
              type="checkbox"
              data-testid="integration-binding-enabled"
              [checked]="draft().enabled"
              (change)="patchEnabled($event)"
            />
            <span>{{ "harness.intBindings.field.enabled" | translate }}</span>
          </label>
          @if (formError()) {
            <p class="harness-int-bindings__error" role="alert" data-testid="integration-binding-error">
              {{ formError() | translate }}
            </p>
          }
          <div class="harness-int-bindings__form-actions">
            <button
              type="submit"
              class="harness-int-bindings__button"
              data-testid="integration-binding-save"
              [disabled]="saving()"
            >
              {{ "harness.common.save" | translate }}
            </button>
            <button
              type="button"
              class="harness-int-bindings__link"
              data-testid="integration-binding-cancel"
              [disabled]="saving()"
              (click)="cancelAdd()"
            >
              {{ "harness.common.cancel" | translate }}
            </button>
          </div>
        </form>
      }

      @if (loading()) {
        <p class="harness-int-bindings__state" role="status">
          {{ "harness.intBindings.loading" | translate }}
        </p>
      } @else if (!rows().length) {
        <p class="harness-int-bindings__state" role="status" data-testid="integrations-bindings-empty">
          {{ "harness.intBindings.empty" | translate }}
        </p>
      } @else {
        <ul class="harness-int-bindings__list" role="list">
          @for (row of rows(); track row.provider) {
            <li class="harness-int-bindings__row" [attr.data-testid]="'integration-binding-row-' + row.provider">
              <div class="harness-int-bindings__row-main">
                <span class="harness-int-bindings__provider">{{ row.provider }}</span>
                @if (row.direct?.description) {
                  <span class="harness-int-bindings__desc">{{ row.direct?.description }}</span>
                }
                <span
                  class="harness-int-bindings__source"
                  [attr.data-source]="sourceOf(row)"
                  [attr.data-testid]="'integration-binding-effective-' + row.provider"
                >
                  {{ sourceLabelKey(row) | translate }}
                </span>
              </div>

              <div class="harness-int-bindings__row-meta">
                <span class="harness-int-bindings__label">
                  {{ "harness.intBindings.credentialUsed" | translate }}
                </span>
                <span class="is-mono" [attr.data-testid]="'integration-binding-credential-' + row.provider">
                  @if (credentialLabel(row)) {
                    {{ credentialLabel(row) }}
                  } @else {
                    {{ "harness.intBindings.noCredential" | translate }}
                  }
                </span>
              </div>

              @if (row.inherited.length) {
                <ul class="harness-int-bindings__inherited" role="list">
                  @for (inherited of row.inherited; track inherited.binding.id) {
                    <li>
                      <span class="harness-int-bindings__label">
                        {{ "harness.credentials.level." + inherited.scopeType | translate }}:
                      </span>
                      <span class="is-mono">{{ inherited.binding.provider }}</span>
                    </li>
                  }
                </ul>
              }

              <div class="harness-int-bindings__row-actions">
                @if (row.direct) {
                  @if (pendingRemoveProvider() === row.provider) {
                    <div
                      class="harness-int-bindings__confirm"
                      role="alert"
                      aria-live="polite"
                      [attr.data-testid]="'integration-binding-remove-confirm-' + row.provider"
                    >
                      <p class="harness-int-bindings__confirm-text">
                        {{
                          "harness.intBindings.removeConfirm"
                            | translate: { provider: row.provider }
                        }}
                      </p>
                      <div class="harness-int-bindings__form-actions">
                        <button
                          type="button"
                          class="harness-int-bindings__link"
                          [attr.data-testid]="'integration-binding-remove-confirm-button-' + row.provider"
                          [disabled]="saving()"
                          (click)="confirmRemove(row)"
                        >
                          {{ "harness.common.confirm" | translate }}
                        </button>
                        <button
                          type="button"
                          class="harness-int-bindings__link"
                          [attr.data-testid]="'integration-binding-remove-cancel-' + row.provider"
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
                      class="harness-int-bindings__link"
                      [attr.data-testid]="'integration-binding-remove-' + row.provider"
                      [disabled]="saving()"
                      (click)="requestRemove(row)"
                    >
                      {{ "harness.intBindings.removeOverride" | translate }}
                    </button>
                  }
                } @else if (row.effective) {
                  <button
                    type="button"
                    class="harness-int-bindings__link"
                    [attr.data-testid]="'integration-binding-override-' + row.provider"
                    (click)="startOverride(row)"
                  >
                    {{ "harness.intBindings.overrideHere" | translate }}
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
      .harness-int-bindings {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
      }
      .harness-int-bindings__head {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-int-bindings__title {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 600;
      }
      .harness-int-bindings__subtitle {
        margin: 0.1rem 0 0;
        font-size: 0.78rem;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-int-bindings__button {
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
      .harness-int-bindings__button:disabled,
      .harness-int-bindings__link:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-int-bindings__button:focus-visible,
      .harness-int-bindings__link:focus-visible,
      .harness-int-bindings__input:focus-visible,
      .harness-int-bindings__toggle input:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-int-bindings__link {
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
      .harness-int-bindings__form {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-int-bindings__form .harness-int-bindings__form-actions,
      .harness-int-bindings__form .harness-int-bindings__error,
      .harness-int-bindings__toggle {
        grid-column: 1 / -1;
      }
      .harness-int-bindings__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.8rem;
      }
      .harness-int-bindings__input {
        min-height: 34px;
        padding: 0.35rem 0.5rem;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 20%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-int-bindings__toggle {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.8rem;
      }
      .harness-int-bindings__form-actions {
        display: flex;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-int-bindings__state {
        margin: 0;
        font-size: 0.85rem;
        opacity: 0.85;
      }
      .harness-int-bindings__error {
        margin: 0;
        color: var(--dcf-alias-state-danger-strong, color-mix(in srgb, ActiveText 55%, CanvasText));
        font-size: 0.82rem;
      }
      .harness-int-bindings__list {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-int-bindings__row {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
      }
      .harness-int-bindings__row-main {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-int-bindings__provider {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-weight: 600;
        font-size: 0.85rem;
      }
      .harness-int-bindings__desc {
        font-size: 0.78rem;
        opacity: 0.8;
      }
      .harness-int-bindings__source {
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
      .harness-int-bindings__source[data-source="project"] {
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 14%, transparent));
        color: var(--dcf-alias-brand-strong, Highlight);
      }
      .harness-int-bindings__source[data-source="workspace"] {
        background: var(--dcf-alias-state-success-soft, transparent);
        color: var(--dcf-alias-state-success-strong, LinkText);
      }
      .harness-int-bindings__source[data-source="organization"] {
        background: var(--dcf-alias-surface-layer-2, Canvas);
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-int-bindings__source[data-source="unresolved"] {
        background: var(--dcf-alias-state-warning-soft, transparent);
        color: var(--dcf-alias-state-warning-strong, Mark);
      }
      .harness-int-bindings__row-meta,
      .harness-int-bindings__inherited li {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        font-size: 0.78rem;
      }
      .harness-int-bindings__inherited {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-int-bindings__label {
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-int-bindings__row-actions {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-int-bindings__confirm {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-state-warning, Mark);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-state-warning-soft, transparent);
      }
      .harness-int-bindings__confirm-text {
        margin: 0;
        font-size: 0.82rem;
      }
      .is-mono {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      @media (max-width: 480px) {
        .harness-int-bindings__form {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
})
/**
 * @description Scoped integration bindings (`ngx-decaf-harness-scoped-integrations`).
 * @summary Lists, adds, overrides, and removes provider integration bindings at
 * a project or workspace scope through the P9-N scoping API, and shows each
 * provider's effective runtime source (project override, inherited workspace,
 * or inherited organization) along with the credential reference it uses.
 * Credential values are never rendered — only the binding key/reference.
 * @class HarnessScopedIntegrationsComponent
 * @category Harness UI
 */
export class HarnessScopedIntegrationsComponent {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly providerHints = PROVIDER_HINTS;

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
  /** Provider whose direct binding delete is awaiting inline confirmation. */
  readonly pendingRemoveProvider = signal<string | null>(null);
  readonly draft = signal<IntegrationDraft>(emptyDraft());
  readonly rows = signal<IntegrationRow[]>([]);
  readonly credentialOptions = signal<CredentialOption[]>([]);
  readonly maxProviderLength = MAX_PROVIDER_LENGTH;
  /** Stable id for the provider `<datalist>` keyed by the current scope. */
  readonly providerListId = computed(
    () => `harness-integration-provider-hints-${this.scopeKind()}-${this.scopeId() ?? "none"}`
  );

  constructor() {
    effect(() => {
      const scopeId = this.scopeId();
      this.scopeKind();
      this.workspaceId();
      if (!scopeId) {
        this.rows.set([]);
        this.credentialOptions.set([]);
        return;
      }
      this.load();
    });
  }

  /**
   * @description Load direct, inherited, and effective integrations for the
   * scope, plus the credential bindings the form can reference.
   * @summary Direct bindings come from the current scope; inherited bindings
   * come from the project's workspace (project scope only) and the
   * organization. The effective binding is resolved per provider.
   * @returns {void}
   */
  load(): void {
    const scopeId = this.scopeId();
    if (!scopeId) {
      this.rows.set([]);
      this.credentialOptions.set([]);
      return;
    }
    const kind = this.scopeKind();
    const directScope =
      kind === "project" ? { projectId: scopeId } : { workspaceId: scopeId };
    this.pendingRemoveProvider.set(null);
    this.loading.set(true);
    this.error.set(null);
    const workspaceId = kind === "project" ? this.workspaceId() : null;

    forkJoin({
      direct: this.api.integrations(directScope),
      workspaceIntegrations: workspaceId
        ? this.api
            .integrations({ workspaceId })
            .pipe(catchError(() => of([] as IntegrationBindingView[])))
        : of([] as IntegrationBindingView[]),
      organizationIntegrations: this.api
        .integrations({})
        .pipe(catchError(() => of([] as IntegrationBindingView[]))),
      directCredentials: this.api
        .credentials(directScope)
        .pipe(catchError(() => of([] as CredentialBindingView[]))),
      workspaceCredentials: workspaceId
        ? this.api
            .credentials({ workspaceId })
            .pipe(catchError(() => of([] as CredentialBindingView[])))
        : of([] as CredentialBindingView[]),
      organizationCredentials: this.api
        .credentials({})
        .pipe(catchError(() => of([] as CredentialBindingView[]))),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          const directByProvider = new Map(
            data.direct.map((binding) => [binding.provider, binding])
          );
          const inheritedByProvider = new Map<string, IntegrationRow["inherited"]>();
          const addInherited = (
            list: IntegrationBindingView[],
            scopeType: BindingScopeType
          ) => {
            for (const binding of list) {
              const entry = inheritedByProvider.get(binding.provider) ?? [];
              entry.push({ binding, scopeType });
              inheritedByProvider.set(binding.provider, entry);
            }
          };
          addInherited(data.workspaceIntegrations, "workspace");
          addInherited(data.organizationIntegrations, "organization");
          const providers = new Set<string>([
            ...directByProvider.keys(),
            ...inheritedByProvider.keys(),
          ]);
          if (!providers.size) {
            this.rows.set([]);
            this.loading.set(false);
          } else {
            const effectiveChecks = Array.from(providers).map((provider) =>
              this.api.effectiveIntegration(directScope, provider).pipe(
                catchError(() => of(null as EffectiveIntegrationBinding | null))
              )
            );
            forkJoin(effectiveChecks)
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe({
                next: (effectiveList) => {
                  const effectiveByProvider = new Map<
                    string,
                    EffectiveIntegrationBinding | null
                  >();
                  Array.from(providers).forEach((provider, index) => {
                    effectiveByProvider.set(provider, effectiveList[index] ?? null);
                  });
                  this.rows.set(
                    Array.from(providers)
                      .sort((left, right) => left.localeCompare(right))
                      .map((provider) => ({
                        provider,
                        direct: directByProvider.get(provider),
                        inherited: inheritedByProvider.get(provider) ?? [],
                        effective: effectiveByProvider.get(provider) ?? null,
                      }))
                  );
                  this.loading.set(false);
                },
                error: (failure: unknown) => {
                  this.error.set(harnessErrorMessage(failure));
                  this.loading.set(false);
                },
              });
          }

          const options: CredentialOption[] = [];
          const seen = new Set<string>();
          const push = (list: CredentialBindingView[], scopeType: BindingScopeType) => {
            for (const binding of list) {
              if (seen.has(binding.id)) continue;
              seen.add(binding.id);
              options.push({ binding, scopeType });
            }
          };
          push(data.directCredentials, kind === "project" ? "project" : "workspace");
          if (workspaceId) push(data.workspaceCredentials, "workspace");
          push(data.organizationCredentials, "organization");
          this.credentialOptions.set(options);
        },
        error: (failure: unknown) => {
          this.error.set(harnessErrorMessage(failure));
          this.loading.set(false);
        },
      });
  }

  /**
   * @description Open the add form with an empty draft.
   * @returns {void}
   */
  startAdd(): void {
    this.draft.set(emptyDraft());
    this.formError.set(null);
    this.adding.set(true);
  }

  /**
   * @description Open the form prefilled to override an existing provider.
   * @param {IntegrationRow} row - the row whose effective binding is copied.
   * @returns {void}
   */
  startOverride(row: IntegrationRow): void {
    this.draft.set({
      provider: row.provider,
      credentialBindingId: row.effective?.credential?.id ?? "",
      description: row.effective?.binding.description ?? "",
      enabled: true,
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
    this.formError.set(null);
  }

  /**
   * @description Patch one field of the draft from an input event.
   * @param {string} field - the draft field name to update.
   * @param {Event} event - the input/change event carrying the new value.
   * @returns {void}
   */
  patchDraft(field: keyof IntegrationDraft, event: Event): void {
    const target = event.target as HTMLInputElement | HTMLSelectElement | null;
    this.draft.update((current) => ({ ...current, [field]: target?.value ?? "" }));
  }

  /**
   * @description Patch the draft's enabled flag from a checkbox event.
   * @param {Event} event - the change event carrying the checked state.
   * @returns {void}
   */
  patchEnabled(event: Event): void {
    const checked = Boolean((event.target as HTMLInputElement | null)?.checked);
    this.draft.update((current) => ({ ...current, enabled: checked }));
  }

  /**
   * @description Validate the draft and create the integration binding.
   * @summary Requires a provider; on success it closes the form and reloads the
   * scope. Validation and API failures surface as the form error.
   * @param {Event} event - the submit event.
   * @returns {void}
   */
  save(event: Event): void {
    event.preventDefault();
    if (this.saving()) return;
    const scopeId = this.scopeId();
    if (!scopeId) return;
    const draft = this.draft();
    const provider = draft.provider.trim().toLowerCase();
    if (!provider) {
      this.formError.set("harness.intBindings.validation.provider");
      return;
    }
    if (!isValidProvider(provider)) {
      this.formError.set("harness.intBindings.validation.providerFormat");
      return;
    }
    const scope =
      this.scopeKind() === "project"
        ? { projectId: scopeId }
        : { workspaceId: scopeId };
    this.saving.set(true);
    this.formError.set(null);
    this.api
      .createIntegration(scope, {
        provider,
        credentialBindingId: draft.credentialBindingId || undefined,
        description: draft.description.trim() || undefined,
        enabled: draft.enabled,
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

  requestRemove(row: IntegrationRow): void {
    if (!row.direct || this.saving()) return;
    this.pendingRemoveProvider.set(row.provider);
  }

  confirmRemove(row: IntegrationRow): void {
    this.pendingRemoveProvider.set(null);
    this.remove(row);
  }

  cancelRemove(): void {
    this.pendingRemoveProvider.set(null);
  }

  /**
   * @description Delete a direct integration binding owned by this scope.
   * @param {IntegrationRow} row - the row whose direct binding is removed.
   * @returns {void}
   */
  remove(row: IntegrationRow): void {
    if (!row.direct || this.saving()) return;
    this.saving.set(true);
    this.error.set(null);
    this.api
      .deleteIntegration(row.direct.id, row.direct.organizationId)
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
   * @description Effective scope type an integration comes from for a row.
   * @param {IntegrationRow} row - the row to resolve.
   * @returns {string} the direct or effective scope, falling back to `unresolved`.
   */
  sourceOf(row: IntegrationRow): string {
    if (row.direct) return this.scopeKind() === "workspace" ? "workspace" : "project";
    return row.effective?.effectiveScope ?? "unresolved";
  }

  /**
   * @description Translation key describing the source of an integration row.
   * @param {IntegrationRow} row - the row to resolve.
   * @returns {string} the i18n key for the row's source label.
   */
  sourceLabelKey(row: IntegrationRow): string {
    if (row.direct) {
      return this.scopeKind() === "workspace"
        ? "harness.intBindings.source.workspaceOverride"
        : "harness.intBindings.source.projectOverride";
    }
    const source = row.effective?.effectiveScope ?? "unresolved";
    if (source === "workspace") return "harness.intBindings.source.inheritedWorkspace";
    if (source === "organization") return "harness.intBindings.source.inheritedOrganization";
    if (source === "project") return "harness.intBindings.source.projectOverride";
    return "harness.intBindings.source.unresolved";
  }

  /**
   * @description Human-readable credential reference for a row's binding.
   * @summary Prefers the effective credential (`key (secretRef)`), then looks up
   * the direct binding's credential id in the loaded options.
   * @param {IntegrationRow} row - the row to resolve.
   * @returns {string} the label, or an empty string when no credential is set.
   */
  credentialLabel(row: IntegrationRow): string {
    const credential = row.effective?.credential;
    if (credential) {
      return `${credential.key} (${credential.secretRef})`;
    }
    const direct = row.direct?.credentialBindingId;
    if (direct) {
      const option = this.credentialOptions().find(
        (entry) => entry.binding.id === direct
      );
      return option ? option.binding.key : direct;
    }
    return "";
  }
}
