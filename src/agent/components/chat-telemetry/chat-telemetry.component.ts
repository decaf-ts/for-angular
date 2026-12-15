import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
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
import type { AgentChatRoundtripTelemetry } from '../../types';
import { chatTelemetryTheme } from './theme';

let chatTelemetrySequence = 0;

/** Collapsible telemetry strip: per-roundtrip duration, token counts, function/trace ids, and runtime context for the chat conversation. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-telemetry',
  standalone: true,
  imports: [
    CommonModule,
    DcfChatIconComponent,
    DcfButtonComponent,
    DcfEmptyStateComponent,
    DcfIconComponent,
    TranslatePipe,
  ],
  templateUrl: './chat-telemetry.component.html',
  styleUrl: './chat-telemetry.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatTelemetryComponent implements IDecafComponent {
  readonly theme = chatTelemetryTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  /** Roundtrip telemetry rows. */
  readonly roundtrips = input<AgentChatRoundtripTelemetry[]>([]);
  /** Controlled expanded state. */
  readonly open = input<boolean>(false);
  /** Optional title override. */
  readonly title = input<string | null>(null);

  /** Emits every expanded/collapsed transition. */
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly toggle = output<boolean>();
  readonly className = input('');
  readonly uid = input('');
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);

  /** Stable id linking the trigger to the collapsible content. */
  readonly contentId = computed(() => `${this.uid() || `dcf-chat-telemetry-${chatTelemetrySequence}`}--details`);
  /** Effective expanded state, initialized from `open`. */
  readonly expanded = linkedSignal(() => this.open());
  /** Whether any roundtrips are available. */
  readonly hasRows = computed(() => this.roundtrips().length > 0);
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    chatTelemetrySequence++;
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Sets the expanded state and emits the change. */
  setExpanded(expanded: boolean): void {
    this.expanded.set(expanded);
    this.toggle.emit(expanded);
  }

  /** Toggles the expanded state from the header trigger. */
  handleToggle(): void {
    this.setExpanded(!this.expanded());
  }

  /** Formatted duration for a roundtrip, or `null` when unknown. */
  durationOf(row: AgentChatRoundtripTelemetry): {
    value: string;
    unitKey: string;
    unitFallback: string;
  } | null {
    if (typeof row.durationMs === 'number') {
      return formatDuration(row.durationMs);
    }
    if (!row.startedAt || !row.finishedAt) return null;
    const started = Date.parse(row.startedAt);
    const finished = Date.parse(row.finishedAt);
    if (Number.isNaN(started) || Number.isNaN(finished)) return null;
    return formatDuration(Math.max(0, finished - started));
  }

  /** Whether a roundtrip exposes any metadata worth expanding. */
  hasMetadata(row: AgentChatRoundtripTelemetry): boolean {
    return (
      !!row.functionId ||
      !!row.traceId ||
      row.runtimeContext !== undefined ||
      row.promptTokens !== undefined ||
      row.completionTokens !== undefined ||
      row.totalTokens !== undefined
    );
  }

  /** Serializes runtime context for display. */
  contextText(value: unknown): string {
    if (typeof value === 'string') return value;
    try {
      return JSON.stringify(value, null, 2) ?? String(value);
    } catch {
      return String(value);
    }
  }

  /** Resolves a telemetry status tone with a neutral fallback for future statuses. */
  handleStatusTone(status: string): string {
    return this.theme.statusTone[status as keyof typeof this.theme.statusTone] ?? this.theme.statusTone.queued;
  }
}

function formatDuration(durationMs: number): {
  value: string;
  unitKey: string;
  unitFallback: string;
} {
  if (durationMs < 1000) {
    return {
      value: `${Math.round(durationMs)}`,
      unitKey: 'component.agent.chat_telemetry.milliseconds_short',
      unitFallback: 'ms',
    };
  }
  return {
    value: `${(durationMs / 1000).toFixed(1)}`,
    unitKey: 'component.agent.chat_telemetry.seconds_short',
    unitFallback: 's',
  };
}
