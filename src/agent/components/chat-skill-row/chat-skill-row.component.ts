import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  input,
  linkedSignal,
  output,
  ChangeDetectionStrategy,
  ElementRef,
  effect,
  inject,
  model,
  untracked,
} from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { chatSkillRowTheme } from './theme';
import type { IChatSkillRowTheme } from './theme';
import { AgentTranslateFallbackPipe } from '../../i18n/agent-translate-fallback.pipe';
import type { AgentChatToolPartStatus } from '../../types';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { resolveSkillRowView } from './skill-row.model';

let skillRowSequence = 0;

/**
 * @description Dedicated chat row for a `skill` tool invocation
 * @summary Collapses a skill call to an accent summary ("Skill · <name>") with a
 * keyboard-operable disclosure that reveals the injected skill instructions. The
 * view model is derived only from the durable call slice, so replay renders the
 * same row. The trigger is a native button, so Enter/Space activation and
 * `aria-expanded`/`aria-controls` work without extra key handlers.
 * @class DcfChatSkillRowComponent
 * @example
 * ```html
 * <ngx-decaf-chat-skill-row
 *   name="skill"
 *   [status]="part.status"
 *   [toolInput]="part.input"
 *   [toolOutput]="part.output"
 *   [error]="part.error ?? null"
 * />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-chat-skill-row',
  templateUrl: './chat-skill-row.component.html',
  styleUrl: './chat-skill-row.component.scss',
  imports: [CommonModule, DcfChatIconComponent, AgentTranslateFallbackPipe],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfChatSkillRowComponent implements IDecafComponent {
  protected readonly theme: IChatSkillRowTheme = chatSkillRowTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-chat-skill-row-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service dark palette. */
  readonly enableDarkMode = input(true);
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${chatSkillRowTheme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  /** Raw tool name (usually `skill`). */
  readonly name = input<string>('skill');
  /** Lifecycle status of the skill call. */
  readonly status = input<AgentChatToolPartStatus>('queued');
  /** Raw tool arguments; a `{ name }` object names the skill. */
  readonly toolInput = input<unknown>(undefined);
  /** Raw tool result (the injected instructions). */
  readonly toolOutput = input<unknown>(undefined);
  /** Optional error text for a failed call. */
  readonly error = input<string | null>(null);
  /** Controlled expanded state. */
  readonly open = input<boolean>(false);

  /** Emits every expanded/collapsed transition. */
  // eslint-disable-next-line @angular-eslint/no-output-native -- Public event name is already in use.
  readonly toggle = output<boolean>();

  /** Stable id linking the trigger to the disclosure region. */
  readonly contentId = `agent-chat-skill-row-${++skillRowSequence}`;

  /** Replay-stable view model derived from the call slice. */
  readonly view = computed(() =>
    resolveSkillRowView({
      name: this.name(),
      status: this.status(),
      input: this.toolInput(),
      output: this.toolOutput(),
      error: this.error(),
    })
  );

  /** Effective expanded state, initialized from `open`. */
  readonly expanded = linkedSignal(() => this.open());

  /** Whether the row is currently running. */
  readonly running = computed(() => this.view().state === 'running');

  /** Icon name derived from the lifecycle state. */
  readonly statusIcon = computed(() => {
    switch (this.view().state) {
      case 'ok':
        return 'check';
      case 'error':
        return 'x';
      case 'stopped':
        return 'stop';
      default:
        return 'loader';
    }
  });

  /** Sets the expanded state and emits the change. */
  setExpanded(expanded: boolean): void {
    this.expanded.set(expanded);
    this.toggle.emit(expanded);
  }

  /** Toggles the expanded state from the header trigger. */
  onTrigger(): void {
    if (!this.view().expandable) return;
    this.setExpanded(!this.expanded());
  }
}
