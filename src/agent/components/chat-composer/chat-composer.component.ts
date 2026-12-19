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
  untracked,
} from '@angular/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfTextAreaComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { chatComposerTheme } from './theme';
import type { IChatComposerTheme } from './theme';

/** Prompt composer for an agent chat, including keyboard submission and stop actions. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-composer',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfTextAreaComponent, DcfTranslatePipe, DcfChatIconComponent],
  templateUrl: './chat-composer.component.html',
  styleUrl: './chat-composer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatComposerComponent implements IDecafComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  readonly value = input('');
  readonly running = input(false);
  readonly disabled = input(false);
  readonly disabledWhileRunning = input(true);
  readonly clearOnSend = input(true);
  readonly refocusOnSend = input(true);
  readonly placeholder = input<string | null>(null);
  readonly minRows = input(1);
  readonly maxRows = input(6);
  readonly ariaLabel = input('');
  readonly className = input('');
  readonly uid = input(`dcf-chat-composer-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);

  readonly sendEvent = output<string>();
  readonly stopEvent = output<void>();
  readonly valueChange = output<string>();
  readonly slashQueryEvent = output<string | null>();
  /** Whether the host has an `@path` picker wired to this composer. */
  readonly atFileEnabled = input(false);
  /** Emits the active `@path` query (without the leading `@`) or `null`. */
  readonly atQueryEvent = output<string | null>();
  /** Emits `1`/`-1` when the host should move the `@path` picker selection. */
  readonly atNavigateEvent = output<number>();
  /** Emits when the host should accept the active `@path` candidate. */
  readonly atPickEvent = output<void>();
  /** Emits when the host should dismiss the `@path` picker. */
  readonly atDismissEvent = output<void>();

  readonly theme: IChatComposerTheme = chatComposerTheme;
  readonly elementClass = computed(() => `${chatComposerTheme.root} ${this.className()}`.trim());
  readonly draft = linkedSignal(() => this.value());
  /** Active `@path` token span, when the composer is showing a query. */
  private atToken: { start: number; end: number } | null = null;
  readonly textareaId = computed(() => `${this.uid()}-textarea`);
  readonly inputDisabled = computed(() => this.disabled() || (this.running() && this.disabledWhileRunning()));
  readonly canSend = computed(() => !this.disabled() && !this.running() && this.draft().trim().length > 0);
  readonly canStop = computed(() => this.running() && !this.disabled());
  readonly hintKey = computed(() =>
    this.running() ? 'component.agent.composer.running_hint' : 'component.agent.composer.hint'
  );

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  onInput(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.onInputValue(value);
  }

  onInputValue(value: string | null | undefined): void {
    value ??= '';
    this.draft.set(value);
    this.valueChange.emit(value);
    this.emitSlashQuery(value);
    this.updateAtQuery(value, this.textareaElement()?.selectionStart ?? value.length);
    this.scheduleAutoGrow();
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.atFileEnabled() && this.atToken && !event.isComposing) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.atNavigateEvent.emit(1);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        this.atNavigateEvent.emit(-1);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        this.clearAtQuery();
        this.atDismissEvent.emit();
        return;
      }
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        this.atPickEvent.emit();
        return;
      }
    }
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    this.submit();
  }

  submit(): void {
    if (this.disabled()) return;
    if (this.running()) {
      if (this.canStop()) this.stopEvent.emit();
      return;
    }
    if (!this.canSend()) return;
    this.sendEvent.emit(this.draft().trim());
    if (!this.clearOnSend()) return;
    this.draft.set('');
    this.valueChange.emit('');
    this.emitSlashQuery('');
    this.clearAtQuery();
    this.scheduleAutoGrow();
    if (this.refocusOnSend()) this.scheduleFocus();
  }

  onFormSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  acceptSlashCommand(command: string): void {
    if (this.disabled()) return;
    const next = `/${command.replace(/^\//, '')} `;
    this.draft.set(next);
    this.valueChange.emit(next);
    this.emitSlashQuery(next);
    this.scheduleAutoGrow();
    this.scheduleFocus();
  }

  /**
   * Replace the active `@` token with a workspace reference (`@relative`, plus `/` for a directory and a space).
   * No-op when disabled.
   */
  acceptAtFileReference(relative: string, kind: 'file' | 'dir'): void {
    if (this.disabled()) return;
    const token = `@${relative}${kind === 'dir' ? '/' : ''} `;
    const span = this.atToken ?? { start: this.draft().length, end: this.draft().length };
    this.setDraft(this.draft().slice(0, span.start) + token + this.draft().slice(span.end));
    this.scheduleFocus();
  }

  /** Replace the draft and keep the slash and `@` query state in sync; the caret is taken as `text.length`. */
  setDraft(text: string): void {
    if (this.disabled()) return;
    this.draft.set(text);
    this.valueChange.emit(text);
    this.emitSlashQuery(text);
    this.updateAtQuery(text, text.length);
    this.scheduleAutoGrow();
  }

  /** Remove one referenced `@path` token (`[start, end)`) from the draft. */
  removeAtFileToken(start: number, end: number): void {
    if (this.disabled()) return;
    this.setDraft(this.draft().slice(0, start) + this.draft().slice(end));
  }

  /** Insert text at the current selection and restore the caret after it. No-op when disabled. */
  insertAtCursor(text: string): void {
    if (this.disabled()) return;
    const textarea = this.textareaElement();
    const start = textarea?.selectionStart ?? this.draft().length;
    const end = textarea?.selectionEnd ?? start;
    const next = this.draft().slice(0, start) + text + this.draft().slice(end);
    this.draft.set(next);
    this.valueChange.emit(next);
    this.emitSlashQuery(next);
    const caret = start + text.length;
    this.updateAtQuery(next, caret);
    setTimeout(() => {
      const element = this.textareaElement();
      if (!element) return;
      element.focus();
      element.setSelectionRange(caret, caret);
    });
    this.scheduleAutoGrow();
  }

  /** Clear the active `@` token span and emit `null` so the host hides the picker. */
  clearAtQuery(): void {
    this.atToken = null;
    this.atQueryEvent.emit(null);
  }

  focus(): void {
    this.textareaElement()?.focus();
  }

  autoGrow(): void {
    const textarea = this.elementRef.nativeElement.querySelector<HTMLTextAreaElement>('ngx-decaf-text-area textarea');
    if (!textarea) return;
    const maxHeight = this.maxRows() * 22;
    textarea.style.height = 'auto';
    const scrollHeight = textarea.scrollHeight;
    if (!scrollHeight) return;
    textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
    textarea.style.overflowY = scrollHeight > maxHeight ? 'auto' : 'hidden';
  }

  private textareaElement(): HTMLTextAreaElement | null {
    return this.elementRef.nativeElement.querySelector<HTMLTextAreaElement>('ngx-decaf-text-area textarea');
  }

  private updateAtQuery(text: string, caret: number): void {
    if (!this.atFileEnabled()) {
      if (this.atToken) this.clearAtQuery();
      return;
    }
    const query = activeAtPathQuery(text, caret);
    this.atToken = query ? { start: query.start, end: query.end } : null;
    this.atQueryEvent.emit(query ? query.query : null);
  }

  private emitSlashQuery(text: string): void {
    this.slashQueryEvent.emit(text.startsWith('/') && !/\s/.test(text) ? text.slice(1) : null);
  }

  private scheduleFocus(): void {
    queueMicrotask(() => this.focus());
  }

  private scheduleAutoGrow(): void {
    queueMicrotask(() => this.autoGrow());
  }
}

/** Resolve the active `@path` query for a draft and caret, or `null` outside a mention. */
function activeAtPathQuery(text: string, caret: number): { query: string; start: number; end: number } | null {
  if (caret <= 0) return null;
  const before = text.slice(0, caret);
  const start = before.lastIndexOf('@');
  if (start < 0) return null;
  const token = before.slice(start + 1);
  if (token.length > 0 && /[\s@]/u.test(token)) return null;
  if (token.includes('\u2060')) return null;
  const suffix = /^\S*/u.exec(text.slice(caret))?.[0] ?? '';
  if (suffix.includes('@') || suffix.includes('\u2060')) return null;
  return { query: token + suffix, start, end: caret + suffix.length };
}
