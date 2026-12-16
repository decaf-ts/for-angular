import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import { AgentTranslateFallbackPipe } from '@decaf-ts/for-angular/agent';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IHarnessRecoveryCardTheme } from './theme';
import { harnessRecoveryCardTheme } from './theme';
import {
  recoveryEffectivePolicy,
  recoveryHasWork,
  recoveryStatusLabel,
  recoveryUndecidedItems,
  type SessionAutoResumeDecision,
  type SessionAutoResumeItem,
  type SessionAutoResumeView,
} from '../harness-recovery.types';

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
 *
 * The component renders through an external template and stylesheet, takes its
 * look from {@link harnessRecoveryCardTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}.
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
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-recovery-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AgentTranslateFallbackPipe],
  templateUrl: './harness-recovery-card.component.html',
  styleUrl: './harness-recovery-card.component.scss',
})
export class HarnessRecoveryCardComponent implements IDecafComponent {
  /** Theme slots of the recovery card. */
  protected readonly theme: IHarnessRecoveryCardTheme = harnessRecoveryCardTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** The plugin's current recovery view, or `null` while it is loading/disabled. */
  readonly view = input<SessionAutoResumeView | null>(null);
  /** Whether a decision request is in flight; disables every action. */
  readonly busy = input<boolean>(false);
  /** Server error text to show, or `null`. */
  readonly error = input<string | null>(null);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique, per-instance component id (also the base of the aria title id). */
  readonly uid = input(`dcf-harness-recovery-card-${++recoveryCardSequence}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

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

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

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
      if (item.status !== 'awaiting-decision') return true;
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
   * on one page never share an aria id. Derived from the generated {@link uid},
   * which counts through the monotonic sequence.
   */
  readonly titleId = `${this.uid()}-title`;

  /** Re-export so the template can gate rendering on the same helper. */
  readonly recoveryHasWork = recoveryHasWork;

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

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
