/**
 * @module agent/components/chat-suggestion-dialog
 * @description Modal review surface for an AI-generated suggestion.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { chatSuggestionDialogTheme } from './theme';
import type { IChatSuggestionDialogTheme } from './theme';

let dialogSequence = 0;

/** Modal presenting an AI-generated suggestion for review. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-suggestion-dialog',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfTranslatePipe, DcfChatIconComponent],
  templateUrl: './chat-suggestion-dialog.component.html',
  styleUrl: './chat-suggestion-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatSuggestionDialogComponent implements IDecafComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Whether the dialog is visible. */
  readonly open = input(false);
  /** The AI-generated suggestion text. */
  readonly suggestion = input('');
  /** Optional title override. */
  readonly title = input<string | null>(null);
  /** Optional description override. */
  readonly description = input<string | null>(null);
  /** Caller-provided classes appended to the root theme slot. */
  readonly className = input('');
  /** Per-instance identifier for the shared component contract. */
  readonly uid = input(`dcf-chat-suggestion-dialog-${generateRandomValue()}`);
  /** Current locale model for the shared component contract. */
  readonly locale = model('');
  /** Refreshing model for the shared component contract. */
  readonly refreshing = model(false);
  /** Whether this component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits the applied suggestion. */
  readonly applyEvent = output<string>();
  /** Emits when the suggestion is ignored or dismissed. */
  readonly ignoreEvent = output<void>();

  readonly theme: IChatSuggestionDialogTheme = chatSuggestionDialogTheme;
  readonly elementClass = computed(() => `${chatSuggestionDialogTheme.root} ${this.className()}`.trim());
  readonly canApply = computed(() => this.suggestion().trim().length > 0);
  readonly dialog = viewChild<ElementRef<HTMLElement>>('dialog');
  private readonly instance = ++dialogSequence;
  readonly titleId = `agent-chat-suggestion-title-${this.instance}`;
  readonly descriptionId = `agent-chat-suggestion-description-${this.instance}`;

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    effect(() => {
      if (!this.open()) return;
      queueMicrotask(() => this.dialog()?.nativeElement.focus());
    });
  }

  /** Applies the suggestion when it is open and non-empty. */
  applySuggestion(): void {
    if (this.open() && this.canApply()) this.applyEvent.emit(this.suggestion());
  }

  /** Ignores the suggestion when the dialog is open. */
  ignoreSuggestion(): void {
    if (this.open()) this.ignoreEvent.emit();
  }

  /** Ignores the suggestion when the backdrop itself is clicked. */
  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.ignoreSuggestion();
  }

  /** Dismisses the dialog when the backdrop itself is activated from the keyboard. */
  onBackdropKeydown(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    this.ignoreSuggestion();
  }

  /** Escape ignores; Enter on the dialog or Ctrl/Cmd+Enter applies. */
  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.open()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.ignoreSuggestion();
      return;
    }
    if (event.key !== 'Enter') return;
    const withModifier = event.ctrlKey || event.metaKey;
    const onDialog = event.target === this.dialog()?.nativeElement;
    if (!withModifier && !onDialog) return;
    event.preventDefault();
    this.applySuggestion();
  }
}
