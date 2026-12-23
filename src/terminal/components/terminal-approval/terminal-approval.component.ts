import { NgClass } from '@angular/common';
import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import {
  AgentTranslateFallbackPipe,
  DcfButtonComponent,
  DcfIconComponent,
  DcfDropdownComponent,
  DcfDropdownItemComponent,
  DcfInputFieldComponent,
} from '@decaf-ts/for-angular';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue, mergeTheme } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { TerminalApprovalDecision, TerminalApprovalChoice, TerminalApprovalPayload } from '../../types';
import type { TerminalApprovalRow } from './theme';
import type { ITerminalApprovalTheme } from './theme';
import { terminalApprovalTheme } from './theme';

/**
 * @description Approval card for one pending tool call
 * @summary Shows the tool name, description, shell command, reason, and the
 * remaining arguments, and emits `{ approved: true }` or `{ approved: false }`
 * when the user decides. Presentation-only: the host performs the API call.
 * Every visual class comes from {@link terminalApprovalTheme} and the host
 * palette follows {@link NgxMediaService}.
 * @class TerminalApprovalComponent
 * @category Terminal
 * @example
 * ```html
 * <ngx-decaf-terminal-approval
 *   [payload]="activeApproval()"
 *   [disabled]="busy() !== null"
 *   (decideEvent)="decide($event)"
 *   (cancelEvent)="cancelActive()"
 * />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-terminal-approval',
  templateUrl: './terminal-approval.component.html',
  styleUrl: './terminal-approval.component.scss',
  imports: [
    NgClass,
    AgentTranslateFallbackPipe,
    DcfButtonComponent,
    DcfIconComponent,
    DcfInputFieldComponent,
    DcfDropdownComponent,
    DcfDropdownItemComponent,
  ],
  standalone: true,
})
export class TerminalApprovalComponent implements IDecafComponent {
  /** Partial theme override merged over the default terminalApprovalTheme. */
  readonly theme = input<Partial<ITerminalApprovalTheme>>();

  /** Effective theme: the default merged with the `theme` override. */
  protected readonly resolvedTheme = computed<ITerminalApprovalTheme>(() =>
    mergeTheme<ITerminalApprovalTheme>(terminalApprovalTheme, this.theme())
  );
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Approval payload of the pending tool call, or `null`. */
  readonly payload = input<TerminalApprovalPayload | null>(null);

  /** Optional reason supplied by the host, overriding the payload reason. */
  readonly reason = input<string | null>(null);

  /** Disables every control while the host is busy. */
  readonly disabled = input<boolean>(false);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');

  /** Unique component instance id. */
  readonly uid = input(`dcf-terminal-approval-${generateRandomValue()}`);

  /** Application locale. */
  readonly locale = model('');

  /** Whether the component is refreshing. */
  readonly refreshing = model(false);

  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits the approval decision. */
  readonly decideEvent = output<TerminalApprovalDecision>();

  /** Emits when the user dismisses the card. */
  readonly cancelEvent = output<void>();

  /** Tool name, or an empty string when no payload is set. */
  readonly toolName = computed(() => this.payload()?.toolName || '');

  /** Tool description, or an empty string when no payload is set. */
  readonly toolDescription = computed(() => this.payload()?.toolDescription || '');

  /** Shell command argument, or an empty string when absent. */
  readonly command = computed(() => {
    const command = this.payload()?.arguments?.command;
    return typeof command === 'string' ? command : '';
  });

  /** Display reason: the host override first, then the payload reason. */
  readonly requestReason = computed(() => this.reason() || this.payload()?.reason || '');

  /** Whether the payload carries any arguments. */
  readonly hasArguments = computed(() => {
    const args = this.payload()?.arguments;
    return !!args && Object.keys(args).length > 0;
  });

  /** Pretty-printed arguments JSON. */
  readonly argumentsText = computed(() => this.stringify(this.payload()?.arguments));

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.resolvedTheme().root} ${this.className()}`.trim());

  /** Rows of the choice list. */
  readonly choice = signal<TerminalApprovalRow>('deny');

  /** Free-text instruction typed in the last row. */
  readonly instead = signal('');

  /** Choice picked in the "Allow and switch to" row. */
  readonly selectedChoice = signal('');

  /** Label of the choices row: the payload `choicesLabel` or the i18n default. */
  readonly choicesLabel = computed(() => this.payload()?.choicesLabel ?? '');

  /** Choices offered by the payload. */
  readonly choices = computed(() => this.payload()?.choices ?? []);

  /** Whether the "Always allow this command" row is offered: hidden only by the payload `disableAlways`. */
  readonly alwaysAllowed = computed(() => !this.payload()?.disableAlways);

  /** Number of the choices row. */
  readonly choicesNumber = computed(() => (this.alwaysAllowed() ? 3 : 2));

  /** Whether the choice picker panel is open. */
  readonly choicesOpen = signal(false);

  /** Choice currently picked. */
  readonly currentChoice = computed<TerminalApprovalChoice | undefined>(
    () => this.choices().find((choice) => choice.value === this.selectedChoice()) ?? this.choices()[0]
  );

  /**
   * @description Text colour classes of a choice's tone
   * @param {TerminalApprovalChoice | undefined} choice - the choice.
   * @returns {string} the theme tone classes (`default` when the choice has no tone).
   */
  toneClass(choice: TerminalApprovalChoice | undefined): string {
    return this.resolvedTheme().tone[choice?.tone ?? 'default'];
  }

  /**
   * @description Toggle the choice picker panel without selecting the row
   * @param {Event} event - the trigger click.
   * @returns {void}
   */
  toggleChoices(event?: Event): void {
    event?.stopPropagation();
    if (this.disabled()) return;
    this.select('choices');
    this.choicesOpen.update((open) => !open);
  }

  /**
   * @description Pick a choice, close the panel and select the row
   * @param {string} value - the choice value.
   * @returns {void}
   */
  chooseChoice(value: string): void {
    this.setChoice(value);
    this.choicesOpen.set(false);
  }

  /** Number of the deny row (it follows the visible rows). */
  readonly denyNumber = computed(() => this.choicesNumber() + (this.choices().length ? 1 : 0));

  /** Number of the free-text row. */
  readonly insteadNumber = computed(() => this.denyNumber() + 1);

  constructor() {
    effect(() => {
      const payload = this.payload();
      this.choice.set('deny');
      this.instead.set('');
      this.selectedChoice.set(payload?.defaultChoice ?? payload?.choices?.[0]?.value ?? '');
    });
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Pretty-print a value as JSON
   * @param {unknown} value - the value to render.
   * @returns {string} two-space JSON, or an empty string for `null`/`undefined`.
   */
  stringify(value: unknown): string {
    if (value === undefined || value === null) return '';
    try {
      return JSON.stringify(value, null, 2) ?? String(value);
    } catch {
      return String(value);
    }
  }

  /**
   * @description Select a row of the choice list
   * @param {TerminalApprovalRow} choice - the row.
   * @returns {void}
   */
  select(choice: TerminalApprovalRow): void {
    if (this.disabled()) return;
    this.choice.set(choice);
  }

  /**
   * @description Store the choice of the choices row and select that row
   * @param {unknown} value - the choice value.
   * @returns {void}
   */
  setChoice(value: unknown): void {
    this.selectedChoice.set(String(value ?? ''));
    this.select('choices');
  }

  /**
   * @description Store the free-text instruction and select its row
   * @param {unknown} value - the typed text.
   * @returns {void}
   */
  setInstead(value: unknown): void {
    this.instead.set(String(value ?? ''));
    this.select('instead');
  }

  /**
   * @description Keyboard handling of a row: Space selects, Enter selects and confirms
   * @param {Event} event - the keydown event.
   * @param {TerminalApprovalRow} choice - the row.
   * @returns {void}
   */
  handleRowKey(event: Event, choice: TerminalApprovalRow): void {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    this.select(choice);
    if ((event as KeyboardEvent).key === 'Enter') this.confirm();
  }

  /**
   * @description Arrow-key navigation between rows
   * @param {Event} event - the keydown event.
   * @param {number} step - `1` for the next row, `-1` for the previous one.
   * @returns {void}
   */
  handleArrow(event: Event, step: number): void {
    const list = event.currentTarget as HTMLElement;
    if ((event.target as HTMLElement).tagName === 'SELECT') return;
    const stops = Array.from(list.querySelectorAll<HTMLElement>('[role="radio"], input:not([disabled])'));
    const next = stops[stops.indexOf(document.activeElement as HTMLElement) + step];
    if (!next || stops.indexOf(document.activeElement as HTMLElement) < 0) return;
    event.preventDefault();
    next.focus();
  }

  /**
   * @description Enter pressed in the free-text row: select it and confirm
   * @param {Event} event - the keydown event.
   * @returns {void}
   */
  handleEnter(event: Event): void {
    event.preventDefault();
    this.confirm();
  }

  /**
   * @description Emit the decision of the selected row
   * @summary `allow` → `{approved:true}`; `always` → `+always`; `choices` → `+choice`; `deny` → `{approved:false}`;
   * `instead` → `{approved:false, instead}` (plain deny when the text is blank).
   * @returns {void}
   */
  confirm(): void {
    if (this.disabled()) return;
    switch (this.choice()) {
      case 'allow':
        return this.decideEvent.emit({ approved: true });
      case 'always':
        return this.decideEvent.emit({ approved: true, always: true });
      case 'choices':
        return this.decideEvent.emit({ approved: true, choice: this.selectedChoice() });
      case 'instead': {
        const text = this.instead().trim();
        return this.decideEvent.emit(text ? { approved: false, instead: text } : { approved: false });
      }
      default:
        return this.decideEvent.emit({ approved: false });
    }
  }

  /**
   * @description Emit an approval decision
   * @returns {void}
   */
  onApprove(): void {
    if (this.disabled()) return;
    this.decideEvent.emit({ approved: true });
  }

  /**
   * @description Emit a rejection decision
   * @returns {void}
   */
  onReject(): void {
    if (this.disabled()) return;
    this.decideEvent.emit({ approved: false });
  }

  /**
   * @description Emit a cancellation unless the card is disabled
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
