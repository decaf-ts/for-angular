import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import type { WorkspaceDirectoryEntry, WorkspaceDirectoryResult } from '../api/types';
import { HarnessFilePreviewComponent, filePreviewKind } from './harness-file-preview/harness-file-preview.component';
import type { HarnessFilePreviewKind } from './harness-file-preview/theme';

/**
 * @description Harness workspace files tab (`ngx-decaf-harness-workspace-files-tab`).
 * @summary Directory-tree tab bound to a workspace id. It navigates directories
 * with a small back-stack, emits `fileSelected` for every file selection, and
 * opens an inline preview below the tree: images through the raw blob endpoint
 * and text/markdown/code through the bounded text endpoint. Image object URLs
 * are revoked when the preview closes, is replaced, or the component destroys.
 * @class HarnessWorkspaceFilesTab
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-workspace-files-tab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe, HarnessFilePreviewComponent],
  host: { class: 'harness-workspace-files' },
  template: `
    <section class="harness-workspace-files" [attr.aria-busy]="loading()">
      <header class="harness-workspace-files__header">
        <span class="harness-workspace-files__path">{{ currentPath() }}</span>
        @if (history().length) {
          <button
            type="button"
            class="harness-workspace-files__up"
            (click)="goUp()"
            [attr.aria-label]="'harness.workspaces.goUp' | translate"
          >
            ↑
          </button>
        }
      </header>

      @if (!workspaceId()) {
        <p class="harness-workspace-files__message" role="status">
          {{ 'harness.workspaces.pick' | translate }}
        </p>
      } @else if (error()) {
        <div class="harness-workspace-files__error" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-workspace-files__retry" (click)="reload()">
            {{ 'harness.common.retry' | translate }}
          </button>
        </div>
      } @else if (loading()) {
        <p class="harness-workspace-files__message" role="status">
          {{ 'harness.workspaces.filesLoading' | translate }}
        </p>
      } @else if (!entries().length) {
        <p class="harness-workspace-files__message" role="status">
          {{ 'harness.workspaces.filesEmpty' | translate }}
        </p>
      } @else {
        <ul class="harness-workspace-files__list" role="list">
          @for (entry of entries(); track entry.path) {
            <li>
              <button
                type="button"
                class="harness-workspace-files__entry"
                [class.is-directory]="entry.type === 'directory'"
                (click)="activate(entry)"
              >
                <span aria-hidden="true">{{ entry.type === 'directory' ? '▸' : '·' }}</span>
                <span>{{ entry.name }}</span>
              </button>
            </li>
          }
        </ul>
      }

      @if (previewPath(); as path) {
        <section
          class="harness-workspace-files__preview"
          data-testid="workspace-files-preview"
          [attr.aria-label]="('harness.workspaces.preview' | translate) + ': ' + path"
        >
          <header class="harness-workspace-files__preview-header">
            <span class="harness-workspace-files__preview-path" [attr.title]="path">{{ path }}</span>
            <button
              type="button"
              class="harness-workspace-files__up"
              data-testid="workspace-files-preview-close"
              [attr.aria-label]="'harness.workspaces.preview.close' | translate"
              (click)="closePreview()"
            >
              ×
            </button>
          </header>
          @if (previewLoading()) {
            <p class="harness-workspace-files__message" role="status">
              {{ 'harness.workspaces.fileLoading' | translate }}
            </p>
          } @else if (previewError()) {
            <div class="harness-workspace-files__error" role="alert">
              <p>{{ previewError() }}</p>
              <button type="button" class="harness-workspace-files__retry" (click)="reloadPreview()">
                {{ 'harness.common.retry' | translate }}
              </button>
            </div>
          } @else {
            <ngx-decaf-harness-file-preview
              [path]="path"
              [kind]="previewKind()"
              [text]="previewText()"
              [imageUrl]="previewImageUrl()"
            />
          }
        </section>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-workspace-files {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem);
        min-height: 0;
      }
      .harness-workspace-files__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-workspace-files__path {
        font-size: 0.75rem;
        opacity: 0.8;
        word-break: break-all;
      }
      .harness-workspace-files__up {
        flex: none;
        width: 30px;
        height: 30px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-sm, 0.5rem);
        background: transparent;
        color: inherit;
        cursor: pointer;
      }
      .harness-workspace-files__list {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin: 0;
        padding: 0;
        list-style: none;
        overflow: auto;
      }
      .harness-workspace-files__entry {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        width: 100%;
        min-height: 34px;
        padding: 0.3rem 0.5rem;
        border: 1px solid transparent;
        border-radius: var(--dcf-alias-radius-sm, 0.5rem);
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .harness-workspace-files__entry:hover {
        background: var(--dcf-alias-surface-interactive-hover, color-mix(in srgb, CanvasText 8%, transparent));
      }
      .harness-workspace-files__entry.is-directory {
        font-weight: 500;
      }
      .harness-workspace-files__entry:focus-visible,
      .harness-workspace-files__up:focus-visible,
      .harness-workspace-files__retry:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-workspace-files__message,
      .harness-workspace-files__error {
        margin: 0;
        font-size: 0.82rem;
        opacity: 0.85;
      }
      .harness-workspace-files__error {
        color: var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-workspace-files__retry {
        min-height: 32px;
        margin-top: var(--dcf-alias-space-2, 0.5rem);
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      .harness-workspace-files__preview {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        min-height: 0;
        max-height: 60%;
        padding-top: var(--dcf-alias-space-2, 0.5rem);
        border-top: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
      }
      .harness-workspace-files__preview-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-workspace-files__preview-path {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 0.72rem;
        opacity: 0.8;
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessWorkspaceFilesTab
export class HarnessWorkspaceFilesTab {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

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

  constructor() {
    this.destroyRef.onDestroy(() => this.revokeImageUrl());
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
