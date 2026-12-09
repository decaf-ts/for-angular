import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import type {
  CreateProjectRequest,
  ProjectView,
  ProjectVisibility,
  UpdateProjectRequest,
} from "../api/types";

type EditorMode = "idle" | "create" | "edit";

/**
 * @description Harness projects page (`ngx-decaf-harness-projects-page`).
 * @summary Lists harness projects and drives a reactive create/edit form for
 * the name, key, description, workspace, default branch, and visibility.
 * Persistence goes through {@link HarnessUiApi}; the unique project key is
 * enforced server-side and surfaced as a form error.
 * @class HarnessProjectsPage
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-projects-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe, ReactiveFormsModule],
  host: { class: "harness-projects" },
  template: `
    <section class="harness-projects" [attr.aria-busy]="loading()">
      <header class="harness-projects__header">
        <h1 class="harness-projects__title">
          {{ "harness.projects.title" | translate }}
        </h1>
        <button
          type="button"
          class="harness-projects__button"
          [disabled]="saving()"
          (click)="startCreate()"
        >
          {{ "harness.projects.new" | translate }}
        </button>
      </header>

      @if (error()) {
        <div class="harness-projects__state harness-projects__state--error" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-projects__button" (click)="load()">
            {{ "harness.common.retry" | translate }}
          </button>
        </div>
      }

      @if (loading()) {
        <p class="harness-projects__state" role="status">
          {{ "harness.projects.loading" | translate }}
        </p>
      } @else if (!projects().length && mode() === "idle") {
        <div class="harness-projects__state" role="status">
          <p>{{ "harness.projects.empty" | translate }}</p>
          <button type="button" class="harness-projects__button" (click)="startCreate()">
            {{ "harness.projects.new" | translate }}
          </button>
        </div>
      } @else {
        <ul class="harness-projects__list" role="list">
          @for (project of projects(); track project.id) {
            <li class="harness-projects__item">
              <div class="harness-projects__item-main">
                <span class="harness-projects__item-name">{{ project.name }}</span>
                <span class="harness-projects__item-key">{{ project.key }}</span>
                <span class="harness-projects__item-visibility">
                  {{ "harness.projects.visibility." + project.visibility | translate }}
                </span>
              </div>
              @if (project.description) {
                <p class="harness-projects__item-description">{{ project.description }}</p>
              }
              <button
                type="button"
                class="harness-projects__link"
                [disabled]="saving()"
                (click)="startEdit(project)"
              >
                {{ "harness.common.edit" | translate }}
              </button>
            </li>
          }
        </ul>
      }

      @if (mode() !== "idle") {
        <form
          class="harness-projects__form"
          [formGroup]="form"
          (ngSubmit)="save()"
          [attr.aria-label]="(mode() === 'create' ? 'harness.projects.createTitle' : 'harness.projects.editTitle') | translate"
        >
          <h2 class="harness-projects__form-title">
            {{ (mode() === "create" ? "harness.projects.createTitle" : "harness.projects.editTitle") | translate }}
          </h2>

          @if (formError()) {
            <p class="harness-projects__form-error" role="alert">{{ formError() }}</p>
          }

          <label class="harness-projects__field" for="project-name">
            <span>{{ "harness.projects.field.name" | translate }}</span>
            <input id="project-name" type="text" formControlName="name" maxlength="160" required />
          </label>

          <label class="harness-projects__field" for="project-key">
            <span>{{ "harness.projects.field.key" | translate }}</span>
            <input id="project-key" type="text" formControlName="key" maxlength="40" required />
          </label>

          <label class="harness-projects__field" for="project-description">
            <span>{{ "harness.projects.field.description" | translate }}</span>
            <textarea id="project-description" formControlName="description" rows="3"></textarea>
          </label>

          <label class="harness-projects__field" for="project-workspace">
            <span>{{ "harness.projects.field.workspace" | translate }}</span>
            <input id="project-workspace" type="text" formControlName="workspaceId" maxlength="120" />
          </label>

          <label class="harness-projects__field" for="project-branch">
            <span>{{ "harness.projects.field.branch" | translate }}</span>
            <input id="project-branch" type="text" formControlName="defaultBranch" maxlength="240" />
          </label>

          <label class="harness-projects__field" for="project-visibility">
            <span>{{ "harness.projects.field.visibility" | translate }}</span>
            <select id="project-visibility" formControlName="visibility">
              <option value="private">{{ "harness.projects.visibility.private" | translate }}</option>
              <option value="team">{{ "harness.projects.visibility.team" | translate }}</option>
              <option value="public">{{ "harness.projects.visibility.public" | translate }}</option>
            </select>
          </label>

          <div class="harness-projects__form-actions">
            <button type="submit" class="harness-projects__button" [disabled]="form.invalid || saving()">
              {{ "harness.common.save" | translate }}
            </button>
            <button
              type="button"
              class="harness-projects__button harness-projects__button--ghost"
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
      .harness-projects {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
      }
      .harness-projects__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-projects__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
      }
      .harness-projects__button {
        min-height: 36px;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-brand-primary, Highlight);
        color: var(--dcf-alias-text-on-brand, Canvas);
        font: inherit;
        cursor: pointer;
      }
      .harness-projects__button--ghost {
        background: transparent;
        color: inherit;
      }
      .harness-projects__button:focus-visible,
      .harness-projects__link:focus-visible,
      .harness-projects__field input:focus-visible,
      .harness-projects__field textarea:focus-visible,
      .harness-projects__field select:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-projects__button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-projects__state {
        padding: var(--dcf-alias-space-4, 1rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        text-align: center;
      }
      .harness-projects__state--error {
        border: 1px solid var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-projects__list {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-projects__item {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-projects__item-main {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-projects__item-name {
        font-weight: 600;
      }
      .harness-projects__item-key,
      .harness-projects__item-visibility {
        font-size: 0.8rem;
        opacity: 0.8;
      }
      .harness-projects__item-description {
        margin: 0;
        font-size: 0.85rem;
        opacity: 0.85;
      }
      .harness-projects__link {
        align-self: flex-start;
        padding: 0;
        border: none;
        background: transparent;
        color: var(--dcf-alias-brand-primary, Highlight);
        font: inherit;
        text-decoration: underline;
        cursor: pointer;
      }
      .harness-projects__form {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-projects__form-title,
      .harness-projects__form-error,
      .harness-projects__form-actions {
        grid-column: 1 / -1;
      }
      .harness-projects__form-title {
        margin: 0;
        font-size: 1rem;
      }
      .harness-projects__form-error {
        margin: 0;
        color: var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-projects__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.85rem;
      }
      .harness-projects__field input,
      .harness-projects__field textarea,
      .harness-projects__field select {
        min-height: 36px;
        padding: 0.4rem 0.55rem;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 20%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-projects__form-actions {
        display: flex;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      @media (max-width: 480px) {
        .harness-projects {
          padding: var(--dcf-alias-space-2, 0.5rem);
        }
        .harness-projects__form {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
})
export class HarnessProjectsPage {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);

  readonly projects = signal<ProjectView[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly mode = signal<EditorMode>("idle");
  readonly editingId = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ["", [Validators.required, Validators.maxLength(160)]],
    key: ["", [Validators.required, Validators.maxLength(40)]],
    description: [""],
    workspaceId: [""],
    defaultBranch: [""],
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
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  startCreate(): void {
    this.mode.set("create");
    this.editingId.set(null);
    this.formError.set(null);
    this.form.reset({
      name: "",
      key: "",
      description: "",
      workspaceId: "",
      defaultBranch: "",
      visibility: "team",
    });
  }

  startEdit(project: ProjectView): void {
    this.mode.set("edit");
    this.editingId.set(project.id);
    this.formError.set(null);
    this.form.reset({
      name: project.name,
      key: project.key,
      description: project.description ?? "",
      workspaceId: project.workspaceId ?? "",
      defaultBranch: project.defaultBranch ?? "",
      visibility: project.visibility,
    });
  }

  cancel(): void {
    this.mode.set("idle");
    this.editingId.set(null);
    this.formError.set(null);
  }

  save(): void {
    if (this.form.invalid || this.saving()) return;
    const value = this.form.getRawValue();
    const body: CreateProjectRequest = {
      name: value.name.trim(),
      key: value.key.trim(),
      description: value.description.trim() || undefined,
      workspaceId: value.workspaceId.trim() || undefined,
      defaultBranch: value.defaultBranch.trim() || undefined,
      visibility: value.visibility as ProjectVisibility,
    };
    this.saving.set(true);
    this.formError.set(null);
    const id = this.editingId();
    const request$ =
      this.mode() === "edit" && id
        ? this.api.updateProject(id, body as UpdateProjectRequest)
        : this.api.createProject(body);
    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.saving.set(false);
        this.cancel();
        this.load();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.formError.set(harnessErrorMessage(error));
      },
    });
  }
}
