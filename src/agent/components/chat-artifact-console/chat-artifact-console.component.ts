import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfEmptyStateComponent,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatConsoleLevel, AgentChatConsoleRow } from '../../types';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { chatArtifactConsoleTheme } from './theme';
import type { IChatArtifactConsoleTheme } from './theme';

const MIN_CONSOLE_HEIGHT = 120;
const MAX_CONSOLE_HEIGHT = 560;
const KEYBOARD_STEP = 16;

/** Console output panel with level styling, a clear action and pointer or keyboard resizing. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-artifact-console',
  standalone: true,
  imports: [CommonModule, DcfButtonComponent, DcfEmptyStateComponent, DcfChatIconComponent, TranslatePipe],
  templateUrl: './chat-artifact-console.component.html',
  styleUrl: './chat-artifact-console.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatArtifactConsoleComponent implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  readonly rows = input<AgentChatConsoleRow[]>([]);
  readonly title = input<string | null>(null);
  readonly initialHeight = input(200);
  readonly minHeight = input(MIN_CONSOLE_HEIGHT);
  readonly maxHeight = input(MAX_CONSOLE_HEIGHT);
  readonly resizable = input(true);
  readonly showClear = input(true);
  readonly heightChangeEvent = output<number>();
  readonly clearedEvent = output<void>();
  readonly internalHeight = signal<number | null>(null);

  readonly className = input('');
  readonly uid = input(`dcf-chat-artifact-console-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly theme: IChatArtifactConsoleTheme = chatArtifactConsoleTheme;
  readonly elementClass = computed(() => `${chatArtifactConsoleTheme.root} ${this.className()}`.trim());
  readonly lowerBound = computed(() => Math.max(48, Math.min(this.minHeight(), this.maxHeight())));
  readonly upperBound = computed(() => Math.max(this.lowerBound(), this.maxHeight()));
  readonly height = computed(() =>
    Math.min(this.upperBound(), Math.max(this.lowerBound(), Math.round(this.internalHeight() ?? this.initialHeight())))
  );
  readonly rowCount = computed(() => this.rows().length);
  readonly titleKey = 'component.agent.artifact_console.title';

  private dragging = false;
  private startY = 0;
  private startHeight = 0;
  private pointerTarget: HTMLElement | null = null;
  private pointerId: number | null = null;

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  startResize(event: PointerEvent): void {
    if (!this.resizable()) return;
    event.preventDefault();
    this.dragging = true;
    this.startY = event.clientY;
    this.startHeight = this.height();
    this.pointerId = event.pointerId ?? null;
    const target = event.currentTarget as HTMLElement | null;
    this.pointerTarget = target;
    if (target && this.pointerId !== null) target.setPointerCapture?.(this.pointerId);
  }
  onResize(event: PointerEvent): void {
    if (this.dragging) this.applyHeight(this.startHeight + this.startY - event.clientY);
  }
  endResize(): void {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.pointerTarget && this.pointerId !== null) this.pointerTarget.releasePointerCapture?.(this.pointerId);
    this.pointerTarget = null;
    this.pointerId = null;
  }
  onHandleKeydown(event: KeyboardEvent): void {
    if (!this.resizable()) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.applyHeight(this.height() + KEYBOARD_STEP);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.applyHeight(this.height() - KEYBOARD_STEP);
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.applyHeight(this.lowerBound());
    } else if (event.key === 'End') {
      event.preventDefault();
      this.applyHeight(this.upperBound());
    }
  }
  clear(): void {
    this.clearedEvent.emit();
  }
  levelOf(row: AgentChatConsoleRow): AgentChatConsoleLevel {
    return row.level ?? 'log';
  }
  levelState(row: AgentChatConsoleRow): string {
    return chatArtifactConsoleTheme.levelState[this.levelOf(row)];
  }
  trackRow(index: number, row: AgentChatConsoleRow): string {
    return row.id ?? `${index}:${row.text}`;
  }

  private applyHeight(next: number): void {
    const clamped = Math.min(this.upperBound(), Math.max(this.lowerBound(), Math.round(next)));
    if (clamped === this.height()) return;
    this.internalHeight.set(clamped);
    this.heightChangeEvent.emit(clamped);
  }
}
