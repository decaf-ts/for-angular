import { ChangeDetectionStrategy, Component, DestroyRef, input, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import type { AgentProfileView, AgentTestBenchResult } from '../api/types';

/**
 * @description Agent test bench (`ngx-decaf-harness-agent-test-bench`).
 * @summary Sends a prompt to {@link HarnessUiApi.testAgent} for the bound `agent` input and renders the streamed output, resolved provider/model, token usage, and cost from the {@link AgentTestBenchResult}.
 *
 * @class HarnessAgentTestBench
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-agent-test-bench',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DcfTranslatePipe],
  template: `
    <section class="harness-test-bench" [attr.aria-label]="'harness.studio.test.title' | translate">
      <header class="harness-test-bench__head">
        <h2 class="harness-test-bench__title">
          {{ 'harness.studio.test.title' | translate }}
        </h2>
        <span class="harness-test-bench__pill">{{ 'harness.studio.test.dryRun' | translate }}</span>
      </header>
      <div class="harness-test-bench__body">
        <p class="harness-test-bench__bubble harness-test-bench__bubble--sys">
          {{ 'harness.studio.test.sample' | translate }}
        </p>
        @if (input().trim()) {
          <p class="harness-test-bench__bubble harness-test-bench__bubble--user">{{ input() }}</p>
        }
        @if (error()) {
          <p class="harness-test-bench__error" role="alert">{{ error() }}</p>
        }
        @if (result(); as result) {
          <div class="harness-test-bench__result" data-testid="agent-test-result">
            <p
              class="harness-test-bench__bubble harness-test-bench__bubble--agent harness-test-bench__output"
              data-testid="agent-test-output"
            >
              {{ result.output }}
            </p>
            <p class="harness-test-bench__meta" data-testid="agent-test-meta">
              {{ result.provider }} / {{ result.model }} · {{ result.totalCost }} {{ result.currency }} ·
              {{ result.inputTokens + result.outputTokens }} tokens
            </p>
          </div>
        }
      </div>
      <div class="harness-test-bench__foot">
        <input
          class="harness-test-bench__input"
          type="text"
          data-testid="agent-test-input"
          [ngModel]="input()"
          (ngModelChange)="input.set($event)"
          [placeholder]="'harness.studio.test.placeholder' | translate"
        />
        <button
          type="button"
          class="harness-test-bench__button"
          data-testid="agent-test-run"
          [disabled]="!agent() || busy()"
          (click)="run()"
        >
          {{ 'harness.studio.test.run' | translate }}
        </button>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .harness-test-bench {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        min-height: 0;
      }
      .harness-test-bench__head {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      .harness-test-bench__title {
        margin: 0;
        font-size: 0.9rem;
        font-weight: 700;
      }
      .harness-test-bench__pill {
        margin-inline-start: auto;
        font-size: 0.62rem;
        padding: 1px 0.45rem;
        border-radius: 999px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-test-bench__body {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        overflow-y: auto;
        max-height: 18rem;
        padding: 0.125rem;
      }
      .harness-test-bench__bubble {
        margin: 0;
        padding: 0.45rem 0.6rem;
        border-radius: 0.55rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        font-size: 0.7rem;
        line-height: 1.5;
        white-space: pre-wrap;
      }
      .harness-test-bench__bubble--sys {
        background: var(--dcf-alias-surface-layer-2, rgba(0, 0, 0, 0.04));
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-test-bench__bubble--user {
        align-self: flex-end;
        background: var(--dcf-alias-surface-layer-2, rgba(0, 0, 0, 0.06));
      }
      .harness-test-bench__bubble--agent {
        background: color-mix(in srgb, var(--dcf-alias-brand-primary, #2563eb) 12%, transparent);
        border-color: transparent;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-test-bench__input {
        flex: 1;
        min-width: 0;
        padding: 0.375rem 0.5rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-test-bench__foot {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        padding-top: 0.375rem;
        border-top: 1px solid var(--dcf-alias-border-default, transparent);
      }
      .harness-test-bench__button {
        flex: none;
        padding: 0.375rem 0.75rem;
        cursor: pointer;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-brand-primary, #2563eb);
        background: var(--dcf-alias-brand-primary, #2563eb);
        color: #fff;
      }
      .harness-test-bench__error {
        margin: 0;
        color: var(--dcf-alias-state-danger, #b91c1c);
        font-size: 0.75rem;
      }
      .harness-test-bench__meta {
        margin: 0;
        font-size: 0.65rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessAgentTestBench
export class HarnessAgentTestBench {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly agent = input<AgentProfileView | undefined>(undefined);
  readonly input = signal('');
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
