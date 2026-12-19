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
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { AgentTranslateFallbackPipe } from '../../i18n/agent-translate-fallback.pipe';
import { chatHeaderTheme } from './theme';
import type { IChatHeaderTheme } from './theme';

/** Chat header bar with title, namespace badges, and history, knowledge-base, and telemetry actions. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-header',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfTranslatePipe, AgentTranslateFallbackPipe],
  templateUrl: './chat-header.component.html',
  styleUrl: './chat-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatHeaderComponent implements IDecafComponent {
  readonly theme: IChatHeaderTheme = chatHeaderTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly titleKey = input('component.agent.header.title');
  readonly titleFallback = input('');
  readonly namespaces = input<string[]>([]);
  readonly showHistory = input(true);
  readonly showKnowledgeBase = input(true);
  readonly historyOpen = input(false);
  readonly knowledgeOpen = input(false);
  readonly telemetryOpen = input(false);
  readonly selectedKnowledgeCount = input(0);
  readonly className = input('');
  readonly uid = input(`dcf-chat-header-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly historyToggleEvent = output<void>();
  readonly knowledgeBaseOpenEvent = output<void>();
  readonly telemetryToggleEvent = output<void>();
  readonly elementClass = computed(() => `${chatHeaderTheme.root} ${this.className()}`.trim());
  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const dark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }
  handleHistoryToggle(): void {
    this.historyToggleEvent.emit();
  }
  handleKnowledgeBaseOpen(): void {
    this.knowledgeBaseOpenEvent.emit();
  }
  handleTelemetryToggle(): void {
    this.telemetryToggleEvent.emit();
  }
}
