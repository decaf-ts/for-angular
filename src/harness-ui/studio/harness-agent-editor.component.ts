import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  signal,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import type { AgentProfileRequest, AgentProfileView } from "../api/types";

/**
 * @description Agent profile editor form (`ngx-decaf-harness-agent-editor`).
 * @summary Renders editable name, persona, provider/model selection, tools, memory, and handoff fields for the bound `agent` input and emits {@link HarnessAgentEditor.save} with an {@link AgentProfileRequest} or {@link HarnessAgentEditor.publish} on request.
 *
 * @class HarnessAgentEditor
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-agent-editor",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DecafTranslatePipe],
  template: `
    <form class="harness-agent-editor" (submit)="$event.preventDefault(); onSubmit()">
      <header class="harness-agent-editor__header">
        <h2 class="harness-agent-editor__title">
          {{ (agent() ? "harness.studio.editor.editTitle" : "harness.studio.editor.newTitle") | translate }}
        </h2>
        @if (agent(); as agent) {
          <span class="harness-agent-editor__revision">
            v{{ agent.revision }} / {{ "harness.studio.editor.published" | translate }} v{{ agent.publishedRevision ?? 0 }}
          </span>
        }
      </header>

      <label class="harness-agent-editor__field">
        <span>{{ "harness.studio.field.name" | translate }}</span>
        <input class="harness-agent-editor__input" type="text" [ngModel]="name()" (ngModelChange)="name.set($event)" name="name" />
      </label>

      <label class="harness-agent-editor__field">
        <span>{{ "harness.studio.field.persona" | translate }}</span>
        <textarea class="harness-agent-editor__input" rows="4" [ngModel]="persona()" (ngModelChange)="persona.set($event)" name="persona"></textarea>
      </label>

      <div class="harness-agent-editor__row">
        <label class="harness-agent-editor__field">
          <span>{{ "harness.studio.field.provider" | translate }}</span>
          <input class="harness-agent-editor__input" type="text" [ngModel]="provider()" (ngModelChange)="provider.set($event)" name="provider" />
        </label>
        <label class="harness-agent-editor__field">
          <span>{{ "harness.studio.field.model" | translate }}</span>
          <input class="harness-agent-editor__input" type="text" [ngModel]="model()" (ngModelChange)="model.set($event)" name="model" />
        </label>
      </div>

      <div class="harness-agent-editor__row">
        <label class="harness-agent-editor__field">
          <span>{{ "harness.studio.field.cheapModel" | translate }}</span>
          <input class="harness-agent-editor__input" type="text" [ngModel]="cheapModel()" (ngModelChange)="cheapModel.set($event)" name="cheapModel" />
        </label>
        <label class="harness-agent-editor__field">
          <span>{{ "harness.studio.field.fallbackModel" | translate }}</span>
          <input class="harness-agent-editor__input" type="text" [ngModel]="fallbackModel()" (ngModelChange)="fallbackModel.set($event)" name="fallbackModel" />
        </label>
      </div>

      <label class="harness-agent-editor__field">
        <span>{{ "harness.studio.field.tools" | translate }}</span>
        <input class="harness-agent-editor__input" type="text" [ngModel]="tools()" (ngModelChange)="tools.set($event)" name="tools" />
      </label>

      <label class="harness-agent-editor__field">
        <span>{{ "harness.studio.field.memory" | translate }}</span>
        <textarea class="harness-agent-editor__input" rows="2" [ngModel]="memory()" (ngModelChange)="memory.set($event)" name="memory"></textarea>
      </label>

      <label class="harness-agent-editor__field">
        <span>{{ "harness.studio.field.handoff" | translate }}</span>
        <input class="harness-agent-editor__input" type="text" [ngModel]="handoff()" (ngModelChange)="handoff.set($event)" name="handoff" />
      </label>

      <div class="harness-agent-editor__actions">
        <button type="submit" class="harness-agent-editor__button harness-agent-editor__button--primary">
          {{ "harness.studio.action.save" | translate }}
        </button>
        <button
          type="button"
          class="harness-agent-editor__button"
          [disabled]="!agent()"
          (click)="publish.emit()"
        >
          {{ "harness.studio.action.publish" | translate }}
        </button>
      </div>
    </form>
  `,
  styles: [
    `
      :host { display: block; }
      .harness-agent-editor { display: flex; flex-direction: column; gap: 0.625rem; }
      .harness-agent-editor__header { display: flex; align-items: baseline; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; }
      .harness-agent-editor__title { margin: 0; font-size: 1rem; font-weight: 650; }
      .harness-agent-editor__revision { font-size: 0.75rem; color: var(--dcf-alias-text-secondary, #6b7280); }
      .harness-agent-editor__row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
      .harness-agent-editor__field { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.8125rem; }
      .harness-agent-editor__input {
        padding: 0.375rem 0.5rem; border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas); color: inherit; font: inherit;
      }
      .harness-agent-editor__actions { display: flex; gap: 0.5rem; }
      .harness-agent-editor__button { padding: 0.375rem 0.75rem; border-radius: var(--dcf-alias-radius-md, 0.5rem); cursor: pointer; border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent)); background: var(--dcf-alias-surface-elevated, Canvas); color: inherit; font: inherit; }
      .harness-agent-editor__button--primary { background: var(--dcf-alias-brand-primary, #2563eb); border-color: transparent; color: #fff; }
      @media (max-width: 640px) { .harness-agent-editor__row { grid-template-columns: 1fr; } }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessAgentEditor
export class HarnessAgentEditor {
  readonly agent = input<AgentProfileView | undefined>(undefined);
  readonly save = output<AgentProfileRequest>();
  readonly publish = output<void>();

  readonly name = signal("");
  readonly persona = signal("");
  readonly provider = signal("");
  readonly model = signal("");
  readonly cheapModel = signal("");
  readonly fallbackModel = signal("");
  readonly tools = signal("");
  readonly memory = signal("");
  readonly handoff = signal("");

  constructor() {
    effect(() => {
      const agent = this.agent();
      this.name.set(agent?.name ?? "");
      this.persona.set(agent?.persona ?? "");
      this.provider.set(agent?.provider ?? "");
      this.model.set(agent?.model ?? "");
      this.cheapModel.set(agent?.cheapModel ?? "");
      this.fallbackModel.set(agent?.fallbackModel ?? "");
      this.tools.set((agent?.tools ?? []).join(", "));
      this.memory.set(agent?.memory ?? "");
      this.handoff.set(agent?.handoff ?? "");
    });
  }

  onSubmit(): void {
    this.save.emit({
      name: this.name(),
      persona: this.persona(),
      provider: this.provider() || undefined,
      model: this.model(),
      cheapModel: this.cheapModel() || undefined,
      fallbackModel: this.fallbackModel() || undefined,
      tools: this.tools()
        .split(",")
        .map((entry) => entry.trim())
        .filter(Boolean),
      memory: this.memory() || undefined,
      handoff: this.handoff() || undefined,
    });
  }
}
