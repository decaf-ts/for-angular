/**
 * @module harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component
 * @description Scoped integration bindings panel for the harness project and workspace screens.
 * @summary Lists, adds, overrides, and removes provider integration bindings at a project or
 * workspace scope through the P9-N scoping API, and shows each provider's effective runtime source
 * along with the credential reference it uses. Renders through the external template and the
 * {@link harnessScopedIntegrationsTheme} slots; the host palette follows {@link NgxMediaService}.
 * Credential values are never rendered — only the binding key/reference.
 */
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { catchError, forkJoin, of } from 'rxjs';
import { HarnessUiApi } from '../../api/harness-api.service';
import { harnessErrorMessage } from '../../api/errors';
import type {
  BindingScopeType,
  CredentialBindingView,
  EffectiveIntegrationBinding,
  IntegrationBindingView,
} from '../../api/types';
import { MAX_PROVIDER_LENGTH, isValidProvider } from '../scoping-validation';
import type { HarnessScopedIntegrationsSourceTone, IHarnessScopedIntegrationsTheme } from './theme';
import { harnessScopedIntegrationsTheme } from './theme';

type ScopedKind = 'project' | 'workspace';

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
const PROVIDER_HINTS = ['jira', 'github', 'gitlab', 'linear', 'zendesk', 'slack', 'openai', 'anthropic'] as const;

function emptyDraft(): IntegrationDraft {
  return { provider: '', credentialBindingId: '', description: '', enabled: true };
}

/**
 * @description Scoped integration bindings (`ngx-decaf-harness-scoped-integrations`).
 * @summary Lists, adds, overrides, and removes provider integration bindings at
 * a project or workspace scope through the P9-N scoping API, and shows each
 * provider's effective runtime source (project override, inherited workspace,
 * or inherited organization) along with the credential reference it uses.
 * The provider list is a `datalist` hint, so a disabling plugin never renders a
 * placeholder row; only real backend bindings appear. Credential values are
 * never rendered — only the binding key/reference. Every visual class comes
 * from {@link harnessScopedIntegrationsTheme}, and the host palette follows
 * {@link NgxMediaService}.
 *
 * Data-testids (`integrations-bindings-section`, `integration-binding-add`,
 * `integration-binding-form`, `integration-binding-provider`,
 * `integration-binding-credential`, `integration-binding-description`,
 * `integration-binding-enabled`, `integration-binding-error`,
 * `integration-binding-save`, `integration-binding-cancel`,
 * `integrations-bindings-empty`, `integration-binding-row-<provider>`,
 * `integration-binding-effective-<provider>`,
 * `integration-binding-credential-<provider>`,
 * `integration-binding-remove-confirm-<provider>`,
 * `integration-binding-remove-confirm-button-<provider>`,
 * `integration-binding-remove-cancel-<provider>`,
 * `integration-binding-remove-<provider>`,
 * `integration-binding-override-<provider>`) are the verification contract.
 * @class HarnessScopedIntegrationsComponent
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-scoped-integrations',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  templateUrl: './harness-scoped-integrations.component.html',
  styleUrl: './harness-scoped-integrations.component.scss',
})
export class HarnessScopedIntegrationsComponent implements IDecafComponent {
  /** Theme slots of the scoped integration bindings panel. */
  protected readonly theme: IHarnessScopedIntegrationsTheme = harnessScopedIntegrationsTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly providerHints = PROVIDER_HINTS;

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-scoped-integrations-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  readonly scopeKind = input<ScopedKind>('project');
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
    () => `harness-integration-provider-hints-${this.scopeKind()}-${this.scopeId() ?? 'none'}`
  );

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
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
    const directScope = kind === 'project' ? { projectId: scopeId } : { workspaceId: scopeId };
    this.pendingRemoveProvider.set(null);
    this.loading.set(true);
    this.error.set(null);
    const workspaceId = kind === 'project' ? this.workspaceId() : null;

    forkJoin({
      direct: this.api.integrations(directScope),
      workspaceIntegrations: workspaceId
        ? this.api.integrations({ workspaceId }).pipe(catchError(() => of([] as IntegrationBindingView[])))
        : of([] as IntegrationBindingView[]),
      organizationIntegrations: this.api.integrations({}).pipe(catchError(() => of([] as IntegrationBindingView[]))),
      directCredentials: this.api.credentials(directScope).pipe(catchError(() => of([] as CredentialBindingView[]))),
      workspaceCredentials: workspaceId
        ? this.api.credentials({ workspaceId }).pipe(catchError(() => of([] as CredentialBindingView[])))
        : of([] as CredentialBindingView[]),
      organizationCredentials: this.api.credentials({}).pipe(catchError(() => of([] as CredentialBindingView[]))),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          const directByProvider = new Map(data.direct.map((binding) => [binding.provider, binding]));
          const inheritedByProvider = new Map<string, IntegrationRow['inherited']>();
          const addInherited = (list: IntegrationBindingView[], scopeType: BindingScopeType) => {
            for (const binding of list) {
              const entry = inheritedByProvider.get(binding.provider) ?? [];
              entry.push({ binding, scopeType });
              inheritedByProvider.set(binding.provider, entry);
            }
          };
          addInherited(data.workspaceIntegrations, 'workspace');
          addInherited(data.organizationIntegrations, 'organization');
          const providers = new Set<string>([...directByProvider.keys(), ...inheritedByProvider.keys()]);
          if (!providers.size) {
            this.rows.set([]);
            this.loading.set(false);
          } else {
            const effectiveChecks = Array.from(providers).map((provider) =>
              this.api
                .effectiveIntegration(directScope, provider)
                .pipe(catchError(() => of(null as EffectiveIntegrationBinding | null)))
            );
            forkJoin(effectiveChecks)
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe({
                next: (effectiveList) => {
                  const effectiveByProvider = new Map<string, EffectiveIntegrationBinding | null>();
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
          push(data.directCredentials, kind === 'project' ? 'project' : 'workspace');
          if (workspaceId) push(data.workspaceCredentials, 'workspace');
          push(data.organizationCredentials, 'organization');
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
      credentialBindingId: row.effective?.credential?.id ?? '',
      description: row.effective?.binding.description ?? '',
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
    this.draft.update((current) => ({ ...current, [field]: target?.value ?? '' }));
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
      this.formError.set('harness.intBindings.validation.provider');
      return;
    }
    if (!isValidProvider(provider)) {
      this.formError.set('harness.intBindings.validation.providerFormat');
      return;
    }
    const scope = this.scopeKind() === 'project' ? { projectId: scopeId } : { workspaceId: scopeId };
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

  /**
   * @description Open the inline removal confirmation of a direct binding.
   * @param {IntegrationRow} row - the row whose direct binding is removed.
   * @returns {void}
   */
  requestRemove(row: IntegrationRow): void {
    if (!row.direct || this.saving()) return;
    this.pendingRemoveProvider.set(row.provider);
  }

  /**
   * @description Confirm the pending inline removal and delete the binding.
   * @param {IntegrationRow} row - the row whose direct binding is removed.
   * @returns {void}
   */
  confirmRemove(row: IntegrationRow): void {
    this.pendingRemoveProvider.set(null);
    this.remove(row);
  }

  /**
   * @description Close the inline removal confirmation without deleting.
   * @returns {void}
   */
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
   * @returns {HarnessScopedIntegrationsSourceTone} the direct or effective scope, falling back to `unresolved`.
   */
  sourceOf(row: IntegrationRow): HarnessScopedIntegrationsSourceTone {
    if (row.direct) return this.scopeKind() === 'workspace' ? 'workspace' : 'project';
    return row.effective?.effectiveScope ?? 'unresolved';
  }

  /**
   * @description Translation key describing the source of an integration row.
   * @param {IntegrationRow} row - the row to resolve.
   * @returns {string} the i18n key for the row's source label.
   */
  sourceLabelKey(row: IntegrationRow): string {
    if (row.direct) {
      return this.scopeKind() === 'workspace'
        ? 'harness.intBindings.source.workspaceOverride'
        : 'harness.intBindings.source.projectOverride';
    }
    const source = row.effective?.effectiveScope ?? 'unresolved';
    if (source === 'workspace') return 'harness.intBindings.source.inheritedWorkspace';
    if (source === 'organization') return 'harness.intBindings.source.inheritedOrganization';
    if (source === 'project') return 'harness.intBindings.source.projectOverride';
    return 'harness.intBindings.source.unresolved';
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
      const option = this.credentialOptions().find((entry) => entry.binding.id === direct);
      return option ? option.binding.key : direct;
    }
    return '';
  }

  /**
   * @description Complete source badge classes for a row: base slot plus its source tone.
   * @param {IntegrationRow} row - the row whose badge is painted.
   * @returns {string} the joined class string.
   */
  protected sourceClass(row: IntegrationRow): string {
    return `${this.theme.source} ${this.theme.sourceTone[this.sourceOf(row)]}`;
  }
}
