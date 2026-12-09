import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  input,
  inject,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormsModule } from "@angular/forms";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import { HarnessUiApi } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import type { AgentProfileView, AgentTestBenchResult } from "../api/types";

/**
 * @description Agent test bench (`ngx-decaf-harness-agent-test-bench`).
 * @summary Sends a prompt to {@link HarnessUiApi.testAgent} for the bound `agent` input and renders the streamed output, resolved provider/model, token usage, and cost from the {@link AgentTestBenchResult}.
 *
 * @class HarnessAgentTestBench
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-agent-test-bench",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DecafTranslatePipe],
  template: `
    <section class="harness-test-bench" [attr.aria-label]="'harness.studio.test.title' | translate">
      <h2 class="harness-test-bench__title">
        {{ "harness.studio.test.title" | translate }}
      </h2>
      <input
        class="harness-test-bench__input"
        type="text"
        [ngModel]="input()"
        (ngModelChange)="input.set($event)"
        [placeholder]="'harness.studio.test.placeholder' | translate"
      />
      <button
        type="button"
        class="harness-test-bench__button"
        [disabled]="!agent() || busy()"
        (click)="run()"
      >
        {{ "harness.studio.test.run" | translate }}
      </button>
      @if (error()) {
        <p class="harness-test-bench__error" role="alert">{{ error() }}</p>
      }
      @if (result(); as result) {
        <div class="harness-test-bench__result">
          <p class="harness-test-bench__meta">
            {{ result.provider }} / {{ result.model }} · {{ result.totalCost }}
            {{ result.currency }} · {{ result.inputTokens + result.outputTokens }} tokens
          </p>
          <pre class="harness-test-bench__output">{{ result.output }}</pre>
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host { display: block; }
      .harness-test-bench { display: flex; flex-direction: column; gap: 0.5rem; }
      .harness-test-bench__title { margin: 0; font-size: 0.9375rem; font-weight: 650; }
      .harness-test-bench__input {
        padding: 0.375rem 0.5rem; border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas); color: inherit; font: inherit;
      }
      .harness-test-bench__button {
        align-self: flex-start; padding: 0.375rem 0.75rem; cursor: pointer;
        border-radius: var(--dcf-alias-radius-md, 0.5rem); border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas); color: inherit;
      }
      .harness-test-bench__error { margin: 0; color: var(--dcf-alias-state-danger, #b91c1c); font-size: 0.8125rem; }
      .harness-test-bench__meta { margin: 0; font-size: 0.75rem; color: var(--dcf-alias-text-secondary, #6b7280); }
      .harness-test-bench__output {
        margin: 0.375rem 0 0; padding: 0.5rem; border-radius: var(--dcf-alias-radius-md, 0.5rem);
        background: var(--dcf-alias-surface-muted, color-mix(in srgb, CanvasText 6%, Canvas));
        white-space: pre-wrap; font-size: 0.8125rem;
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessAgentTestBench
export class HarnessAgentTestBench {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly agent = input<AgentProfileView | undefined>(undefined);
  readonly input = signal("");
  readonly busy = signal(false);
  readonly error = signal<string | undefined>(undefined);
  readonly result = signal<AgentTestBenchResult | undefined>(undefined);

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
