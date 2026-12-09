import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import type {
  AgentProfileRequest,
  AgentProfileVersionView,
  AgentProfileView,
} from "../api/types";
import { HarnessAgentEditor } from "./harness-agent-editor.component";
import { HarnessAgentTestBench } from "./harness-agent-test-bench.component";

/**
 * @description Harness Agent Studio library (`ngx-decaf-harness-agent-library`).
 * @summary Loads agent profiles from {@link HarnessUiApi.agents}, lists them, and hosts the editor and test bench for the selected profile. Selecting a profile loads its published versions; the editor emits save/publish requests that the library forwards to the API and then reloads.
 *
 * @class HarnessAgentLibrary
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-agent-library",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe, HarnessAgentEditor, HarnessAgentTestBench],
  host: { class: "harness-studio-agents" },
  template: `
    <section class="harness-studio-agents" [attr.aria-busy]="loading()">
      <header class="harness-studio-agents__header">
        <h1 class="harness-studio-agents__title">
          {{ "harness.studio.title" | translate }}
        </h1>
        <button type="button" class="harness-studio-agents__button" (click)="createNew()">
          {{ "harness.studio.action.new" | translate }}
        </button>
      </header>

      @if (error()) {
        <p class="harness-studio-agents__alert" role="alert">{{ error() }}</p>
      }
      @if (message()) {
        <p class="harness-studio-agents__status" role="status">{{ message() }}</p>
      }

      <div class="harness-studio-agents__body">
        <nav class="harness-studio-agents__list" [attr.aria-label]="'harness.studio.list.label' | translate">
          @if (!agents().length) {
            <p class="harness-studio-agents__empty" role="status">
              {{ "harness.studio.list.empty" | translate }}
            </p>
          }
          <ul role="list">
            @for (agent of agents(); track agent.id) {
              <li>
                <button
                  type="button"
                  class="harness-studio-agents__card"
                  [class.harness-studio-agents__card--active]="agent.id === selected()?.id"
                  (click)="select(agent)"
                >
                  <span class="harness-studio-agents__card-name">{{ agent.name }}</span>
                  <span class="harness-studio-agents__card-meta">
                    {{ agent.model || "—" }} · v{{ agent.publishedRevision ?? 0 }}
                  </span>
                </button>
              </li>
            }
          </ul>
        </nav>

        <div class="harness-studio-agents__editor">
          <ngx-decaf-harness-agent-editor
            [agent]="selected()"
            (save)="save($event)"
            (publish)="publish()"
          />

          <ngx-decaf-harness-agent-test-bench [agent]="selected()" />

          @if (versions().length) {
            <section class="harness-studio-agents__versions">
              <h2 class="harness-studio-agents__subtitle">
                {{ "harness.studio.versions.title" | translate }}
              </h2>
              <ul role="list">
                @for (version of versions(); track version.id) {
                  <li class="harness-studio-agents__version">
                    <span>v{{ version.revision }}</span>
                    <code>{{ version.contentHash.slice(0, 12) }}</code>
                  </li>
                }
              </ul>
            </section>
          }
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      :host { display: block; }
      .harness-studio-agents { display: flex; flex-direction: column; gap: 0.75rem; padding: 1rem; color: var(--dcf-alias-text-primary, CanvasText); }
      .harness-studio-agents__header { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; }
      .harness-studio-agents__title { margin: 0; font-size: 1.25rem; font-weight: 650; }
      .harness-studio-agents__button { padding: 0.375rem 0.625rem; border-radius: var(--dcf-alias-radius-md, 0.5rem); cursor: pointer; border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent)); background: var(--dcf-alias-surface-elevated, Canvas); color: inherit; }
      .harness-studio-agents__alert { margin: 0; color: var(--dcf-alias-state-danger, #b91c1c); }
      .harness-studio-agents__status { margin: 0; color: var(--dcf-alias-text-secondary, #6b7280); }
      .harness-studio-agents__body { display: grid; grid-template-columns: minmax(12rem, 16rem) minmax(0, 1fr); gap: 0.75rem; align-items: start; }
      .harness-studio-agents__list ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.375rem; }
      .harness-studio-agents__card { display: flex; flex-direction: column; align-items: flex-start; width: 100%; padding: 0.5rem 0.625rem; border-radius: var(--dcf-alias-radius-md, 0.5rem); border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent)); background: var(--dcf-alias-surface-elevated, Canvas); color: inherit; cursor: pointer; text-align: left; }
      .harness-studio-agents__card--active { border-color: var(--dcf-alias-brand-primary, #2563eb); }
      .harness-studio-agents__card-name { font-weight: 600; font-size: 0.8125rem; }
      .harness-studio-agents__card-meta { font-size: 0.6875rem; color: var(--dcf-alias-text-secondary, #6b7280); }
      .harness-studio-agents__empty { margin: 0; font-size: 0.8125rem; color: var(--dcf-alias-text-secondary, #6b7280); }
      .harness-studio-agents__editor { display: flex; flex-direction: column; gap: 1rem; }
      .harness-studio-agents__subtitle { margin: 0 0 0.375rem; font-size: 0.9375rem; font-weight: 650; }
      .harness-studio-agents__versions ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.25rem; }
      .harness-studio-agents__version { display: flex; justify-content: space-between; font-size: 0.75rem; }
      @media (max-width: 768px) { .harness-studio-agents__body { grid-template-columns: 1fr; } }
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

  readonly selectedId = computed(() => this.selected()?.id);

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
    const call = current
      ? this.api.updateAgent(current.id, request)
      : this.api.createAgent(request);
    this.loading.set(true);
    call.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (agent) => {
        this.loading.set(false);
        this.select(agent);
        this.message.set("Saved");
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
          this.loadVersions(agent.id);
          this.load();
        },
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }
}
