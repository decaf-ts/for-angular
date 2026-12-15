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
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentChatProgressEvent } from '../../types';
import { chatProgressTheme } from './theme';
import type { IChatProgressTheme } from './theme';

/** Progress indicator driven by the latest progress event of a run, with a bounded percentage and completion state. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-progress',
  standalone: true,
  imports: [CommonModule, TranslatePipe, DcfEmptyStateComponent, DcfIconComponent, DcfSpinnerComponent],
  templateUrl: './chat-progress.component.html',
  styleUrl: './chat-progress.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatProgressComponent implements IDecafComponent {
  protected readonly theme: IChatProgressTheme = chatProgressTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Progress events emitted during the run. */
  readonly events = input<AgentChatProgressEvent[]>([]);
  /** Caller-provided classes joined to the progress root. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-chat-progress-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Most recent progress event, or `null` when none arrived. */
  readonly current = computed<AgentChatProgressEvent | null>(() => {
    const events = this.events();
    return events.length ? events[events.length - 1] : null;
  });
  /** Completion percentage clamped to 0-100, or `null` when no total is known. */
  readonly percent = computed<number | null>(() => {
    const event = this.current();
    if (!event || !event.total || event.total <= 0) return null;
    const value = event.value ?? 0;
    return Math.min(100, Math.max(0, Math.round((value / event.total) * 100)));
  });
  /** Whether the run signalled completion or reached 100%. */
  readonly isDone = computed(() => {
    const event = this.current();
    return !!event && (event.done === true || this.percent() === 100);
  });
  /** Translation key for the current progress label. */
  readonly labelKey = computed(
    () => this.current()?.labelKey ?? (this.current()?.label ? '' : 'component.agent.progress.working')
  );
  /** Caller supplied fallback label when present. */
  readonly labelFallback = computed(() => this.current()?.label ?? '');
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${chatProgressTheme.root} ${this.className()}`);

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
