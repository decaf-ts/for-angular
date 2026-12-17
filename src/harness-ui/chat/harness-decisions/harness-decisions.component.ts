/**
 * @module harness-ui/chat/harness-decisions/harness-decisions.component
 * @description Rich decision cards for the chat transcript.
 * @summary Renders the run's decision set through the external template and the
 * `harnessDecisionsTheme` slots: each card states the question, lists its options with
 * consequence and estimate text, marks the recommendation and the recorded choice, and
 * (while pending) offers one-click choose / discuss actions. Settled cards are read-only
 * and auditable. Purely presentational: the host supplies decisions and reacts to the
 * intents.
 */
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
import { AngularEngineKeys, DcfTranslatePipe, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IHarnessDecisionsTheme } from './theme';
import { harnessDecisionsTheme } from './theme';

/**
 * @description One decision rendered in the chat transcript.
 * @summary Normalized from a terminal interaction (question or approval) so the
 * card can state the question, present 2–4 options with consequence text and an
 * optional cost/time estimate, recommend one, and record the choice.
 * @interface HarnessDecision
 * @memberOf module:harness-ui/chat/harness-decisions/harness-decisions.component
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
 * presentational; the host supplies decisions and reacts to the intents. Every
 * visual class comes from {@link harnessDecisionsTheme}, and the host palette
 * follows {@link NgxMediaService}.
 *
 * Data-testids (`chat-decisions`, `chat-decisions-count`, `chat-decision-<id>`,
 * `chat-decision-status-<id>`, `chat-decision-option-<id>-<index>`,
 * `chat-decision-option-index-<id>-<index>`, `chat-decision-discuss-<id>`,
 * `chat-decision-chosen-<id>`, `chat-decisions-empty`) are the verification
 * contract.
 * @class HarnessDecisionsComponent
 * @category HarnessChat
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-decisions',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  templateUrl: './harness-decisions.component.html',
  styleUrl: './harness-decisions.component.scss',
})
export class HarnessDecisionsComponent implements IDecafComponent {
  /** Theme slots of the decision cards. */
  protected readonly theme: IHarnessDecisionsTheme = harnessDecisionsTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-decisions-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Host-supplied decisions rendered in order. */
  readonly decisions = input<readonly HarnessDecision[]>([]);

  /** Emits the decision id and the chosen option label. */
  readonly choose = output<{ id: string; option: string }>();
  /** Emits the decision id that the user wants to discuss. */
  readonly discuss = output<string>();

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Card classes for one decision.
   * @summary Base card slot plus the left-accent classes keyed by the decision status.
   * @param {HarnessDecision} decision - Decision being rendered.
   * @return {string} Composed class string.
   */
  protected cardClass(decision: HarnessDecision): string {
    return `${this.theme.card} ${this.theme.accent[decision.status]}`;
  }

  /**
   * @description Kind badge classes for one decision.
   * @summary Base kind slot plus the tone keyed by the decision kind (`question` or `approval`).
   * @param {HarnessDecision} decision - Decision being rendered.
   * @return {string} Composed class string.
   */
  protected kindClass(decision: HarnessDecision): string {
    return `${this.theme.kind} ${this.theme.kindTone[decision.kind]}`;
  }

  /**
   * @description Status pill classes for one decision status.
   * @summary Base status slot plus the pass tone for answered/approved decisions and the
   * fail tone for rejected/cancelled decisions; pending keeps the base slot only.
   * @param {HarnessDecision['status']} status - Decision status.
   * @return {string} Composed class string.
   */
  protected statusClass(status: HarnessDecision['status']): string {
    if (status === 'answered' || status === 'approved') return `${this.theme.status} ${this.theme.statusTone.pass}`;
    if (status === 'rejected' || status === 'cancelled') return `${this.theme.status} ${this.theme.statusTone.fail}`;
    return this.theme.status;
  }

  /**
   * @description Option button classes for one option.
   * @summary The chosen option uses the COMPLETE `optionChosen` variant instead of the default
   * `option` slot, so no background or border utility competes in the cascade; the recommended
   * inset ring is appended to either because it paints a different property.
   * @param {HarnessDecision} decision - Decision that owns the option.
   * @param {HarnessDecision['options'][number]} option - Option being rendered.
   * @return {string} Composed class string.
   */
  protected optionClass(decision: HarnessDecision, option: HarnessDecision['options'][number]): string {
    const classes = [decision.chosen === option.label ? this.theme.optionChosen : this.theme.option];
    if (decision.recommendation === option.label) classes.push(this.theme.optionRecommended);
    return classes.join(' ');
  }

  /**
   * @description A/B/C badge classes for one option.
   * @summary A chosen or recommended option uses the COMPLETE `optionIndexActive` variant instead
   * of the default `optionIndex` slot, so its dark background and text tone never lose the cascade
   * to the base badge utilities.
   * @param {HarnessDecision} decision - Decision that owns the option.
   * @param {HarnessDecision['options'][number]} option - Option being rendered.
   * @return {string} Composed class string.
   */
  protected optionIndexClass(decision: HarnessDecision, option: HarnessDecision['options'][number]): string {
    const active = decision.chosen === option.label || decision.recommendation === option.label;
    return active ? this.theme.optionIndexActive : this.theme.optionIndex;
  }

  /**
   * @description A/B/C-style badge for the option at the given index.
   * @param {number} index - Zero-based option index.
   * @return {string} Uppercase letter for the index (`A`, `B`, `C`, …).
   */
  protected optionIndex(index: number): string {
    return String.fromCharCode(65 + index);
  }
}
