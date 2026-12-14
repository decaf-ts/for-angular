import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from "@angular/core";
import { AgentTranslateFallbackPipe } from "@decaf-ts/for-angular/agent";
import {
  recoveryEffectivePolicy,
  recoveryHasWork,
  recoveryStatusLabel,
  recoveryUndecidedItems,
  type SessionAutoResumeDecision,
  type SessionAutoResumeItem,
  type SessionAutoResumeView,
} from "./harness-recovery.types";

/** Monotonic id source so multiple cards never share aria ids. */
let recoveryCardSequence = 0;

/**
 * @description Inline recovery card for interrupted sessions (P1-3 / D3)
 * @summary Lists the sessions the last crash or restart interrupted, shows the
 * settle/crash-loop state and the effective `resume|ask|off` policy, and offers
 * per-row Resume/Dismiss plus Resume all / Dismiss all.
 *
 * **Row states.** A row is one `SessionAutoResumeItem`, keyed by `sessionId` and
 * tagged with its `status` (also the `data-status` attribute):
 * `awaiting-decision` (an interrupted turn waiting for the user),
 * `queued` (waiting for a concurrency slot), `resuming` (continuation running),
 * `resumed` (done), and `failed` (ended without a continuation, with an
 * `error`/`errorCode` diagnostic). Only `awaiting-decision` rows get
 * Resume/Dismiss; `resumed` and `failed` rows get a Dismiss that clears them
 * from this run's report. Resume all / Dismiss all act on every undecided row.
 *
 * **Crash-loop and policy display.** When `view.previousRun` is `"unsettled"`
 * the previous process stopped before `settleMs`, so the crash-loop note is
 * shown and `view.unsettledPolicy` is the effective policy; otherwise
 * `view.policy` is. The effective policy is always displayed in the header chip
 * (`policy: resume|ask|off`) and exposed as `data-policy`.
 *
 * **Earlier runs.** Unclosed reports from previous runs are listed separately,
 * each with an Acknowledge action that deletes that report.
 *
 * **Selection limit.** `rows()` renders every progress row but caps undecided
 * rows at `view.selectionLimit`; the hidden remainder is reported as a
 * "+N more sessions need a decision" status. A negative `selectionLimit` means
 * no cap.
 *
 * **Purely presentational.** The host supplies the plugin's
 * `SessionAutoResumeView` and reacts to intents through the
 * `session-auto-resume` controller. It never starts a turn on its own — every
 * continuation is a user decision — and renders nothing when the view is empty,
 * so an enabled-but-idle plugin leaves no placeholder. The host gates the whole
 * element on `isPluginEnabled("session-auto-resume")`, so a disabled plugin has
 * no card at all. Decisions are disabled while `busy` is true.
 *
 * **Accessibility.** The root is a `role="region"` labelled by a unique title id
 * (so several cards never share aria ids), carries `aria-busy` while a decision
 * is in flight, and marks the warning icon `aria-hidden`. Every action is a
 * native `<button type="button">`, so Enter/Space and keyboard focus work with
 * `:focus-visible` styling. Errors use `role="alert"` and progress notes use
 * `role="status"`.
 * @class HarnessRecoveryCardComponent
 * @example
 * ```html
 * <ngx-decaf-harness-recovery-card
 *   [view]="recovery.view()"
 *   [busy]="recovery.busy()"
 *   [error]="recovery.error()"
 *   (resumeRequested)="recovery.resume($event)"
 *   (dismissRequested)="recovery.dismiss($event)"
 *   (resumeAllRequested)="recovery.resumeAll()"
 *   (dismissAllRequested)="recovery.dismissAll()"
 *   (acknowledgeRequested)="recovery.acknowledge($event)"
 * />
 * ```
 * @category HarnessRecovery
 */
@Component({
  selector: "ngx-decaf-harness-recovery-card",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AgentTranslateFallbackPipe],
  template: `
    @if (view(); as v) {
      @if (recoveryHasWork(v)) {
        <section
          class="rc"
          role="region"
          [attr.aria-labelledby]="titleId"
          [attr.aria-busy]="busy()"
          [attr.data-previous-run]="v.previousRun"
          [attr.data-policy]="policy().policy"
          data-testid="recovery-card"
        >
          <header class="rc-head">
            <span class="rc-icon" aria-hidden="true">⚠</span>
            <div class="rc-heading">
              <h2 class="rc-title" [id]="titleId">
                {{
                  (v.items.length
                    ? "resume.card.title"
                    : "resume.earlier.title"
                  ) | translateFallback
                    : (v.items.length
                        ? "Some sessions were interrupted"
                        : "Earlier recovery runs")
                }}
              </h2>
              @if (v.items.length) {
                <p class="rc-subtitle">
                  {{ "resume.card.subtitlePrefix" | translateFallback: "Auto-resume is paused" }}
                  ({{ "resume.policy.label" | translateFallback: "policy" }}:
                  {{ policyLabelKey() | translateFallback: policyLabelFallback() }}).
                  {{
                    "resume.card.subtitleSuffix"
                      | translateFallback
                        : "Choose what to do — nothing runs until you decide."
                  }}
                </p>
              }
            </div>
            <span
              class="rc-policy"
              data-testid="recovery-policy-chip"
              [attr.aria-label]="
                ('resume.policy.label' | translateFallback: 'policy') +
                ': ' +
                (policyLabelKey() | translateFallback: policyLabelFallback())
              "
            >
              {{ "resume.policy.label" | translateFallback: "policy" }}:
              {{ policyLabelKey() | translateFallback: policyLabelFallback() }}
            </span>
          </header>

          @if (policy().crashLoop) {
            <p class="rc-crash" role="status" data-testid="recovery-crash-loop">
              {{
                "resume.card.crashLoop"
                  | translateFallback
                    : "A crash loop stopped auto-resume. Choose whether to retry."
              }}
            </p>
          }

          @if (error()) {
            <p class="rc-error" role="alert" data-testid="recovery-error">
              {{ error() }}
            </p>
          }

          @if (rows().length) {
            <ul class="rc-list" role="list">
              @for (item of rows(); track item.sessionId) {
                <li
                  class="rc-row"
                  [attr.data-status]="item.status"
                  [attr.data-testid]="'recovery-row-' + item.sessionId"
                >
                  <div class="rc-row__main">
                    <span class="rc-row__title" [title]="item.title ?? item.sessionId">
                      {{ displayTitle(item) }}
                    </span>
                    <span class="rc-row__meta" data-testid="recovery-row-meta">
                      {{ statusKey(item) | translateFallback: statusFallback(item) }}
                    </span>
                    @if (item.status === "failed" && item.error) {
                      <span class="rc-row__error" role="alert">{{ item.error }}</span>
                    }
                    @if (policy().crashLoop && item.status === "awaiting-decision") {
                      <span class="rc-row__note" data-testid="recovery-row-crash-note">
                        {{ "resume.row.crashLoopNote" | translateFallback: "auto-resume paused" }}
                      </span>
                    }
                  </div>
                  <div class="rc-row__actions">
                    @if (item.status === "awaiting-decision") {
                      <button
                        type="button"
                        class="rc-btn rc-btn--primary"
                        [disabled]="busy()"
                        [attr.data-testid]="'recovery-resume-' + item.sessionId"
                        (click)="onResume(item.sessionId)"
                      >
                        {{ "resume.row.resume" | translateFallback: "Resume" }}
                      </button>
                      <button
                        type="button"
                        class="rc-btn"
                        [disabled]="busy()"
                        [attr.data-testid]="'recovery-dismiss-' + item.sessionId"
                        (click)="onDismiss(item.sessionId)"
                      >
                        {{ "resume.row.dismiss" | translateFallback: "Dismiss" }}
                      </button>
                    } @else if (item.status === "resumed" || item.status === "failed") {
                      <button
                        type="button"
                        class="rc-btn"
                        [disabled]="busy()"
                        [attr.data-testid]="'recovery-clear-' + item.sessionId"
                        (click)="onDismiss(item.sessionId)"
                      >
                        {{ "resume.row.clear" | translateFallback: "Dismiss" }}
                      </button>
                    }
                  </div>
                </li>
              }
            </ul>
            @if (hiddenUndecided() > 0) {
              <p class="rc-more" role="status" data-testid="recovery-more">
                +{{ hiddenUndecided() }}
                {{ "resume.card.more" | translateFallback: "more sessions need a decision" }}
              </p>
            }
            @if (undecided().length) {
              <div class="rc-actions">
                <button
                  type="button"
                  class="rc-btn rc-btn--primary"
                  [disabled]="busy()"
                  data-testid="recovery-resume-all"
                  (click)="onResumeAll()"
                >
                  {{ "resume.resumeAll" | translateFallback: "Resume all" }}
                </button>
                <button
                  type="button"
                  class="rc-btn"
                  [disabled]="busy()"
                  data-testid="recovery-dismiss-all"
                  (click)="onDismissAll()"
                >
                  {{ "resume.dismissAll" | translateFallback: "Dismiss all" }}
                </button>
              </div>
            }
          }

          @if (v.earlierRuns.length) {
            <section class="rc-earlier" data-testid="recovery-earlier">
              <h3 class="rc-earlier__title">
                {{ "resume.earlier.title" | translateFallback: "Earlier recovery runs" }}
              </h3>
              @for (run of v.earlierRuns; track run.runId) {
                <div
                  class="rc-earlier__run"
                  [attr.data-testid]="'recovery-earlier-' + run.runId"
                >
                  <span class="rc-earlier__meta">
                    {{ run.items.length }}
                    {{ "resume.earlier.count" | translateFallback: "sessions" }}
                  </span>
                  <button
                    type="button"
                    class="rc-btn"
                    [disabled]="busy()"
                    [attr.data-testid]="'recovery-ack-' + run.runId"
                    (click)="onAcknowledge(run.runId)"
                  >
                    {{ "resume.earlier.acknowledge" | translateFallback: "Acknowledge" }}
                  </button>
                </div>
              }
            </section>
          }
        </section>
      }
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .rc {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        padding: 0.85rem 1rem;
        border: 1px solid var(--dcf-alias-border-warning, #d4a72c);
        border-left: 3px solid var(--dcf-alias-state-warning, #9a6700);
        border-radius: var(--dcf-alias-radius-lg, 10px);
        background: var(--dcf-alias-surface-layer-2);
        color: var(--dcf-alias-text-primary);
      }

      .rc-head {
        display: flex;
        align-items: flex-start;
        gap: 0.6rem;
      }

      .rc-icon {
        flex: none;
        color: var(--dcf-alias-state-warning, #9a6700);
        font-size: 1.05rem;
        line-height: 1.4;
      }

      .rc-heading {
        flex: 1 1 auto;
        min-width: 0;
      }

      .rc-title {
        margin: 0;
        font-size: 0.98rem;
        font-weight: 650;
      }

      .rc-subtitle {
        margin: 0.2rem 0 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 0.85rem;
        line-height: 1.35;
      }

      .rc-policy {
        flex: none;
        align-self: flex-start;
        padding: 0.15rem 0.55rem;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-1, transparent);
        color: var(--dcf-alias-text-secondary);
        font-size: 0.72rem;
        font-weight: 600;
      }

      .rc-crash {
        margin: 0;
        padding: 0.35rem 0.6rem;
        border-radius: 6px;
        background: var(--dcf-alias-state-warning-soft, rgb(212 167 44 / 14%));
        color: var(--dcf-alias-state-warning, #9a6700);
        font-size: 0.8rem;
      }

      .rc-error {
        margin: 0;
        color: var(--dcf-alias-state-danger, #cf222e);
        font-size: 0.8rem;
      }

      .rc-list {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .rc-row {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.5rem 0.6rem;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 8px;
        background: var(--dcf-alias-surface-layer-1, transparent);
      }

      .rc-row__main {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
      }

      .rc-row__title {
        overflow: hidden;
        font-size: 0.88rem;
        font-weight: 600;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .rc-row__meta {
        color: var(--dcf-alias-text-secondary);
        font-size: 0.76rem;
      }

      .rc-row__error {
        color: var(--dcf-alias-state-danger, #cf222e);
        font-size: 0.76rem;
      }

      .rc-row__note {
        color: var(--dcf-alias-state-warning, #9a6700);
        font-size: 0.76rem;
        font-weight: 600;
      }

      .rc-row__actions {
        display: flex;
        flex: none;
        gap: 0.4rem;
      }

      .rc-btn {
        padding: 0.34rem 0.7rem;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 7px;
        background: var(--dcf-alias-surface-layer-2);
        color: var(--dcf-alias-text-primary);
        font: inherit;
        font-size: 0.8rem;
        cursor: pointer;
      }

      .rc-btn:focus-visible {
        outline: 2px solid var(--dcf-alias-brand-primary);
        outline-offset: 2px;
      }

      .rc-btn:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .rc-btn--primary {
        border-color: var(--dcf-alias-brand-primary);
        background: var(--dcf-alias-brand-primary);
        color: var(--dcf-alias-text-inverse, #fff);
      }

      .rc-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .rc-more {
        margin: 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 0.78rem;
      }

      .rc-earlier {
        padding-top: 0.5rem;
        border-top: 1px solid var(--dcf-alias-border-default);
      }

      .rc-earlier__title {
        margin: 0 0 0.35rem;
        font-size: 0.82rem;
        font-weight: 600;
      }

      .rc-earlier__run {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.6rem;
        padding: 0.2rem 0;
      }

      .rc-earlier__meta {
        color: var(--dcf-alias-text-secondary);
        font-size: 0.78rem;
      }
    `,
  ],
})
export class HarnessRecoveryCardComponent {
  /** The plugin's current recovery view, or `null` while it is loading/disabled. */
  readonly view = input<SessionAutoResumeView | null>(null);
  /** Whether a decision request is in flight; disables every action. */
  readonly busy = input<boolean>(false);
  /** Server error text to show, or `null`. */
  readonly error = input<string | null>(null);

  /**
   * Emits the session id the user chose to resume (per-row **Resume**).
   * @event resumeRequested
   */
  readonly resumeRequested = output<string>();
  /**
   * Emits the session id the user chose to dismiss/forget (per-row **Dismiss**
   * on an undecided row, or **Dismiss** clearing a resumed/failed row).
   * @event dismissRequested
   */
  readonly dismissRequested = output<string>();
  /** Emits when the user chooses **Resume all** for every undecided session. */
  readonly resumeAllRequested = output<void>();
  /** Emits when the user chooses **Dismiss all** for every undecided session. */
  readonly dismissAllRequested = output<void>();
  /** Emits the earlier run id the user acknowledged (**Acknowledge**). */
  readonly acknowledgeRequested = output<string>();

  /**
   * Effective startup policy plus the crash-loop flag.
   * @summary `unsettledPolicy` when `previousRun === "unsettled"`, otherwise
   * `policy`; `crashLoop` drives the crash-loop note and row badge.
   */
  readonly policy = computed(() => recoveryEffectivePolicy(this.view()));

  /** Undecided (`awaiting-decision`) items in the current view. */
  readonly undecided = computed(() => recoveryUndecidedItems(this.view()));

  /**
   * Undecided-row cap shared by `rows()` and `hiddenUndecided()`:
   * `selectionLimit`, or every item when it is negative (no cap); `0` without a view.
   */
  private readonly undecidedCap = computed(() => {
    const view = this.view();
    if (!view) return 0;
    return view.selectionLimit >= 0 ? view.selectionLimit : view.items.length;
  });

  /**
   * Rows to render: every progress row plus at most `selectionLimit` undecided
   * rows, so a long backlog never floods the card.
   * @summary Non-undecided (`queued`/`resuming`/`resumed`/`failed`) rows always
   * render; a negative `selectionLimit` disables the undecided cap.
   */
  readonly rows = computed<SessionAutoResumeItem[]>(() => {
    const view = this.view();
    if (!view) return [];
    const limit = this.undecidedCap();
    let undecidedSeen = 0;
    return view.items.filter((item) => {
      if (item.status !== "awaiting-decision") return true;
      undecidedSeen += 1;
      return undecidedSeen <= limit;
    });
  });

  /**
   * Count of undecided sessions hidden beyond `selectionLimit`, rendered as the
   * "+N more sessions need a decision" note; `0` when nothing is hidden. A
   * negative `selectionLimit` means no cap, so nothing is hidden.
   */
  readonly hiddenUndecided = computed(() => {
    const view = this.view();
    if (!view) return 0;
    return Math.max(0, recoveryUndecidedItems(view).length - this.undecidedCap());
  });

  /**
   * Translation key for the effective policy value, `resume.policy.value.<p>`
   * where `<p>` is `resume`, `ask`, or `off`.
   */
  readonly policyLabelKey = computed(() => `resume.policy.value.${this.policy().policy}`);

  /**
   * Fallback text for the policy chip — the raw policy word (`resume`, `ask`,
   * `off`) when no translation exists.
   */
  readonly policyLabelFallback = computed(() => this.policy().policy);

  /**
   * Unique, per-instance title id used by `aria-labelledby` so multiple cards
   * on one page never share an aria id.
   */
  readonly titleId = `recovery-card-title-${++recoveryCardSequence}`;

  /** Re-export so the template can gate rendering on the same helper. */
  readonly recoveryHasWork = recoveryHasWork;

  /**
   * Display title for a row; falls back to the session id when the marker had
   * no title (or only whitespace).
   * @param {SessionAutoResumeItem} item - the row's recovery item.
   * @returns {string} the trimmed title or the session id.
   */
  displayTitle(item: SessionAutoResumeItem): string {
    return item.title?.trim() || item.sessionId;
  }

  /**
   * Translation key for a row's progress label, `resume.row.status.<status>`.
   * @param {SessionAutoResumeItem} item - the row's recovery item.
   * @returns {string} the translation key for the item's status.
   */
  statusKey(item: SessionAutoResumeItem): string {
    return `resume.row.status.${item.status}`;
  }

  /**
   * Fallback progress label for a row when the key has no translation.
   * @param {SessionAutoResumeItem} item - the row's recovery item.
   * @returns {string} the English `recoveryStatusLabel` for its status.
   */
  statusFallback(item: SessionAutoResumeItem): string {
    return recoveryStatusLabel(item.status);
  }

  /**
   * Asks the host to resume one session; no-op while `busy` is true.
   * @param {string} sessionId - the undecided session id.
   * @returns {void}
   */
  onResume(sessionId: string): void {
    if (this.busy()) return;
    this.resumeRequested.emit(sessionId);
  }

  /**
   * Asks the host to dismiss/forget one session; no-op while `busy` is true.
   * @param {string} sessionId - the session id to forget or clear.
   * @returns {void}
   */
  onDismiss(sessionId: string): void {
    if (this.busy()) return;
    this.dismissRequested.emit(sessionId);
  }

  /** Asks the host to resume every undecided session; no-op while `busy`. */
  onResumeAll(): void {
    if (this.busy()) return;
    this.resumeAllRequested.emit();
  }

  /** Asks the host to dismiss every undecided session; no-op while `busy`. */
  onDismissAll(): void {
    if (this.busy()) return;
    this.dismissAllRequested.emit();
  }

  /**
   * Asks the host to acknowledge (delete) one earlier run report; no-op while
   * `busy` is true.
   * @param {string} runId - the earlier run id from `earlierRuns`.
   * @returns {void}
   */
  onAcknowledge(runId: string): void {
    if (this.busy()) return;
    this.acknowledgeRequested.emit(runId);
  }
}

/** Re-export the decision shape for hosts that wire the card. */
export type HarnessRecoveryDecision = SessionAutoResumeDecision;
