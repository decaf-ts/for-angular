import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  effect,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import {
  AgentTranslateFallbackPipe,
  DcfBadgeComponent,
  DcfButtonComponent,
  DcfCheckboxComponent,
  DcfIconComponent,
  DcfInputFieldComponent,
  DcfPasswordFieldComponent,
} from '@decaf-ts/for-angular';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue, mergeTheme } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { TerminalQuestionAnswer, TerminalQuestionItem, TerminalQuestionResult } from '../../types';
import type { ITerminalQuestionTheme } from './theme';
import { terminalQuestionTheme } from './theme';

/**
 * @description Form that collects answers for a batch of terminal questions
 * @summary Renders each {@link TerminalQuestionItem} with its options plus a
 * free-text field, tracks single- and multi-select state per question, and
 * emits a {@link TerminalQuestionResult} only when every question has a
 * selection or custom text. A question with neither marks the form invalid and
 * blocks submission. Selections reset whenever the questions input changes.
 * Every visual class comes from {@link terminalQuestionTheme} and the host
 * palette follows {@link NgxMediaService}.
 * @class TerminalQuestionComponent
 * @category Terminal
 * @example
 * ```html
 * <ngx-decaf-terminal-question
 *   [questions]="activeQuestions()"
 *   [disabled]="busy() !== null"
 *   (answeredEvent)="submitAnswer($event)"
 *   (cancelEvent)="cancelActive()"
 * />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-terminal-question',
  templateUrl: './terminal-question.component.html',
  styleUrl: './terminal-question.component.scss',
  imports: [
    CommonModule,
    AgentTranslateFallbackPipe,
    DcfBadgeComponent,
    DcfButtonComponent,
    DcfCheckboxComponent,
    DcfIconComponent,
    DcfInputFieldComponent,
    DcfPasswordFieldComponent,
  ],
  standalone: true,
})
export class TerminalQuestionComponent implements IDecafComponent {
  /** Partial theme override merged over the default terminalQuestionTheme. */
  readonly theme = input<Partial<ITerminalQuestionTheme>>();

  /** Effective theme: the default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<ITerminalQuestionTheme>(() =>
    mergeTheme<ITerminalQuestionTheme>(terminalQuestionTheme, this.theme())
  );
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Questions to answer. */
  readonly questions = input<TerminalQuestionItem[]>([]);

  /** Disables every control while the host is busy. */
  readonly disabled = input<boolean>(false);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');

  /** Unique component instance id. */
  readonly uid = input(`dcf-terminal-question-${generateRandomValue()}`);

  /** Application locale. */
  readonly locale = model('');

  /** Whether the component is refreshing. */
  readonly refreshing = model(false);

  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits the collected answers when the form is submitted. */
  readonly answeredEvent = output<TerminalQuestionResult>();

  /** Emits when the user dismisses the form. */
  readonly cancelEvent = output<void>();

  private readonly selections = signal<string[][]>([]);
  private readonly customs = signal<string[]>([]);

  /** Whether the last submit attempt found an unanswered question. */
  readonly invalid = signal(false);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.resolvedTheme().root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const questions = this.questions();
      this.selections.set(questions.map(() => []));
      this.customs.set(questions.map(() => ''));
      this.invalid.set(false);
    });
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description DOM id of a control generated for one question
   * @summary Derives the id from the component `uid`, so two forms on one page never collide.
   * @param {number} index - question index.
   * @param {string} [suffix='input'] - control suffix (`input`, `custom`, `answer`).
   * @returns {string} the per-instance element id.
   */
  questionId(index: number, suffix = 'input'): string {
    return `${this.uid()}-q${index}-${suffix}`;
  }

  /**
   * @description Radio/checkbox group name of one question
   * @summary Derived from the component `uid`, so two forms on one page never share a group.
   * @param {number} index - question index.
   * @returns {string} the per-instance group name.
   */
  questionName(index: number): string {
    return `${this.uid()}-q${index}`;
  }

  /**
   * @description Selected labels for one question
   * @param {number} index - question index.
   * @returns {Array<string>} the selected labels.
   */
  selectionAt(index: number): string[] {
    return this.selections()[index] ?? [];
  }

  /**
   * @description Custom text for one question
   * @param {number} index - question index.
   * @returns {string} the current custom text, or an empty string.
   */
  customAt(index: number): string {
    return this.customs()[index] ?? '';
  }

  /**
   * @description Whether an option is selected for one question
   * @param {number} index - question index.
   * @param {string} label - option label.
   * @returns {boolean} true when the label is selected.
   */
  isSelected(index: number, label: string): boolean {
    return this.selectionAt(index).includes(label);
  }

  /**
   * @description Whether a question accepts multiple selections
   * @param {TerminalQuestionItem} question - the question to inspect.
   * @returns {boolean} true when `multiSelect` is enabled.
   */
  isMulti(question: TerminalQuestionItem): boolean {
    return question.multiSelect === true;
  }

  /**
   * @description Toggle an option for one question
   * @summary Multi-select questions add or remove the label; single-select
   * questions replace the selection. Ignored while disabled.
   * @param {number} index - question index.
   * @param {string} label - option label.
   * @param {boolean} multi - whether the question is multi-select.
   * @returns {void}
   */
  toggle(index: number, label: string, multi: boolean): void {
    if (this.disabled()) return;
    const next = this.selections().map((entry) => [...entry]);
    while (next.length <= index) next.push([]);
    if (multi) {
      const current = next[index];
      const position = current.indexOf(label);
      if (position >= 0) current.splice(position, 1);
      else current.push(label);
    } else {
      next[index] = [label];
    }
    this.selections.set(next);
    this.invalid.set(false);
  }

  /**
   * @description Store the free-text answer for one question
   * @param {number} index - question index.
   * @param {string} value - the custom text.
   * @returns {void}
   */
  setCustom(index: number, value: string): void {
    if (this.disabled()) return;
    const next = this.customs().map((entry) => entry);
    while (next.length <= index) next.push('');
    next[index] = value;
    this.customs.set(next);
    this.invalid.set(false);
  }

  /**
   * @description Validate and emit the collected answers
   * @summary Prevents the browser submit, then emits one
   * {@link TerminalQuestionAnswer} per question. Sets `invalid` and returns
   * without emitting when any question has neither a selection nor custom text.
   * @param {Event} event - the submit event.
   * @returns {void}
   */
  onSubmit(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.submit();
  }

  /**
   * @description Row click of a multi-select option
   * @summary Toggles the option unless the click came from the checkbox itself, which toggles on its own.
   * @param {Event} event - the click event.
   * @param {number} index - question index.
   * @param {string} label - option label.
   * @returns {void}
   */
  handleRowClick(event: Event, index: number, label: string): void {
    if ((event.target as HTMLElement | null)?.closest('ngx-decaf-checkbox')) return;
    this.toggle(index, label, true);
  }

  /**
   * @description Click of a single-select option row
   * @summary Only selects the option; the user submits explicitly (or types another answer).
   * @param {number} index - question index.
   * @param {string} label - option label.
   * @returns {void}
   */
  handleSingleClick(index: number, label: string): void {
    this.toggle(index, label, false);
  }

  /**
   * @description Arrow-key navigation between option rows
   * @param {Event} event - the keydown event.
   * @param {number} step - `1` for the next row, `-1` for the previous one.
   * @returns {void}
   */
  handleArrow(event: Event, step: number): void {
    const list = event.currentTarget as HTMLElement;
    const stops = Array.from(list.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])'));
    const at = stops.indexOf(document.activeElement as HTMLElement);
    const next = stops[at + step];
    if (!next || at < 0) return;
    event.preventDefault();
    next.focus();
  }

  /**
   * @description Enter pressed in a free-text answer
   * @summary Submits the form without relying on native implicit submission.
   * @param {Event} event - the keydown event.
   * @returns {void}
   */
  handleEnter(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  private submit(): void {
    if (this.disabled()) return;
    const questions = this.questions();
    const answers: TerminalQuestionAnswer[] = [];
    for (let index = 0; index < questions.length; index += 1) {
      const selected = this.selectionAt(index);
      const custom = this.customAt(index).trim();
      if (!selected.length && !custom) {
        this.invalid.set(true);
        return;
      }
      answers.push(custom ? { selected: [...selected], custom } : { selected: [...selected] });
    }
    this.invalid.set(false);
    this.answeredEvent.emit({ answers });
  }

  /**
   * @description Emit a cancellation unless the form is disabled
   * @returns {void}
   */
  onCancel(): void {
    if (this.disabled()) return;
    this.cancelEvent.emit();
  }

  /**
   * @description Focus the free-text input when its row is clicked anywhere
   * @param {Event} event - the click event on the row.
   * @returns {void}
   */
  focusField(event: Event): void {
    (event.currentTarget as HTMLElement).querySelector<HTMLElement>('input')?.focus();
  }
}
