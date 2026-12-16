import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import type { AgentProfileRequest, AgentProfileVersionView, AgentProfileView } from '../api/types';
import { HarnessAgentEditor } from './harness-agent-editor/harness-agent-editor.component';
import { HarnessAgentTestBench } from './harness-agent-test-bench.component';

/**
 * @description Harness Agent Studio library (`ngx-decaf-harness-agent-library`).
 * @summary Loads agent profiles from {@link HarnessUiApi.agents}, lists them, and hosts the editor and test bench for the selected profile. Selecting a profile loads its published versions; the editor emits save/publish requests that the library forwards to the API and then reloads.
 *
 * @class HarnessAgentLibrary
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-agent-library',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DcfTranslatePipe, HarnessAgentEditor, HarnessAgentTestBench],
  host: { class: 'harness-studio-agents' },
  template: `
    <section class="harness-studio-agents" data-testid="studio-agents-page" [attr.aria-busy]="loading()">
      <header class="harness-studio-agents__header">
        <h1 class="harness-studio-agents__title">
          {{ 'harness.studio.title' | translate }}
        </h1>
        <div class="harness-studio-agents__header-actions">
          <a
            class="harness-studio-agents__button harness-studio-agents__link"
            routerLink="/studio/hierarchy"
            data-testid="studio-hierarchy-link"
          >
            {{ 'harness.studio.hierarchy.list.title' | translate }}
          </a>
          <a
            class="harness-studio-agents__button harness-studio-agents__link"
            routerLink="/studio/team-run"
            data-testid="studio-team-run-link"
          >
            {{ 'harness.studio.agentic.title' | translate }}
          </a>
          <button
            type="button"
            class="harness-studio-agents__button"
            data-testid="studio-agent-new"
            (click)="createNew()"
          >
            {{ 'harness.studio.action.new' | translate }}
          </button>
        </div>
      </header>

      @if (error()) {
        <p class="harness-studio-agents__alert" role="alert">{{ error() }}</p>
      }
      @if (message()) {
        <p class="harness-studio-agents__status" role="status">{{ message() }}</p>
      }

      <div class="harness-studio-agents__studio">
        <aside class="harness-studio-agents__list" [attr.aria-label]="'harness.studio.list.label' | translate">
          <div class="harness-studio-agents__list-head">
            <span class="harness-studio-agents__list-title">{{ 'harness.studio.list.label' | translate }}</span>
          </div>
          <input
            class="harness-studio-agents__search"
            type="search"
            [attr.placeholder]="'harness.studio.list.filter' | translate"
            [attr.aria-label]="'harness.studio.list.filter' | translate"
            [value]="search()"
            (input)="onSearch($event)"
          />
          <div class="harness-studio-agents__group">
            {{ 'harness.studio.list.agents' | translate }} · {{ filteredAgents().length }}
          </div>
          @if (!filteredAgents().length) {
            <p class="harness-studio-agents__empty" role="status">
              {{ 'harness.studio.list.empty' | translate }}
            </p>
          }
          <ul role="list">
            @for (agent of filteredAgents(); track agent.id) {
              <li>
                <button
                  type="button"
                  class="harness-studio-agents__card"
                  [attr.data-testid]="'studio-agent-' + agent.id"
                  [class.harness-studio-agents__card--active]="agent.id === selected()?.id"
                  (click)="select(agent)"
                >
                  <span class="harness-studio-agents__avatar" aria-hidden="true">{{ initials(agent.name) }}</span>
                  <span class="harness-studio-agents__card-body">
                    <span class="harness-studio-agents__card-name">{{ agent.name }}</span>
                    @if (agent.description) {
                      <span class="harness-studio-agents__card-role">{{ agent.description }}</span>
                    }
                    <span class="harness-studio-agents__card-meta">
                      {{ (agent.model || '—') + ' · v' + (agent.publishedRevision ?? 0) }}
                    </span>
                  </span>
                  <span
                    class="harness-studio-agents__card-publish"
                    [class.harness-studio-agents__card-publish--draft]="!agent.publishedRevision"
                    [attr.data-testid]="'studio-agent-publish-state-' + agent.id"
                  >
                    @if (agent.publishedRevision) {
                      v{{ agent.publishedRevision }}
                    } @else {
                      {{ 'harness.studio.editor.draft' | translate }}
                    }
                  </span>
                </button>
              </li>
            }
          </ul>
          <div class="harness-studio-agents__list-foot">
            {{ 'harness.studio.list.note' | translate }}
          </div>
        </aside>

        <div class="harness-studio-agents__editor">
          <ngx-decaf-harness-agent-editor [agent]="selected()" (save)="save($event)" (publish)="publish()" />

          @if (versions().length) {
            <section class="harness-studio-agents__versions" data-testid="studio-agent-versions">
              <h2 class="harness-studio-agents__subtitle">
                {{ 'harness.studio.versions.title' | translate }}
              </h2>
              <ul role="list">
                @for (version of versions(); track version.id) {
                  <li
                    class="harness-studio-agents__version"
                    [attr.data-testid]="'studio-agent-version-' + version.revision"
                  >
                    <span>v{{ version.revision }}</span>
                    <code>{{ version.contentHash.slice(0, 12) }}</code>
                  </li>
                }
              </ul>
            </section>
          }
        </div>

        <aside class="harness-studio-agents__bench">
          <ngx-decaf-harness-agent-test-bench [agent]="selected()" />
        </aside>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        min-height: 0;
        overflow-y: auto;
        overflow-x: hidden;
      }
      .harness-studio-agents {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        padding: 1rem;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-studio-agents__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .harness-studio-agents__header-actions {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-studio-agents__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 650;
      }
      .harness-studio-agents__link {
        text-decoration: none;
        color: inherit;
      }
      .harness-studio-agents__button {
        padding: 0.375rem 0.625rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        cursor: pointer;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
      }
      .harness-studio-agents__alert {
        margin: 0;
        color: var(--dcf-alias-state-danger, #b91c1c);
      }
      .harness-studio-agents__status {
        margin: 0;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-studio-agents__studio {
        display: grid;
        grid-template-columns: minmax(13rem, 16rem) minmax(0, 1fr) minmax(16rem, 20rem);
        gap: 0.75rem;
        align-items: start;
        min-height: 0;
      }
      .harness-studio-agents__list {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        padding: 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.75rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-studio-agents__list-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.125rem 0.25rem;
      }
      .harness-studio-agents__list-title {
        font-size: 0.8125rem;
        font-weight: 700;
      }
      .harness-studio-agents__search {
        min-height: 30px;
        padding: 0 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
        font-size: 0.75rem;
      }
      .harness-studio-agents__group {
        padding: 0.5rem 0.25rem 0.125rem;
        font-size: 0.625rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--dcf-alias-text-tertiary, #9ca3af);
      }
      .harness-studio-agents__list ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .harness-studio-agents__card {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: 100%;
        padding: 0.5rem 0.5rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid transparent;
        background: transparent;
        color: inherit;
        cursor: pointer;
        text-align: left;
      }
      .harness-studio-agents__card:hover {
        background: var(--dcf-alias-surface-layer-2, rgba(0, 0, 0, 0.04));
      }
      .harness-studio-agents__card--active {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
        background: color-mix(in srgb, var(--dcf-alias-brand-primary, #2563eb) 10%, transparent);
      }
      .harness-studio-agents__avatar {
        display: grid;
        place-items: center;
        width: 24px;
        height: 24px;
        border-radius: 999px;
        flex: none;
        background: color-mix(in srgb, var(--dcf-alias-brand-primary, #2563eb) 70%, black);
        color: #fff;
        font-size: 9px;
        font-weight: 700;
      }
      .harness-studio-agents__card-body {
        display: flex;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
      }
      .harness-studio-agents__card-name {
        font-weight: 600;
        font-size: 0.8125rem;
      }
      .harness-studio-agents__card-role {
        font-size: 0.68rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 11rem;
      }
      .harness-studio-agents__card-meta {
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 11rem;
      }
      .harness-studio-agents__card-publish {
        margin-inline-start: auto;
        font-size: 0.625rem;
        font-weight: 600;
        color: var(--dcf-alias-state-success, #15803d);
      }
      .harness-studio-agents__card-publish--draft {
        font-weight: 500;
        color: var(--dcf-alias-text-tertiary, #9ca3af);
      }
      .harness-studio-agents__empty {
        margin: 0;
        font-size: 0.8125rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-studio-agents__list-foot {
        margin-top: auto;
        padding: 0.5rem 0.25rem 0.125rem;
        font-size: 0.625rem;
        color: var(--dcf-alias-text-tertiary, #9ca3af);
        border-top: 1px solid var(--dcf-alias-border-default, transparent);
      }
      .harness-studio-agents__editor {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        min-width: 0;
      }
      .harness-studio-agents__bench {
        position: sticky;
        top: 0.75rem;
        min-width: 0;
        padding: 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.75rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-studio-agents__subtitle {
        margin: 0 0 0.375rem;
        font-size: 0.9375rem;
        font-weight: 650;
      }
      .harness-studio-agents__versions ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .harness-studio-agents__version {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
      }
      @media (max-width: 1100px) {
        .harness-studio-agents__studio {
          grid-template-columns: minmax(12rem, 16rem) minmax(0, 1fr);
        }
        .harness-studio-agents__bench {
          grid-column: 1 / -1;
          position: static;
        }
      }
      @media (max-width: 768px) {
        .harness-studio-agents__studio {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessAgentLibrary
export class HarnessAgentLibrary implements OnInit {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);
  readonly error = signal<string | undefined>(undefined);
  readonly message = signal<string | undefined>(undefined);
  readonly agents = signal<AgentProfileView[]>([]);
  readonly selected = signal<AgentProfileView | undefined>(undefined);
  readonly versions = signal<AgentProfileVersionView[]>([]);
  readonly search = signal('');

  readonly selectedId = computed(() => this.selected()?.id);

  readonly filteredAgents = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) return this.agents();
    return this.agents().filter(
      (agent) =>
        agent.name.toLowerCase().includes(query) ||
        (agent.description ?? '').toLowerCase().includes(query) ||
        agent.model.toLowerCase().includes(query)
    );
  });

  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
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

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.api
      .agents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => {
          this.agents.set(rows);
          this.loading.set(false);
          if (!this.selected() && rows.length) {
            this.select(rows[0]);
          }
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  select(agent: AgentProfileView): void {
    this.selected.set(agent);
    this.error.set(undefined);
    this.message.set(undefined);
    this.loadVersions(agent.id);
  }

  createNew(): void {
    this.selected.set(undefined);
    this.versions.set([]);
    this.error.set(undefined);
    this.message.set(undefined);
  }

  private loadVersions(id: string): void {
    this.api
      .agentVersions(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => this.versions.set(rows),
        error: () => this.versions.set([]),
      });
  }

  save(request: AgentProfileRequest): void {
    this.error.set(undefined);
    this.message.set(undefined);
    const current = this.selected();
    const call = current ? this.api.updateAgent(current.id, request) : this.api.createAgent(request);
    this.loading.set(true);
    call.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (agent) => {
        this.loading.set(false);
        this.select(agent);
        this.message.set('Saved');
        this.load();
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(harnessErrorMessage(error));
      },
    });
  }

  publish(): void {
    const agent = this.selected();
    if (!agent) return;
    this.api
      .publishAgent(agent.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (version) => {
          this.message.set(`Published v${version.revision}`);
          const current = this.selected();
          if (current) {
            this.selected.set({
              ...current,
              revision: Math.max(current.revision, version.revision),
              publishedRevision: version.revision,
              publishedAt: version.createdAt,
            });
          }
          this.loadVersions(agent.id);
          this.load();
        },
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }
}
