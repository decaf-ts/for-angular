import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfIconComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import type { AgentChatNotification, AgentChatNotificationSeverity } from '../../types';
import { chatNotificationTheme } from './theme';
import type { IChatNotificationTheme } from './theme';

const DEFAULT_AUTO_DISMISS_MS = 6000;
const SEVERITY_ICONS: Record<AgentChatNotificationSeverity, string> = {
  info: 'info',
  success: 'check',
  warning: 'info',
  error: 'x',
};

/** Toast stack for chat notifications with auto-dismiss, manual dismissal, and action forwarding. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-notification',
  standalone: true,
  imports: [CommonModule, DcfChatIconComponent, DcfButtonComponent, DcfIconComponent, DcfTranslatePipe],
  templateUrl: './chat-notification.component.html',
  styleUrl: './chat-notification.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatNotificationComponent implements IDecafComponent {
  readonly theme: IChatNotificationTheme = chatNotificationTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly destroyRef = inject(DestroyRef);
  readonly notifications = input<AgentChatNotification[]>([]);
  readonly autoDismissMs = input(DEFAULT_AUTO_DISMISS_MS);
  readonly dismissible = input(true);
  readonly className = input('');
  readonly uid = input(`dcf-chat-notification-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly dismissedEvent = output<string>();
  readonly actionEvent = output<string>();
  readonly dismissedIds = signal<ReadonlySet<string>>(new Set());
  readonly visible = computed(() =>
    this.notifications().filter((notification) => !this.dismissedIds().has(notification.id))
  );
  readonly elementClass = computed(() => `${chatNotificationTheme.root} ${this.className()}`.trim());
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  constructor() {
    effect(() => {
      const notifications = this.notifications();
      const dismissed = this.dismissedIds();
      const activeIds = new Set(notifications.map((entry) => entry.id));
      for (const [id, timer] of this.timers) {
        if (!activeIds.has(id) || dismissed.has(id)) {
          clearTimeout(timer);
          this.timers.delete(id);
        }
      }
      for (const notification of notifications) {
        if (dismissed.has(notification.id) || this.timers.has(notification.id)) continue;
        const delay = notification.autoDismissMs ?? this.autoDismissMs();
        if (delay <= 0) continue;
        const timer = setTimeout(() => {
          this.timers.delete(notification.id);
          this.handleDismiss(notification.id);
        }, delay);
        this.timers.set(notification.id, timer);
      }
    });
    effect(() => {
      const enabled = this.enableDarkMode();
      const dark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    this.destroyRef.onDestroy(() => {
      for (const timer of this.timers.values()) clearTimeout(timer);
      this.timers.clear();
    });
  }
  severityOf(notification: AgentChatNotification): AgentChatNotificationSeverity {
    return notification.severity ?? 'info';
  }
  iconOf(notification: AgentChatNotification): string {
    return SEVERITY_ICONS[this.severityOf(notification)];
  }
  handleDismiss(id: string): void {
    if (this.dismissedIds().has(id)) return;
    this.dismissedIds.update((ids) => new Set([...ids, id]));
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this.dismissedEvent.emit(id);
  }
  handleAction(id: string): void {
    this.actionEvent.emit(id);
  }
  trackNotification(_: number, notification: AgentChatNotification): string {
    return notification.id;
  }
}
