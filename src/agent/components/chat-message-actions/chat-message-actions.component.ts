import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, linkedSignal, model, output, signal, untracked, viewChild } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AngularEngineKeys, DcfButtonComponent, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { AgentTranslateFallbackPipe } from '../../i18n/agent-translate-fallback.pipe';
import type {
  AgentChatMessageAction,
  AgentChatMessageActionEvent,
  AgentChatMessageVoteChange,
  AgentChatRole,
  AgentChatVote,
} from "../../types";
import { DcfChatIconComponent } from "../chat-icon/chat-icon.component";
import { chatMessageActionsTheme } from './theme';
import type { IChatMessageActionsTheme } from './theme';

/** Sort fallback for actions without an explicit `order`. */
const LAST_ORDER = Number.MAX_SAFE_INTEGER;

/** Per-message action bar: copy, vote, edit, and delete, with role-aware defaults and a temporary copied state. */
@Dynamic()
@Component({
  selector: "ngx-decaf-chat-message-actions",
  templateUrl: "./chat-message-actions.component.html",
  styleUrl: './chat-message-actions.component.scss',
  imports: [CommonModule, TranslatePipe, AgentTranslateFallbackPipe, DcfButtonComponent, DcfChatIconComponent],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatMessageActionsComponent implements IDecafComponent {
  protected readonly theme: IChatMessageActionsTheme = chatMessageActionsTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  /** Id of the message the actions apply to. */
  readonly messageId = input<string>("");
  /** Role of the message author, driving default capabilities. */
  readonly role = input<AgentChatRole>("assistant");
  /** Text written to the clipboard by the copy action. */
  readonly copyText = input<string>("");
  /** Whether a response is streaming (disables every action). */
  readonly running = input<boolean>(false);
  /** Controlled vote state. */
  readonly vote = input<AgentChatVote | null>(null);
  /** Capability override for copying. */
  readonly canCopy = input<boolean | null>(null);
  /** Capability override for voting. */
  readonly canVote = input<boolean | null>(null);
  /** Capability override for editing. */
  readonly canEdit = input<boolean | null>(null);
  /** Capability override for deleting. */
  readonly canDelete = input<boolean | null>(null);
  /** Whether the action bar remains visible without hover/focus. */
  readonly persistent = input<boolean>(false);
  /** Contributed `message-action` actions rendered in an overflow menu. */
  readonly messageActions = input<AgentChatMessageAction[]>([]);
  readonly className = input('');
  readonly uid = input(`dcf-chat-message-actions-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);

  /** Emits the copied text. */
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly copy = output<string>();
  /** Emits vote changes for the message. */
  readonly voteChange = output<AgentChatMessageVoteChange>();
  /** Emits the id of the message to edit. */
  readonly edit = output<string>();
  /** Emits the id of the message to delete. */
  readonly deleteMessage = output<string>();
  /** Emits the contributed action the user selected. */
  readonly messageAction = output<AgentChatMessageActionEvent>();

  /** Whether the copy confirmation is currently shown. */
  readonly copied = signal(false);
  /** Whether the message-action overflow menu is open. */
  readonly menuOpen = signal(false);
  /** Effective vote state. */
  readonly activeVote = linkedSignal<AgentChatVote | null>(() => this.vote());

  /** Effective copy capability. */
  readonly canCopyNow = computed(
    () => this.canCopy() ?? (this.role() === "user" || this.role() === "assistant"),
  );
  /** Effective vote capability. */
  readonly canVoteNow = computed(
    () => this.canVote() ?? this.role() === "assistant",
  );
  /** Effective edit capability. */
  readonly canEditNow = computed(
    () => this.canEdit() ?? this.role() === "user",
  );
  /** Effective delete capability. */
  readonly canDeleteNow = computed(() => this.canDelete() ?? true);
  readonly elementClass = computed(() => `${chatMessageActionsTheme.root} ${this.persistent() ? chatMessageActionsTheme.state.persistent : ''} ${this.className()}`);
  /** Contributed actions that apply to this message role, in display order. */
  readonly visibleMessageActions = computed<AgentChatMessageAction[]>(() =>
    [...this.messageActions()]
      .filter(
        (action) =>
          !action.data?.roles?.length ||
          action.data.roles.includes(this.role()),
      )
      .sort((left, right) => {
        const leftOrder = left.order ?? LAST_ORDER;
        const rightOrder = right.order ?? LAST_ORDER;
        if (leftOrder !== rightOrder) return leftOrder - rightOrder;
        return left.id.localeCompare(right.id);
      }),
  );

  private readonly destroyRef = inject(DestroyRef);
  private readonly moreButton = viewChild<ElementRef<HTMLButtonElement>>('moreButton');
  private copiedTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    this.destroyRef.onDestroy(() => {
      if (this.copiedTimer) clearTimeout(this.copiedTimer);
    });
  }

  /** Copies the message text and emits the copy event. */
  async copyMessage(): Promise<void> {
    if (this.running()) return;
    const text = this.copyText();
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        this.copied.set(false);
      }
    }
    this.copied.set(true);
    this.copy.emit(text);
    if (this.copiedTimer) clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(false), 2000);
  }

  /** Toggles the given vote direction and emits the change. */
  toggleVote(direction: AgentChatVote): void {
    if (this.running()) return;
    const next = this.activeVote() === direction ? null : direction;
    this.activeVote.set(next);
    this.voteChange.emit({ messageId: this.messageId(), vote: next });
  }

  /** Requests inline editing of the message. */
  editMessage(): void {
    if (this.running()) return;
    this.edit.emit(this.messageId());
  }

  /** Requests deletion of the message. */
  removeMessage(): void {
    if (this.running()) return;
    this.deleteMessage.emit(this.messageId());
  }

  /** Toggles the contributed-action overflow menu. */
  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  /** Closes the contributed-action overflow menu and restores trigger focus. */
  closeMenu(): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    this.moreButton()?.nativeElement.focus();
  }

  /** Emits the selected contributed action for this message. */
  runMessageAction(action: AgentChatMessageAction): void {
    this.closeMenu();
    this.messageAction.emit({
      messageId: this.messageId(),
      actionId: action.id,
      action,
    });
  }

  /** Translation key for an action label (title, then label, then id). */
  actionLabelKey(action: AgentChatMessageAction): string {
    return action.title ?? action.label ?? action.id;
  }

  /** Fallback text for an action label. */
  actionLabelFallback(action: AgentChatMessageAction): string {
    return action.label ?? action.title ?? action.id;
  }
}
