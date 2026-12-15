import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfIconComponent,
  DcfTextAreaComponent,
  Dynamic,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { AgentChatService } from '../../services/AgentChatService';
import type { AgentChatMessageEdit, AgentChatMessageView } from '../../types';
import { chatMessageEditorTheme } from './theme';

let editorSequence = 0;

/** Inline message editor: drafts new text, saves through `AgentChatService.editMessage` when available, and emits the edit payload. Supports Escape to cancel and Ctrl/Cmd+Enter to save. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-message-editor',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfIconComponent, DcfTextAreaComponent, TranslatePipe],
  templateUrl: './chat-message-editor.component.html',
  styleUrl: './chat-message-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatMessageEditorComponent implements IDecafComponent {
  readonly theme = chatMessageEditorTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  /** Message being edited. */
  readonly message = input<AgentChatMessageView | null>(null);
  /** Explicit message id used when no message object is supplied. */
  readonly messageId = input<string>('');
  /** Draft text used when no message object is supplied. */
  readonly initialText = input<string>('');
  /** Whether a response is streaming (blocks saving). */
  readonly running = input<boolean>(false);
  /** Whether the textarea receives focus when the editor appears. */
  readonly autoFocus = input<boolean>(true);

  /** Emits the saved edit payload. */
  readonly save = output<AgentChatMessageEdit>();
  /** Emits the id of the message whose edit was cancelled. */
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly cancel = output<string>();
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);

  /** Current draft text. */
  readonly draft = linkedSignal(() => this.message()?.content ?? this.initialText());
  /** Whether the draft differs from the original text. */
  readonly dirty = signal(false);
  /** Whether a save is in flight. */
  readonly saving = signal(false);
  /** Last save error, or `null`. */
  readonly error = signal<string | null>(null);

  /** Stable id linking the editor label and textarea. */
  readonly textareaId = computed(() => this.uid() || `dcf-chat-message-editor-${editorSequence}`);
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  private readonly service = inject(AgentChatService, { optional: true });

  /** Text the message held when editing began. */
  readonly original = computed(() => this.message()?.content ?? this.initialText());
  /** Id of the message being edited. */
  readonly targetId = computed(() => this.message()?.id ?? this.messageId());
  /** Whether the current draft can be saved. */
  readonly canSave = computed(() => !this.running() && !this.saving() && this.draft().trim().length > 0);

  constructor() {
    editorSequence++;
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Updates the draft and dirty state. */
  handleInput(value: unknown): void {
    const text = typeof value === 'string' ? value : '';
    this.draft.set(text);
    this.dirty.set(text !== this.original());
  }

  /** Prevents native submission and saves the draft. */
  handleSubmit(event: Event): void {
    event.preventDefault();
    void this.handleSave();
  }

  /** Handles Escape and Ctrl/Cmd+Enter shortcuts. */
  handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.handleCancel();
      return;
    }
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void this.handleSave();
    }
  }

  /** Persists the edit through the optional chat service and emits it. */
  async handleSave(): Promise<void> {
    if (!this.canSave()) return;
    const messageId = this.targetId();
    const text = this.draft().trim();
    this.error.set(null);
    this.saving.set(true);
    try {
      if (this.service && messageId) {
        await this.service.editMessage(messageId, text);
      }
      this.dirty.set(false);
      this.save.emit({ messageId, text });
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : String(err));
    } finally {
      this.saving.set(false);
    }
  }

  /** Resets the draft and emits the cancel event. */
  handleCancel(): void {
    if (this.saving()) return;
    this.draft.set(this.original());
    this.dirty.set(false);
    this.error.set(null);
    this.cancel.emit(this.targetId());
  }
}
