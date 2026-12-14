import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";

/**
 * @description Lifecycle state of one plan step.
 * @summary Mirrors the harness `todo_write` tool statuses. `in_progress` marks
 * the single active step, `completed` marks done work, `pending` is not started.
 * @typedef HarnessPlanStepStatus
 * @category HarnessChat
 */
export type HarnessPlanStepStatus = "pending" | "in_progress" | "completed";

/**
 * @description One prioritized step of the session plan.
 * @summary Projected from the durable `todo_write`/`todo_read` tool results; the
 * label is the todo content and the status is the todo status. No cost or owner
 * is inferred — anything the log does not carry stays absent.
 * @interface HarnessPlanStep
 * @category HarnessChat
 */
export interface HarnessPlanStep {
  id: string;
  label: string;
  status: HarnessPlanStepStatus;
}

/**
 * @description Prioritized plan table for the chat transcript
 * (`ngx-decaf-harness-plan-table`).
 * @summary Renders the session's durable todo list as a numbered, prioritized
 * steps table with a per-step state pill, matching the Stage-2 chat mockup's
 * "Plan · prioritized subtasks" card. Purely presentational and honest: an empty
 * plan renders an explicit empty state instead of a fabricated table.
 * @class HarnessPlanTableComponent
 * @category HarnessChat
 */
@Component({
  selector: "ngx-decaf-harness-plan-table",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  template: `
    <section class="plan" data-testid="chat-plan-table">
      <header class="plan-head">
        <span class="plan-icon" aria-hidden="true">▦</span>
        <h2 class="plan-title">{{ "harness.chat.plan.title" | translate }}</h2>
        <span class="plan-count" data-testid="chat-plan-count">{{ steps().length }}</span>
      </header>
      @if (steps().length) {
        <table class="plan-table">
          <thead>
            <tr>
              <th scope="col" class="plan-col-num">#</th>
              <th scope="col">{{ "harness.chat.plan.step" | translate }}</th>
              <th scope="col" class="plan-col-state">
                {{ "harness.chat.plan.stateLabel" | translate }}
              </th>
            </tr>
          </thead>
          <tbody>
            @for (step of steps(); track step.id; let index = $index) {
              <tr [attr.data-testid]="'chat-plan-step-' + index" [attr.data-status]="step.status">
                <td class="plan-num">{{ index + 1 }}</td>
                <td class="plan-label">{{ step.label }}</td>
                <td>
                  <span class="plan-state" [class]="stateClass(step.status)">
                    {{ "harness.chat.plan.state." + step.status | translate }}
                  </span>
                </td>
              </tr>
            }
          </tbody>
        </table>
      } @else {
        <p class="plan-empty" role="status" data-testid="chat-plan-empty">
          {{ "harness.chat.plan.empty" | translate }}
        </p>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .plan {
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 10px;
        background: var(--dcf-alias-surface-elevated);
        overflow: hidden;
      }
      .plan-head {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        background: var(--dcf-alias-surface-layer-1, transparent);
      }
      .plan-icon {
        color: var(--dcf-alias-brand-primary);
        font-size: 12px;
      }
      .plan-title {
        margin: 0;
        font-size: 11.5px;
        font-weight: 650;
        letter-spacing: 0.02em;
      }
      .plan-count {
        padding: 0 7px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2);
        font-size: 10.5px;
        font-weight: 650;
      }
      .plan-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11.5px;
      }
      .plan-table th {
        padding: 5px 10px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        color: var(--dcf-alias-text-secondary);
        font-size: 9.5px;
        font-weight: 700;
        text-align: left;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .plan-table td {
        padding: 6px 10px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        vertical-align: top;
      }
      .plan-table tr:last-child td {
        border-bottom: none;
      }
      .plan-col-num,
      .plan-num {
        width: 2.2rem;
        color: var(--dcf-alias-text-secondary);
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      .plan-col-state {
        width: 7rem;
      }
      .plan-label {
        font-weight: 550;
        line-height: 1.4;
      }
      .plan-state {
        display: inline-block;
        padding: 0 7px;
        border-radius: 5px;
        background: var(--dcf-alias-surface-layer-2);
        color: var(--dcf-alias-text-secondary);
        font-size: 9.5px;
        font-weight: 650;
        text-transform: uppercase;
        letter-spacing: 0.02em;
        white-space: nowrap;
      }
      .is-done {
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .is-active {
        color: var(--dcf-alias-brand-primary);
      }
      .plan-empty {
        margin: 0;
        padding: 10px 12px;
        color: var(--dcf-alias-text-secondary);
        font-size: 11.5px;
        text-align: center;
      }
    `,
  ],
})
export class HarnessPlanTableComponent {
  /** Prioritized plan steps, in order. */
  readonly steps = input<readonly HarnessPlanStep[]>([]);

  protected stateClass(status: HarnessPlanStepStatus): string {
    if (status === "completed") return "is-done";
    if (status === "in_progress") return "is-active";
    return "";
  }
}
