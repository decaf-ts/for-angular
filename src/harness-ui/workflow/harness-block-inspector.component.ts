import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import type { AgentProfileView, WorkflowBlock } from "../api/types";

/**
 * @description Block inspector (`ngx-decaf-harness-block-inspector`).
 * @summary Renders kind-specific editors for the bound `block` input (prompt/model for LLM blocks, condition for branches, options for human gates, agent selection for agent blocks) and emits {@link HarnessBlockInspector.change} patches or {@link HarnessBlockInspector.remove}.
 *
 * @class HarnessBlockInspector
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-block-inspector",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DecafTranslatePipe],
  template: `
    <section class="harness-inspector" [attr.aria-label]="'harness.workflow.inspector.title' | translate">
      <h2 class="harness-inspector__title">
        {{ "harness.workflow.inspector.title" | translate }}
      </h2>
      @if (!block()) {
        <p class="harness-inspector__empty" role="status">
          {{ "harness.workflow.inspector.empty" | translate }}
        </p>
      } @else {
        <div class="harness-inspector__field">
          <span class="harness-inspector__kind">{{ block()!.kind }}</span>
          <code class="harness-inspector__id">{{ block()!.id }}</code>
        </div>

        <label class="harness-inspector__field">
          <span>{{ "harness.workflow.inspector.label" | translate }}</span>
          <input
            class="harness-inspector__input"
            type="text"
            [ngModel]="block()!.label ?? ''"
            (ngModelChange)="patch({ label: $event })"
          />
        </label>

        @if (block()!.kind === "llm" || block()!.kind === "agent") {
          <label class="harness-inspector__field">
            <span>{{ "harness.workflow.inspector.prompt" | translate }}</span>
            <textarea
              class="harness-inspector__input"
              rows="4"
              [ngModel]="block()!.prompt ?? ''"
              (ngModelChange)="patch({ prompt: $event })"
            ></textarea>
          </label>
          <label class="harness-inspector__field">
            <span>{{ "harness.workflow.inspector.model" | translate }}</span>
            <input
              class="harness-inspector__input"
              type="text"
              [ngModel]="block()!.model ?? ''"
              (ngModelChange)="patch({ model: $event })"
            />
          </label>
        }

        @if (block()!.kind === "agent") {
          <label class="harness-inspector__field">
            <span>{{ "harness.workflow.inspector.agent" | translate }}</span>
            <select
              class="harness-inspector__input"
              [ngModel]="block()!.agentId ?? ''"
              (ngModelChange)="patch({ agentId: $event })"
            >
              <option value="">{{ "harness.workflow.inspector.pickAgent" | translate }}</option>
              @for (agent of agents(); track agent.id) {
                <option [value]="agent.id">{{ agent.name }}</option>
              }
            </select>
          </label>
        }

        @if (block()!.kind === "command") {
          <label class="harness-inspector__field">
            <span>{{ "harness.workflow.inspector.command" | translate }}</span>
            <input
              class="harness-inspector__input"
              type="text"
              [ngModel]="block()!.command ?? ''"
              (ngModelChange)="patch({ command: $event })"
            />
          </label>
        }

        @if (block()!.kind === "branch") {
          <label class="harness-inspector__field">
            <span>{{ "harness.workflow.inspector.condition" | translate }}</span>
            <input
              class="harness-inspector__input"
              type="text"
              [ngModel]="block()!.condition ?? ''"
              (ngModelChange)="patch({ condition: $event })"
            />
          </label>
        }

        @if (block()!.kind === "human") {
          <label class="harness-inspector__field">
            <span>{{ "harness.workflow.inspector.options" | translate }}</span>
            <input
              class="harness-inspector__input"
              type="text"
              [ngModel]="(block()!.options ?? []).join(', ')"
              (ngModelChange)="patchOptions($event)"
            />
          </label>
        }

        @if (block()!.kind === "notify") {
          <label class="harness-inspector__field">
            <span>{{ "harness.workflow.inspector.message" | translate }}</span>
            <input
              class="harness-inspector__input"
              type="text"
              [ngModel]="block()!.message ?? ''"
              (ngModelChange)="patch({ message: $event })"
            />
          </label>
        }

        <button
          type="button"
          class="harness-inspector__remove"
          (click)="remove.emit(block()!.id)"
        >
          {{ "harness.workflow.inspector.remove" | translate }}
        </button>
      }
    </section>
  `,
  styles: [
    `
      :host { display: block; min-width: 14rem; }
      .harness-inspector { display: flex; flex-direction: column; gap: 0.625rem; }
      .harness-inspector__title { margin: 0; font-size: 0.9375rem; font-weight: 650; }
      .harness-inspector__empty { margin: 0; color: var(--dcf-alias-text-secondary, #6b7280); font-size: 0.8125rem; }
      .harness-inspector__field { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.8125rem; }
      .harness-inspector__kind { text-transform: uppercase; letter-spacing: 0.04em; font-size: 0.6875rem; color: var(--dcf-alias-text-secondary, #6b7280); }
      .harness-inspector__id { font-size: 0.75rem; color: var(--dcf-alias-text-secondary, #6b7280); }
      .harness-inspector__input {
        padding: 0.375rem 0.5rem; border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas); color: inherit; font: inherit;
      }
      .harness-inspector__remove {
        align-self: flex-start; padding: 0.375rem 0.625rem; cursor: pointer;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-state-danger, #b91c1c);
        background: transparent; color: var(--dcf-alias-state-danger, #b91c1c);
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

  patch(patch: Partial<WorkflowBlock>): void {
    const current = this.block();
    if (!current) return;
    this.change.emit({ id: current.id, patch });
  }

  patchOptions(value: string): void {
    this.patch({
      options: value
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean),
    });
  }
}
