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
import {
  AngularEngineKeys,
  DcfIconComponent,
  DcfSpinnerComponent,
  Dynamic,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import type { AgentChatNestedAgentToolError, AgentChatWorkflowStepStatus } from '../../types';
import { chatNestedAgentTheme } from './theme';

/** Nested sub-agent transcript block with ancestry, streamed text, status and reported tool errors. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-nested-agent',
  standalone: true,
  imports: [CommonModule, DcfChatIconComponent, DcfIconComponent, DcfSpinnerComponent, TranslatePipe],
  templateUrl: './chat-nested-agent.component.html',
  styleUrl: './chat-nested-agent.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatNestedAgentComponent implements IDecafComponent {
  readonly theme = chatNestedAgentTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly name = input('');
  readonly runId = input<string | null>(null);
  readonly depth = input(0);
  readonly ancestry = input<string[]>([]);
  readonly text = input('');
  readonly streaming = input(false);
  readonly status = input<AgentChatWorkflowStepStatus>('running');
  readonly toolErrors = input<AgentChatNestedAgentToolError[]>([]);
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly resolvedStatus = computed<AgentChatWorkflowStepStatus>(() =>
    this.theme.status[this.status()] ? this.status() : 'waiting'
  );
  readonly indent = computed<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>(
    () => Math.min(8, Math.max(0, Math.floor(this.depth()))) as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  );
  readonly hasErrors = computed(() => this.toolErrors().length > 0);
  readonly ancestryLabel = computed(() => this.ancestry().join(' › '));
  readonly elementClass = computed(() =>
    `${this.theme.root} ${this.theme.status[this.resolvedStatus()]} ${this.theme.depth[this.indent()]} ${this.className()}`.trim()
  );

  constructor() {
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  statusIcon(): string {
    switch (this.resolvedStatus()) {
      case 'success':
        return 'check';
      case 'failed':
        return 'x';
      case 'suspended':
        return 'info';
      default:
        return '';
    }
  }
}
