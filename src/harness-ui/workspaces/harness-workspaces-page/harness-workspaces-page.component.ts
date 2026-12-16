/**
 * @module harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component
 * @description Harness workspaces page. See the class JSDoc below.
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
  output,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { TranslateService } from '@ngx-translate/core';
import { TerminalSurfaceComponent, type TerminalInteractionSnapshot } from '@decaf-ts/for-angular/terminal';
import { HarnessUiApi } from '../../api/harness-api.service';
import { harnessErrorMessage } from '../../api/errors';
import { HarnessScopedCredentialsComponent } from '../../projects/harness-scoped-credentials/harness-scoped-credentials.component';
import { HarnessScopedIntegrationsComponent } from '../../projects/harness-scoped-integrations/harness-scoped-integrations.component';
import type {
  ProjectView,
  SessionSummary,
  WorkspaceDirectoryEntry,
  WorkspaceDirectoryResult,
  WorkspacePickerEntry,
  WorkspaceView,
} from '../../api/types';
import { HarnessFilePreviewComponent, filePreviewKind } from '../harness-file-preview/harness-file-preview.component';
import type { HarnessFilePreviewKind } from '../harness-file-preview/theme';
import {
  buildWorkspaceSessionRows,
  isActiveArchiveConflict,
  mergeArchivedSessionIds,
  summarizeWorkspaceIndex,
  withoutArchivedSessionId,
  type WorkspaceIndexSummary,
  type WorkspaceSessionRow,
} from '../workspace-activity-model';
import type { IHarnessWorkspacesPageTheme } from './theme';
import { harnessWorkspacesPageTheme } from './theme';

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
 * Every visual class comes from {@link harnessWorkspacesPageTheme}; the host
 * palette follows {@link NgxMediaService}.
 * @class HarnessWorkspacesPage
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-workspaces-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    DcfTranslatePipe,
    TerminalSurfaceComponent,
    HarnessScopedCredentialsComponent,
    HarnessScopedIntegrationsComponent,
    HarnessFilePreviewComponent,
  ],
  templateUrl: './harness-workspaces-page.component.html',
  styleUrl: './harness-workspaces-page.component.scss',
})
export class HarnessWorkspacesPage implements IDecafComponent {
  /** Theme slots of the workspaces page. */
  protected readonly theme: IHarnessWorkspacesPageTheme = harnessWorkspacesPageTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router, { optional: true });
  private readonly translate = inject(TranslateService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-workspaces-page-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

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


  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    this.destroyRef.onDestroy(() => this.revokeFileImage());
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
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
