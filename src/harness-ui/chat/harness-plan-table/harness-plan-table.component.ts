/**
 * @module harness-ui/chat/harness-plan-table/harness-plan-table.component
 * @description Prioritized plan table for the chat transcript.
 * @summary Renders the session's durable todo list as a numbered, prioritized steps table
 * through the external template and the `harnessPlanTableTheme` slots, with a per-step
 * state pill. Purely presentational and honest: an empty plan renders an explicit empty
 * state instead of a fabricated table.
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
  untracked,
} from '@angular/core';
import { AngularEngineKeys, DcfTranslatePipe, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IHarnessPlanTableTheme } from './theme';
import { harnessPlanTableTheme } from './theme';

/**
 * @description Lifecycle state of one plan step.
 * @summary Mirrors the harness `todo_write` tool statuses. `in_progress` marks
 * the single active step, `completed` marks done work, `pending` is not started.
 * @typedef HarnessPlanStepStatus
 * @category HarnessChat
 */
export type HarnessPlanStepStatus = 'pending' | 'in_progress' | 'completed';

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
 * plan renders an explicit empty state instead of a fabricated table. Every visual
 * class comes from {@link harnessPlanTableTheme}, and the host palette follows
 * {@link NgxMediaService}.
 *
 * Data-testids (`chat-plan-table`, `chat-plan-count`, `chat-plan-step-<index>`,
 * `chat-plan-state-<index>`, `chat-plan-empty`) are the verification contract.
 * @class HarnessPlanTableComponent
 * @category HarnessChat
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-plan-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  templateUrl: './harness-plan-table.component.html',
  styleUrl: './harness-plan-table.component.scss',
})
export class HarnessPlanTableComponent implements IDecafComponent {
  /** Theme slots of the plan table. */
  protected readonly theme: IHarnessPlanTableTheme = harnessPlanTableTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-plan-table-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Prioritized plan steps, in order. */
  readonly steps = input<readonly HarnessPlanStep[]>([]);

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
   * @description Header cell classes for one column.
   * @summary Shared column slot plus the column-specific width slot.
   * @param {string} specific - Column width slot (`columnNumber` or `columnState`).
   * @return {string} Composed class string.
   */
  protected columnClass(specific: string): string {
    return `${this.theme.columnHeader} ${specific}`;
  }

  /**
   * @description Body cell classes for one column.
   * @summary Shared cell slot plus the cell-specific slot (`number` or `label`).
   * @param {string} specific - Cell slot appended to the shared cell classes.
   * @return {string} Composed class string.
   */
  protected cellClass(specific: string): string {
    return `${this.theme.cell} ${specific}`;
  }

  /**
   * @description State pill classes for one step status.
   * @summary Base state slot plus the tone keyed by the step status (`pending`,
   * `in_progress`, `completed`).
   * @param {HarnessPlanStepStatus} status - Step status.
   * @return {string} Composed class string.
   */
  protected stateClass(status: HarnessPlanStepStatus): string {
    return `${this.theme.state} ${this.theme.stateTone[status]}`;
  }
}
