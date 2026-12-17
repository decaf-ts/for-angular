/**
 * @module harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component
 * @description Harness workspace files tab (`ngx-decaf-harness-workspace-files-tab`).
 * @summary Directory-tree tab bound to a workspace id. It renders through an external template
 * and the {@link harnessWorkspaceFilesTabTheme} slots, navigates directories with a small
 * back-stack, emits `fileSelected` for every file selection, and opens an inline preview below
 * the tree: images through the raw blob endpoint and text/markdown/code through the bounded
 * text endpoint. Image object URLs are revoked when the preview closes, is replaced, or the
 * component destroys. The host palette follows {@link NgxMediaService}.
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
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../../api/harness-api.service';
import { harnessErrorMessage } from '../../api/errors';
import type { WorkspaceDirectoryEntry, WorkspaceDirectoryResult } from '../../api/types';
import { HarnessFilePreviewComponent, filePreviewKind } from '../harness-file-preview/harness-file-preview.component';
import type { HarnessFilePreviewKind } from '../harness-file-preview/theme';
import type { IHarnessWorkspaceFilesTabTheme } from './theme';
import { harnessWorkspaceFilesTabTheme } from './theme';

/**
 * @description Harness workspace files tab (`ngx-decaf-harness-workspace-files-tab`).
 * @summary Directory-tree tab bound to a workspace id. It navigates directories
 * with a small back-stack, emits `fileSelected` for every file selection, and
 * opens an inline preview below the tree: images through the raw blob endpoint
 * and text/markdown/code through the bounded text endpoint. Image object URLs
 * are revoked when the preview closes, is replaced, or the component destroys.
 * Every visual class comes from {@link harnessWorkspaceFilesTabTheme}; the host
 * palette follows {@link NgxMediaService}.
 * @class HarnessWorkspaceFilesTab
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-workspace-files-tab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, DcfTranslatePipe, HarnessFilePreviewComponent],
  templateUrl: './harness-workspace-files-tab.component.html',
  styleUrl: './harness-workspace-files-tab.component.scss',
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessWorkspaceFilesTab
export class HarnessWorkspaceFilesTab implements IDecafComponent {
  /** Theme slots of the workspace files tab. */
  protected readonly theme: IHarnessWorkspaceFilesTabTheme = harnessWorkspaceFilesTabTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-workspace-files-tab-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  readonly workspaceId = input<string | null>(null);

  readonly entries = signal<WorkspaceDirectoryEntry[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  /** Path of the directory currently listed. */
  readonly currentPath = signal('.');
  /** Back-stack of parent directories for {@link goUp}. */
  readonly history = signal<string[]>([]);
  /** Workspace-relative path of the file shown in the inline preview, or `null`. */
  readonly previewPath = signal<string | null>(null);
  /** Rendering mode selected for the current preview via {@link filePreviewKind}. */
  readonly previewKind = signal<HarnessFilePreviewKind>('text');
  /** Text content loaded for a markdown, code, or plain-text preview. */
  readonly previewText = signal('');
  /** Object URL for an image preview, or `null` when no image is loaded. */
  readonly previewImageUrl = signal<string | null>(null);
  /** `true` while the preview request is in flight. */
  readonly previewLoading = signal(false);
  /** Last preview load failure, or `null`. */
  readonly previewError = signal<string | null>(null);

  readonly fileSelected = output<WorkspaceDirectoryEntry>();

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    this.destroyRef.onDestroy(() => this.revokeImageUrl());
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
    effect(() => {
      const workspaceId = this.workspaceId();
      untracked(() => {
        this.history.set([]);
        this.currentPath.set('.');
        this.entries.set([]);
        if (workspaceId) this.load(workspaceId, '.');
      });
    });
  }

  reload(): void {
    const workspaceId = this.workspaceId();
    if (workspaceId) this.load(workspaceId, this.currentPath());
  }

  load(workspaceId: string, path: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .workspaceFiles(workspaceId, { path })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result: WorkspaceDirectoryResult) => {
          this.entries.set(result.entries);
          this.currentPath.set(result.path);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  /**
   * @description Activate one tree entry.
   * @summary Directories navigate into the folder; files emit
   * {@link fileSelected} and open the inline preview for the entry.
   * @param {WorkspaceDirectoryEntry} entry - the clicked directory or file entry.
   * @returns {void}
   * @method
   */
  activate(entry: WorkspaceDirectoryEntry): void {
    const workspaceId = this.workspaceId();
    if (!workspaceId) return;
    if (entry.type === 'directory') {
      this.history.update((paths) => [...paths, this.currentPath()]);
      this.load(workspaceId, entry.path);
      return;
    }
    this.fileSelected.emit(entry);
    this.openPreview(workspaceId, entry);
  }

  /**
   * @description Load an inline preview for one workspace file.
   * @summary Selects the rendering mode with {@link filePreviewKind}, revokes
   * any previous image object URL, and fetches either the raw blob (images) or
   * the bounded text content (everything else). Failures are recorded in
   * {@link previewError}.
   * @param {string} workspaceId - workspace containing the file.
   * @param {WorkspaceDirectoryEntry} entry - the file entry to preview.
   * @returns {void}
   * @method
   */
  openPreview(workspaceId: string, entry: WorkspaceDirectoryEntry): void {
    this.revokeImageUrl();
    const kind = filePreviewKind(entry.path);
    this.previewPath.set(entry.path);
    this.previewKind.set(kind);
    this.previewText.set('');
    this.previewImageUrl.set(null);
    this.previewError.set(null);
    this.previewLoading.set(true);
    if (kind === 'image') {
      this.api
        .workspaceFileBlob(workspaceId, entry.path)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (blob) => {
            if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
              this.previewImageUrl.set(URL.createObjectURL(blob));
            }
            this.previewLoading.set(false);
          },
          error: (error: unknown) => {
            this.previewError.set(harnessErrorMessage(error));
            this.previewLoading.set(false);
          },
        });
      return;
    }
    this.api
      .workspaceFile(workspaceId, { path: entry.path })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (file) => {
          this.previewText.set(file.text);
          this.previewLoading.set(false);
        },
        error: (error: unknown) => {
          this.previewError.set(harnessErrorMessage(error));
          this.previewLoading.set(false);
        },
      });
  }

  /**
   * @description Re-run the preview request for the current path.
   * @summary No-op when no workspace or preview path is set.
   * @returns {void}
   * @method
   */
  reloadPreview(): void {
    const workspaceId = this.workspaceId();
    const path = this.previewPath();
    if (!workspaceId || !path) return;
    this.openPreview(workspaceId, {
      name: path.split('/').pop() ?? path,
      path,
      type: 'file',
    });
  }

  /**
   * @description Close the inline preview and release its image URL.
   * @returns {void}
   * @method
   */
  closePreview(): void {
    this.revokeImageUrl();
    this.previewPath.set(null);
    this.previewText.set('');
    this.previewImageUrl.set(null);
    this.previewError.set(null);
    this.previewLoading.set(false);
  }

  /**
   * @description Revoke the active image object URL, if any.
   * @returns {void}
   * @method
   */
  private revokeImageUrl(): void {
    const current = this.previewImageUrl();
    if (!current) return;
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(current);
    }
  }

  goUp(): void {
    const workspaceId = this.workspaceId();
    const history = this.history();
    const previous = history[history.length - 1];
    if (!workspaceId || previous === undefined) return;
    this.history.set(history.slice(0, -1));
    this.load(workspaceId, previous);
  }
}
