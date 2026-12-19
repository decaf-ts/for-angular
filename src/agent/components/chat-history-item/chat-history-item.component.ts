import { CommonModule, DatePipe } from '@angular/common';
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
  signal,
  untracked,
} from '@angular/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfIconComponent,
  DcfSpinnerComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import type { AgentChatHistoryEntry, AgentChatHistoryVisibility } from '../../types';
import { chatHistoryItemTheme } from './theme';
import type { IChatHistoryItemTheme } from './theme';

/** Single conversation row in the history sidebar, with visibility badge and inline delete confirmation. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-history-item',
  standalone: true,
  imports: [
    CommonModule,
    DcfChatIconComponent,
    DatePipe,
    DcfButtonComponent,
    DcfIconComponent,
    DcfSpinnerComponent,
    DcfTranslatePipe,
  ],
  templateUrl: './chat-history-item.component.html',
  styleUrl: './chat-history-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatHistoryItemComponent implements IDecafComponent {
  readonly theme: IChatHistoryItemTheme = chatHistoryItemTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly media = inject(NgxMediaService);
  readonly entry = input.required<AgentChatHistoryEntry>();
  readonly active = input(false);
  readonly confirmDelete = input(true);
  readonly deleting = input(false);
  readonly className = input('');
  readonly uid = input(`dcf-chat-history-item-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly openEvent = output<AgentChatHistoryEntry>();
  readonly deleteEvent = output<AgentChatHistoryEntry>();
  readonly confirmChangeEvent = output<boolean>();
  readonly confirming = signal(false);
  readonly elementClass = computed(() => `${chatHistoryItemTheme.root} ${this.className()}`.trim());
  readonly title = computed(() => this.entry().title?.trim() || this.entry().preview?.trim() || '');
  readonly preview = computed(() => {
    const preview = this.entry().preview?.trim() ?? '';
    return preview && preview !== this.title() ? preview : '';
  });
  readonly visibility = computed<AgentChatHistoryVisibility>(() => this.entry().visibility ?? 'private');
  readonly sharedWith = computed(() => this.entry().sharedWith ?? []);
  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const dark = enabled && this.media.isDarkModeSignal();
      untracked(() => this.media.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }
  handleOpen(): void {
    if (this.confirming()) {
      this.setConfirming(false);
      return;
    }
    this.openEvent.emit(this.entry());
  }
  handleDelete(): void {
    if (this.deleting()) return;
    if (!this.confirmDelete() || this.confirming()) {
      if (this.confirming()) this.setConfirming(false);
      this.deleteEvent.emit(this.entry());
      return;
    }
    this.setConfirming(true);
  }
  handleConfirm(): void {
    if (this.deleting()) return;
    this.setConfirming(false);
    this.deleteEvent.emit(this.entry());
  }
  handleCancel(): void {
    this.setConfirming(false);
  }
  private setConfirming(value: boolean): void {
    if (this.confirming() === value) return;
    this.confirming.set(value);
    this.confirmChangeEvent.emit(value);
  }
}
