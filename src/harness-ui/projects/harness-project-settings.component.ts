import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule } from "@angular/forms";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import { of, switchMap } from "rxjs";
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import { HarnessWorkspacePickerComponent } from "./harness-workspace-picker.component";
import { HarnessScopedCredentialsComponent } from "./harness-scoped-credentials.component";
import { HarnessScopedIntegrationsComponent } from "./harness-scoped-integrations.component";
import type {
  ProjectView,
  ProjectVisibility,
  UpdateProjectRequest,
  WorkspaceView,
} from "../api/types";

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
 * the selected project.
 * @class HarnessProjectSettings
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-project-settings",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe, ReactiveFormsModule, HarnessWorkspacePickerComponent, HarnessScopedCredentialsComponent, HarnessScopedIntegrationsComponent],
  host: { class: "harness-project-settings" },
  template: `
    <section class="harness-project-settings" [attr.aria-busy]="loading()">
      <h2 class="harness-project-settings__title">
        {{ "harness.projects.settingsTitle" | translate }}
      </h2>

      @if (error()) {
        <p class="harness-project-settings__error" role="alert">{{ error() }}</p>
      } @else if (loading()) {
        <p role="status">{{ "harness.projects.loading" | translate }}</p>
      } @else if (!projects().length) {
        <p class="harness-project-settings__empty" role="status">
          {{ "harness.projects.empty" | translate }}
        </p>
      } @else {
        <div class="harness-project-settings__summary">
          <label class="harness-project-settings__field" for="settings-project">
            <span>{{ "harness.projects.field.project" | translate }}</span>
            <select
              id="settings-project"
              data-testid="settings-project-select"
              [value]="selectedId() ?? ''"
              (change)="selectProject($any($event.target).value)"
            >
              @for (project of projects(); track project.id) {
                <option [value]="project.id">{{ project.name }} ({{ project.key }})</option>
              }
            </select>
          </label>

          @if (selectedProject(); as project) {
            <dl class="harness-project-settings__facts">
              <div class="harness-project-settings__fact">
                <dt>{{ "harness.projects.field.workspace" | translate }}</dt>
                <dd>{{ project.workspaceId || ("harness.projects.card.noWorkspace" | translate) }}</dd>
              </div>
              <div class="harness-project-settings__fact">
                <dt>{{ "harness.projects.field.branch" | translate }}</dt>
                <dd>{{ project.defaultBranch || ("harness.projects.card.noBranch" | translate) }}</dd>
              </div>
              <div class="harness-project-settings__fact">
                <dt>{{ "harness.projects.field.visibility" | translate }}</dt>
                <dd>
                  <span class="harness-project-settings__pill">
                    {{ "harness.projects.visibility." + project.visibility | translate }}
                  </span>
                </dd>
              </div>
              <div class="harness-project-settings__fact harness-project-settings__fact--wide">
                <dt>{{ "harness.projects.field.description" | translate }}</dt>
                <dd>
                  {{ project.description || ("harness.projects.card.noDescription" | translate) }}
                </dd>
              </div>
            </dl>
          }

          <div class="harness-project-settings__actions">
            <button
              type="button"
              class="harness-project-settings__button"
              data-testid="settings-edit"
              [attr.aria-expanded]="editing()"
              aria-controls="settings-edit-panel"
              [disabled]="!selectedId() || saving()"
              (click)="toggleEdit($event)"
            >
              {{ (editing() ? "harness.common.cancel" : "harness.common.edit") | translate }}
            </button>
            @if (saved() && !editing()) {
              <span class="harness-project-settings__saved" role="status">
                {{ "harness.common.saved" | translate }}
              </span>
            }
          </div>
        </div>

        <form
          id="settings-edit-panel"
          class="harness-project-settings__form"
          [formGroup]="form"
          (ngSubmit)="save()"
          [hidden]="!editing()"
        >
          @if (error()) {
            <p class="harness-project-settings__error" role="alert">{{ error() }}</p>
          }

          <label class="harness-project-settings__field" for="settings-description">
            <span>{{ "harness.projects.field.description" | translate }}</span>
            <textarea
              #settingsDescription
              id="settings-description"
              formControlName="description"
              rows="4"
            ></textarea>
          </label>

          <label class="harness-project-settings__field" for="settings-branch">
            <span>{{ "harness.projects.field.branch" | translate }}</span>
            <input id="settings-branch" type="text" formControlName="defaultBranch" maxlength="240" />
          </label>

          <div class="harness-project-settings__field harness-project-settings__field--workspace">
            <span>{{ "harness.projects.field.workspace" | translate }}</span>
            <ngx-decaf-harness-workspace-picker
              formControlName="workspaceId"
              controlId="settings-workspace"
              testIdPrefix="settings-workspace-picker"
              [workspaces]="workspaces()"
            ></ngx-decaf-harness-workspace-picker>
          </div>

          <label class="harness-project-settings__field" for="settings-visibility">
            <span>{{ "harness.projects.field.visibility" | translate }}</span>
            <select id="settings-visibility" formControlName="visibility">
              <option value="private">{{ "harness.projects.visibility.private" | translate }}</option>
              <option value="team">{{ "harness.projects.visibility.team" | translate }}</option>
              <option value="public">{{ "harness.projects.visibility.public" | translate }}</option>
            </select>
          </label>

          @if (pendingWorkspaceChange(); as change) {
            <div class="harness-project-settings__confirm" role="alert" aria-live="polite" data-testid="settings-workspace-confirm">
              <p class="harness-project-settings__confirm-text">
                @if (change.to) {
                  {{ "harness.projects.workspace.reassignConfirm" | translate: { from: change.from, to: change.to } }}
                } @else {
                  {{ "harness.projects.workspace.unassignConfirm" | translate: { from: change.from } }}
                }
              </p>
              <div class="harness-project-settings__actions">
                <button
                  type="button"
                  class="harness-project-settings__button"
                  data-testid="settings-workspace-confirm-button"
                  [disabled]="saving()"
                  (click)="confirmWorkspaceChange()"
                >
                  {{ "harness.projects.workspace.confirm" | translate }}
                </button>
                <button
                  type="button"
                  class="harness-project-settings__button harness-project-settings__button--ghost"
                  data-testid="settings-workspace-confirm-cancel"
                  [disabled]="saving()"
                  (click)="cancelWorkspaceChange()"
                >
                  {{ "harness.common.cancel" | translate }}
                </button>
              </div>
            </div>
          }

          <div class="harness-project-settings__actions">
            <button
              type="submit"
              class="harness-project-settings__button"
              data-testid="settings-save"
              [disabled]="saving()"
            >
              {{ "harness.common.save" | translate }}
            </button>
            <button
              type="button"
              class="harness-project-settings__button harness-project-settings__button--ghost"
              [disabled]="saving()"
              (click)="cancel()"
            >
              {{ "harness.common.cancel" | translate }}
            </button>
          </div>
        </form>

        @if (selectedProject(); as project) {
          <ngx-decaf-harness-scoped-credentials
            scopeKind="project"
            [scopeId]="project.id"
            [workspaceId]="project.workspaceId ?? null"
          ></ngx-decaf-harness-scoped-credentials>
          <ngx-decaf-harness-scoped-integrations
            scopeKind="project"
            [scopeId]="project.id"
            [workspaceId]="project.workspaceId ?? null"
          ></ngx-decaf-harness-scoped-integrations>
        }
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-project-settings {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
      }
      .harness-project-settings__title {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
      }
      .harness-project-settings__error {
        margin: 0;
        color: var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-project-settings__empty {
        margin: 0;
        opacity: 0.8;
      }
      .harness-project-settings__summary {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
      }
      .harness-project-settings__facts {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        margin: 0;
      }
      .harness-project-settings__fact {
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
        min-width: 0;
      }
      .harness-project-settings__fact--wide {
        grid-column: 1 / -1;
      }
      .harness-project-settings__fact dt {
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-project-settings__fact dd {
        margin: 0;
        font-size: 0.85rem;
      }
      .harness-project-settings__pill {
        display: inline-flex;
        align-items: center;
        padding: 0.05rem 0.5rem;
        border-radius: 999px;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-layer-2, Canvas);
        font-size: 0.75rem;
      }
      .harness-project-settings__form {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-project-settings__form[hidden] {
        display: none;
      }
      .harness-project-settings__confirm {
        grid-column: 1 / -1;
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-state-warning, Mark);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-state-warning-soft, transparent);
      }
      .harness-project-settings__confirm-text {
        margin: 0;
        font-size: 0.82rem;
      }
      .harness-project-settings__form .harness-project-settings__actions,
      .harness-project-settings__form .harness-project-settings__error {
        grid-column: 1 / -1;
      }
      .harness-project-settings__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.85rem;
      }
      .harness-project-settings__field input,
      .harness-project-settings__field textarea,
      .harness-project-settings__field select {
        min-height: 36px;
        padding: 0.4rem 0.55rem;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 20%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-project-settings__field textarea {
        min-height: 6rem;
        resize: vertical;
      }
      .harness-project-settings__field input:focus-visible,
      .harness-project-settings__field textarea:focus-visible,
      .harness-project-settings__field select:focus-visible,
      .harness-project-settings__button:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-project-settings__actions {
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-project-settings__button {
        min-height: 36px;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-brand-primary, Highlight);
        color: var(--dcf-alias-text-inverse, #ffffff);
        font: inherit;
        cursor: pointer;
      }
      .harness-project-settings__button--ghost {
        background: transparent;
        color: inherit;
      }
      .harness-project-settings__button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-project-settings__saved {
        font-size: 0.8rem;
        color: var(--dcf-alias-state-success, Highlight);
      }
      @media (max-width: 480px) {
        .harness-project-settings__form {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessProjectSettings
export class HarnessProjectSettings {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly descriptionInput = viewChild<ElementRef<HTMLTextAreaElement>>("settingsDescription");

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
    description: [""],
    defaultBranch: [""],
    workspaceId: [""],
    visibility: ["team"],
  });

  constructor() {
    this.load();
    this.loadWorkspaces();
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
      description: project.description ?? "",
      defaultBranch: project.defaultBranch ?? "",
      workspaceId: project.workspaceId ?? "",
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
    const current = project?.workspaceId ?? "";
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
          return workspace$.pipe(
            switchMap((assigned) =>
              of({ ...updated, workspaceId: assigned.workspaceId })
            )
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (project) => {
          this.saving.set(false);
          this.editing.set(false);
          this.saved.set(true);
          this.projects.update((list) =>
            list.map((item) => (item.id === project.id ? project : item))
          );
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
      description: project.description ?? "",
      defaultBranch: project.defaultBranch ?? "",
      workspaceId: project.workspaceId ?? "",
      visibility: project.visibility,
    });
  }
}
