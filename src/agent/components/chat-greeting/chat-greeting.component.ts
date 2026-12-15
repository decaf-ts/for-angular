/**
 * @module agent/components/chat-greeting/chat-greeting.component
 * @description Empty-state greeting or informational card shown before a conversation starts.
 * @summary Preserves the upstream content, variant and optional call-to-action contracts.
 */
/* MIGRATION NOTES
 * DcfButtonComponent.clickEvent is typed as Event while the upstream linkClick output is MouseEvent.
 * The button's native click handler forwards the original browser event; this keeps the upstream output type.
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
  output,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfIconComponent,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { ChatGreetingVariant } from './theme';
import { chatGreetingTheme } from './theme';
import type { IChatGreetingTheme } from './theme';

/**
 * Empty-state greeting or informational card shown before a conversation starts,
 * with an optional call-to-action link.
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-greeting',
  standalone: true,
  imports: [CommonModule, TranslatePipe, DcfButtonComponent, DcfIconComponent],
  templateUrl: './chat-greeting.component.html',
  styleUrl: './chat-greeting.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatGreetingComponent implements IDecafComponent {
  protected readonly theme: IChatGreetingTheme = chatGreetingTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Visual variant: greeting hero or informational panel. */
  readonly variant = input<ChatGreetingVariant>('greeting');
  /** Optional heading override. */
  readonly title = input<string | null>(null);
  /** Optional body copy override. */
  readonly message = input<string | null>(null);
  /** Icon name rendered in the info variant. */
  readonly icon = input<string>('sparkles');
  /** Pixel size of the info icon. */
  readonly iconSize = input<number>(28);
  /** Destination of the optional call-to-action link. */
  readonly linkHref = input<string | null>(null);
  /** Label of the optional call-to-action link. */
  readonly linkLabel = input<string | null>(null);
  /** Whether the greeting animates in. */
  readonly animated = input<boolean>(true);
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-chat-greeting-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);
  /** Emits the click event of the call-to-action link. */
  readonly linkClick = output<MouseEvent>();

  /** Validated visual variant, falling back to the greeting presentation. */
  readonly resolvedVariant = computed<ChatGreetingVariant>(() =>
    this.variant() === 'info' || this.variant() === 'greeting' ? this.variant() : 'greeting'
  );
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(
    () =>
      `${chatGreetingTheme.root} ${chatGreetingTheme.variant[this.resolvedVariant()]} ${this.animated() ? chatGreetingTheme.animated : ''} ${this.className()}`
  );

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Forwards a link click to consumers while preserving the browser event. */
  handleLinkClick(event: Event): void {
    this.linkClick.emit(event as MouseEvent);
  }
}
