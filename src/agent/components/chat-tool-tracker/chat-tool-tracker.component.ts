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
import { AngularEngineKeys, Dynamic, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import type { AgentChatTrackerStatus } from '../../types';
import { chatToolTrackerTheme, TRACKER_STEPS, TRACKER_PROGRESS } from './theme';

/** Delivery tracker tool-result renderer: three-step progress (packed, in transit, delivered), derived percentage, and status copy. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-tool-tracker',
  standalone: true,
  imports: [CommonModule, DcfChatIconComponent, TranslatePipe],
  templateUrl: './chat-tool-tracker.component.html',
  styleUrl: './chat-tool-tracker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatToolTrackerComponent implements IDecafComponent {
  readonly theme = chatToolTrackerTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  /** Delivery status reported by the tool. */
  readonly status = input<AgentChatTrackerStatus>('ordered');
  /** Explicit progress override (0-100); defaults to the status threshold. */
  readonly progress = input<number | null>(null);
  /** Optional title override. */
  readonly label = input<string | null>(null);
  /** Optional description override. */
  readonly description = input<string | null>(null);
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);

  /** Tracker steps rendered by the component. */
  readonly steps = computed(() => TRACKER_STEPS);
  readonly resolvedStatus = computed<AgentChatTrackerStatus>(() =>
    this.theme.statusClass[this.status()] ? this.status() : 'ordered'
  );
  readonly elementClass = computed(() =>
    `${this.theme.root} ${this.theme.statusClass[this.resolvedStatus()]} ${this.className()}`.trim()
  );
  /** Effective progress percentage clamped to 0-100. */
  readonly progressValue = computed(() => {
    const override = this.progress();
    if (override !== null) return Math.min(100, Math.max(0, override));
    return TRACKER_PROGRESS[this.resolvedStatus()];
  });
  /** Index of the step matching the current status, or `-1` when cancelled. */
  readonly statusIndex = computed(() => {
    switch (this.resolvedStatus()) {
      case 'ordered':
        return 0;
      case 'shipped':
        return 1;
      case 'delivered':
        return 2;
      default:
        return -1;
    }
  });

  constructor() {
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
  /** English fallback label for the current status. */
  readonly statusFallback = computed(() => {
    switch (this.status()) {
      case 'ordered':
        return 'Order confirmed';
      case 'shipped':
        return 'On the way';
      case 'delivered':
        return 'Delivered';
      default:
        return 'Cancelled';
    }
  });
  /** English fallback description for the current status. */
  readonly descriptionFallback = computed(() => {
    switch (this.status()) {
      case 'ordered':
        return 'Your parcel has been packed and is waiting for the courier.';
      case 'shipped':
        return 'The courier picked up your parcel and it is heading your way.';
      case 'delivered':
        return 'Your parcel was delivered. Thanks for shopping with us.';
      default:
        return 'This delivery was cancelled.';
    }
  });

  /** Visual state of a step index for the current progress. */
  stepState(index: number): 'complete' | 'active' | 'pending' | 'cancelled' {
    if (this.resolvedStatus() === 'cancelled') return 'cancelled';
    const step = TRACKER_STEPS[index];
    if (this.progressValue() >= step.threshold) return 'complete';
    if (this.statusIndex() + 1 === index) return 'active';
    return 'pending';
  }
}
