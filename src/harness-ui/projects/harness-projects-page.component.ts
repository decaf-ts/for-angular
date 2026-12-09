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
  TaskView,
  UpdateProjectRequest,
} from "../api/types";

type EditorMode = "idle" | "create" | "edit";

/**
 * @description Harness projects page (`ngx-decaf-harness-projects-page`).
 * @summary Shows a data-backed summary strip and a responsive project card
 * grid (three columns on wide screens, two around tablet, one on mobile), and
 * drives a single on-demand create/edit dialog for a project's name, key,
 * description, workspace, default branch, and visibility. Only metrics the API
 * exposes are shown: total projects plus open/blocked/done task counts derived
 * from the task list. Persistence goes through {@link HarnessUiApi}; the unique
 * project key is enforced server-side and surfaced as a form error.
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
        @if (!error() && !loading() && projects().length) {
          <button
            type="button"
            class="harness-projects__button"
            [disabled]="saving()"
            (click)="startCreate($event)"
          >
            {{ "harness.projects.new" | translate }}
          </button>
        }
      </header>

      @if (error()) {
        <div class="harness-projects__state harness-projects__state--error" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-projects__button" (click)="load()">
            {{ "harness.common.retry" | translate }}
          </button>
        </div>
      } @else {
        @if (loading()) {
          <p class="harness-projects__state" role="status">
            {{ "harness.projects.loading" | translate }}
          </p>
        } @else if (!projects().length && mode() === "idle") {
          <div class="harness-projects__state" role="status">
            <p>{{ "harness.projects.empty" | translate }}</p>
            <button type="button" class="harness-projects__button" (click)="startCreate($event)">
              {{ "harness.projects.new" | translate }}
            </button>
          </div>
        } @else {
          <section
            class="harness-projects__summary"
            [attr.aria-label]="'harness.projects.summary.title' | translate"
          >
            <div class="harness-projects__metric">
              <span class="harness-projects__metric-value">{{ summary().total }}</span>
              <span class="harness-projects__metric-label">
                {{ "harness.projects.summary.projects" | translate }}
              </span>
            </div>
            <div class="harness-projects__metric">
              <span class="harness-projects__metric-value">{{ summary().open }}</span>
              <span class="harness-projects__metric-label">
                {{ "harness.projects.summary.open" | translate }}
              </span>
            </div>
            <div class="harness-projects__metric">
              <span class="harness-projects__metric-value">{{ summary().blocked }}</span>
              <span class="harness-projects__metric-label">
                {{ "harness.projects.summary.blocked" | translate }}
              </span>
            </div>
            <div class="harness-projects__metric">
              <span class="harness-projects__metric-value">{{ summary().done }}</span>
              <span class="harness-projects__metric-label">
                {{ "harness.projects.summary.done" | translate }}
              </span>
            </div>
          </section>

          <ul class="harness-projects__list" role="list">
            @for (project of projects(); track project.id) {
              <li class="harness-projects__item harness-projects__card">
                <div class="harness-projects__item-main">
                  <span class="harness-projects__item-name">{{ project.name }}</span>
                  <span class="harness-projects__item-key">{{ project.key }}</span>
                </div>
                @if (project.description) {
                  <p class="harness-projects__item-description">{{ project.description }}</p>
                }
                <dl class="harness-projects__card-facts">
                  <div class="harness-projects__fact">
                    <dt>{{ "harness.projects.card.workspace" | translate }}</dt>
                    <dd>
                      {{ project.workspaceId || ("harness.projects.card.noWorkspace" | translate) }}
                    </dd>
                  </div>
                  <div class="harness-projects__fact">
                    <dt>{{ "harness.projects.card.openTasks" | translate }}</dt>
                    <dd>{{ openByProject().get(project.id) ?? 0 }}</dd>
                  </div>
                  <div class="harness-projects__fact">
                    <dt>{{ "harness.projects.field.visibility" | translate }}</dt>
                    <dd>
                      <span class="harness-projects__item-visibility harness-projects__pill">
                        {{ "harness.projects.visibility." + project.visibility | translate }}
                      </span>
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  class="harness-projects__link harness-projects__card-edit"
                  [attr.aria-label]="'harness.projects.editNamed' | translate: { name: project.name }"
                  [disabled]="saving()"
                  (click)="startEdit(project, $event)"
                >
                  {{ "harness.common.edit" | translate }}
                </button>
              </li>
            }
          </ul>
        }
      }

      @if (mode() !== "idle") {
        <div
          class="harness-projects__overlay"
          role="presentation"
          (click)="onOverlayClick($event)"
        >
          <section
            #dialog
            class="harness-projects__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-dialog-title"
            (keydown)="onDialogKey($event)"
          >
            <form
              class="harness-projects__form"
              [formGroup]="form"
              (ngSubmit)="save()"
              [attr.aria-label]="(mode() === 'create' ? 'harness.projects.createTitle' : 'harness.projects.editTitle') | translate"
            >
              <h2 id="project-dialog-title" class="harness-projects__form-title">
                {{ (mode() === "create" ? "harness.projects.createTitle" : "harness.projects.editTitle") | translate }}
              </h2>

              @if (formError()) {
                <p class="harness-projects__form-error" role="alert">{{ formError() }}</p>
              }

              <label class="harness-projects__field" for="project-name">
                <span>{{ "harness.projects.field.name" | translate }}</span>
                <input
                  #projectNameInput
                  id="project-name"
                  type="text"
                  formControlName="name"
                  maxlength="160"
                  required
                />
              </label>

              <label class="harness-projects__field" for="project-key">
                <span>{{ "harness.projects.field.key" | translate }}</span>
                <input id="project-key" type="text" formControlName="key" maxlength="40" required />
              </label>

              <label class="harness-projects__field harness-projects__field--wide" for="project-description">
                <span>{{ "harness.projects.field.description" | translate }}</span>
                <textarea id="project-description" formControlName="description" rows="4"></textarea>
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
          </section>
        </div>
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
        flex-wrap: wrap;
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
        color: var(--dcf-alias-text-inverse, #ffffff);
        font: inherit;
        cursor: pointer;
        transition: background-color var(--dcf-alias-motion-fast, 120ms)
          var(--dcf-alias-easing-standard, ease);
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
      .harness-projects__summary {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
      }
      .harness-projects__metric {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        min-width: 0;
      }
      .harness-projects__metric-value {
        font-size: 1.2rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .harness-projects__metric-label {
        font-size: 0.75rem;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .harness-projects__list {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-projects__item {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        min-width: 0;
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
      .harness-projects__item-key {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.8rem;
        padding: 0.05rem 0.4rem;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-projects__item-description {
        margin: 0;
        font-size: 0.85rem;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-projects__card-facts {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dcf-alias-space-3, 0.75rem);
        margin: 0;
      }
      .harness-projects__fact {
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
        min-width: 0;
      }
      .harness-projects__fact dt {
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .harness-projects__fact dd {
        margin: 0;
        font-size: 0.85rem;
      }
      .harness-projects__pill {
        display: inline-flex;
        align-items: center;
        padding: 0.05rem 0.5rem;
        border-radius: 999px;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-layer-2, Canvas);
        font-size: 0.75rem;
      }
      .harness-projects__link {
        align-self: flex-start;
        margin-top: auto;
        min-height: 36px;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: transparent;
        color: var(--dcf-alias-brand-primary, Highlight);
        font: inherit;
        cursor: pointer;
      }
      .harness-projects__link:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-projects__overlay {
        position: fixed;
        inset: 0;
        z-index: var(--dcf-z-overlay, 1000);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--dcf-alias-space-4, 1rem);
        background: var(--dcf-alias-surface-scrim, color-mix(in srgb, CanvasText 40%, transparent));
      }
      .harness-projects__dialog {
        width: min(640px, 100%);
        max-height: min(90vh, 720px);
        overflow: auto;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        box-shadow: var(--dcf-alias-elevation-overlay, 0 24px 48px rgba(0, 0, 0, 0.24));
      }
      .harness-projects__form {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-4, 1rem);
      }
      .harness-projects__form-title,
      .harness-projects__form-error,
      .harness-projects__form-actions,
      .harness-projects__field--wide {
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
      .harness-projects__field textarea {
        min-height: 6rem;
        resize: vertical;
      }
      .harness-projects__form-actions {
        display: flex;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      @media (max-width: 1024px) {
        .harness-projects__list {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 640px) {
        .harness-projects {
          padding: var(--dcf-alias-space-2, 0.5rem);
        }
        .harness-projects__summary {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .harness-projects__list {
          grid-template-columns: minmax(0, 1fr);
        }
        .harness-projects__form {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .harness-projects__button {
          transition: none;
        }
      }
    `,
  ],
})
export class HarnessProjectsPage {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>("projectNameInput");
  private readonly dialogRef = viewChild<ElementRef<HTMLElement>>("dialog");

  private lastTrigger: HTMLElement | null = null;

  readonly projects = signal<ProjectView[]>([]);
  readonly tasks = signal<TaskView[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly mode = signal<EditorMode>("idle");
  readonly editingId = signal<string | null>(null);

  readonly summary = computed(() => {
    const tasks = this.tasks();
    let open = 0;
    let blocked = 0;
    let done = 0;
    for (const task of tasks) {
      if (task.status === "done") {
        done += 1;
      } else if (task.status === "cancelled") {
        continue;
      } else {
        open += 1;
        if (task.status === "blocked") blocked += 1;
      }
    }
    return { total: this.projects().length, open, blocked, done };
  });

  readonly openByProject = computed(() => {
    const counts = new Map<string, number>();
    for (const task of this.tasks()) {
      if (task.status === "done" || task.status === "cancelled") continue;
      const projectId = task.projectId;
      if (!projectId) continue;
      counts.set(projectId, (counts.get(projectId) ?? 0) + 1);
    }
    return counts;
  });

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
          this.loadTasks();
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  /**
   * @description Load the task list used to derive per-project metrics.
   * @summary Populates {@link HarnessProjectsPage.tasks}; a failed request
   * falls back to an empty list so the cards still render.
   * @returns {void}
   */
  loadTasks(): void {
    this.api
      .tasks()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tasks) => this.tasks.set(tasks),
        error: () => this.tasks.set([]),
      });
  }

  /**
   * @description Open the dialog in create mode with a blank form.
   * @param {Event} [trigger] - the event that opened the dialog, remembered so
   * focus can be restored on close.
   * @returns {void}
   */
  startCreate(trigger?: Event): void {
    this.rememberTrigger(trigger);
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
    this.focusName();
  }

  /**
   * @description Open the dialog in edit mode pre-filled from a project.
   * @param {ProjectView} project - the project to edit.
   * @param {Event} [trigger] - the event that opened the dialog, remembered for
   * focus restoration.
   * @returns {void}
   */
  startEdit(project: ProjectView, trigger?: Event): void {
    this.rememberTrigger(trigger);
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
    this.focusName();
  }

  cancel(): void {
    this.mode.set("idle");
    this.editingId.set(null);
    this.formError.set(null);
    this.restoreTrigger();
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

  /**
   * @description Close the dialog when the backdrop itself is clicked.
   * @param {MouseEvent} event - the backdrop click event.
   * @returns {void}
   */
  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.cancel();
  }

  /**
   * @description Handle dialog keyboard behavior.
   * @summary Closes on Escape and traps Tab focus within the dialog.
   * @param {KeyboardEvent} event - the keydown event inside the dialog.
   * @returns {void}
   */
  onDialogKey(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      this.cancel();
      return;
    }
    if (event.key !== "Tab") return;
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog) return;
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private rememberTrigger(trigger?: Event): void {
    const target = trigger?.currentTarget;
    if (target instanceof HTMLElement) {
      this.lastTrigger = target;
      return;
    }
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      this.lastTrigger = document.activeElement;
    }
  }

  private restoreTrigger(): void {
    const trigger = this.lastTrigger;
    this.lastTrigger = null;
    if (trigger) {
      setTimeout(() => trigger.focus(), 0);
    }
  }

  private focusName(): void {
    setTimeout(() => this.nameInput()?.nativeElement?.focus(), 0);
  }
}
