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
import { FormsModule } from '@angular/forms';
import { AngularEngineKeys, DcfTranslatePipe, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentProfileRequest, AgentProfileView } from '../../api/types';
import type { IHarnessAgentEditorTheme } from './theme';
import { harnessAgentEditorTheme } from './theme';

/**
 * @description Agent profile editor form (`ngx-decaf-harness-agent-editor`).
 * @summary Renders editable name, persona, provider/model selection, tools, memory, and handoff fields for the bound `agent` input and emits {@link HarnessAgentEditor.save} with an {@link AgentProfileRequest} or {@link HarnessAgentEditor.publish} on request. Renders through an external template and the {@link harnessAgentEditorTheme} slots: every visual class comes from `theme.ts`, and the host palette follows {@link NgxMediaService}. It implements `IDecafComponent` and carries `@Dynamic()`.
 *
 * Data-testids (`agent-title`, `agent-revision`, the eleven `agent-*-input` hooks,
 * `agent-save` and `agent-publish`) are the verification contract.
 *
 * @class HarnessAgentEditor
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-agent-editor',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DcfTranslatePipe],
  templateUrl: './harness-agent-editor.component.html',
  styleUrl: './harness-agent-editor.component.scss',
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessAgentEditor
export class HarnessAgentEditor implements IDecafComponent {
  /** Theme slots of the editor. */
  protected readonly theme: IHarnessAgentEditorTheme = harnessAgentEditorTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-agent-editor-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  readonly agent = input<AgentProfileView | undefined>(undefined);
  readonly save = output<AgentProfileRequest>();
  readonly publish = output<void>();

  readonly name = signal('');
  readonly description = signal('');
  readonly persona = signal('');
  readonly provider = signal('');
  readonly model = signal('');
  readonly cheapModel = signal('');
  readonly fallbackModel = signal('');
  readonly tools = signal('');
  readonly memory = signal('');
  readonly handoff = signal('');

  readonly initials = computed(() => {
    const words = this.name()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean);
    if (!words.length) return 'AI';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  });

  readonly toolList = computed(() =>
    this.tools()
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
  );

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  setting(key: string): string {
    const settings = this.agent()?.settings;
    const value = settings ? settings[key] : undefined;
    if (value === undefined || value === null || value === '') return '—';
    return String(value);
  }

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });

    effect(() => {
      const agent = this.agent();
      this.name.set(agent?.name ?? '');
      this.description.set(agent?.description ?? '');
      this.persona.set(agent?.persona ?? '');
      this.provider.set(agent?.provider ?? '');
      this.model.set(agent?.model ?? '');
      this.cheapModel.set(agent?.cheapModel ?? '');
      this.fallbackModel.set(agent?.fallbackModel ?? '');
      this.tools.set((agent?.tools ?? []).join(', '));
      this.memory.set(agent?.memory ?? '');
      this.handoff.set(agent?.handoff ?? '');
    });
  }

  onSubmit(): void {
    this.save.emit({
      name: this.name(),
      description: this.description() || undefined,
      persona: this.persona(),
      provider: this.provider() || undefined,
      model: this.model(),
      cheapModel: this.cheapModel() || undefined,
      fallbackModel: this.fallbackModel() || undefined,
      tools: this.tools()
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean),
      memory: this.memory() || undefined,
      handoff: this.handoff() || undefined,
    });
  }
}
