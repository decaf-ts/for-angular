/** @module agent/components/chat-suggested-actions/chat-suggested-actions.component */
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
  output,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { chatSuggestedActionsTheme } from './theme';
import type { IChatSuggestedActionsTheme } from './theme';

/** Starter prompts shown when the conversation is empty. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-suggested-actions',
  standalone: true,
  imports: [CommonModule, TranslatePipe, DcfButtonComponent],
  templateUrl: './chat-suggested-actions.component.html',
  styleUrl: './chat-suggested-actions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatSuggestedActionsComponent implements IDecafComponent {
  protected readonly theme: IChatSuggestedActionsTheme = chatSuggestedActionsTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly suggestions = input<string[]>([]);
  readonly empty = input(true);
  readonly title = input<string | null>(null);
  readonly disabled = input(false);
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly select = output<string>();
  readonly className = input('');
  readonly uid = input(`dcf-chat-suggested-actions-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly visible = computed(() => this.empty() && !this.disabled() && this.suggestions().length > 0);
  readonly titleText = computed(() => this.title() || 'component.agent.suggestedActions.title');
  readonly accessibleLabel = computed(() => 'component.agent.suggestedActions.label');
  readonly elementClass = computed(() => `${chatSuggestedActionsTheme.root} ${this.className()}`);

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  choose(suggestion: string): void {
    if (!this.disabled()) this.select.emit(suggestion);
  }
}
