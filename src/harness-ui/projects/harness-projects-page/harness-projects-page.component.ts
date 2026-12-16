/**
 * @module harness-ui/projects/harness-projects-page/harness-projects-page.component
 * @description Harness projects page (`ngx-decaf-harness-projects-page`).
 * @summary Data-backed project catalog page of the harness workspace. Renders a summary strip, a
 * searchable sidebar, a responsive project card grid, an activity table and a project inspector
 * through the external template and the {@link harnessProjectsPageTheme} slots; the host palette
 * follows {@link NgxMediaService}. Drives a single on-demand create/edit dialog for a project's
 * name, key, description, workspace, default branch and visibility. Only metrics the API exposes
 * are shown: total projects plus open/blocked/done task counts derived from the task list.
 * Persistence goes through {@link HarnessUiApi}; the unique project key is enforced server-side and
 * surfaced as a form error. The per-project identity colour is one of the five palette tones of
 * `theme.markTones`, selected with a stable name hash.
 */
import { CommonModule } from '@angular/common';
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
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { TranslateService } from '@ngx-translate/core';
import { of, switchMap } from 'rxjs';
import { HarnessUiApi } from '../../api/harness-api.service';
import { harnessErrorMessage } from '../../api/errors';
import type { HarnessCostRow } from '../../ai/types';
import { HarnessWorkspacePickerComponent } from '../harness-workspace-picker/harness-workspace-picker.component';
import type {
  CreateProjectRequest,
  ProjectView,
  ProjectVisibility,
  TaskView,
  UpdateProjectRequest,
  WorkspaceView,
} from '../../api/types';
import type { EditorMode, IHarnessProjectsPageTheme, ProjectHealthTone } from './theme';
import { harnessProjectsPageTheme } from './theme';

/**
 * @description Harness projects page (`ngx-decaf-harness-projects-page`).
 * @summary Shows a data-backed summary strip and a responsive project card
 * grid (three columns on wide screens, two around tablet, one on mobile), and
 * drives a single on-demand create/edit dialog for a project's name, key,
 * description, workspace, default branch, and visibility. Only metrics the API
 * exposes are shown: total projects plus open/blocked/done task counts derived
 * from the task list. Persistence goes through {@link HarnessUiApi}; the unique
 * project key is enforced server-side and surfaced as a form error. Every visual
 * class comes from {@link harnessProjectsPageTheme}, the host palette follows
 * {@link NgxMediaService}, and the project identity colours are the five palette
 * tones selected by {@link HarnessProjectsPage.projectMarkTone}.
 *
 * Data-testids (`harness-projects-page`, `projects-*`, `project-*` and the
 * `dcf-` ids) are the verification contract.
 * @class HarnessProjectsPage
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-projects-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, DcfTranslatePipe, ReactiveFormsModule, HarnessWorkspacePickerComponent],
  templateUrl: './harness-projects-page.component.html',
  styleUrl: './harness-projects-page.component.scss',
})
export class HarnessProjectsPage implements IDecafComponent {
  /** Theme slots of the projects page. */
  protected readonly theme: IHarnessProjectsPageTheme = harnessProjectsPageTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('projectNameInput');
  private readonly dialogRef = viewChild<ElementRef<HTMLElement>>('dialog');

  private lastTrigger: HTMLElement | null = null;

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-projects-page-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  readonly projects = signal<ProjectView[]>([]);
  readonly tasks = signal<TaskView[]>([]);
  readonly workspaces = signal<WorkspaceView[]>([]);
  readonly costRows = signal<readonly HarnessCostRow[]>([]);
  readonly search = signal('');
  readonly selectedProjectId = signal<string | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly mode = signal<EditorMode>('idle');
  readonly editingId = signal<string | null>(null);
  readonly pendingReassign = signal<{ from: string; to: string } | null>(null);

  readonly summary = computed(() => {
    const tasks = this.tasks();
    let open = 0;
    let blocked = 0;
    let done = 0;
    let running = 0;
    for (const task of tasks) {
      if (task.status === 'done') {
        done += 1;
      } else if (task.status === 'cancelled') {
        continue;
      } else {
        open += 1;
        if (task.status === 'blocked') blocked += 1;
        if (task.status === 'in_progress') running += 1;
      }
    }
    const withWorkspace = this.projects().filter((project) => Boolean(project.workspaceId)).length;
    return { total: this.projects().length, open, blocked, done, running, withWorkspace };
  });

  readonly filteredProjects = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) return this.projects();
    return this.projects().filter(
      (project) =>
        project.name.toLowerCase().includes(query) ||
        project.key.toLowerCase().includes(query) ||
        (project.description ?? '').toLowerCase().includes(query)
    );
  });

  readonly selectedProject = computed<ProjectView | null>(() => {
    const id = this.selectedProjectId();
    return this.projects().find((project) => project.id === id) ?? this.projects()[0] ?? null;
  });

  readonly totalSpend = computed(() => this.money(this.costRows().reduce((sum, row) => sum + (row.totalCost ?? 0), 0)));

  readonly runningByProject = computed(() => this.countByProject('in_progress'));
  readonly blockedByProject = computed(() => this.countByProject('blocked'));

  readonly openByProject = computed(() => {
    const counts = new Map<string, number>();
    for (const task of this.tasks()) {
      if (task.status === 'done' || task.status === 'cancelled') continue;
      const projectId = task.projectId;
      if (!projectId) continue;
      counts.set(projectId, (counts.get(projectId) ?? 0) + 1);
    }
    return counts;
  });

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  /** Counts tasks in one status per project id. */
  private countByProject(status: TaskView['status']): Map<string, number> {
    const counts = new Map<string, number>();
    for (const task of this.tasks()) {
      if (task.status !== status || !task.projectId) continue;
      counts.set(task.projectId, (counts.get(task.projectId) ?? 0) + 1);
    }
    return counts;
  }

  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  selectProject(project: ProjectView): void {
    this.selectedProjectId.set(project.id);
  }

  workspaceLabel(project: ProjectView): string {
    if (!project.workspaceId) return this.translate.instant('harness.projects.card.noWorkspace');
    const workspace = this.workspaces().find((row) => row.workspaceId === project.workspaceId);
    if (!workspace) return project.key;
    const path = workspace.path ?? workspace.title;
    const tail = path.split(/[/\\]/).filter(Boolean).pop();
    return tail ?? workspace.title ?? project.key;
  }

  private money(value: number): string {
    try {
      return new Intl.NumberFormat([], { style: 'currency', currency: 'USD' }).format(value);
    } catch {
      return `$${value.toFixed(2)}`;
    }
  }

  private projectCost(projectId: string): number {
    return this.costRows().reduce((sum, row) => (row.projectId === projectId ? sum + (row.totalCost ?? 0) : sum), 0);
  }

  spendFor(projectId: string): string {
    return this.money(this.projectCost(projectId));
  }

  agentsFor(projectId: string): readonly string[] {
    const names = new Set<string>();
    for (const task of this.tasks()) {
      if (task.projectId !== projectId) continue;
      if (task.assignee) names.add(task.assignee);
    }
    return [...names].slice(0, 5);
  }

  topAgent(projectId: string): string {
    const counts = new Map<string, number>();
    for (const task of this.tasks()) {
      if (task.projectId !== projectId || !task.assignee) continue;
      counts.set(task.assignee, (counts.get(task.assignee) ?? 0) + 1);
    }
    let best = '';
    let bestCount = 0;
    for (const [name, count] of counts) {
      if (count > bestCount) {
        best = name;
        bestCount = count;
      }
    }
    return best || this.translate.instant('harness.projects.table.none');
  }

  healthTone(project: ProjectView): ProjectHealthTone {
    if (!project.workspaceId) return 'warning';
    if ((this.blockedByProject().get(project.id) ?? 0) > 0) return 'warning';
    return 'success';
  }

  healthLabel(project: ProjectView): string {
    const tone = this.healthTone(project);
    return this.translate.instant(
      tone === 'success'
        ? 'harness.projects.health.healthy'
        : tone === 'warning'
          ? 'harness.projects.health.attention'
          : 'harness.projects.health.blocked'
    );
  }

  initials(label: string): string {
    const words = label
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean);
    if (!words.length) return '–';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  /**
   * @description Palette tone painted on a project's mark, sidebar dot and avatar.
   * @summary Keeps the previous name hash so the tone is stable per project name,
   * and selects one of the five palette backgrounds of `theme.markTones`; the
   * former runtime colour gradient is forbidden by the component contract.
   * @param {ProjectView} project - the project whose identity is painted.
   * @returns {string} The theme class string of the selected tone.
   */
  projectMarkTone(project: ProjectView): string {
    let hash = 0;
    for (const char of project.name) hash = (hash * 31 + char.charCodeAt(0)) % 360;
    return this.theme.markTones[hash % this.theme.markTones.length];
  }

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(160)]],
    key: ['', [Validators.required, Validators.maxLength(40)]],
    description: [''],
    workspaceId: [''],
    defaultBranch: [''],
    visibility: ['team'],
  });

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
    this.load();
    this.loadWorkspaces();
    this.loadCosts();
  }

  private loadCosts(): void {
    if (typeof this.api.aiCostRows !== 'function') {
      this.costRows.set([]);
      return;
    }
    this.api
      .aiCostRows()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => this.costRows.set(rows ?? []),
        error: () => this.costRows.set([]),
      });
  }

  /**
   * @description Load the registered workspace catalog backing the picker.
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

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .projects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => {
          this.projects.set(projects);
          if (!this.selectedProjectId() && projects.length) {
            this.selectedProjectId.set(projects[0].id);
          }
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
    this.mode.set('create');
    this.editingId.set(null);
    this.formError.set(null);
    this.pendingReassign.set(null);
    this.form.reset({
      name: '',
      key: '',
      description: '',
      workspaceId: '',
      defaultBranch: '',
      visibility: 'team',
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
    this.mode.set('edit');
    this.editingId.set(project.id);
    this.formError.set(null);
    this.pendingReassign.set(null);
    this.form.reset({
      name: project.name,
      key: project.key,
      description: project.description ?? '',
      workspaceId: project.workspaceId ?? '',
      defaultBranch: project.defaultBranch ?? '',
      visibility: project.visibility,
    });
    this.focusName();
  }

  cancel(): void {
    this.mode.set('idle');
    this.editingId.set(null);
    this.formError.set(null);
    this.pendingReassign.set(null);
    this.restoreTrigger();
  }

  /**
   * @description Apply the pending reassign after the inline confirmation.
   * @returns {void}
   */
  confirmReassign(): void {
    this.save(true);
  }

  /**
   * @description Discard the pending reassign confirmation.
   * @returns {void}
   */
  cancelReassign(): void {
    this.pendingReassign.set(null);
  }

  /**
   * @description Create or update the project.
   * @summary A create carries the workspace in the create body. An edit saves
   * the non-workspace fields through `updateProject`, then reconciles a changed
   * assignment through the P9-N assign/clear endpoints. Moving a project from
   * one workspace to another asks for inline confirmation first.
   * @param {boolean} [reassignConfirmed] - whether the user confirmed a move.
   * @returns {void}
   */
  save(reassignConfirmed = false): void {
    if (this.form.invalid || this.saving()) return;
    const value = this.form.getRawValue();
    const id = this.editingId();
    const editing = this.mode() === 'edit' && Boolean(id);
    const current = editing ? (this.projects().find((project) => project.id === id)?.workspaceId ?? '') : '';
    const next = value.workspaceId.trim();
    if (editing && next !== current && current && !reassignConfirmed) {
      this.pendingReassign.set({ from: current, to: next });
      return;
    }
    this.pendingReassign.set(null);
    const base = {
      name: value.name.trim(),
      key: value.key.trim(),
      description: value.description.trim() || undefined,
      defaultBranch: value.defaultBranch.trim() || undefined,
      visibility: value.visibility as ProjectVisibility,
    };
    this.saving.set(true);
    this.formError.set(null);
    if (!editing) {
      const body: CreateProjectRequest = { ...base, workspaceId: next || undefined };
      this.api
        .createProject(body)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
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
      return;
    }
    this.api
      .updateProject(id as string, base as UpdateProjectRequest)
      .pipe(
        switchMap((updated) => {
          if (next === current) return of(updated);
          const workspace$ = next
            ? this.api.assignProjectWorkspace(id as string, next, reassignConfirmed)
            : this.api.clearProjectWorkspace(id as string);
          return workspace$.pipe(switchMap((assigned) => of({ ...updated, workspaceId: assigned.workspaceId })));
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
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
    if (event.key === 'Escape') {
      event.preventDefault();
      this.cancel();
      return;
    }
    if (event.key !== 'Tab') return;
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
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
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
