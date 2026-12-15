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
import type { AgentChatToolCallState } from '../../types';
import { chatToolTheme } from './theme';

let chatToolSequence = 0;

/** Collapsible tool-call card showing the tool name, lifecycle state, and input/output/error payloads. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-tool',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfIconComponent, TranslatePipe],
  templateUrl: './chat-tool.component.html',
  styleUrl: './chat-tool.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatToolComponent implements IDecafComponent {
  readonly theme = chatToolTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly name = input('');
  readonly title = input<string | null>(null);
  readonly state = input<AgentChatToolCallState>('input-available');
  readonly toolInput = input<unknown>(undefined);
  readonly toolOutput = input<unknown>(undefined);
  readonly error = input<string | null>(null);
  readonly open = input(false);
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly toggle = output<boolean>();
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly contentId = computed(() => `${this.uid() || `dcf-chat-tool-${chatToolSequence}`}--details`);
  readonly expanded = linkedSignal(() => this.open());
  readonly hasInput = computed(() => this.toolInput() !== undefined);
  readonly hasOutput = computed(() => this.toolOutput() !== undefined);
  readonly busy = computed(() => this.state() === 'input-streaming');
  readonly resolvedState = computed<AgentChatToolCallState>(() =>
    this.theme.state[this.state()] ? this.state() : 'input-available'
  );
  readonly tone = computed(() => {
    switch (this.resolvedState()) {
      case 'output-available':
        return 'success';
      case 'output-error':
        return 'error';
      case 'output-denied':
        return 'denied';
      default:
        return 'pending';
    }
  });
  readonly toneClass = computed(() => this.theme.tone[this.resolvedState()]);
  readonly statusIcon = computed(() => this.theme.statusIcon[this.resolvedState()]);
  readonly elementClass = computed(() =>
    `${this.theme.root} ${this.theme.state[this.resolvedState()]} ${this.className()}`.trim()
  );

  constructor() {
    chatToolSequence++;
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  handleToggle(): void {
    this.expanded.set(!this.expanded());
    this.toggle.emit(this.expanded());
  }
  stringify(value: unknown): string {
    try {
      return JSON.stringify(value, null, 2) ?? String(value);
    } catch {
      return String(value);
    }
  }
}
