/**
 * @module agent/components/chat-visibility-selector
 * @description Private/shared visibility selector for agent conversations.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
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
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatVisibility } from '../../types';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { chatVisibilitySelectorTheme } from './theme';
import type { IChatVisibilitySelectorTheme } from './theme';

const VISIBILITIES: AgentChatVisibility[] = ['private', 'shared'];

/** Private/shared selector for the current conversation. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-visibility-selector',
  standalone: true,
  imports: [CommonModule, DcfTranslatePipe, DcfChatIconComponent],
  templateUrl: './chat-visibility-selector.component.html',
  styleUrl: './chat-visibility-selector.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatVisibilitySelectorComponent implements IDecafComponent {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Current conversation visibility. */
  readonly visibility = input<AgentChatVisibility>('private');
  /** Disables the trigger and options. */
  readonly disabled = input(false);
  /** Reflects a requested value immediately, before the parent confirms it. */
  readonly optimistic = input(true);
  /** Optional accessible name override for the trigger. */
  readonly ariaLabel = input('');
  /** Caller-provided CSS classes joined with the root theme slot. */
  readonly className = input('');
  /** Per-instance identifier for the shared component contract. */
  readonly uid = input(`dcf-chat-visibility-selector-${generateRandomValue()}`);
  /** Current locale model for the shared component contract. */
  readonly locale = model('');
  /** Refreshing model for the shared component contract. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  readonly visibilityChange = output<AgentChatVisibility>();
  protected readonly theme: IChatVisibilitySelectorTheme = chatVisibilitySelectorTheme;
  readonly elementClass = computed(() => `${chatVisibilitySelectorTheme.root} ${this.className()}`.trim());
  readonly isOpen = signal(false);
  readonly current = linkedSignal(() => this.visibility());
  readonly options = computed(() => VISIBILITIES);
  readonly currentKey = computed(() => `component.agent.visibility_selector.${this.current()}`);

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target;
      if (this.isOpen() && target instanceof Node && !this.elementRef.nativeElement.contains(target)) this.close();
    };
    document.addEventListener('click', closeOnOutsideClick);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('click', closeOnOutsideClick);
    });
  }

  /** Toggles the options panel unless disabled. */
  toggle(): void {
    if (!this.disabled()) this.isOpen.update((open) => !open);
  }

  /** Closes the options panel without changing visibility. */
  close(): void {
    this.isOpen.set(false);
  }

  /** Selects a visibility and optionally updates the local display optimistically. */
  select(visibility: AgentChatVisibility): void {
    if (this.disabled()) return;
    this.close();
    if (visibility === this.current()) return;
    if (this.optimistic()) this.current.set(visibility);
    this.visibilityChange.emit(visibility);
  }

  /** Restores the parent-provided value after a failed optimistic change. */
  rollback(): void {
    this.current.set(this.visibility());
  }

  /** Translation key for an option label. */
  optionKey(visibility: AgentChatVisibility): string {
    return `component.agent.visibility_selector.${visibility}`;
  }

  /** Translation key for the option hint. */
  hintKey(visibility: AgentChatVisibility): string {
    return `component.agent.visibility_selector.${visibility}_hint`;
  }

  /** Whether an option is the current value. */
  isSelected(visibility: AgentChatVisibility): boolean {
    return this.current() === visibility;
  }
}
