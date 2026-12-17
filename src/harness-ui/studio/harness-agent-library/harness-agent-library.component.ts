import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AngularEngineKeys, DcfTranslatePipe, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../../api/harness-api.service';
import { harnessErrorMessage } from '../../api/errors';
import type { AgentProfileRequest, AgentProfileVersionView, AgentProfileView } from '../../api/types';
import { HarnessAgentEditor } from '../harness-agent-editor/harness-agent-editor.component';
import { HarnessAgentTestBench } from '../harness-agent-test-bench/harness-agent-test-bench.component';
import type { IHarnessAgentLibraryTheme } from './theme';
import { harnessAgentLibraryTheme } from './theme';

/**
 * @description Harness Agent Studio library (`ngx-decaf-harness-agent-library`).
 * @summary Loads agent profiles from {@link HarnessUiApi.agents}, lists them, and hosts the editor and test bench for the selected profile. Selecting a profile loads its published versions; the editor emits save/publish requests that the library forwards to the API and then reloads. Renders through an external template and the {@link harnessAgentLibraryTheme} slots: every visual class comes from `theme.ts`, and the host palette follows {@link NgxMediaService}. It implements `IDecafComponent` and carries `@Dynamic()`.
 *
 * Data-testids (`studio-agents-page`, `studio-hierarchy-link`, `studio-team-run-link`,
 * `studio-agent-new`, `studio-agent-search`, `studio-agent-row`, `studio-agent-status`,
 * `studio-agent-versions`, `studio-agent-<id>`, `studio-agent-publish-state-<id>` and
 * `studio-agent-version-<revision>`) are the verification contract.
 *
 * @class HarnessAgentLibrary
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-agent-library',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DcfTranslatePipe, HarnessAgentEditor, HarnessAgentTestBench],
  templateUrl: './harness-agent-library.component.html',
  styleUrl: './harness-agent-library.component.scss',
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessAgentLibrary
export class HarnessAgentLibrary implements IDecafComponent, OnInit {
  /** Theme slots of the library screen. */
  protected readonly theme: IHarnessAgentLibraryTheme = harnessAgentLibraryTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-agent-library-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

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

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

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
