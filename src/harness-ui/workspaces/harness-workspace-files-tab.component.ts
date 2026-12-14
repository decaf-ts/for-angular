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
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import type {
  WorkspaceDirectoryEntry,
  WorkspaceDirectoryResult,
} from "../api/types";

/**
 * @description Harness workspace files tab (`ngx-decaf-harness-workspace-files-tab`).
 * @summary Directory-tree tab bound to a workspace id. It navigates directories
 * with a small back-stack and emits `fileSelected` for files instead of reading
 * their content, so the host decides how to preview a selection.
 * @class HarnessWorkspaceFilesTab
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-workspace-files-tab",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  host: { class: "harness-workspace-files" },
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
          {{ "harness.workspaces.pick" | translate }}
        </p>
      } @else if (error()) {
        <div class="harness-workspace-files__error" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-workspace-files__retry" (click)="reload()">
            {{ "harness.common.retry" | translate }}
          </button>
        </div>
      } @else if (loading()) {
        <p class="harness-workspace-files__message" role="status">
          {{ "harness.workspaces.filesLoading" | translate }}
        </p>
      } @else if (!entries().length) {
        <p class="harness-workspace-files__message" role="status">
          {{ "harness.workspaces.filesEmpty" | translate }}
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
                <span aria-hidden="true">{{ entry.type === "directory" ? "▸" : "·" }}</span>
                <span>{{ entry.name }}</span>
              </button>
            </li>
          }
        </ul>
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
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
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
        background: var(
          --dcf-alias-surface-interactive-hover,
          color-mix(in srgb, CanvasText 8%, transparent)
        );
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
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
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
  readonly currentPath = signal(".");
  readonly history = signal<string[]>([]);

  readonly fileSelected = output<WorkspaceDirectoryEntry>();

  constructor() {
    effect(() => {
      const workspaceId = this.workspaceId();
      untracked(() => {
        this.history.set([]);
        this.currentPath.set(".");
        this.entries.set([]);
        if (workspaceId) this.load(workspaceId, ".");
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

  activate(entry: WorkspaceDirectoryEntry): void {
    const workspaceId = this.workspaceId();
    if (!workspaceId) return;
    if (entry.type === "directory") {
      this.history.update((paths) => [...paths, this.currentPath()]);
      this.load(workspaceId, entry.path);
      return;
    }
    this.fileSelected.emit(entry);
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
