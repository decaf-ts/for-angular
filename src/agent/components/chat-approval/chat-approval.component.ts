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
  DcfEmptyStateComponent,
  DcfIconComponent,
  Dynamic,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import type { AgentChatApprovalDenial, AgentChatApprovalResume, AgentChatApprovalStatus } from '../../types';
import { chatApprovalTheme } from './theme';

/** Approval prompt for a suspended graph run; emits resume or denial decisions. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-approval',
  standalone: true,
  imports: [
    CommonModule,
    DcfChatIconComponent,
    DcfButtonComponent,
    DcfEmptyStateComponent,
    DcfIconComponent,
    TranslatePipe,
  ],
  templateUrl: './chat-approval.component.html',
  styleUrl: './chat-approval.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatApprovalComponent implements IDecafComponent {
  readonly theme = chatApprovalTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly runId = input('');
  readonly toolName = input<string | null>(null);
  readonly payload = input<unknown>(undefined);
  readonly resumeData = input<unknown>(undefined);
  readonly rejectReason = input<string | null>(null);
  readonly status = input<AgentChatApprovalStatus>('pending');
  readonly disabled = input(false);
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly decided = computed(() => this.status() !== 'pending');
  readonly canDecide = computed(() => !this.decided() && !this.disabled());
  readonly hasPayload = computed(() => this.payload() !== undefined);
  readonly resolvedResumeData = computed(() => (this.resumeData() === undefined ? this.payload() : this.resumeData()));
  readonly resolvedStatus = computed<AgentChatApprovalStatus>(() =>
    this.theme.status[this.status()] ? this.status() : 'pending'
  );
  readonly elementClass = computed(() =>
    `${this.theme.root} ${this.theme.status[this.resolvedStatus()]} ${this.className()}`.trim()
  );

  constructor() {
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
  handleApprove(): void {
    if (!this.canDecide()) return;
    this.approveEvent.emit({ type: 'resume', runId: this.runId(), resumeData: this.resolvedResumeData() });
  }
  handleReject(): void {
    if (!this.canDecide()) return;
    const reason = this.rejectReason();
    this.rejectEvent.emit({ type: 'deny', runId: this.runId(), ...(reason ? { reason } : {}) });
  }
  stringify(value: unknown): string {
    try {
      return JSON.stringify(value, null, 2) ?? String(value);
    } catch {
      return String(value);
    }
  }
  readonly approveEvent = output<AgentChatApprovalResume>();
  readonly rejectEvent = output<AgentChatApprovalDenial>();
}
