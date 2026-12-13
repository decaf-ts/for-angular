import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor';
import { TerminalSurfaceComponent, type TerminalInteractionSnapshot } from '@decaf-ts/for-angular/terminal';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import { HarnessScopedCredentialsComponent } from '../projects/harness-scoped-credentials.component';
import { HarnessScopedIntegrationsComponent } from '../projects/harness-scoped-integrations.component';
import type { ProjectView, WorkspaceDirectoryEntry, WorkspaceDirectoryResult, WorkspaceView } from '../api/types';

/**
 * @description Harness workspaces page (`ngx-decaf-harness-workspaces-page`).
 * @summary Browses the registered workspaces alongside a read-only file tree.
 * Selecting a workspace loads its directory entries; opening a directory
 * navigates the tree and opening a file reads a bounded text preview. Reads go
 * through {@link HarnessUiApi} and never mutate the workspace.
 * @class HarnessWorkspacesPage
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-workspaces-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DcfTranslatePipe,
    DcfCodeEditorComponent,
    TerminalSurfaceComponent,
    HarnessScopedCredentialsComponent,
    HarnessScopedIntegrationsComponent,
  ],
  host: { class: 'harness-workspaces' },
  template: `
    <section class="harness-workspaces" data-testid="workspaces-page">
      <header class="harness-workspaces__header">
        <h1 class="harness-workspaces__title">
          {{ 'harness.workspaces.title' | translate }}
        </h1>
      </header>

      @if (error()) {
        <div class="harness-workspaces__state harness-workspaces__state--error" role="alert">
          <p>{{ error() }}</p>
          <button
            type="button"
            class="harness-workspaces__button"
            data-testid="workspaces-retry"
            (click)="loadWorkspaces()"
          >
            {{ 'harness.common.retry' | translate }}
          </button>
        </div>
      } @else {
        @if (activeId()) {
          <section
            class="harness-workspaces__resources"
            data-testid="workspace-resources"
            [attr.aria-label]="'harness.workspaces.resources' | translate"
          >
            <div class="harness-workspaces__projects">
              <h2 class="harness-workspaces__section-title">
                {{ 'harness.workspaces.projects.title' | translate }}
              </h2>
              @if (projectsLoading()) {
                <p class="harness-workspaces__empty" role="status">
                  {{ 'harness.workspaces.projects.loading' | translate }}
                </p>
              } @else if (projectsError()) {
                <div role="alert" class="harness-workspaces__state harness-workspaces__state--error">
                  <p>{{ projectsError() }}</p>
                  <button
                    type="button"
                    class="harness-workspaces__button"
                    data-testid="workspace-projects-retry"
                    (click)="loadProjects()"
                  >
                    {{ 'harness.common.retry' | translate }}
                  </button>
                </div>
              } @else if (!projects().length) {
                <p class="harness-workspaces__empty" role="status" data-testid="workspace-projects-empty">
                  {{ 'harness.workspaces.projects.empty' | translate }}
                </p>
              } @else {
                <ul class="harness-workspaces__project-list" role="list">
                  @for (project of projects(); track project.id) {
                    <li class="harness-workspaces__project" [attr.data-testid]="'workspace-project-' + project.id">
                      <span class="harness-workspaces__project-name">{{ project.name }}</span>
                      <span class="harness-workspaces__project-key">{{ project.key }}</span>
                    </li>
                  }
                </ul>
              }
            </div>
            <ngx-decaf-harness-scoped-credentials
              scopeKind="workspace"
              [scopeId]="activeId()"
            ></ngx-decaf-harness-scoped-credentials>
            <ngx-decaf-harness-scoped-integrations
              scopeKind="workspace"
              [scopeId]="activeId()"
            ></ngx-decaf-harness-scoped-integrations>
          </section>
        }
        <div class="harness-workspaces__layout">
          <nav class="harness-workspaces__list" [attr.aria-label]="'harness.workspaces.list' | translate">
            @if (loading()) {
              <p role="status">{{ 'harness.workspaces.loading' | translate }}</p>
            } @else if (!workspaces().length) {
              <p class="harness-workspaces__empty" role="status">
                {{ 'harness.workspaces.empty' | translate }}
              </p>
            } @else {
              <ul role="list">
                @for (workspace of workspaces(); track workspace.workspaceId) {
                  <li>
                    <button
                      type="button"
                      class="harness-workspaces__workspace"
                      [attr.data-testid]="'workspace-' + workspace.workspaceId"
                      [class.is-active]="workspace.workspaceId === activeId()"
                      [attr.aria-current]="workspace.workspaceId === activeId() ? 'true' : null"
                      (click)="selectWorkspace(workspace)"
                    >
                      <span class="harness-workspaces__workspace-title">{{ workspace.title }}</span>
                      <span class="harness-workspaces__workspace-path">{{ workspace.path }}</span>
                    </button>
                  </li>
                }
              </ul>
            }
          </nav>

          <section class="harness-workspaces__files" [attr.aria-label]="'harness.workspaces.files' | translate">
            @if (!activeId()) {
              <p class="harness-workspaces__empty" role="status">
                {{ 'harness.workspaces.pick' | translate }}
              </p>
            } @else if (filesError()) {
              <div role="alert" class="harness-workspaces__state harness-workspaces__state--error">
                <p>{{ filesError() }}</p>
                <button type="button" class="harness-workspaces__button" (click)="reloadFiles()">
                  {{ 'harness.common.retry' | translate }}
                </button>
              </div>
            } @else {
              <div class="harness-workspaces__files-header">
                <span class="harness-workspaces__path">{{ currentPath() }}</span>
              </div>
              @if (filesLoading()) {
                <p role="status">{{ 'harness.workspaces.filesLoading' | translate }}</p>
              } @else if (!files().length) {
                <p class="harness-workspaces__empty" role="status">
                  {{ 'harness.workspaces.filesEmpty' | translate }}
                </p>
              } @else {
                <ul class="harness-workspaces__entries" role="list">
                  @for (entry of files(); track entry.path) {
                    <li>
                      <button
                        type="button"
                        class="harness-workspaces__entry"
                        [class.is-directory]="entry.type === 'directory'"
                        (click)="openEntry(entry)"
                      >
                        <span aria-hidden="true" class="harness-workspaces__entry-icon">
                          {{ entry.type === 'directory' ? '▸' : '·' }}
                        </span>
                        <span>{{ entry.name }}</span>
                      </button>
                    </li>
                  }
                </ul>
              }
            }
          </section>

          <section class="harness-workspaces__editor" [attr.aria-label]="'harness.workspaces.editor' | translate">
            <div class="harness-workspaces__files-header">
              <span class="harness-workspaces__path">{{ activeFilePath() ?? currentPath() }}</span>
            </div>
            @if (fileError()) {
              <div class="harness-workspaces__state harness-workspaces__state--error" role="alert">
                <p>{{ fileError() }}</p>
                <button type="button" class="harness-workspaces__button" (click)="reloadActiveFile()">
                  {{ 'harness.common.retry' | translate }}
                </button>
              </div>
            } @else if (fileLoading()) {
              <p class="harness-workspaces__empty" role="status">
                {{ 'harness.workspaces.fileLoading' | translate }}
              </p>
            } @else if (activeFilePath()) {
              <div class="harness-workspaces__editor-surface">
                <app-code-editor
                  class="harness-workspaces__code"
                  mode="code"
                  [code]="fileContent()"
                  [ariaLabel]="'harness.workspaces.editor' | translate"
                  [placeholder]="'harness.workspaces.editorPlaceholder' | translate"
                ></app-code-editor>
              </div>
            } @else {
              <div class="harness-workspaces__editor-surface harness-workspaces__editor-surface--empty">
                <p class="harness-workspaces__empty" role="status">
                  {{ 'harness.workspaces.editorPlaceholder' | translate }}
                </p>
              </div>
            }
            <div class="harness-workspaces__terminal" [attr.aria-label]="'harness.workspaces.terminal' | translate">
              <ngx-decaf-terminal-surface
                [interactions]="terminalInteractions()"
                [title]="'harness.workspaces.terminal' | translate"
                [disabled]="true"
              ></ngx-decaf-terminal-surface>
            </div>
          </section>
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-workspaces {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        height: 100%;
        padding: var(--dcf-alias-space-3, 0.75rem);
      }
      .harness-workspaces__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .harness-workspaces__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
      }
      .harness-workspaces__layout {
        display: grid;
        grid-template-columns: minmax(180px, 220px) minmax(200px, 260px) minmax(0, 1fr);
        gap: var(--dcf-alias-space-3, 0.75rem);
        min-height: 0;
        flex: 1;
      }
      .harness-workspaces__resources {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        align-items: start;
      }
      .harness-workspaces__projects {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
      }
      .harness-workspaces__section-title {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 600;
      }
      .harness-workspaces__project-list {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-workspaces__project {
        display: flex;
        align-items: baseline;
        gap: 0.4rem;
        padding: 0.25rem 0.35rem;
        border-radius: var(--dcf-alias-radius-sm, 0.5rem);
        background: var(--dcf-alias-surface-layer-2, Canvas);
      }
      .harness-workspaces__project-name {
        font-weight: 500;
      }
      .harness-workspaces__project-key {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        opacity: 0.75;
      }
      .harness-workspaces__list,
      .harness-workspaces__files,
      .harness-workspaces__editor {
        min-width: 0;
        min-height: 0;
        overflow: auto;
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-workspaces__editor {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        overflow: hidden;
      }
      .harness-workspaces__editor-surface {
        min-height: 0;
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .harness-workspaces__editor-surface--empty {
        align-items: center;
        justify-content: center;
        padding: var(--dcf-alias-space-4, 1rem);
        border: 1px dashed var(--dcf-alias-border-strong, color-mix(in srgb, CanvasText 18%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        text-align: center;
      }
      .harness-workspaces__code {
        display: block;
        width: 100%;
        height: 100%;
        flex: 1 1 auto;
        min-height: 0;
        --code-editor-height: 100%;
        --code-editor-min-height: 100%;
      }
      .harness-workspaces__terminal {
        min-height: 120px;
        max-height: 30%;
        flex: none;
        overflow: auto;
      }
      .harness-workspaces__list ul,
      .harness-workspaces__entries {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-workspaces__workspace,
      .harness-workspaces__entry {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        width: 100%;
        min-height: 36px;
        padding: 0.35rem 0.5rem;
        border: 1px solid transparent;
        border-radius: var(--dcf-alias-radius-sm, 0.5rem);
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .harness-workspaces__workspace:hover,
      .harness-workspaces__entry:hover {
        background: var(--dcf-alias-surface-interactive-hover, color-mix(in srgb, CanvasText 8%, transparent));
      }
      .harness-workspaces__workspace.is-active {
        border-color: var(--dcf-alias-brand-primary, Highlight);
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 14%, transparent));
      }
      .harness-workspaces__workspace:focus-visible,
      .harness-workspaces__entry:focus-visible,
      .harness-workspaces__button:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-workspaces__workspace-title {
        font-weight: 500;
      }
      .harness-workspaces__workspace-path,
      .harness-workspaces__path {
        font-size: 0.72rem;
        opacity: 0.75;
        word-break: break-all;
      }
      .harness-workspaces__workspace {
        flex-direction: column;
        align-items: flex-start;
      }
      .harness-workspaces__entry.is-directory {
        font-weight: 500;
      }
      .harness-workspaces__files-header {
        margin-bottom: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-workspaces__state {
        padding: var(--dcf-alias-space-3, 0.75rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        text-align: center;
      }
      .harness-workspaces__state--error {
        color: var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-workspaces__empty {
        margin: 0;
        opacity: 0.8;
        font-size: 0.85rem;
      }
      .harness-workspaces__button {
        min-height: 34px;
        margin-top: var(--dcf-alias-space-2, 0.5rem);
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      @media (max-width: 900px) {
        .harness-workspaces__layout {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        }
        .harness-workspaces__editor {
          grid-column: 1 / -1;
        }
      }
      @media (max-width: 520px) {
        .harness-workspaces {
          padding: var(--dcf-alias-space-2, 0.5rem);
        }
        .harness-workspaces__layout {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
})
export class HarnessWorkspacesPage {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  /** Terminal interaction snapshots forwarded to the terminal surface. */
  readonly terminalInteractions = input<TerminalInteractionSnapshot[]>([]);

  readonly workspaces = signal<WorkspaceView[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly activeId = signal<string | null>(null);

  readonly projects = signal<ProjectView[]>([]);
  readonly projectsLoading = signal(false);
  readonly projectsError = signal<string | null>(null);

  readonly files = signal<WorkspaceDirectoryEntry[]>([]);
  readonly filesLoading = signal(false);
  readonly filesError = signal<string | null>(null);
  readonly currentPath = signal('.');

  readonly fileLoading = signal(false);
  readonly fileError = signal<string | null>(null);
  readonly fileContent = signal('');
  readonly activeFilePath = signal<string | null>(null);

  constructor() {
    this.loadWorkspaces();
  }

  loadWorkspaces(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .workspaces()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (workspaces) => {
          this.workspaces.set(workspaces);
          this.loading.set(false);
          const first = workspaces[0];
          if (first && !this.activeId()) this.selectWorkspace(first);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  selectWorkspace(workspace: WorkspaceView): void {
    this.activeId.set(workspace.workspaceId);
    this.currentPath.set('.');
    this.fileContent.set('');
    this.activeFilePath.set(null);
    this.fileError.set(null);
    this.files.set([]);
    this.projects.set([]);
    this.projectsError.set(null);
    this.loadFiles('.');
    this.loadProjects();
  }

  /**
   * @description Load the projects assigned to the active workspace.
   * @summary Uses the P9-N reverse lookup `GET /workspaces/:id/projects` so the
   * workspace screen shows its real project assignment instead of a placeholder.
   * @returns {void}
   */
  loadProjects(): void {
    const workspaceId = this.activeId();
    if (!workspaceId) {
      this.projects.set([]);
      return;
    }
    this.projectsLoading.set(true);
    this.projectsError.set(null);
    this.api
      .workspaceProjects(workspaceId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => {
          this.projects.set(projects);
          this.projectsLoading.set(false);
        },
        error: (error: unknown) => {
          this.projectsError.set(harnessErrorMessage(error));
          this.projectsLoading.set(false);
        },
      });
  }

  reloadFiles(): void {
    this.loadFiles(this.currentPath());
  }

  /**
   * @description Re-read the currently open file, if any.
   * @summary No-op when no file is open; otherwise re-fetches the active file
   * through {@link HarnessUiApi} to recover from a failed read.
   * @returns {void}
   */
  reloadActiveFile(): void {
    const path = this.activeFilePath();
    if (path) this.openFile(path);
  }

  loadFiles(path: string): void {
    const workspaceId = this.activeId();
    if (!workspaceId) return;
    this.filesLoading.set(true);
    this.filesError.set(null);
    this.api
      .workspaceFiles(workspaceId, { path })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result: WorkspaceDirectoryResult) => {
          this.files.set(result.entries);
          this.currentPath.set(result.path);
          this.filesLoading.set(false);
        },
        error: (error: unknown) => {
          this.filesError.set(harnessErrorMessage(error));
          this.filesLoading.set(false);
        },
      });
  }

  openEntry(entry: WorkspaceDirectoryEntry): void {
    if (entry.type === 'directory') {
      this.loadFiles(entry.path);
      return;
    }
    this.openFile(entry.path);
  }

  openFile(path: string): void {
    const workspaceId = this.activeId();
    if (!workspaceId) return;
    this.activeFilePath.set(path);
    this.fileLoading.set(true);
    this.fileError.set(null);
    this.api
      .workspaceFile(workspaceId, { path })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (file) => {
          this.fileContent.set(file.text);
          this.fileLoading.set(false);
        },
        error: (error: unknown) => {
          this.fileError.set(harnessErrorMessage(error));
          this.fileLoading.set(false);
        },
      });
  }
}
