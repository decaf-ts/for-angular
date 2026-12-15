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
import { TranslatePipe } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfIconComponent,
  Dynamic,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { chatReasoningTheme } from './theme';

let reasoningSequence = 0;

/** Collapsible reasoning/thinking block rendered inside a message, with inline or block layout and streamed-content support. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-reasoning',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfIconComponent, TranslatePipe],
  templateUrl: './chat-reasoning.component.html',
  styleUrl: './chat-reasoning.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatReasoningComponent implements IDecafComponent {
  readonly theme = chatReasoningTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  /** Optional title override. */
  readonly title = input<string | null>(null);
  /** Reasoning text produced by the model. */
  readonly content = input<string>('');
  /** Controlled expanded state. */
  readonly open = input<boolean>(false);
  /** Whether the reasoning is still streaming. */
  readonly streaming = input<boolean>(false);
  /** Whether the block renders inline with surrounding text. */
  readonly inline = input<boolean>(false);
  /** Optional metadata line shown beside the title. */
  readonly meta = input<string | null>(null);

  /** Emits every expanded/collapsed transition. */
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly toggle = output<boolean>();
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);

  private readonly instanceId = ++reasoningSequence;
  /** Effective expanded state, initialized from `open`. */
  readonly isOpen = linkedSignal(() => this.open());
  /** Stable id linking the trigger to the collapsible content. */
  readonly contentId = computed(() => `${this.uid() || `dcf-chat-reasoning-${this.instanceId}`}--details`);
  readonly elementClass = computed(() =>
    `${this.theme.root} ${this.inline() ? this.theme.layout.inline : this.theme.layout.standalone} ${this.isOpen() ? this.theme.open : ''} ${this.className()}`.trim()
  );

  constructor() {
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Sets the expanded state and emits the change. */
  setOpen(open: boolean): void {
    this.isOpen.set(open);
    this.toggle.emit(open);
  }

  /** Toggles the expanded state from the header trigger. */
  handleToggle(): void {
    this.setOpen(!this.isOpen());
  }
}
