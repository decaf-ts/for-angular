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
import { AngularEngineKeys, DcfSpinnerComponent, Dynamic, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import type { AgentChatAgentStepStatus } from '../../types';
import { chatAgentStepTheme } from './theme';

/** Renders one agent step in a workflow transcript: identity, lifecycle status and optional payloads. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-agent-step',
  standalone: true,
  imports: [CommonModule, DcfChatIconComponent, DcfSpinnerComponent, TranslatePipe],
  templateUrl: './chat-agent-step.component.html',
  styleUrl: './chat-agent-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatAgentStepComponent implements IDecafComponent {
  readonly theme = chatAgentStepTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly name = input('');
  readonly agentId = input<string | null>(null);
  readonly status = input<AgentChatAgentStepStatus>('waiting');
  readonly stepInput = input<unknown>(undefined);
  readonly stepOutput = input<unknown>(undefined);
  readonly error = input<string | null>(null);
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly resolvedStatus = computed<AgentChatAgentStepStatus>(() =>
    this.theme.status[this.status()] ? this.status() : 'waiting'
  );
  readonly hasInput = computed(() => this.stepInput() !== undefined);
  readonly hasOutput = computed(() => this.stepOutput() !== undefined);
  readonly busy = computed(() => this.resolvedStatus() === 'running' || this.resolvedStatus() === 'waiting');
  readonly elementClass = computed(() =>
    `${this.theme.root} ${this.theme.status[this.resolvedStatus()]} ${this.className()}`.trim()
  );

  constructor() {
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Maps success/failure/approval states to their decorative icon. */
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

  /** Serializes a payload for display, falling back to String on cyclic values. */
  stringify(value: unknown): string {
    try {
      return JSON.stringify(value, null, 2) ?? String(value);
    } catch {
      return String(value);
    }
  }
}
