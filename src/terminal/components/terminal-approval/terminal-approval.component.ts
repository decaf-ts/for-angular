import { Component, ElementRef, computed, effect, inject, input, model, output, untracked } from '@angular/core';
import { AgentTranslateFallbackPipe } from '@decaf-ts/for-angular/agent';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { TerminalApprovalDecision, TerminalApprovalPayload } from '../../types';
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
 *   (decide)="decide($event)"
 *   (cancel)="cancelActive()"
 * />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-terminal-approval',
  templateUrl: './terminal-approval.component.html',
  styleUrl: './terminal-approval.component.scss',
  imports: [AgentTranslateFallbackPipe],
  standalone: true,
})
export class TerminalApprovalComponent implements IDecafComponent {
  /** Theme slots of the approval card. */
  protected readonly theme: ITerminalApprovalTheme = terminalApprovalTheme;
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
  readonly decide = output<TerminalApprovalDecision>();

  /** Emits when the user dismisses the card. */
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly cancel = output<void>();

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
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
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
   * @description Emit an approval decision
   * @returns {void}
   */
  onApprove(): void {
    if (this.disabled()) return;
    this.decide.emit({ approved: true });
  }

  /**
   * @description Emit a rejection decision
   * @returns {void}
   */
  onReject(): void {
    if (this.disabled()) return;
    this.decide.emit({ approved: false });
  }

  /**
   * @description Emit a cancellation unless the card is disabled
   * @returns {void}
   */
  onCancel(): void {
    if (this.disabled()) return;
    this.cancel.emit();
  }
}
