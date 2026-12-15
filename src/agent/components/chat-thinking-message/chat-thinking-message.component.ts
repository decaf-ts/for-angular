/**
 * @module agent/components/chat-thinking-message/chat-thinking-message.component
 * @description Accessible typing placeholder shown while the agent composes a response.
 */
import { CommonModule } from '@angular/common';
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
import { TranslatePipe } from '@ngx-translate/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { chatThinkingMessageTheme } from './theme';
import type { IChatThinkingMessageTheme } from './theme';

/** Typing/thinking placeholder with an optional avatar and animated line widths. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-thinking-message',
  standalone: true,
  imports: [CommonModule, TranslatePipe, DcfChatIconComponent],
  templateUrl: './chat-thinking-message.component.html',
  styleUrl: './chat-thinking-message.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatThinkingMessageComponent implements IDecafComponent {
  protected readonly theme: IChatThinkingMessageTheme = chatThinkingMessageTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  readonly label = input<string | null>(null);
  readonly lines = input(2);
  readonly animated = input(true);
  readonly showAvatar = input(true);
  readonly avatarIcon = input('bot');
  readonly className = input('');
  readonly uid = input(`dcf-chat-thinking-message-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);

  readonly lineIndexes = computed(() =>
    Array.from({ length: Math.max(1, Math.floor(this.lines())) }, (_, index) => index)
  );
  readonly accessibleLabel = computed(() => this.label() || 'component.agent.thinking.label');
  readonly elementClass = computed(
    () =>
      `${chatThinkingMessageTheme.root} ${this.animated() ? chatThinkingMessageTheme.state.animated : chatThinkingMessageTheme.state.static} ${this.className()}`
  );

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  lineWidth(index: number): number {
    return Math.max(35, 100 - index * 20);
  }
}
