/**
 * @module agent/components/chat-slash-commands
 * @description Filterable slash-command list for the chat composer.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, linkedSignal, model, output, untracked, viewChild } from '@angular/core';
import { AngularEngineKeys, DcfEmptyStateComponent, DcfTranslatePipe, Dynamic, generateRandomValue, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatSlashCommand } from '../../types';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { chatSlashCommandsTheme } from './theme';
import type { IChatSlashCommandsTheme } from './theme';

let slashSequence = 0;

/** Slash-command popover for the composer. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-slash-commands',
  standalone: true,
  imports: [CommonModule, DcfEmptyStateComponent, DcfTranslatePipe, DcfChatIconComponent],
  templateUrl: './chat-slash-commands.component.html',
  styleUrl: './chat-slash-commands.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatSlashCommandsComponent implements IDecafComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Commands offered by the popover. */
  readonly commands = input<AgentChatSlashCommand[]>([]);
  /** Current query typed after the slash, with or without its leading `/`. */
  readonly query = input('');
  /** Whether the popover is open. */
  readonly open = input(true);
  /** Optional accessible name override for the command list. */
  readonly ariaLabel = input('');
  /** Caller-provided classes appended to the root theme slot. */
  readonly className = input('');
  /** Per-instance identifier for the shared component contract. */
  readonly uid = input(`dcf-chat-slash-commands-${generateRandomValue()}`);
  /** Current locale model for the shared component contract. */
  readonly locale = model('');
  /** Refreshing model for the shared component contract. */
  readonly refreshing = model(false);
  /** Whether this component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits the selected command. */
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly select = output<AgentChatSlashCommand>();
  /** Emits when the popover should close. */
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly close = output<void>();

  protected readonly theme: IChatSlashCommandsTheme = chatSlashCommandsTheme;
  readonly elementClass = computed(() => `${chatSlashCommandsTheme.root} ${this.className()}`.trim());
  readonly normalizedQuery = computed(() => this.query().replace(/^\//, '').trim().toLowerCase());
  readonly filtered = computed<AgentChatSlashCommand[]>(() => {
    const prefix = this.normalizedQuery();
    if (!prefix) return this.commands();
    return this.commands().filter((command) => matches(command, prefix));
  });
  readonly activeIndex = linkedSignal<AgentChatSlashCommand[], number>({
    source: () => this.filtered(),
    computation: () => 0,
  });
  readonly list = viewChild<ElementRef<HTMLElement>>('list');
  private readonly instance = ++slashSequence;
  readonly activeDescendant = computed(() => this.filtered().length > 0 ? this.optionId(this.activeIndex()) : null);
  readonly emptyLabelKey = 'component.agent.slash_commands.empty';

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    effect(() => {
      const index = this.activeIndex();
      void this.filtered();
      queueMicrotask(() => this.scrollActiveIntoView(index));
    });
  }

  /** Stable DOM id for an option. */
  optionId(index: number): string {
    return `agent-chat-slash-command-${this.instance}-${index}`;
  }

  /** Handles keyboard navigation while the popover is open. */
  onKeydown(event: KeyboardEvent): void {
    if (!this.open()) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.move(-1);
        break;
      case 'Home':
        event.preventDefault();
        this.setActive(0);
        break;
      case 'End':
        event.preventDefault();
        this.setActive(this.filtered().length - 1);
        break;
      case 'Enter':
        event.preventDefault();
        this.selectActive();
        break;
      case 'Escape':
        event.preventDefault();
        this.close.emit();
        break;
    }
  }

  /** Highlights the next or previous command, wrapping at the ends. */
  move(delta: number): void {
    const total = this.filtered().length;
    if (total === 0) return;
    this.setActive((this.activeIndex() + delta + total) % total);
  }

  /** Highlights an explicit index when it is in range. */
  setActive(index: number): void {
    if (index < 0 || index >= this.filtered().length) return;
    this.activeIndex.set(index);
  }

  /** Emits the highlighted command and closes the popover. */
  selectActive(): void {
    const command = this.filtered()[this.activeIndex()];
    if (command) this.selectCommand(command);
  }

  /** Emits a command selection and closes the popover. */
  selectCommand(command: AgentChatSlashCommand): void {
    this.select.emit(command);
    this.close.emit();
  }

  private scrollActiveIntoView(index: number): void {
    const container = this.list()?.nativeElement;
    const active = container?.querySelectorAll<HTMLElement>('[data-command-index]')[index];
    active?.scrollIntoView?.({ block: 'nearest' });
  }
}

function matches(command: AgentChatSlashCommand, prefix: string): boolean {
  return [command.name, ...(command.aliases ?? [])].some((candidate) => candidate.toLowerCase().startsWith(prefix));
}
