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
import type { AgentChatOrder } from '../../types';
import { safeMediaUrl } from '../../utils/agentMediaUrl';
import { chatToolOrdersTheme } from './theme';

/**
 * Tool-result renderer for order lists produced by the demo order tool; emits the selected order for follow-up actions.
 * @description Displays order details, safe thumbnails and a selectable order list.
 * @summary Keeps order selection host-owned and renders an empty state when no orders are supplied.
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-tool-orders',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfEmptyStateComponent, DcfIconComponent, TranslatePipe],
  templateUrl: './chat-tool-orders.component.html',
  styleUrl: './chat-tool-orders.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatToolOrdersComponent implements IDecafComponent {
  readonly theme = chatToolOrdersTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Orders returned by the tool call. */
  readonly orders = input<AgentChatOrder[]>([]);
  /** Optional section title override. */
  readonly title = input<string | null>(null);
  /** Caller-provided classes merged into the root theme slot. */
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  /** Emits the order selected by the user. */
  readonly orderSelectEvent = output<AgentChatOrder>();

  /** Whether the result contains any orders. */
  readonly hasOrders = computed(() => this.orders().length > 0);
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());
  /** Translated default title, overridden by a caller value. */
  readonly resolvedTitle = computed(() => this.title() || 'component.agent.chat_tool_orders.title');

  constructor() {
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Safely addressable thumbnail URL, or `null` when it fails the media allowlist. */
  imageUrl(order: AgentChatOrder): string | null {
    return safeMediaUrl(order.imageUrl);
  }

  /** Emits the selected order. */
  handleSelect(order: AgentChatOrder): void {
    this.orderSelectEvent.emit(order);
  }
}
