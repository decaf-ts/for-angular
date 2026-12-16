import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { TranslateService } from '@ngx-translate/core';
import { TerminalSurfaceComponent, type TerminalInteractionSnapshot } from '@decaf-ts/for-angular/terminal';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import { HarnessScopedCredentialsComponent } from '../projects/harness-scoped-credentials/harness-scoped-credentials.component';
import { HarnessScopedIntegrationsComponent } from '../projects/harness-scoped-integrations/harness-scoped-integrations.component';
import type {
  ProjectView,
  SessionSummary,
  WorkspaceDirectoryEntry,
  WorkspaceDirectoryResult,
  WorkspacePickerEntry,
  WorkspaceView,
} from '../api/types';
import { HarnessFilePreviewComponent, filePreviewKind } from './harness-file-preview/harness-file-preview.component';
import type { HarnessFilePreviewKind } from './harness-file-preview/theme';
import {
  buildWorkspaceSessionRows,
  isActiveArchiveConflict,
  mergeArchivedSessionIds,
  summarizeWorkspaceIndex,
  withoutArchivedSessionId,
  type WorkspaceIndexSummary,
  type WorkspaceSessionRow,
} from './workspace-activity-model';

/**
 * @description Harness workspaces page (`ngx-decaf-harness-workspaces-page`).
 * @summary Browses the registered workspaces alongside a read-only file tree,
 * the active/archived session lists and the bounded-index tag. Selecting a
 * workspace loads its directory entries, its assigned projects, its sessions
 * and the optional B9 activity descriptor; opening a directory navigates the
 * tree and opening a file renders an inline preview (markdown, image, code, or
 * plain text) through {@link HarnessFilePreviewComponent}, fetching raw blobs
 * for images. A new-workspace dialog registers a real folder on disk, optionally
 * assigns it to a project, and offers a server-side folder browser that can
 * create directories; workspace sessions also link to a new `/chat` draft bound
 * to the workspace. Session rows are built
 * from the descriptor when present and otherwise from the durable `sessionIds`
 * plus `GET /sessions`. Archiving and restoring post to the existing
 * `/workspaces/sessions/:id/archive` and `/unarchive` routes, and a running
 * session refused with a 409 offers the `stopActivity` retry. With no sessions
 * and no index status the activity section is not rendered at all. Reads and
 * mutations go through {@link HarnessUiApi}: workspace creation, folder-picker
 * listing/creation, project assignment, and session archive/unarchive.
 * @class HarnessWorkspacesPage
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-workspaces-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DcfTranslatePipe,
    TerminalSurfaceComponent,
    HarnessScopedCredentialsComponent,
    HarnessScopedIntegrationsComponent,
    HarnessFilePreviewComponent,
  ],
  host: { class: 'harness-workspaces' },
  template: `
    <section class="harness-workspaces" data-testid="workspaces-page">
      <header class="harness-workspaces__header">
        <h1 class="harness-workspaces__title">
          {{ 'harness.workspaces.title' | translate }}
        </h1>
        <div class="harness-workspaces__header-actions">
          @if (createNotice(); as notice) {
            <p class="harness-workspaces__notice" role="status" data-testid="new-workspace-success">
              {{ notice }}
            </p>
          }
          <button
            type="button"
            class="harness-workspaces__button harness-workspaces__button--primary"
            data-testid="new-workspace-open"
            (click)="startCreate()"
          >
            {{ 'harness.workspaces.new' | translate }}
          </button>
        </div>
      </header>

      @if (createOpen()) {
        <div class="harness-workspaces__overlay" role="presentation" (click)="onOverlayClick($event)">
          <section
            class="harness-workspaces__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-workspace-title"
            data-testid="new-workspace-form"
            (keydown)="onDialogKeydown($event)"
          >
            <h2 id="new-workspace-title" class="harness-workspaces__section-title">
              {{ 'harness.workspaces.createTitle' | translate }}
            </h2>
            <p class="harness-workspaces__hint">
              {{ 'harness.workspaces.createHint' | translate }}
            </p>
            @if (createError(); as message) {
              <p
                class="harness-workspaces__state harness-workspaces__state--error"
                role="alert"
                data-testid="new-workspace-error"
              >
                {{ message }}
              </p>
            }
            <label class="harness-workspaces__field" for="new-workspace-path">
              <span>{{ 'harness.workspaces.field.path' | translate }}</span>
              <div class="harness-workspaces__path-row">
                <input
                  id="new-workspace-path"
                  type="text"
                  data-testid="new-workspace-path"
                  [value]="newPath()"
                  [attr.placeholder]="'harness.workspaces.field.pathPlaceholder' | translate"
                  required
                  (input)="newPath.set($any($event.target).value)"
                />
                <button
                  type="button"
                  class="harness-workspaces__button"
                  data-testid="new-workspace-browse"
                  (click)="openBrowser()"
                >
                  {{ 'harness.workspaces.field.browse' | translate }}
                </button>
              </div>
            </label>
            <label class="harness-workspaces__field" for="new-workspace-title-input">
              <span>{{ 'harness.workspaces.field.title' | translate }}</span>
              <input
                id="new-workspace-title-input"
                type="text"
                data-testid="new-workspace-title"
                [value]="newTitle()"
                (input)="newTitle.set($any($event.target).value)"
              />
            </label>
            <label class="harness-workspaces__field" for="new-workspace-project">
              <span>{{ 'harness.workspaces.field.project' | translate }}</span>
              <select
                id="new-workspace-project"
                data-testid="new-workspace-project"
                [value]="newProjectId()"
                (change)="newProjectId.set($any($event.target).value)"
              >
                <option value="">{{ 'harness.workspaces.field.noProject' | translate }}</option>
                @for (project of projectsCatalog(); track project.id) {
                  <option [value]="project.id" [selected]="project.id === newProjectId()">
                    {{ project.name }} ({{ project.key }})
                  </option>
                }
              </select>
            </label>

            @if (browseOpen()) {
              <section
                class="harness-workspaces__browser"
                data-testid="new-workspace-browser"
                [attr.aria-label]="'harness.workspaces.field.browse' | translate"
              >
                <header class="harness-workspaces__browser-header">
                  <button
                    type="button"
                    class="harness-workspaces__button harness-workspaces__button--quiet"
                    data-testid="new-workspace-browser-up"
                    [disabled]="browsePath() === '/' || !browsePath()"
                    (click)="browseUp()"
                  >
                    ↑
                  </button>
                  <code class="harness-workspaces__browser-path" data-testid="new-workspace-browser-path">{{
                    browsePath()
                  }}</code>
                  <button
                    type="button"
                    class="harness-workspaces__button"
                    data-testid="new-workspace-browser-use"
                    [disabled]="!browsePath()"
                    (click)="useFolder(browsePath())"
                  >
                    {{ 'harness.workspaces.field.useFolder' | translate }}
                  </button>
                </header>
                @if (browseError(); as message) {
                  <p class="harness-workspaces__state harness-workspaces__state--error" role="alert">{{ message }}</p>
                } @else if (browseLoading()) {
                  <p class="harness-workspaces__empty" role="status">{{ 'harness.workspaces.loading' | translate }}</p>
                } @else if (!browseEntries().length) {
                  <p class="harness-workspaces__empty" role="status">
                    {{ 'harness.workspaces.filesEmpty' | translate }}
                  </p>
                } @else {
                  <ul class="harness-workspaces__browser-list" role="list">
                    @for (entry of browseEntries(); track entry.name) {
                      <li>
                        <button
                          type="button"
                          class="harness-workspaces__browser-entry"
                          [attr.data-testid]="'new-workspace-browser-entry-' + entry.name"
                          (click)="browseInto(entry)"
                        >
                          ▸ {{ entry.name }}
                        </button>
                      </li>
                    }
                  </ul>
                }
                <div class="harness-workspaces__browser-create">
                  <input
                    type="text"
                    data-testid="new-workspace-browser-folder-name"
                    [attr.placeholder]="'harness.workspaces.field.newFolder' | translate"
                    [value]="newFolderName()"
                    (input)="newFolderName.set($any($event.target).value)"
                  />
                  <button
                    type="button"
                    class="harness-workspaces__button"
                    data-testid="new-workspace-browser-create"
                    [disabled]="browseBusy() || !newFolderName().trim()"
                    (click)="createFolder()"
                  >
                    {{ 'harness.workspaces.field.createFolder' | translate }}
                  </button>
                </div>
              </section>
            }

            <div class="harness-workspaces__dialog-actions">
              <button
                type="button"
                class="harness-workspaces__button harness-workspaces__button--primary"
                data-testid="new-workspace-submit"
                [disabled]="creating() || !newPath().trim()"
                (click)="createWorkspace()"
              >
                {{ 'harness.workspaces.field.create' | translate }}
              </button>
              <button
                type="button"
                class="harness-workspaces__button harness-workspaces__button--quiet"
                data-testid="new-workspace-cancel"
                [disabled]="creating()"
                (click)="cancelCreate()"
              >
                {{ 'harness.common.cancel' | translate }}
              </button>
            </div>
          </section>
        </div>
      }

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
        @if (hasActivity()) {
          <section
            class="harness-workspaces__activity"
            data-testid="workspace-activity"
            [attr.aria-label]="'harness.workspaces.activity.title' | translate"
          >
            <header class="harness-workspaces__activity-header">
              <h2 class="harness-workspaces__section-title">
                {{ 'harness.workspaces.activity.title' | translate }}
              </h2>
              @if (indexSummary(); as index) {
                <span
                  class="harness-workspaces__index-tag"
                  data-testid="workspace-index-tag"
                  [attr.data-indexing]="index.complete ? 'complete' : 'running'"
                >
                  <span
                    class="harness-workspaces__index-dot"
                    [class.is-running]="!index.complete"
                    aria-hidden="true"
                  ></span>
                  <span>
                    {{
                      (index.complete
                        ? 'harness.workspaces.activity.indexComplete'
                        : 'harness.workspaces.activity.indexing'
                      ) | translate
                    }}
                    · {{ index.indexed }}/{{ index.limit }}
                    @if (!index.complete) {
                      · {{ index.inFlight }}/{{ index.concurrency }}
                    }
                  </span>
                </span>
              }
              @if (activeSessions().length) {
                <button
                  type="button"
                  class="harness-workspaces__button harness-workspaces__button--quiet"
                  data-testid="workspace-archive-selected"
                  [disabled]="archiveBusy() || !selectedSessionIds().size"
                  (click)="archiveSelected()"
                >
                  {{ 'harness.workspaces.activity.archiveSelected' | translate }}
                  @if (selectedSessionIds().size) {
                    ({{ selectedSessionIds().size }})
                  }
                </button>
              }
            </header>

            @if (archiveError()) {
              <div
                role="alert"
                class="harness-workspaces__state harness-workspaces__state--error"
                data-testid="workspace-activity-error"
              >
                <p>{{ archiveError() }}</p>
                @if (archiveForceAvailable()) {
                  <button
                    type="button"
                    class="harness-workspaces__button"
                    data-testid="workspace-archive-force"
                    [disabled]="archiveBusy()"
                    (click)="archiveSelected(true)"
                  >
                    {{ 'harness.workspaces.activity.archiveStop' | translate }}
                  </button>
                }
              </div>
            } @else if (archiveNotice()) {
              <p class="harness-workspaces__notice" role="status">
                {{ 'harness.workspaces.activity.archivedNotice' | translate }}
              </p>
            }

            @if (activeSessions().length) {
              <ul role="list" class="harness-workspaces__session-list">
                @for (row of activeSessions(); track row.sessionId) {
                  <li
                    class="harness-workspaces__session"
                    [attr.data-testid]="'workspace-session-' + row.sessionId"
                    [attr.data-state]="row.state"
                  >
                    <input
                      type="checkbox"
                      class="harness-workspaces__session-check"
                      [checked]="selectedSessionIds().has(row.sessionId)"
                      (change)="toggleSession(row.sessionId)"
                      [attr.aria-label]="row.title"
                    />
                    <span class="harness-workspaces__session-title">{{ row.title }}</span>
                    <span class="harness-workspaces__session-state" [attr.data-state]="row.state">
                      {{ 'harness.workspaces.activity.state.' + row.state | translate }}
                    </span>
                    @if (row.agent || row.model) {
                      <span class="harness-workspaces__session-meta">{{ row.agent || row.model }}</span>
                    }
                    @if (row.lastActivityAt) {
                      <span class="harness-workspaces__session-meta">{{ formatActivityTime(row.lastActivityAt) }}</span>
                    }
                    @if (row.activity.length) {
                      <span class="harness-workspaces__session-meta">{{ activityKinds(row) }}</span>
                    }
                    <span class="harness-workspaces__session-actions">
                      <button
                        type="button"
                        class="harness-workspaces__button harness-workspaces__button--quiet"
                        [attr.data-testid]="'workspace-session-open-' + row.sessionId"
                        (click)="openSession(row.sessionId)"
                      >
                        {{ 'harness.workspaces.activity.open' | translate }}
                      </button>
                      <button
                        type="button"
                        class="harness-workspaces__button harness-workspaces__button--quiet"
                        [attr.data-testid]="'workspace-session-archive-' + row.sessionId"
                        [disabled]="archiveBusy()"
                        (click)="archiveSession(row.sessionId)"
                      >
                        {{ 'harness.workspaces.activity.archive' | translate }}
                      </button>
                    </span>
                  </li>
                }
              </ul>
            } @else {
              <p class="harness-workspaces__empty" role="status" data-testid="workspace-activity-empty">
                {{ 'harness.workspaces.activity.empty' | translate }}
              </p>
            }

            @if (archivedSessions().length) {
              <details class="harness-workspaces__archived" data-testid="workspace-archived">
                <summary>
                  {{ 'harness.workspaces.activity.archived' | translate }}
                  ({{ archivedSessions().length }})
                </summary>
                <ul role="list" class="harness-workspaces__session-list">
                  @for (row of archivedSessions(); track row.sessionId) {
                    <li
                      class="harness-workspaces__session harness-workspaces__session--archived"
                      [attr.data-testid]="'workspace-archived-session-' + row.sessionId"
                      data-state="archived"
                    >
                      <span class="harness-workspaces__session-title">{{ row.title }}</span>
                      <span class="harness-workspaces__session-state" data-state="archived">
                        {{ 'harness.workspaces.activity.state.archived' | translate }}
                      </span>
                      <button
                        type="button"
                        class="harness-workspaces__button harness-workspaces__button--quiet"
                        [attr.data-testid]="'workspace-session-restore-' + row.sessionId"
                        [disabled]="archiveBusy()"
                        (click)="restoreSession(row.sessionId)"
                      >
                        {{ 'harness.workspaces.activity.restore' | translate }}
                      </button>
                    </li>
                  }
                </ul>
              </details>
            }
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
                <button
                  type="button"
                  class="harness-workspaces__button harness-workspaces__button--quiet"
                  data-testid="workspace-new-session"
                  (click)="openNewSession()"
                >
                  {{ 'harness.workspaces.session.new' | translate }}
                </button>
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
                <ngx-decaf-harness-file-preview
                  [path]="activeFilePath()!"
                  [kind]="previewKind()"
                  [text]="fileContent()"
                  [imageUrl]="fileImageUrl()"
                />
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
      .harness-workspaces__header-actions,
      .harness-workspaces__files-header,
      .harness-workspaces__dialog-actions,
      .harness-workspaces__path-row,
      .harness-workspaces__browser-header,
      .harness-workspaces__browser-create {
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .harness-workspaces__notice {
        margin: 0;
        font-size: 0.78rem;
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .harness-workspaces__button--primary {
        border-color: transparent;
        background: var(--dcf-alias-brand-primary, Highlight);
        color: var(--dcf-alias-text-inverse, #ffffff);
      }
      .harness-workspaces__overlay {
        position: fixed;
        inset: 0;
        z-index: var(--dcf-z-overlay, 1000);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--dcf-alias-space-4, 1rem);
        background: var(--dcf-alias-surface-scrim, color-mix(in srgb, CanvasText 40%, transparent));
      }
      .harness-workspaces__dialog {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        width: min(640px, 100%);
        max-height: min(90vh, 760px);
        overflow: auto;
        padding: var(--dcf-alias-space-4, 1rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-workspaces__hint {
        margin: 0;
        font-size: 0.78rem;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-workspaces__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.82rem;
      }
      .harness-workspaces__field input,
      .harness-workspaces__field select,
      .harness-workspaces__browser-create input {
        width: 100%;
        min-height: 36px;
        padding: 0.4rem 0.55rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 20%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-workspaces__path-row {
        align-items: stretch;
      }
      .harness-workspaces__path-row input {
        flex: 1 1 14rem;
      }
      .harness-workspaces__browser {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
      }
      .harness-workspaces__browser-path {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        font-size: 0.74rem;
      }
      .harness-workspaces__browser-list {
        display: flex;
        flex-direction: column;
        gap: 2px;
        max-height: 200px;
        margin: 0;
        padding: 0;
        overflow: auto;
        list-style: none;
      }
      .harness-workspaces__browser-entry {
        width: 100%;
        min-height: 32px;
        padding: 0.25rem 0.45rem;
        border: 0;
        border-radius: var(--dcf-alias-radius-sm, 0.5rem);
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .harness-workspaces__browser-entry:hover {
        background: var(--dcf-alias-surface-interactive-hover, color-mix(in srgb, CanvasText 8%, transparent));
      }
      .harness-workspaces__preview-image {
        display: block;
        max-width: 100%;
        max-height: 100%;
        margin: auto;
        object-fit: contain;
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
      .harness-workspaces__activity {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
      }
      .harness-workspaces__activity-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-workspaces__index-tag {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.15rem 0.5rem;
        border-radius: 999px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-layer-2, Canvas);
        font-size: 0.72rem;
        font-variant-numeric: tabular-nums;
        opacity: 0.85;
      }
      .harness-workspaces__index-dot {
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 999px;
        background: var(--dcf-alias-state-success, green);
      }
      .harness-workspaces__index-dot.is-running {
        background: var(--dcf-alias-state-warning, DarkOrange);
        animation: harness-workspaces-pulse 1.4s ease-in-out infinite;
      }
      @keyframes harness-workspaces-pulse {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.35;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .harness-workspaces__index-dot.is-running {
          animation: none;
        }
      }
      .harness-workspaces__session-list {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-workspaces__session {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
        padding: 0.35rem 0.5rem;
        border-radius: var(--dcf-alias-radius-sm, 0.5rem);
        background: var(--dcf-alias-surface-layer-2, Canvas);
      }
      .harness-workspaces__session--archived {
        opacity: 0.85;
      }
      .harness-workspaces__session-check {
        width: 1rem;
        height: 1rem;
        accent-color: var(--dcf-alias-brand-primary, Highlight);
      }
      .harness-workspaces__session-check:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-workspaces__session-title {
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .harness-workspaces__session-meta {
        font-size: 0.72rem;
        opacity: 0.75;
      }
      .harness-workspaces__session-state {
        padding: 0.05rem 0.45rem;
        border-radius: 999px;
        font-size: 0.7rem;
        text-transform: capitalize;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
      }
      .harness-workspaces__session-state[data-state='running'] {
        border-color: var(--dcf-alias-state-success, green);
        color: var(--dcf-alias-state-success, green);
      }
      .harness-workspaces__session-state[data-state='waiting'] {
        border-color: var(--dcf-alias-state-warning, DarkOrange);
        color: var(--dcf-alias-state-warning, DarkOrange);
      }
      .harness-workspaces__session-state[data-state='archived'] {
        opacity: 0.7;
      }
      .harness-workspaces__session-actions {
        display: inline-flex;
        gap: 0.25rem;
        margin-left: auto;
      }
      .harness-workspaces__archived {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .harness-workspaces__archived summary {
        cursor: pointer;
        font-size: 0.82rem;
        opacity: 0.85;
      }
      .harness-workspaces__notice {
        margin: 0;
        font-size: 0.82rem;
        color: var(--dcf-alias-state-success, green);
      }
      .harness-workspaces__button--quiet {
        margin-top: 0;
        min-height: 30px;
        font-size: 0.78rem;
      }
      .harness-workspaces__button:disabled {
        opacity: 0.55;
        cursor: not-allowed;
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
  private readonly router = inject(Router, { optional: true });
  private readonly translate = inject(TranslateService);

  /** Terminal interaction snapshots forwarded to the terminal surface. */
  readonly terminalInteractions = input<TerminalInteractionSnapshot[]>([]);

  /**
   * Emitted when a workspace session row's `Open` action is used.
   * @event sessionOpen
   */
  readonly sessionOpen = output<{ workspaceId: string; sessionId: string }>();

  /** Registered workspaces from `GET /workspaces`. */
  readonly workspaces = signal<WorkspaceView[]>([]);
  /** Whether the workspace list is loading. */
  readonly loading = signal(false);
  /** Workspace list load failure, if any. */
  readonly error = signal<string | null>(null);
  /** Id of the selected workspace, or `null` before selection. */
  readonly activeId = signal<string | null>(null);

  /** Projects currently assigned to the active workspace. */
  readonly projects = signal<ProjectView[]>([]);
  /** Whether the assigned-project list is loading. */
  readonly projectsLoading = signal(false);
  /** Assigned-project load failure, if any. */
  readonly projectsError = signal<string | null>(null);

  /** Entries of the current workspace directory. */
  readonly files = signal<WorkspaceDirectoryEntry[]>([]);
  /** Whether the directory listing is loading. */
  readonly filesLoading = signal(false);
  /** Directory listing failure, if any. */
  readonly filesError = signal<string | null>(null);
  /** Path of the directory currently listed. */
  readonly currentPath = signal('.');

  /** Whether the open file preview is loading. */
  readonly fileLoading = signal(false);
  /** File preview failure, if any. */
  readonly fileError = signal<string | null>(null);
  /** Bounded text of the open file. */
  readonly fileContent = signal('');
  /** Path of the open file, or `null` when none is open. */
  readonly activeFilePath = signal<string | null>(null);
  /** Rendering mode selected for the open file preview. */
  readonly previewKind = signal<HarnessFilePreviewKind>('text');
  /** Object URL for the open image file, or `null` when not an image. */
  readonly fileImageUrl = signal<string | null>(null);

  /** Project options shown in the new-workspace dialog project selector. */
  readonly projectsCatalog = signal<ProjectView[]>([]);
  /** Whether the new-workspace dialog is open. */
  readonly createOpen = signal(false);
  /** Optional title typed in the new-workspace dialog. */
  readonly newTitle = signal('');
  /** Folder path typed or selected for the new workspace. */
  readonly newPath = signal('');
  /** Project id selected for the new workspace, or `""` for none. */
  readonly newProjectId = signal('');
  /** `true` while a workspace creation request is in flight. */
  readonly creating = signal(false);
  /** Last new-workspace creation failure, or `null`. */
  readonly createError = signal<string | null>(null);
  /** Last successful workspace creation notice, or `null`. */
  readonly createNotice = signal<string | null>(null);
  /** Whether the server-side folder picker is open inside the dialog. */
  readonly browseOpen = signal(false);
  /** Absolute path currently listed by the folder picker. */
  readonly browsePath = signal('');
  /** Directory entries shown by the folder picker. */
  readonly browseEntries = signal<WorkspacePickerEntry[]>([]);
  /** `true` while the picker listing request is in flight. */
  readonly browseLoading = signal(false);
  /** `true` while picker folder creation is in flight. */
  readonly browseBusy = signal(false);
  /** Last folder-picker failure, or `null`. */
  readonly browseError = signal<string | null>(null);
  /** New folder name typed in the picker create row. */
  readonly newFolderName = signal('');

  /** Durable session summaries from `GET /sessions`. */
  readonly allSessions = signal<SessionSummary[]>([]);
  /** Ids currently archived, seeded from descriptors and archive responses. */
  readonly archivedSessionIds = signal<Set<string>>(new Set());
  /** Ids ticked in the active-session list for bulk archive. */
  readonly selectedSessionIds = signal<Set<string>>(new Set());
  /** Whether an archive/unarchive request is in flight. */
  readonly archiveBusy = signal(false);
  /** Last archive/unarchive failure, if any. */
  readonly archiveError = signal<string | null>(null);
  /** Whether the last archive run completed at least one archival. */
  readonly archiveNotice = signal(false);
  /** Whether the last archive failure was a 409 the `stopActivity` retry clears. */
  readonly archiveForceAvailable = signal(false);

  /** The workspace object for `activeId`, or `null`. */
  readonly activeWorkspace = computed<WorkspaceView | null>(
    () => this.workspaces().find((workspace) => workspace.workspaceId === this.activeId()) ?? null
  );

  /** Active and archived rows projected from the descriptor or durable data. */
  readonly sessionRows = computed(() =>
    buildWorkspaceSessionRows(this.activeWorkspace(), this.allSessions(), this.archivedSessionIds())
  );

  /** Rows of the active-session list, already ordered for display. */
  readonly activeSessions = computed(() => this.sessionRows().active);
  /** Rows of the archived-session list, newest activity first. */
  readonly archivedSessions = computed(() => this.sessionRows().archived);

  /** Bounded-index counts for the tag, or `null` when the descriptor omits it. */
  readonly indexSummary = computed<WorkspaceIndexSummary | null>(() =>
    summarizeWorkspaceIndex(this.activeWorkspace()?.activity?.index)
  );

  /** Whether any activity surface (rows or index tag) should render. */
  readonly hasActivity = computed(
    () =>
      this.activeId() !== null &&
      (this.activeSessions().length > 0 || this.archivedSessions().length > 0 || this.indexSummary() !== null)
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.revokeFileImage());
    this.loadProjectCatalog();
    this.loadWorkspaces();
  }

  /**
   * @description Load projects for the new-workspace dialog selector.
   * @summary A failure clears the catalog so the dialog still allows a
   * workspace without a project.
   * @returns {void}
   * @method
   */
  private loadProjectCatalog(): void {
    this.api
      .projects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => this.projectsCatalog.set(Array.isArray(projects) ? projects : []),
        error: () => this.projectsCatalog.set([]),
      });
  }

  /**
   * @description Open a blank new-workspace dialog.
   * @summary Clears previous creation results and resets the path, title,
   * project, and folder-picker signals.
   * @returns {void}
   * @method
   */
  startCreate(): void {
    this.createOpen.set(true);
    this.createError.set(null);
    this.createNotice.set(null);
    this.newTitle.set('');
    this.newPath.set('');
    this.newProjectId.set('');
    this.browseOpen.set(false);
    this.browseEntries.set([]);
    this.browseError.set(null);
    this.newFolderName.set('');
  }

  /**
   * @description Close the new-workspace dialog without creating anything.
   * @summary No-op while a creation request is in flight.
   * @returns {void}
   * @method
   */
  cancelCreate(): void {
    if (this.creating()) return;
    this.createOpen.set(false);
    this.browseOpen.set(false);
    this.createError.set(null);
  }

  /**
   * @description Close the dialog when its backdrop itself is clicked.
   * @param {MouseEvent} event - the backdrop click event.
   * @returns {void}
   * @method
   */
  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.cancelCreate();
  }

  /**
   * @description Handle dialog keyboard shortcuts.
   * @summary Escape closes the folder picker first when it is open and
   * otherwise cancels the dialog.
   * @param {KeyboardEvent} event - the keydown event from the dialog.
   * @returns {void}
   * @method
   */
  onDialogKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (this.browseOpen()) this.browseOpen.set(false);
      else this.cancelCreate();
    }
  }

  /**
   * @description Create a workspace from the dialog's folder path.
   * @summary Calls `POST /workspaces`, optionally assigns the new workspace to
   * {@link newProjectId}, then closes the dialog, shows a localized notice, and
   * reloads the workspace list preferring the created id. Validation or request
   * failures stay in the dialog through {@link createError}.
   * @returns {void}
   * @method
   */
  createWorkspace(): void {
    const path = this.newPath().trim();
    if (!path || this.creating()) return;
    this.creating.set(true);
    this.createError.set(null);
    const title = this.newTitle().trim();
    const projectId = this.newProjectId();
    this.api
      .createWorkspace({ path, ...(title ? { title } : {}) })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          const workspace = result.workspace;
          if (projectId) {
            this.api
              .assignProjectWorkspace(projectId, workspace.workspaceId)
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe({
                next: () => this.finishCreate(workspace),
                error: (error: unknown) => {
                  this.finishCreate(workspace);
                  this.createError.set(harnessErrorMessage(error));
                },
              });
            return;
          }
          this.finishCreate(workspace);
        },
        error: (error: unknown) => {
          this.creating.set(false);
          this.createError.set(harnessErrorMessage(error));
        },
      });
  }

  /**
   * @description Complete a successful workspace creation.
   * @summary Resets busy/open state, publishes the localized created notice,
   * and reloads workspaces selecting the newly created one.
   * @param {WorkspaceView} workspace - the created workspace descriptor.
   * @returns {void}
   * @method
   */
  private finishCreate(workspace: WorkspaceView): void {
    this.creating.set(false);
    this.createOpen.set(false);
    this.browseOpen.set(false);
    this.createNotice.set(
      this.translate.instant('harness.workspaces.created', {
        title: workspace.title,
      })
    );
    this.loadWorkspaces(workspace.workspaceId);
  }

  /**
   * @description Open the folder picker inside the new-workspace dialog.
   * @summary Lists the currently typed path when present, otherwise lets the
   * server choose its configured root.
   * @returns {void}
   * @method
   */
  openBrowser(): void {
    this.browseOpen.set(true);
    this.browseError.set(null);
    this.loadBrowser(this.newPath().trim() || undefined);
  }

  /**
   * @description List one directory in the folder picker.
   * @summary Keeps only directory entries so the picker only navigates folders;
   * failures are stored in {@link browseError}.
   * @param {string} [path] - absolute directory to list.
   * @returns {void}
   * @method
   */
  loadBrowser(path?: string): void {
    this.browseLoading.set(true);
    this.browseError.set(null);
    this.api
      .workspacePickerList(path)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (listing) => {
          this.browsePath.set(listing.path);
          this.browseEntries.set((listing.entries ?? []).filter((entry) => entry.type === 'directory'));
          this.browseLoading.set(false);
        },
        error: (error: unknown) => {
          this.browseError.set(harnessErrorMessage(error));
          this.browseLoading.set(false);
        },
      });
  }

  /**
   * @description Navigate into a directory entry in the folder picker.
   * @param {WorkspacePickerEntry} entry - the picker entry to open; non-directory
   * entries are ignored.
   * @returns {void}
   * @method
   */
  browseInto(entry: WorkspacePickerEntry): void {
    if (entry.type !== 'directory') return;
    const base = this.browsePath().replace(/\/+$/, '');
    this.loadBrowser(`${base}/${entry.name}`);
  }

  /**
   * @description Move the folder picker to the parent directory.
   * @summary No-op at the filesystem root.
   * @returns {void}
   * @method
   */
  browseUp(): void {
    const current = this.browsePath().replace(/\/+$/, '');
    if (!current || current === '/') return;
    const index = current.lastIndexOf('/');
    this.loadBrowser(index <= 0 ? '/' : current.slice(0, index));
  }

  /**
   * @description Choose the picker's current directory as the workspace path.
   * @param {string} path - absolute directory path to copy into {@link newPath}.
   * @returns {void}
   * @method
   */
  useFolder(path: string): void {
    if (!path) return;
    this.newPath.set(path);
    this.browseOpen.set(false);
  }

  /**
   * @description Create a new folder under the picker's current directory.
   * @summary Calls the picker create endpoint with {@link newFolderName}, then
   * reloads the listing at the returned path and clears the name input.
   * @returns {void}
   * @method
   */
  createFolder(): void {
    const name = this.newFolderName().trim();
    if (!name || !this.browsePath() || this.browseBusy()) return;
    this.browseBusy.set(true);
    this.browseError.set(null);
    this.api
      .workspacePickerCreate(this.browsePath(), name)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (created) => {
          this.browseBusy.set(false);
          this.newFolderName.set('');
          this.loadBrowser(created || this.browsePath());
        },
        error: (error: unknown) => {
          this.browseBusy.set(false);
          this.browseError.set(harnessErrorMessage(error));
        },
      });
  }

  /**
   * @description Navigate to `/chat` to draft a session bound to the active
   * workspace.
   * @summary No-op without an active workspace or Router.
   * @returns {void}
   * @method
   */
  openNewSession(): void {
    const workspaceId = this.activeId();
    if (!workspaceId || !this.router) return;
    void this.router.navigate(['/chat'], { queryParams: { workspaceId } });
  }

  /**
   * @description Load the registered workspaces and select the first one.
   * @summary Seeds the archived set from every descriptor before selecting, so
   * the archive follow-up state is correct as soon as the first workspace
   * renders. A failure shows the page-level error and retry.
   * @returns {void}
   */
  loadWorkspaces(preferId?: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .workspaces()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (workspaces) => {
          const list = Array.isArray(workspaces) ? workspaces : [];
          this.workspaces.set(list);
          this.loading.set(false);
          this.seedArchivedFromDescriptors(list);
          const preferred = preferId ? list.find((workspace) => workspace.workspaceId === preferId) : undefined;
          const first = list[0];
          if (preferred) this.selectWorkspace(preferred);
          else if (first && !this.activeId()) this.selectWorkspace(first);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  /**
   * @description Select a workspace and load its files, projects and sessions.
   * @summary Resets the tree, lists, selection and archive feedback before
   * reloading, and seeds the archived set from the workspace descriptor.
   * @param {WorkspaceView} workspace - the workspace to activate.
   * @returns {void}
   */
  selectWorkspace(workspace: WorkspaceView): void {
    this.activeId.set(workspace.workspaceId);
    this.currentPath.set('.');
    this.fileContent.set('');
    this.activeFilePath.set(null);
    this.previewKind.set('text');
    this.revokeFileImage();
    this.fileError.set(null);
    this.files.set([]);
    this.projects.set([]);
    this.projectsError.set(null);
    this.selectedSessionIds.set(new Set());
    this.archiveError.set(null);
    this.archiveNotice.set(false);
    this.archiveForceAvailable.set(false);
    this.seedArchivedFromDescriptors([workspace]);
    this.loadFiles('.');
    this.loadProjects();
    this.loadSessions();
  }

  private seedArchivedFromDescriptors(workspaces: readonly WorkspaceView[]): void {
    let next: Set<string> | null = null;
    for (const workspace of workspaces) {
      const ids = workspace.activity?.archivedSessionIds;
      if (!Array.isArray(ids) || !ids.length) continue;
      next = next ?? new Set(this.archivedSessionIds());
      for (const id of ids) {
        if (typeof id === 'string' && id.length) next.add(id);
      }
    }
    if (next) this.archivedSessionIds.set(next);
  }

  private loadSessions(): void {
    this.api
      .sessions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (sessions) => this.allSessions.set(Array.isArray(sessions) ? sessions : []),
        error: () => this.allSessions.set([]),
      });
  }

  /**
   * @description Toggle one active-session row in the bulk-archive selection.
   * @param {string} sessionId - the session to add or remove.
   * @returns {void}
   */
  toggleSession(sessionId: string): void {
    const next = new Set(this.selectedSessionIds());
    if (next.has(sessionId)) next.delete(sessionId);
    else next.add(sessionId);
    this.selectedSessionIds.set(next);
  }

  /**
   * @description Format a last-activity timestamp as a locale time string.
   * @param {number} ts - epoch milliseconds, or a non-finite value.
   * @returns {string} the local time, or an empty string when not finite.
   */
  formatActivityTime(ts: number): string {
    if (!Number.isFinite(ts)) return '';
    return new Date(ts).toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  /**
   * @description Join a row's activity family names for display.
   * @param {WorkspaceSessionRow} row - the session row to summarize.
   * @returns {string} comma-separated activity kinds (empty when none).
   */
  activityKinds(row: WorkspaceSessionRow): string {
    return row.activity.map((entry) => entry.kind).join(', ');
  }

  /**
   * @description Open a session row.
   * @summary Emits {@link sessionOpen} for the host and, when a router is
   * available, navigates to the workspace with the session as a query param.
   * @param {string} sessionId - the session to open.
   * @returns {void}
   */
  openSession(sessionId: string): void {
    const workspaceId = this.activeId();
    if (!workspaceId) return;
    this.sessionOpen.emit({ workspaceId, sessionId });
    if (this.router) {
      void this.router.navigate(['/workspaces', workspaceId], {
        queryParams: { session: sessionId },
      });
    }
  }

  /**
   * @description Archive every selected active session.
   * @summary No-op while another archive is running or when nothing selected
   * is active. Runs the ids sequentially so one refusal stops the batch; on a
   * 409 the caller can retry with `force` to send `stopActivity`.
   * @param {boolean} [force] - stop running activity before archiving.
   * @returns {void}
   */
  archiveSelected(force = false): void {
    if (this.archiveBusy()) return;
    const activeIds = new Set(this.activeSessions().map((row) => row.sessionId));
    const ids = [...this.selectedSessionIds()].filter((id) => activeIds.has(id));
    if (!ids.length) return;
    this.beginArchive();
    this.runArchive(ids, force, 0, () => this.selectedSessionIds.set(new Set()));
  }

  /**
   * @description Archive one session from its row action.
   * @summary No-op while an archive is running. On success the returned ids
   * are merged into the archived set; on a 409 the `stopActivity` retry is
   * offered.
   * @param {string} sessionId - the session to archive.
   * @returns {void}
   */
  archiveSession(sessionId: string): void {
    if (this.archiveBusy()) return;
    this.beginArchive();
    this.runArchive([sessionId], false, 0, () => {
      const next = new Set(this.selectedSessionIds());
      next.delete(sessionId);
      this.selectedSessionIds.set(next);
    });
  }

  /**
   * @description Restore one archived session.
   * @summary No-op while an archive is running. Uses the response's archived id
   * list when present and otherwise removes the id locally; a failure sets
   * {@link archiveError} and clears the `stopActivity` retry.
   * @param {string} sessionId - the session to restore.
   * @returns {void}
   */
  restoreSession(sessionId: string): void {
    if (this.archiveBusy()) return;
    this.beginArchive();
    this.api
      .unarchiveWorkspaceSession(sessionId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (value) => {
          if (Array.isArray(value?.archivedSessionIds)) {
            this.archivedSessionIds.set(new Set(value.archivedSessionIds));
          } else {
            this.archivedSessionIds.set(withoutArchivedSessionId(this.archivedSessionIds(), sessionId));
          }
          this.archiveBusy.set(false);
        },
        error: (error: unknown) => {
          this.archiveBusy.set(false);
          this.archiveError.set(harnessErrorMessage(error));
          this.archiveForceAvailable.set(false);
        },
      });
  }

  private beginArchive(): void {
    this.archiveBusy.set(true);
    this.archiveError.set(null);
    this.archiveNotice.set(false);
    this.archiveForceAvailable.set(false);
  }

  private runArchive(ids: readonly string[], force: boolean, index: number, done: () => void): void {
    if (index >= ids.length) {
      this.archiveBusy.set(false);
      if (index > 0) this.archiveNotice.set(true);
      done();
      return;
    }
    const sessionId = ids[index];
    this.api
      .archiveWorkspaceSession(sessionId, { stopActivity: force })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (value) => {
          const archived = Array.isArray(value?.archivedSessionIds) ? value.archivedSessionIds : [sessionId];
          this.archivedSessionIds.set(mergeArchivedSessionIds(this.archivedSessionIds(), archived));
          this.runArchive(ids, force, index + 1, done);
        },
        error: (error: unknown) => {
          this.archiveBusy.set(false);
          this.archiveError.set(harnessErrorMessage(error));
          this.archiveForceAvailable.set(isActiveArchiveConflict(error));
        },
      });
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

  /**
   * @description Re-list the current directory.
   * @returns {void}
   */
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

  /**
   * @description Load one workspace directory through the files API.
   * @summary No-op without an active workspace; the returned `path` becomes
   * {@link currentPath}, and a failure sets {@link filesError}.
   * @param {string} path - directory path relative to the workspace root.
   * @returns {void}
   */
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

  /**
   * @description Act on a tree entry: navigate into a directory or open a file.
   * @param {WorkspaceDirectoryEntry} entry - the clicked tree entry.
   * @returns {void}
   */
  openEntry(entry: WorkspaceDirectoryEntry): void {
    if (entry.type === 'directory') {
      this.loadFiles(entry.path);
      return;
    }
    this.openFile(entry.path);
  }

  /**
   * @description Open a bounded preview of one file.
   * @summary Chooses the rendering mode with {@link filePreviewKind}; images
   * load raw bytes into an object URL and other files read bounded text. No-op
   * without an active workspace; a failure sets {@link fileError}.
   * @param {string} path - file path relative to the workspace root.
   * @returns {void}
   */
  openFile(path: string): void {
    const workspaceId = this.activeId();
    if (!workspaceId) return;
    this.revokeFileImage();
    const kind = filePreviewKind(path);
    this.activeFilePath.set(path);
    this.previewKind.set(kind);
    this.fileContent.set('');
    this.fileLoading.set(true);
    this.fileError.set(null);
    if (kind === 'image') {
      this.api
        .workspaceFileBlob(workspaceId, path)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (blob) => {
            if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
              this.fileImageUrl.set(URL.createObjectURL(blob));
            }
            this.fileLoading.set(false);
          },
          error: (error: unknown) => {
            this.fileError.set(harnessErrorMessage(error));
            this.fileLoading.set(false);
          },
        });
      return;
    }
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

  /**
   * @description Revoke the active image object URL, if any.
   * @returns {void}
   * @method
   */
  private revokeFileImage(): void {
    const current = this.fileImageUrl();
    if (!current) return;
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(current);
    }
    this.fileImageUrl.set(null);
  }
}
