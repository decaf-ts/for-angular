import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';

/**
 * @description One decision rendered in the chat transcript.
 * @summary Normalized from a terminal interaction (question or approval) so the
 * card can state the question, present 2–4 options with consequence text and an
 * optional cost/time estimate, recommend one, and record the choice.
 * @interface HarnessDecision
 * @memberOf module:for-angular/harness-ui/chat
 */
export interface HarnessDecision {
  id: string;
  kind: 'question' | 'approval';
  question: string;
  header?: string;
  options: { label: string; consequence?: string; estimate?: string }[];
  recommendation?: string;
  chosen?: string;
  status: 'pending' | 'answered' | 'approved' | 'rejected' | 'cancelled';
  decidedBy?: string;
  createdAt?: number;
}

/**
 * @description Rich decision cards for the chat transcript
 * (`ngx-decaf-harness-decisions`).
 * @summary Renders the run's decision set inline: each card states the
 * question, lists its options with consequence and estimate text, marks the
 * recommendation and the recorded choice, and (while pending) offers one-click
 * choose / discuss actions. Settled cards are read-only and auditable. Purely
 * presentational; the host supplies decisions and reacts to the intents.
 * @class HarnessDecisionsComponent
 * @category HarnessChat
 */
@Component({
  selector: 'ngx-decaf-harness-decisions',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  template: `
    <section class="dc" data-testid="chat-decisions">
      <header class="dc-head">
        <h2 class="dc-title">{{ 'harness.chat.decisions.title' | translate }}</h2>
        <span class="dc-count" data-testid="chat-decisions-count">{{ decisions().length }}</span>
      </header>
      @for (decision of decisions(); track decision.id) {
        <article
          class="dc-card"
          [attr.data-testid]="'chat-decision-' + decision.id"
          [attr.data-status]="decision.status"
        >
          <header class="dc-card__head">
            <span class="dc-kind" [class.is-approval]="decision.kind === 'approval'">{{ decision.kind }}</span>
            @if (decision.header) {
              <span class="dc-header">{{ decision.header }}</span>
            }
            <span class="dc-status" [class]="statusClass(decision.status)">{{ decision.status }}</span>
          </header>
          <p class="dc-question">{{ decision.question }}</p>

          <ul class="dc-options" role="list">
            @for (option of decision.options; track option.label) {
              <li>
                <button
                  type="button"
                  class="dc-option"
                  [class.is-chosen]="decision.chosen === option.label"
                  [class.is-recommended]="decision.recommendation === option.label"
                  [disabled]="decision.status !== 'pending'"
                  [attr.data-testid]="'chat-decision-option-' + decision.id + '-' + $index"
                  (click)="choose.emit({ id: decision.id, option: option.label })"
                >
                  <span class="dc-option__index" aria-hidden="true">{{ optionIndex($index) }}</span>
                  <span class="dc-option__content">
                    <span class="dc-option__label">
                      {{ option.label }}
                      @if (decision.recommendation === option.label) {
                        <span class="dc-rec">{{ 'harness.chat.decisions.recommended' | translate }}</span>
                      }
                    </span>
                    @if (option.consequence) {
                      <span class="dc-option__consequence">{{ option.consequence }}</span>
                    }
                    @if (option.estimate) {
                      <span class="dc-option__estimate">{{ option.estimate }}</span>
                    }
                  </span>
                </button>
              </li>
            }
          </ul>

          @if (decision.status === 'pending') {
            <div class="dc-actions">
              <button
                type="button"
                class="dc-btn"
                [attr.data-testid]="'chat-decision-discuss-' + decision.id"
                (click)="discuss.emit(decision.id)"
              >
                {{ 'harness.chat.decisions.discuss' | translate }}
              </button>
            </div>
          } @else if (decision.chosen) {
            <p class="dc-chosen" [attr.data-testid]="'chat-decision-chosen-' + decision.id">
              {{ 'harness.chat.decisions.chosen' | translate }}: <b>{{ decision.chosen }}</b>
              @if (decision.decidedBy) {
                <span class="dc-by"> · {{ decision.decidedBy }}</span>
              }
            </p>
          }
        </article>
      } @empty {
        <p class="dc-empty" role="status" data-testid="chat-decisions-empty">
          {{ 'harness.chat.decisions.empty' | translate }}
        </p>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        max-width: 820px;
        margin: 0 auto;
      }
      .dc {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .dc-head {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .dc-title {
        margin: 0;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        color: var(--dcf-alias-text-secondary);
      }
      .dc-count {
        padding: 0 7px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2);
        font-size: 10.5px;
      }
      .dc-card {
        border: 1px solid var(--dcf-alias-border-default);
        border-left: 3px solid var(--dcf-alias-brand-primary);
        border-radius: 10px;
        background: var(--dcf-alias-surface-elevated);
        padding: 10px 12px;
      }
      .dc-card[data-status='answered'],
      .dc-card[data-status='approved'] {
        border-left-color: var(--dcf-alias-state-success, #1a7f37);
      }
      .dc-card[data-status='rejected'],
      .dc-card[data-status='cancelled'] {
        border-left-color: var(--dcf-alias-state-danger, #cf222e);
      }
      .dc-card__head {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .dc-kind {
        padding: 0 7px;
        border-radius: 5px;
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
        color: var(--dcf-alias-brand-primary);
        font-size: 9.5px;
        font-weight: 700;
        text-transform: uppercase;
      }
      .dc-header {
        font-size: 11px;
        color: var(--dcf-alias-text-secondary);
      }
      .dc-status {
        margin-left: auto;
        padding: 0 7px;
        border-radius: 5px;
        background: var(--dcf-alias-surface-layer-2);
        font-size: 9.5px;
        font-weight: 650;
        text-transform: uppercase;
      }
      .is-pass {
        color: var(--dcf-alias-state-success, #1a7f37);
      }
      .is-fail {
        color: var(--dcf-alias-state-danger, #cf222e);
      }
      .dc-question {
        margin: 6px 0;
        font-size: 13px;
        font-weight: 600;
        line-height: 1.4;
      }
      .dc-options {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .dc-option {
        display: flex;
        align-items: flex-start;
        gap: 9px;
        width: 100%;
        padding: 7px 9px;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 8px;
        background: transparent;
        color: inherit;
        text-align: left;
        font: inherit;
        cursor: pointer;
      }
      .dc-option__index {
        display: grid;
        flex: none;
        place-items: center;
        width: 20px;
        height: 20px;
        border-radius: 5px;
        background: var(--dcf-alias-surface-layer-2);
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
        font-weight: 700;
      }
      .dc-option.is-recommended .dc-option__index,
      .dc-option.is-chosen .dc-option__index {
        background: var(--dcf-alias-brand-primary);
        color: var(--dcf-alias-text-inverse, #fff);
      }
      .dc-option__content {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .dc-option:hover:not(:disabled) {
        border-color: var(--dcf-alias-brand-primary);
        background: var(--dcf-alias-surface-layer-1, transparent);
      }
      .dc-option.is-chosen {
        border-color: var(--dcf-alias-state-success, #1a7f37);
        background: var(--dcf-alias-state-success-soft, #dafbe1);
      }
      .dc-option.is-recommended {
        box-shadow: inset 0 0 0 1px var(--dcf-alias-brand-primary);
      }
      .dc-option:disabled {
        cursor: default;
      }
      .dc-option__label {
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 12px;
        font-weight: 600;
      }
      .dc-rec {
        padding: 0 6px;
        border-radius: 5px;
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
        color: var(--dcf-alias-brand-primary);
        font-size: 9px;
        font-weight: 700;
        text-transform: uppercase;
      }
      .dc-option__consequence {
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
      }
      .dc-option__estimate {
        color: var(--dcf-alias-text-secondary);
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 10px;
      }
      .dc-actions {
        display: flex;
        gap: 8px;
        margin-top: 8px;
      }
      .dc-btn {
        height: 26px;
        padding: 0 10px;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 7px;
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: 11.5px;
        cursor: pointer;
      }
      .dc-chosen {
        margin: 8px 0 0;
        font-size: 11px;
        color: var(--dcf-alias-text-secondary);
      }
      .dc-by {
        color: var(--dcf-alias-text-secondary);
      }
      .dc-empty {
        padding: 10px;
        color: var(--dcf-alias-text-secondary);
        font-size: 11.5px;
        text-align: center;
      }
    `,
  ],
})
export class HarnessDecisionsComponent {
  readonly decisions = input<readonly HarnessDecision[]>([]);
  readonly choose = output<{ id: string; option: string }>();
  readonly discuss = output<string>();

  protected statusClass(status: HarnessDecision['status']): string {
    if (status === 'answered' || status === 'approved') return 'is-pass';
    if (status === 'rejected' || status === 'cancelled') return 'is-fail';
    return '';
  }

  /** A/B/C-style badge for the option at the given index. */
  protected optionIndex(index: number): string {
    return String.fromCharCode(65 + index);
  }
}
