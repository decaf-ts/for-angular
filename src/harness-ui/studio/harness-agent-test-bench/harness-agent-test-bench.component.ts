/**
 * @module harness-ui/studio/harness-agent-test-bench/harness-agent-test-bench.component
 * @description Dry-run chat panel for one agent profile.
 * @summary Sends a prompt to {@link HarnessUiApi.testAgent} for the bound `agent` input and
 * renders the returned output, resolved provider/model, token usage and cost. Renders through an
 * external template and the {@link harnessAgentTestBenchTheme} slots: every visual class comes
 * from `theme.ts`, and the host palette follows {@link NgxMediaService}. It implements
 * `IDecafComponent` and carries `@Dynamic()`.
 */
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
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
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
import type { AgentProfileView, AgentTestBenchResult } from '../../api/types';
import type { IHarnessAgentTestBenchTheme } from './theme';
import { harnessAgentTestBenchTheme } from './theme';

/**
 * @description Agent test bench (`ngx-decaf-harness-agent-test-bench`).
 * @summary Sends a prompt to {@link HarnessUiApi.testAgent} for the bound `agent` input and renders the streamed output, resolved provider/model, token usage, and cost from the {@link AgentTestBenchResult}.
 *
 * Data-testids (`agent-test-result`, `agent-test-output`, `agent-test-meta`, `agent-test-input`,
 * `agent-test-run` and `agent-test-error`) are the verification contract.
 *
 * @class HarnessAgentTestBench
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-agent-test-bench',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DcfTranslatePipe],
  templateUrl: './harness-agent-test-bench.component.html',
  styleUrl: './harness-agent-test-bench.component.scss',
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessAgentTestBench
export class HarnessAgentTestBench implements IDecafComponent {
  /** Theme slots of the dry-run panel. */
  protected readonly theme: IHarnessAgentTestBenchTheme = harnessAgentTestBenchTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-agent-test-bench-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  readonly agent = input<AgentProfileView | undefined>(undefined);
  readonly input = signal('');
  readonly busy = signal(false);
  readonly error = signal<string | undefined>(undefined);
  readonly result = signal<AgentTestBenchResult | undefined>(undefined);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  run(): void {
    const agent = this.agent();
    if (!agent) return;
    this.busy.set(true);
    this.error.set(undefined);
    this.api
      .testAgent(agent.id, { input: this.input() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.busy.set(false);
          this.result.set(result);
        },
        error: (error: unknown) => {
          this.busy.set(false);
          this.error.set(harnessErrorMessage(error));
        },
      });
  }
}
