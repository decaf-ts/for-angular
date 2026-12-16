/**
 * @module harness-ui/projects/harness-project-settings/harness-project-settings.component
 * @description Settings section of one selected harness project.
 * @summary Renders the summary, the collapsible edit panel and the hosted scoping
 * panels through the external template and the {@link harnessProjectSettingsTheme}
 * slots; the host palette follows {@link NgxMediaService}.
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
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { of, switchMap } from 'rxjs';
import { HarnessUiApi } from '../../api/harness-api.service';
import { harnessErrorMessage } from '../../api/errors';
import { HarnessWorkspacePickerComponent } from '../harness-workspace-picker/harness-workspace-picker.component';
import { HarnessScopedCredentialsComponent } from '../harness-scoped-credentials/harness-scoped-credentials.component';
import { HarnessScopedIntegrationsComponent } from '../harness-scoped-integrations/harness-scoped-integrations.component';
import type { ProjectView, ProjectVisibility, UpdateProjectRequest, WorkspaceView } from '../../api/types';
import type { IHarnessProjectSettingsTheme } from './theme';
import { harnessProjectSettingsTheme } from './theme';

/**
 * @description Harness project settings (`ngx-decaf-harness-project-settings`).
 * @summary Settings section for one selected project. It shows a read-only
 * summary (workspace, branch, visibility, description) and reveals a single
 * collapsible edit panel on demand for the mutable settings: description,
 * default git branch, linked workspace, and visibility. Loading and saving use
 * {@link HarnessUiApi}; a successful save updates the local list in place.
 * Changing an existing workspace assignment (reassign or unassign) is confirmed
 * inline before the P9-N workspace endpoint is called. Below the form, the
 * scoped credentials and scoped integrations panes list and manage bindings for
 * the selected project. Every visual class comes from
 * {@link harnessProjectSettingsTheme}, the component implements
 * {@link IDecafComponent}, carries `@Dynamic()` and OnPush, and the host palette
 * follows {@link NgxMediaService}.
 *
 * Data-testids (`project-settings`, `settings-project-select`, `settings-edit`,
 * `settings-edit-panel`, `settings-error`, `settings-empty`, `settings-saved`,
 * `settings-facts`, `settings-fact-<key>`, `settings-workspace-confirm`,
 * `settings-workspace-confirm-button`, `settings-workspace-confirm-cancel`,
 * `settings-save`) are the verification contract; the project-authored ids carry
 * the `dcf-` prefix (`dcf-settings-project`, `dcf-settings-edit-panel`,
 * `dcf-settings-description`, `dcf-settings-branch`, `dcf-settings-visibility`).
 * @class HarnessProjectSettings
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-project-settings',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DcfTranslatePipe,
    ReactiveFormsModule,
    HarnessWorkspacePickerComponent,
    HarnessScopedCredentialsComponent,
    HarnessScopedIntegrationsComponent,
  ],
  templateUrl: './harness-project-settings.component.html',
  styleUrl: './harness-project-settings.component.scss',
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessProjectSettings
export class HarnessProjectSettings implements IDecafComponent {
  /** Theme slots of the project settings section. */
  protected readonly theme: IHarnessProjectSettingsTheme = harnessProjectSettingsTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly descriptionInput = viewChild<ElementRef<HTMLTextAreaElement>>('settingsDescription');

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-project-settings-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  private lastTrigger: HTMLElement | null = null;

  readonly projects = signal<ProjectView[]>([]);
  /** Registered workspace catalog backing the workspace picker. */
  readonly workspaces = signal<WorkspaceView[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly saving = signal(false);
  readonly saved = signal(false);
  readonly editing = signal(false);
  readonly selectedId = signal<string | null>(null);
  /** Pending reassign/unassign awaiting inline confirmation: previous and next workspace ids. */
  readonly pendingWorkspaceChange = signal<{ from: string; to: string } | null>(null);

  readonly selectedProject = computed<ProjectView | null>(
    () => this.projects().find((project) => project.id === this.selectedId()) ?? null
  );

  readonly form = this.fb.nonNullable.group({
    description: [''],
    defaultBranch: [''],
    workspaceId: [''],
    visibility: ['team'],
  });

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  /** Description textarea classes: the control slot plus its height slot. */
  readonly textareaClass = computed(() => `${this.theme.fieldControl} ${this.theme.fieldTextarea}`);

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
    this.load();
    this.loadWorkspaces();
  }

  /**
   * @description Compose a form row with the full-width grid span.
   * @summary The form action rows and its error banner span every form column.
   * @param {string} slot - the base theme slot of the row.
   * @returns {string} the composed class string.
   */
  formRowClass(slot: string): string {
    return `${slot} ${this.theme.actionsForm}`.trim();
  }

  /**
   * @description Load the registered workspace catalog backing the picker.
   * @summary A failed request leaves the picker with the current project value
   * shown as unknown rather than replacing it with an empty selection.
   * @returns {void}
   */
  loadWorkspaces(): void {
    this.api
      .workspaces()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (workspaces) => this.workspaces.set(workspaces),
        error: () => this.workspaces.set([]),
      });
  }

  /**
   * @description Load the project list and select the first project.
   * @summary Surfaces any failure through the component error signal.
   * @returns {void}
   */
  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .projects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => {
          this.projects.set(projects);
          this.loading.set(false);
          const first = projects[0];
          if (first) this.selectProject(first.id);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  selectProject(id: string): void {
    const project = this.projects().find((item) => item.id === id);
    if (!project) return;
    this.selectedId.set(id);
    this.saved.set(false);
    this.pendingWorkspaceChange.set(null);
    this.setWorkspaceLocked(false);
    this.form.reset({
      description: project.description ?? '',
      defaultBranch: project.defaultBranch ?? '',
      workspaceId: project.workspaceId ?? '',
      visibility: project.visibility,
    });
  }

  /**
   * @description Toggle the edit panel, cancelling when already editing.
   * @param {Event} [trigger] - the event that opened the panel, remembered so
   * focus can be restored when it closes.
   * @returns {void}
   */
  toggleEdit(trigger?: Event): void {
    if (this.editing()) {
      this.cancel();
      return;
    }
    const target = trigger?.currentTarget;
    if (target instanceof HTMLElement) this.lastTrigger = target;
    this.saved.set(false);
    this.editing.set(true);
    setTimeout(() => this.descriptionInput()?.nativeElement?.focus(), 0);
  }

  /**
   * @description Close the edit panel, discard changes, and restore focus.
   * @returns {void}
   */
  cancel(): void {
    this.editing.set(false);
    this.pendingWorkspaceChange.set(null);
    this.resetForm();
    const trigger = this.lastTrigger;
    this.lastTrigger = null;
    if (trigger) setTimeout(() => trigger.focus(), 0);
  }

  /**
   * @description Persist the edited settings for the selected project.
   * @summary Saves the non-workspace fields through `updateProject`, then
   * reconciles the workspace assignment through the dedicated P9-N
   * assign/clear endpoints. A change from one existing workspace to another (or
   * a removal) is confirmed inline before it is applied; a first assignment is
   * applied directly.
   * @returns {void}
   */
  save(): void {
    this.commitWorkspace(false);
  }

  /**
   * @description Apply a pending reassign/unassign after the confirmation.
   * @returns {void}
   */
  confirmWorkspaceChange(): void {
    this.commitWorkspace(true);
  }

  /**
   * @description Discard the pending reassign/unassign confirmation.
   * @returns {void}
   */
  cancelWorkspaceChange(): void {
    const pending = this.pendingWorkspaceChange();
    this.pendingWorkspaceChange.set(null);
    this.setWorkspaceLocked(false);
    if (pending) {
      this.form.controls.workspaceId.setValue(pending.from, { emitEvent: false });
    }
  }

  /**
   * @description Persist the form after resolving the workspace transition.
   * @summary When the workspace changes away from an existing assignment and
   * the change is not yet confirmed, it stops and records the pending
   * confirmation. Otherwise it saves the scalar fields, then assigns or clears
   * the workspace through the dedicated endpoint before updating the local row.
   * @param {boolean} confirmed - whether the user already confirmed the change.
   * @returns {void}
   */
  private commitWorkspace(confirmed: boolean): void {
    const id = this.selectedId();
    if (!id || this.saving()) return;
    const project = this.selectedProject();
    const value = this.form.getRawValue();
    const current = project?.workspaceId ?? '';
    const pending = this.pendingWorkspaceChange();
    // A confirmation applies the frozen target named by the dialog, never a
    // live form value the user may have changed while the prompt was open.
    const next = confirmed && pending ? pending.to : value.workspaceId.trim();
    if (next !== current && current && !confirmed) {
      this.pendingWorkspaceChange.set({ from: current, to: next });
      this.setWorkspaceLocked(true);
      return;
    }
    this.pendingWorkspaceChange.set(null);
    this.setWorkspaceLocked(false);
    const body: UpdateProjectRequest = {
      description: value.description.trim() || undefined,
      defaultBranch: value.defaultBranch.trim() || undefined,
      visibility: value.visibility as ProjectVisibility,
    };
    this.saving.set(true);
    this.error.set(null);
    this.api
      .updateProject(id, body)
      .pipe(
        switchMap((updated) => {
          if (next === current) return of(updated);
          const workspace$ = next
            ? this.api.assignProjectWorkspace(id, next, confirmed)
            : this.api.clearProjectWorkspace(id);
          return workspace$.pipe(switchMap((assigned) => of({ ...updated, workspaceId: assigned.workspaceId })));
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (project) => {
          this.saving.set(false);
          this.editing.set(false);
          this.saved.set(true);
          this.projects.update((list) => list.map((item) => (item.id === project.id ? project : item)));
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.error.set(harnessErrorMessage(error));
        },
      });
  }

  private setWorkspaceLocked(locked: boolean): void {
    const control = this.form.controls.workspaceId;
    if (locked) {
      control.disable({ emitEvent: false });
    } else {
      control.enable({ emitEvent: false });
    }
  }

  private resetForm(): void {
    const project = this.selectedProject();
    if (!project) return;
    this.setWorkspaceLocked(false);
    this.form.reset({
      description: project.description ?? '',
      defaultBranch: project.defaultBranch ?? '',
      workspaceId: project.workspaceId ?? '',
      visibility: project.visibility,
    });
  }
}
