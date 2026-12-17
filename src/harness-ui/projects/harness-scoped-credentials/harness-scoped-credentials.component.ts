/**
 * @module harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component
 * @description Scoped credential bindings panel for the harness project and workspace screens.
 * @summary Lists, adds, overrides, and removes credential bindings at a project or workspace
 * scope through the P9-N scoping API, and shows each key's effective runtime source. Renders
 * through the external template and the {@link harnessScopedCredentialsTheme} slots; the host
 * palette follows {@link NgxMediaService}. Secret values are never rendered — only the
 * `secretRef` reference token.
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
import type { BindingScopeType, CredentialBindingView, EffectiveCredentialBinding } from '../../api/types';
import {
  MAX_CREDENTIAL_KEY_LENGTH,
  MAX_PROVIDER_LENGTH,
  isValidCredentialKey,
  isValidProvider,
  isSecretReference,
} from '../scoping-validation';
import type { HarnessScopedCredentialsSourceTone, IHarnessScopedCredentialsTheme } from './theme';
import { harnessScopedCredentialsTheme } from './theme';

type ScopedKind = 'project' | 'workspace';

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
  return { key: '', secretRef: '', provider: '', description: '' };
}

/**
 * @description Scoped credential bindings (`ngx-decaf-harness-scoped-credentials`).
 * @summary Lists, adds, overrides, and removes credential bindings at a project
 * or workspace scope through the P9-N scoping API, and shows each key's
 * effective runtime source (project override, inherited workspace, or inherited
 * organization). Secret values are never rendered — only the `secretRef`
 * reference token. Every visual class comes from
 * {@link harnessScopedCredentialsTheme}, and the host palette follows
 * {@link NgxMediaService}.
 *
 * Data-testids (`credentials-section`, `credential-add`, `credential-form`,
 * `credential-key-input`, `credential-secretref-input`, `credential-provider-input`,
 * `credential-description-input`, `credential-form-error`, `credential-save`,
 * `credential-cancel`, `credentials-empty`, `credential-row-<key>`,
 * `credential-effective-<key>`, `credential-runtime-<key>`,
 * `credential-remove-confirm-<key>`, `credential-remove-confirm-button-<key>`,
 * `credential-remove-cancel-<key>`, `credential-remove-<key>`,
 * `credential-override-<key>`, `credential-bind-<key>`) are the verification contract.
 * @class HarnessScopedCredentialsComponent
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-scoped-credentials',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  templateUrl: './harness-scoped-credentials.component.html',
  styleUrl: './harness-scoped-credentials.component.scss',
})
export class HarnessScopedCredentialsComponent implements IDecafComponent {
  /** Theme slots of the scoped credential bindings panel. */
  protected readonly theme: IHarnessScopedCredentialsTheme = harnessScopedCredentialsTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-scoped-credentials-${generateRandomValue()}`);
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
  /** Credential key being overridden, prefilled into the form. */
  readonly prefillKey = signal<string | null>(null);
  /** Key whose direct binding delete is awaiting inline confirmation. */
  readonly pendingRemoveKey = signal<string | null>(null);
  readonly draft = signal<DraftState>(emptyDraft());
  readonly rows = signal<CredentialRow[]>([]);
  readonly maxKeyLength = MAX_CREDENTIAL_KEY_LENGTH;
  readonly maxProviderLength = MAX_PROVIDER_LENGTH;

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
    const directScope = kind === 'project' ? { projectId: scopeId } : { workspaceId: scopeId };
    const effectiveScope = directScope;
    this.pendingRemoveKey.set(null);
    this.loading.set(true);
    this.error.set(null);
    const ancestors$ = forkJoin({
      workspace:
        kind === 'project' && this.workspaceId()
          ? this.api
              .credentials({ workspaceId: this.workspaceId() as string })
              .pipe(catchError(() => of([] as CredentialBindingView[])))
          : of([] as CredentialBindingView[]),
      organization: this.api.credentials({}).pipe(catchError(() => of([] as CredentialBindingView[]))),
    });

    forkJoin({
      direct: this.api.credentials(directScope),
      ancestors: ancestors$,
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ direct, ancestors }) => {
          const directByKey = new Map(direct.map((binding) => [binding.key, binding]));
          const inheritedByKey = new Map<string, CredentialRow['inherited']>();
          const addInherited = (list: CredentialBindingView[], scopeType: BindingScopeType) => {
            for (const binding of list) {
              const entry = inheritedByKey.get(binding.key) ?? [];
              entry.push({ binding, scopeType });
              inheritedByKey.set(binding.key, entry);
            }
          };
          addInherited(ancestors.workspace, 'workspace');
          addInherited(ancestors.organization, 'organization');
          const keys = new Set<string>([...directByKey.keys(), ...inheritedByKey.keys()]);
          if (!keys.size) {
            this.rows.set([]);
            this.loading.set(false);
            return;
          }
          const effectiveChecks = Array.from(keys).map((key) =>
            this.api
              .effectiveCredential(effectiveScope, key)
              .pipe(catchError(() => of(null as EffectiveCredentialBinding | null)))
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
    return this.scopeKind() === 'project' ? null : null;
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
      secretRef: row.effective?.binding.secretRef ?? '',
      provider: row.effective?.binding.provider ?? '',
      description: '',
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
    const value = (event.target as HTMLInputElement | null)?.value ?? '';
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
      this.formError.set('harness.credentials.validation.key');
      return;
    }
    if (!isValidCredentialKey(key)) {
      this.formError.set('harness.credentials.validation.keyFormat');
      return;
    }
    if (!isSecretReference(secretRef)) {
      this.formError.set('harness.credentials.validation.secretRef');
      return;
    }
    if (provider && !isValidProvider(provider)) {
      this.formError.set('harness.credentials.validation.provider');
      return;
    }
    const scope = this.scopeKind() === 'project' ? { projectId: scopeId } : { workspaceId: scopeId };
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

  /**
   * @description Open the inline removal confirmation of a direct binding.
   * @param {CredentialRow} row - the row whose direct binding is removed.
   * @returns {void}
   */
  requestRemove(row: CredentialRow): void {
    if (!row.direct || this.saving()) return;
    this.pendingRemoveKey.set(row.key);
  }

  /**
   * @description Confirm the pending inline removal and delete the binding.
   * @param {CredentialRow} row - the row whose direct binding is removed.
   * @returns {void}
   */
  confirmRemove(row: CredentialRow): void {
    this.pendingRemoveKey.set(null);
    this.remove(row);
  }

  /**
   * @description Close the inline removal confirmation without deleting.
   * @returns {void}
   */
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
   * @returns {HarnessScopedCredentialsSourceTone} the direct or effective scope, falling back to `unresolved`.
   */
  sourceOf(row: CredentialRow): HarnessScopedCredentialsSourceTone {
    if (row.direct) return this.scopeKind() === 'workspace' ? 'workspace' : 'project';
    return row.effective?.effectiveScope ?? 'unresolved';
  }

  /**
   * @description Translation key describing the source of a credential row.
   * @param {CredentialRow} row - the row to resolve.
   * @returns {string} the i18n key for the row's source label.
   */
  sourceLabelKey(row: CredentialRow): string {
    if (row.direct) {
      return this.scopeKind() === 'workspace'
        ? 'harness.credentials.source.workspaceOverride'
        : 'harness.credentials.source.projectOverride';
    }
    const source = row.effective?.effectiveScope ?? 'unresolved';
    if (source === 'workspace') return 'harness.credentials.source.inheritedWorkspace';
    if (source === 'organization') return 'harness.credentials.source.inheritedOrganization';
    if (source === 'project') return 'harness.credentials.source.projectOverride';
    return 'harness.credentials.source.unresolved';
  }

  /**
   * @description Complete source badge classes for a row: base slot plus its source tone.
   * @param {CredentialRow} row - the row whose badge is painted.
   * @returns {string} the joined class string.
   */
  protected sourceClass(row: CredentialRow): string {
    return `${this.theme.source} ${this.theme.sourceTone[this.sourceOf(row)]}`;
  }
}
