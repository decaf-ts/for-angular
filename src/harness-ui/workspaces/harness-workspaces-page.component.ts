import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { Router } from "@angular/router";
import { DcfTranslatePipe } from "@decaf-ts/for-angular";
import { DcfCodeEditorComponent } from "@decaf-ts/for-angular/code-editor";
import {
  TerminalSurfaceComponent,
  type TerminalInteractionSnapshot,
} from "@decaf-ts/for-angular/terminal";
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import { HarnessScopedCredentialsComponent } from "../projects/harness-scoped-credentials.component";
import { HarnessScopedIntegrationsComponent } from "../projects/harness-scoped-integrations.component";
import type {
  ProjectView,
  SessionSummary,
  WorkspaceDirectoryEntry,
  WorkspaceDirectoryResult,
  WorkspaceView,
} from "../api/types";
import {
  buildWorkspaceSessionRows,
  isActiveArchiveConflict,
  mergeArchivedSessionIds,
  summarizeWorkspaceIndex,
  withoutArchivedSessionId,
  type WorkspaceIndexSummary,
  type WorkspaceSessionRow,
} from "./workspace-activity-model";

/**
 * @description Harness workspaces page (`ngx-decaf-harness-workspaces-page`).
 * @summary Browses the registered workspaces alongside a read-only file tree,
 * the active/archived session lists and the bounded-index tag. Selecting a
 * workspace loads its directory entries, its assigned projects, its sessions
 * and the optional B9 activity descriptor; opening a directory navigates the
 * tree and opening a file reads a bounded text preview. Session rows are built
 * from the descriptor when present and otherwise from the durable `sessionIds`
 * plus `GET /sessions`. Archiving and restoring post to the existing
 * `/workspaces/sessions/:id/archive` and `/unarchive` routes, and a running
 * session refused with a 409 offers the `stopActivity` retry. With no sessions
 * and no index status the activity section is not rendered at all. Reads go
 * through {@link HarnessUiApi}; the only mutations are archive and unarchive.
 * @class HarnessWorkspacesPage
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-workspaces-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe, DcfCodeEditorComponent, TerminalSurfaceComponent, HarnessScopedCredentialsComponent, HarnessScopedIntegrationsComponent],
  host: { class: "harness-workspaces" },
  template: `
    <section class="harness-workspaces" data-testid="workspaces-page">
      <header class="harness-workspaces__header">
        <h1 class="harness-workspaces__title">
          {{ "harness.workspaces.title" | translate }}
        </h1>
      </header>

      @if (error()) {
        <div class="harness-workspaces__state harness-workspaces__state--error" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-workspaces__button" data-testid="workspaces-retry" (click)="loadWorkspaces()">
            {{ "harness.common.retry" | translate }}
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
              {{ "harness.workspaces.projects.title" | translate }}
            </h2>
            @if (projectsLoading()) {
              <p class="harness-workspaces__empty" role="status">
                {{ "harness.workspaces.projects.loading" | translate }}
              </p>
            } @else if (projectsError()) {
              <div role="alert" class="harness-workspaces__state harness-workspaces__state--error">
                <p>{{ projectsError() }}</p>
                <button type="button" class="harness-workspaces__button" data-testid="workspace-projects-retry" (click)="loadProjects()">
                  {{ "harness.common.retry" | translate }}
                </button>
              </div>
            } @else if (!projects().length) {
              <p class="harness-workspaces__empty" role="status" data-testid="workspace-projects-empty">
                {{ "harness.workspaces.projects.empty" | translate }}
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
              {{ "harness.workspaces.activity.title" | translate }}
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
                      ? "harness.workspaces.activity.indexComplete"
                      : "harness.workspaces.activity.indexing"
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
                {{ "harness.workspaces.activity.archiveSelected" | translate }}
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
                  {{ "harness.workspaces.activity.archiveStop" | translate }}
                </button>
              }
            </div>
          } @else if (archiveNotice()) {
            <p class="harness-workspaces__notice" role="status">
              {{ "harness.workspaces.activity.archivedNotice" | translate }}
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
                  <span
                    class="harness-workspaces__session-state"
                    [attr.data-state]="row.state"
                  >
                    {{
                      ("harness.workspaces.activity.state." + row.state) | translate
                    }}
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
                      {{ "harness.workspaces.activity.open" | translate }}
                    </button>
                    <button
                      type="button"
                      class="harness-workspaces__button harness-workspaces__button--quiet"
                      [attr.data-testid]="'workspace-session-archive-' + row.sessionId"
                      [disabled]="archiveBusy()"
                      (click)="archiveSession(row.sessionId)"
                    >
                      {{ "harness.workspaces.activity.archive" | translate }}
                    </button>
                  </span>
                </li>
              }
            </ul>
          } @else {
            <p
              class="harness-workspaces__empty"
              role="status"
              data-testid="workspace-activity-empty"
            >
              {{ "harness.workspaces.activity.empty" | translate }}
            </p>
          }

          @if (archivedSessions().length) {
            <details class="harness-workspaces__archived" data-testid="workspace-archived">
              <summary>
                {{ "harness.workspaces.activity.archived" | translate }}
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
                    <span
                      class="harness-workspaces__session-state"
                      data-state="archived"
                    >
                      {{ "harness.workspaces.activity.state.archived" | translate }}
                    </span>
                    <button
                      type="button"
                      class="harness-workspaces__button harness-workspaces__button--quiet"
                      [attr.data-testid]="'workspace-session-restore-' + row.sessionId"
                      [disabled]="archiveBusy()"
                      (click)="restoreSession(row.sessionId)"
                    >
                      {{ "harness.workspaces.activity.restore" | translate }}
                    </button>
                  </li>
                }
              </ul>
            </details>
          }
        </section>
      }

      <div class="harness-workspaces__layout">
        <nav
          class="harness-workspaces__list"
          [attr.aria-label]="'harness.workspaces.list' | translate"
        >
          @if (loading()) {
            <p role="status">{{ "harness.workspaces.loading" | translate }}</p>
          } @else if (!workspaces().length) {
            <p class="harness-workspaces__empty" role="status">
              {{ "harness.workspaces.empty" | translate }}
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

        <section
          class="harness-workspaces__files"
          [attr.aria-label]="'harness.workspaces.files' | translate"
        >
          @if (!activeId()) {
            <p class="harness-workspaces__empty" role="status">
              {{ "harness.workspaces.pick" | translate }}
            </p>
          } @else if (filesError()) {
            <div role="alert" class="harness-workspaces__state harness-workspaces__state--error">
              <p>{{ filesError() }}</p>
              <button type="button" class="harness-workspaces__button" (click)="reloadFiles()">
                {{ "harness.common.retry" | translate }}
              </button>
            </div>
          } @else {
            <div class="harness-workspaces__files-header">
              <span class="harness-workspaces__path">{{ currentPath() }}</span>
            </div>
            @if (filesLoading()) {
              <p role="status">{{ "harness.workspaces.filesLoading" | translate }}</p>
            } @else if (!files().length) {
              <p class="harness-workspaces__empty" role="status">
                {{ "harness.workspaces.filesEmpty" | translate }}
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
                        {{ entry.type === "directory" ? "▸" : "·" }}
                      </span>
                      <span>{{ entry.name }}</span>
                    </button>
                  </li>
                }
              </ul>
            }
          }
        </section>

        <section
          class="harness-workspaces__editor"
          [attr.aria-label]="'harness.workspaces.editor' | translate"
        >
          <div class="harness-workspaces__files-header">
            <span class="harness-workspaces__path">{{ activeFilePath() ?? currentPath() }}</span>
          </div>
          @if (fileError()) {
            <div class="harness-workspaces__state harness-workspaces__state--error" role="alert">
              <p>{{ fileError() }}</p>
              <button type="button" class="harness-workspaces__button" (click)="reloadActiveFile()">
                {{ "harness.common.retry" | translate }}
              </button>
            </div>
          } @else if (fileLoading()) {
            <p class="harness-workspaces__empty" role="status">
              {{ "harness.workspaces.fileLoading" | translate }}
            </p>
          } @else if (activeFilePath()) {
            <div class="harness-workspaces__editor-surface">
              <ngx-decaf-code-editor
                class="harness-workspaces__code"
                mode="code"
                [code]="fileContent()"
                [ariaLabel]="'harness.workspaces.editor' | translate"
                [placeholder]="'harness.workspaces.editorPlaceholder' | translate"
              ></ngx-decaf-code-editor>
            </div>
          } @else {
            <div
              class="harness-workspaces__editor-surface harness-workspaces__editor-surface--empty"
            >
              <p class="harness-workspaces__empty" role="status">
                {{ "harness.workspaces.editorPlaceholder" | translate }}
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
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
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
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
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
        border: 1px dashed
          var(--dcf-alias-border-strong, color-mix(in srgb, CanvasText 18%, transparent));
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
        background: var(
          --dcf-alias-surface-interactive-hover,
          color-mix(in srgb, CanvasText 8%, transparent)
        );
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
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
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
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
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
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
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
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
      }
      .harness-workspaces__session-state[data-state="running"] {
        border-color: var(--dcf-alias-state-success, green);
        color: var(--dcf-alias-state-success, green);
      }
      .harness-workspaces__session-state[data-state="waiting"] {
        border-color: var(--dcf-alias-state-warning, DarkOrange);
        color: var(--dcf-alias-state-warning, DarkOrange);
      }
      .harness-workspaces__session-state[data-state="archived"] {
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
  readonly currentPath = signal(".");

  /** Whether the open file preview is loading. */
  readonly fileLoading = signal(false);
  /** File preview failure, if any. */
  readonly fileError = signal<string | null>(null);
  /** Bounded text of the open file. */
  readonly fileContent = signal("");
  /** Path of the open file, or `null` when none is open. */
  readonly activeFilePath = signal<string | null>(null);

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
    () =>
      this.workspaces().find(
        (workspace) => workspace.workspaceId === this.activeId()
      ) ?? null
  );

  /** Active and archived rows projected from the descriptor or durable data. */
  readonly sessionRows = computed(() =>
    buildWorkspaceSessionRows(
      this.activeWorkspace(),
      this.allSessions(),
      this.archivedSessionIds()
    )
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
      (this.activeSessions().length > 0 ||
        this.archivedSessions().length > 0 ||
        this.indexSummary() !== null)
  );

  constructor() {
    this.loadWorkspaces();
  }

  /**
   * @description Load the registered workspaces and select the first one.
   * @summary Seeds the archived set from every descriptor before selecting, so
   * the archive follow-up state is correct as soon as the first workspace
   * renders. A failure shows the page-level error and retry.
   * @returns {void}
   */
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
          this.seedArchivedFromDescriptors(workspaces);
          const first = workspaces[0];
          if (first && !this.activeId()) this.selectWorkspace(first);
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
    this.currentPath.set(".");
    this.fileContent.set("");
    this.activeFilePath.set(null);
    this.fileError.set(null);
    this.files.set([]);
    this.projects.set([]);
    this.projectsError.set(null);
    this.selectedSessionIds.set(new Set());
    this.archiveError.set(null);
    this.archiveNotice.set(false);
    this.archiveForceAvailable.set(false);
    this.seedArchivedFromDescriptors([workspace]);
    this.loadFiles(".");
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
        if (typeof id === "string" && id.length) next.add(id);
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
    if (!Number.isFinite(ts)) return "";
    return new Date(ts).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  /**
   * @description Join a row's activity family names for display.
   * @param {WorkspaceSessionRow} row - the session row to summarize.
   * @returns {string} comma-separated activity kinds (empty when none).
   */
  activityKinds(row: WorkspaceSessionRow): string {
    return row.activity.map((entry) => entry.kind).join(", ");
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
      void this.router.navigate(["/workspaces", workspaceId], {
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
            this.archivedSessionIds.set(
              withoutArchivedSessionId(this.archivedSessionIds(), sessionId)
            );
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

  private runArchive(
    ids: readonly string[],
    force: boolean,
    index: number,
    done: () => void
  ): void {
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
          const archived = Array.isArray(value?.archivedSessionIds)
            ? value.archivedSessionIds
            : [sessionId];
          this.archivedSessionIds.set(
            mergeArchivedSessionIds(this.archivedSessionIds(), archived)
          );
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
    if (entry.type === "directory") {
      this.loadFiles(entry.path);
      return;
    }
    this.openFile(entry.path);
  }

  /**
   * @description Read a bounded text preview of one file.
   * @summary No-op without an active workspace; a failure sets
   * {@link fileError} and keeps the previous content.
   * @param {string} path - file path relative to the workspace root.
   * @returns {void}
   */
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
