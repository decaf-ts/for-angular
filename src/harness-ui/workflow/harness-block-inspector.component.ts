import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import type { AgentProfileView, WorkflowBlock } from '../api/types';

/**
 * @description Block inspector (`ngx-decaf-harness-block-inspector`).
 * @summary Renders kind-specific editors for the bound `block` input (prompt/model for LLM blocks, condition for branches, options for human gates, agent selection for agent blocks) and emits {@link HarnessBlockInspector.change} patches or {@link HarnessBlockInspector.remove}.
 *
 * @class HarnessBlockInspector
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-block-inspector',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DcfTranslatePipe],
  template: `
    <section class="harness-inspector" [attr.aria-label]="'harness.workflow.inspector.title' | translate">
      <h2 class="harness-inspector__title">
        {{ 'harness.workflow.inspector.title' | translate }}
      </h2>
      @if (!block()) {
        <p class="harness-inspector__empty" role="status">
          {{ 'harness.workflow.inspector.empty' | translate }}
        </p>
      } @else {
        <div class="harness-inspector__field">
          <span class="harness-inspector__kind">{{ block()!.kind }}</span>
          <code class="harness-inspector__id">{{ block()!.id }}</code>
        </div>

        <label class="harness-inspector__field">
          <span>{{ 'harness.workflow.inspector.label' | translate }}</span>
          <input
            class="harness-inspector__input"
            type="text"
            [ngModel]="block()!.label ?? ''"
            (ngModelChange)="patch({ label: $event })"
          />
        </label>

        @if (block()!.kind === 'llm' || block()!.kind === 'agent') {
          <label class="harness-inspector__field">
            <span>{{ 'harness.workflow.inspector.prompt' | translate }}</span>
            <textarea
              class="harness-inspector__input"
              rows="4"
              [ngModel]="block()!.prompt ?? ''"
              (ngModelChange)="patch({ prompt: $event })"
            ></textarea>
          </label>
          <label class="harness-inspector__field">
            <span>{{ 'harness.workflow.inspector.model' | translate }}</span>
            <input
              class="harness-inspector__input"
              type="text"
              [ngModel]="block()!.model ?? ''"
              (ngModelChange)="patch({ model: $event })"
            />
          </label>
          <div class="harness-inspector__field">
            <span>{{ 'harness.workflow.inspector.routing.label' | translate }}</span>
            <dl class="harness-inspector__routes">
              @if (routing().block; as routeBlock) {
                <div class="harness-inspector__route">
                  <dt>{{ 'harness.workflow.inspector.routing.block' | translate }}</dt>
                  <dd>
                    <code>{{ routeBlock }}</code>
                  </dd>
                </div>
              }
              @if (routing().cheap; as routeCheap) {
                <div class="harness-inspector__route">
                  <dt>{{ 'harness.workflow.inspector.routing.cheap' | translate }}</dt>
                  <dd>
                    <code>{{ routeCheap }}</code>
                  </dd>
                </div>
              }
              @if (routing().fallback; as routeFallback) {
                <div class="harness-inspector__route">
                  <dt>{{ 'harness.workflow.inspector.routing.fallback' | translate }}</dt>
                  <dd>
                    <code>{{ routeFallback }}</code>
                  </dd>
                </div>
              }
              @if (routing().agent; as routeAgent) {
                <div class="harness-inspector__route">
                  <dt>{{ 'harness.workflow.inspector.routing.agent' | translate }}</dt>
                  <dd>{{ routeAgent }}</dd>
                </div>
              }
            </dl>
          </div>

          <fieldset class="harness-inspector__exec">
            <legend>{{ 'harness.workflow.inspector.exec.label' | translate }}</legend>
            <label class="harness-inspector__field">
              <span>{{ 'harness.workflow.inspector.exec.maxOut' | translate }}</span>
              <input
                class="harness-inspector__exec-input"
                type="text"
                [ngModel]="exec().maxOut"
                (ngModelChange)="patchConfig({ maxOutputTokens: $event })"
              />
            </label>
            <label class="harness-inspector__field">
              <span>{{ 'harness.workflow.inspector.exec.exit' | translate }}</span>
              <input
                class="harness-inspector__exec-input"
                type="text"
                [ngModel]="exec().exit"
                (ngModelChange)="patchConfig({ exit: $event })"
              />
            </label>
            <label class="harness-inspector__field">
              <span>{{ 'harness.workflow.inspector.exec.cap' | translate }}</span>
              <input
                class="harness-inspector__exec-input"
                type="text"
                [ngModel]="exec().cap"
                (ngModelChange)="patchConfig({ cap: $event })"
              />
            </label>
            <label class="harness-inspector__field">
              <span>{{ 'harness.workflow.inspector.exec.tools' | translate }}</span>
              <input
                class="harness-inspector__exec-input"
                type="text"
                [ngModel]="exec().tools"
                (ngModelChange)="patchTools($event)"
              />
            </label>
            <label class="harness-inspector__field">
              <span>{{ 'harness.workflow.inspector.exec.runner' | translate }}</span>
              <input
                class="harness-inspector__exec-input"
                type="text"
                [ngModel]="exec().runner"
                (ngModelChange)="patchConfig({ runner: $event })"
              />
            </label>
            <label class="harness-inspector__field">
              <span>{{ 'harness.workflow.inspector.exec.persona' | translate }}</span>
              <input
                class="harness-inspector__exec-input"
                type="text"
                [ngModel]="exec().persona"
                (ngModelChange)="patchConfig({ persona: $event })"
              />
            </label>
          </fieldset>
        }

        @if (block()!.kind === 'agent') {
          <label class="harness-inspector__field">
            <span>{{ 'harness.workflow.inspector.agent' | translate }}</span>
            <select
              class="harness-inspector__input"
              [ngModel]="block()!.agentId ?? ''"
              (ngModelChange)="patch({ agentId: $event })"
            >
              <option value="">{{ 'harness.workflow.inspector.pickAgent' | translate }}</option>
              @for (agent of agents(); track agent.id) {
                <option [value]="agent.id">{{ agent.name }}</option>
              }
            </select>
          </label>
        }

        @if (block()!.kind === 'command') {
          <label class="harness-inspector__field">
            <span>{{ 'harness.workflow.inspector.command' | translate }}</span>
            <input
              class="harness-inspector__input"
              type="text"
              [ngModel]="block()!.command ?? ''"
              (ngModelChange)="patch({ command: $event })"
            />
          </label>
        }

        @if (block()!.kind === 'branch') {
          <label class="harness-inspector__field">
            <span>{{ 'harness.workflow.inspector.condition' | translate }}</span>
            <input
              class="harness-inspector__input"
              type="text"
              [ngModel]="block()!.condition ?? ''"
              (ngModelChange)="patch({ condition: $event })"
            />
          </label>
        }

        @if (block()!.kind === 'human') {
          <label class="harness-inspector__field">
            <span>{{ 'harness.workflow.inspector.options' | translate }}</span>
            <input
              class="harness-inspector__input"
              type="text"
              [ngModel]="(block()!.options ?? []).join(', ')"
              (ngModelChange)="patchOptions($event)"
            />
          </label>
        }

        @if (block()!.kind === 'notify') {
          <label class="harness-inspector__field">
            <span>{{ 'harness.workflow.inspector.message' | translate }}</span>
            <input
              class="harness-inspector__input"
              type="text"
              [ngModel]="block()!.message ?? ''"
              (ngModelChange)="patch({ message: $event })"
            />
          </label>
        }

        <button type="button" class="harness-inspector__remove" (click)="remove.emit(block()!.id)">
          {{ 'harness.workflow.inspector.remove' | translate }}
        </button>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 14rem;
      }
      .harness-inspector {
        display: flex;
        flex-direction: column;
        gap: 0.625rem;
      }
      .harness-inspector__title {
        margin: 0;
        font-size: 0.9375rem;
        font-weight: 650;
      }
      .harness-inspector__empty {
        margin: 0;
        color: var(--dcf-alias-text-secondary, #6b7280);
        font-size: 0.8125rem;
      }
      .harness-inspector__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.8125rem;
      }
      .harness-inspector__kind {
        text-transform: uppercase;
        letter-spacing: 0.04em;
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-inspector__id {
        font-size: 0.75rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-inspector__input,
      .harness-inspector__exec-input {
        padding: 0.375rem 0.5rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-inspector__label {
        font-weight: 600;
      }
      .harness-inspector__routes {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        margin: 0;
      }
      .harness-inspector__route {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 0.5rem;
      }
      .harness-inspector__route dt {
        color: var(--dcf-alias-text-secondary, #6b7280);
        font-size: 0.75rem;
      }
      .harness-inspector__route dd {
        margin: 0;
        font-size: 0.75rem;
        text-align: right;
      }
      .harness-inspector__route code {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.6875rem;
      }
      .harness-inspector__exec {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        margin: 0;
        padding: 0.5rem 0.625rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
      }
      .harness-inspector__exec legend {
        padding: 0 0.25rem;
        font-size: 0.6875rem;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-inspector__remove {
        align-self: flex-start;
        padding: 0.375rem 0.625rem;
        cursor: pointer;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-state-danger-strong, #b91c1c);
        background: transparent;
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessBlockInspector
export class HarnessBlockInspector {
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
