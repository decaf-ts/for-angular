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
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import type {
  ProjectView,
  ProjectVisibility,
  UpdateProjectRequest,
} from "../api/types";

/**
 * @description Harness project settings (`ngx-decaf-harness-project-settings`).
 * @summary Settings section for one selected project. It shows a read-only
 * summary (workspace, branch, visibility, description) and reveals a single
 * collapsible edit panel on demand for the mutable settings: description,
 * default git branch, linked workspace, and visibility. Loading and saving use
 * {@link HarnessUiApi}; a successful save updates the local list in place.
 * @class HarnessProjectSettings
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-project-settings",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe, ReactiveFormsModule],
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

          <label class="harness-project-settings__field" for="settings-workspace">
            <span>{{ "harness.projects.field.workspace" | translate }}</span>
            <input id="settings-workspace" type="text" formControlName="workspaceId" maxlength="120" />
          </label>

          <label class="harness-project-settings__field" for="settings-visibility">
            <span>{{ "harness.projects.field.visibility" | translate }}</span>
            <select id="settings-visibility" formControlName="visibility">
              <option value="private">{{ "harness.projects.visibility.private" | translate }}</option>
              <option value="team">{{ "harness.projects.visibility.team" | translate }}</option>
              <option value="public">{{ "harness.projects.visibility.public" | translate }}</option>
            </select>
          </label>

          <div class="harness-project-settings__actions">
            <button type="submit" class="harness-project-settings__button" [disabled]="saving()">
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
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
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
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly saving = signal(false);
  readonly saved = signal(false);
  readonly editing = signal(false);
  readonly selectedId = signal<string | null>(null);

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
  }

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
    this.resetForm();
    const trigger = this.lastTrigger;
    this.lastTrigger = null;
    if (trigger) setTimeout(() => trigger.focus(), 0);
  }

  /**
   * @description Persist the edited settings for the selected project.
   * @summary Submits the form through {@link HarnessUiApi}, updates the local
   * list in place on success, and surfaces any failure as the component error.
   * @returns {void}
   */
  save(): void {
    const id = this.selectedId();
    if (!id || this.saving()) return;
    const value = this.form.getRawValue();
    const body: UpdateProjectRequest = {
      description: value.description.trim() || undefined,
      defaultBranch: value.defaultBranch.trim() || undefined,
      workspaceId: value.workspaceId.trim() || undefined,
      visibility: value.visibility as ProjectVisibility,
    };
    this.saving.set(true);
    this.error.set(null);
    this.api
      .updateProject(id, body)
      .pipe(takeUntilDestroyed(this.destroyRef))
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

  private resetForm(): void {
    const project = this.selectedProject();
    if (!project) return;
    this.form.reset({
      description: project.description ?? "",
      defaultBranch: project.defaultBranch ?? "",
      workspaceId: project.workspaceId ?? "",
      visibility: project.visibility,
    });
  }
}
