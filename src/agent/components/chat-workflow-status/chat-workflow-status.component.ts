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
  DcfEmptyStateComponent,
  DcfIconComponent,
  DcfSpinnerComponent,
  Dynamic,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import type { AgentChatWorkflowStep, AgentChatWorkflowStepStatus } from '../../types';
import { chatWorkflowStatusTheme } from './theme';

/** Workflow step list rendered inside a tool message, with status and optional serialized output. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-workflow-status',
  standalone: true,
  imports: [
    CommonModule,
    DcfChatIconComponent,
    DcfEmptyStateComponent,
    DcfIconComponent,
    DcfSpinnerComponent,
    TranslatePipe,
  ],
  templateUrl: './chat-workflow-status.component.html',
  styleUrl: './chat-workflow-status.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatWorkflowStatusComponent implements IDecafComponent {
  readonly theme = chatWorkflowStatusTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly steps = input<AgentChatWorkflowStep[]>([]);
  readonly title = input<string | null>(null);
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly hasSteps = computed(() => this.steps().length > 0);
  readonly resolvedTitle = computed(() => this.title() || 'component.agent.chat_workflow_status.title');
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
  resolvedStatus(status: AgentChatWorkflowStepStatus): AgentChatWorkflowStepStatus {
    return this.theme.status[status] ? status : 'waiting';
  }
  statusIcon(status: AgentChatWorkflowStepStatus): string {
    switch (this.resolvedStatus(status)) {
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
  hasOutput(step: AgentChatWorkflowStep): boolean {
    return step.output !== undefined;
  }
  stringify(value: unknown): string {
    try {
      return JSON.stringify(value, null, 2) ?? String(value);
    } catch {
      return String(value);
    }
  }
}
