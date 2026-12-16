/**
 * @module harness-ui/workflow/harness-block-inspector/harness-block-inspector.component
 * @description Kind-specific editor of one workflow block.
 * @summary Renders the editors a workflow block needs (prompt/model plus the routing summary and
 * the execution fieldset for `llm`/`agent`, the agent picker for `agent`, and the command,
 * condition, human options and notify message fields) and emits patch and remove events. Renders
 * through an external template and the {@link harnessBlockInspectorTheme} slots: every visual
 * class comes from `theme.ts`, and the host palette follows {@link NgxMediaService}. It
 * implements `IDecafComponent` and carries `@Dynamic()`.
 */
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
import { FormsModule } from '@angular/forms';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { AgentProfileView, WorkflowBlock } from '../../api/types';
import type { IHarnessBlockInspectorTheme } from './theme';
import { harnessBlockInspectorTheme } from './theme';

/**
 * @description Block inspector (`ngx-decaf-harness-block-inspector`).
 * @summary Renders kind-specific editors for the bound `block` input (prompt/model for LLM blocks, condition for branches, options for human gates, agent selection for agent blocks) and emits {@link HarnessBlockInspector.change} patches or {@link HarnessBlockInspector.remove}.
 *
 * Data-testids (`inspector-*`, from `inspector-title` and `inspector-empty` through the
 * kind-specific `inspector-*-input` fields to `inspector-remove`) are the verification contract.
 *
 * @class HarnessBlockInspector
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-block-inspector',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DcfTranslatePipe],
  templateUrl: './harness-block-inspector.component.html',
  styleUrl: './harness-block-inspector.component.scss',
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessBlockInspector
export class HarnessBlockInspector implements IDecafComponent {
  /** Theme slots of the inspector. */
  protected readonly theme: IHarnessBlockInspectorTheme = harnessBlockInspectorTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-block-inspector-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  readonly block = input<WorkflowBlock | undefined>(undefined);
  readonly agents = input<AgentProfileView[]>([]);
  // eslint-disable-next-line @angular-eslint/no-output-native -- "change" is the block patch event consumed by the workflow canvas
  readonly change = output<{ id: string; patch: Partial<WorkflowBlock> }>();
  readonly remove = output<string>();

  readonly routing = computed(() => {
    const current = this.block();
    if (!current) return { block: '', cheap: '', fallback: '', agent: '' };
    const agent = current.agentId
      ? (this.agents().find((entry) => entry.id === current.agentId)?.name ?? current.agentId)
      : '';
    return {
      block: current.model ?? '',
      cheap: current.cheapModel ?? '',
      fallback: current.fallbackModel ?? '',
      agent,
    };
  });

  readonly exec = computed(() => {
    const config = (this.block()?.config ?? {}) as Record<string, unknown>;
    const text = (value: unknown): string => (value === undefined || value === null ? '' : String(value));
    return {
      maxOut: text(config['maxOutputTokens']),
      exit: text(config['exit']),
      cap: text(config['cap']),
      tools: Array.isArray(config['tools'])
        ? (config['tools'] as unknown[]).map(String).join(', ')
        : text(config['tools']),
      runner: text(config['runner']),
      persona: text(config['persona']),
    };
  });

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  patch(patch: Partial<WorkflowBlock>): void {
    const current = this.block();
    if (!current) return;
    this.change.emit({ id: current.id, patch });
  }

  patchConfig(patch: Record<string, unknown>): void {
    const current = this.block();
    if (!current) return;
    const next: Record<string, unknown> = { ...(current.config ?? {}) };
    for (const [key, value] of Object.entries(patch)) {
      if (value === '' || value === null || value === undefined) delete next[key];
      else next[key] = value;
    }
    this.patch({ config: next });
  }

  patchTools(value: string): void {
    this.patchConfig({
      tools: value
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean),
    });
  }

  patchOptions(value: string): void {
    this.patch({
      options: value
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean),
    });
  }
}
