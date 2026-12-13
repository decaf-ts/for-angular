import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import type { AgentProfileRequest, AgentProfileView } from '../api/types';

/**
 * @description Agent profile editor form (`ngx-decaf-harness-agent-editor`).
 * @summary Renders editable name, persona, provider/model selection, tools, memory, and handoff fields for the bound `agent` input and emits {@link HarnessAgentEditor.save} with an {@link AgentProfileRequest} or {@link HarnessAgentEditor.publish} on request.
 *
 * @class HarnessAgentEditor
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-agent-editor',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DcfTranslatePipe],
  template: `
    <form class="harness-agent-editor" (submit)="$event.preventDefault(); onSubmit()">
      <header class="harness-agent-editor__header">
        <span class="harness-agent-editor__avatar" aria-hidden="true">{{ initials() }}</span>
        <div class="harness-agent-editor__heading">
          <h2 class="harness-agent-editor__title">
            {{ (agent() ? 'harness.studio.editor.editTitle' : 'harness.studio.editor.newTitle') | translate }}
          </h2>
          @if (agent(); as agent) {
            <span class="harness-agent-editor__revision" data-testid="agent-revision">
              {{ agent.model || '—' }} · v{{ agent.revision }} / {{ 'harness.studio.editor.published' | translate }} v{{
                agent.publishedRevision ?? 0
              }}
            </span>
          }
        </div>
        <span class="harness-agent-editor__spacer"></span>
        @if (agent()?.publishedRevision) {
          <span class="harness-agent-editor__pill harness-agent-editor__pill--success">
            {{ 'harness.studio.editor.published' | translate }} · v{{ agent()?.publishedRevision }}
          </span>
        } @else {
          <span class="harness-agent-editor__pill">{{ 'harness.studio.editor.draft' | translate }}</span>
        }
      </header>

      <div class="harness-agent-editor__grid">
        <section class="harness-agent-editor__panel harness-agent-editor__panel--span">
          <div class="harness-agent-editor__plabel">{{ 'harness.studio.panel.identity' | translate }}</div>
          <div class="harness-agent-editor__row">
            <label class="harness-agent-editor__field">
              <span>{{ 'harness.studio.field.name' | translate }}</span>
              <input
                class="harness-agent-editor__input"
                type="text"
                [ngModel]="name()"
                (ngModelChange)="name.set($event)"
                name="name"
                data-testid="agent-name-input"
              />
            </label>
            <label class="harness-agent-editor__field">
              <span>{{ 'harness.studio.field.description' | translate }}</span>
              <input
                class="harness-agent-editor__input"
                type="text"
                [ngModel]="description()"
                (ngModelChange)="description.set($event)"
                name="description"
                data-testid="agent-description-input"
              />
            </label>
          </div>
        </section>

        <section class="harness-agent-editor__panel">
          <div class="harness-agent-editor__plabel">{{ 'harness.studio.panel.persona' | translate }}</div>
          <label class="harness-agent-editor__field">
            <span>{{ 'harness.studio.field.persona' | translate }}</span>
            <textarea
              class="harness-agent-editor__input"
              rows="4"
              [ngModel]="persona()"
              (ngModelChange)="persona.set($event)"
              name="persona"
              data-testid="agent-persona-input"
            ></textarea>
          </label>
          <div class="harness-agent-editor__vars">
            <span class="harness-agent-editor__var">{{ "{{project}}" }}</span>
            <span class="harness-agent-editor__var">{{ "{{workspace}}" }}</span>
            <span class="harness-agent-editor__var">{{ "{{task}}" }}</span>
          </div>
        </section>

        <section class="harness-agent-editor__panel">
          <div class="harness-agent-editor__plabel">{{ 'harness.studio.panel.model' | translate }}</div>
          <div class="harness-agent-editor__row">
            <label class="harness-agent-editor__field">
              <span>{{ 'harness.studio.field.provider' | translate }}</span>
              <input
                class="harness-agent-editor__input"
                type="text"
                [ngModel]="provider()"
                (ngModelChange)="provider.set($event)"
                name="provider"
                data-testid="agent-provider-input"
              />
            </label>
            <label class="harness-agent-editor__field">
              <span>{{ 'harness.studio.field.model' | translate }}</span>
              <input
                class="harness-agent-editor__input"
                type="text"
                [ngModel]="model()"
                (ngModelChange)="model.set($event)"
                name="model"
                data-testid="agent-model-input"
              />
            </label>
          </div>
          <div class="harness-agent-editor__row">
            <label class="harness-agent-editor__field">
              <span>{{ 'harness.studio.field.cheapModel' | translate }}</span>
              <input
                class="harness-agent-editor__input"
                type="text"
                [ngModel]="cheapModel()"
                (ngModelChange)="cheapModel.set($event)"
                name="cheapModel"
                data-testid="agent-cheap-model-input"
              />
            </label>
            <label class="harness-agent-editor__field">
              <span>{{ 'harness.studio.field.fallbackModel' | translate }}</span>
              <input
                class="harness-agent-editor__input"
                type="text"
                [ngModel]="fallbackModel()"
                (ngModelChange)="fallbackModel.set($event)"
                name="fallbackModel"
                data-testid="agent-fallback-model-input"
              />
            </label>
          </div>
          <div class="harness-agent-editor__kv">
            <span>{{ 'harness.studio.field.temperature' | translate }}</span>
            <b class="harness-agent-editor__mono">{{ setting('temperature') }}</b>
          </div>
          <div class="harness-agent-editor__kv">
            <span>{{ 'harness.studio.field.maxTokens' | translate }}</span>
            <b class="harness-agent-editor__mono">{{ setting('maxTokens') }}</b>
          </div>
          <div class="harness-agent-editor__kv">
            <span>{{ 'harness.studio.field.costCap' | translate }}</span>
            <b class="harness-agent-editor__mono">{{ setting('costCap') }}</b>
          </div>
        </section>

        <section class="harness-agent-editor__panel">
          <div class="harness-agent-editor__plabel">{{ 'harness.studio.panel.tools' | translate }}</div>
          <label class="harness-agent-editor__field">
            <span>{{ 'harness.studio.field.tools' | translate }}</span>
            <input
              class="harness-agent-editor__input"
              type="text"
              [ngModel]="tools()"
              (ngModelChange)="tools.set($event)"
              name="tools"
              data-testid="agent-tools-input"
            />
          </label>
          <ul class="harness-agent-editor__tool-list" role="list">
            @for (tool of toolList(); track tool) {
              <li class="harness-agent-editor__tool-row">
                <span class="harness-agent-editor__tool-dot" aria-hidden="true">✓</span>
                <span>{{ tool }}</span>
                <span class="harness-agent-editor__spacer"></span>
                <span class="harness-agent-editor__toggle" aria-hidden="true"></span>
              </li>
            } @empty {
              <li class="harness-agent-editor__muted">{{ 'harness.studio.tools.empty' | translate }}</li>
            }
          </ul>
        </section>

        <section class="harness-agent-editor__panel">
          <div class="harness-agent-editor__plabel">{{ 'harness.studio.panel.memory' | translate }}</div>
          <label class="harness-agent-editor__field">
            <span>{{ 'harness.studio.field.memory' | translate }}</span>
            <textarea
              class="harness-agent-editor__input"
              rows="2"
              [ngModel]="memory()"
              (ngModelChange)="memory.set($event)"
              name="memory"
              data-testid="agent-memory-input"
            ></textarea>
          </label>
          <div
            class="harness-agent-editor__scope"
            role="group"
            [attr.aria-label]="'harness.studio.panel.memory' | translate"
          >
            <span class="harness-agent-editor__scope-item">{{ 'harness.studio.memory.none' | translate }}</span>
            <span class="harness-agent-editor__scope-item is-active">{{
              'harness.studio.memory.session' | translate
            }}</span>
            <span class="harness-agent-editor__scope-item">{{ 'harness.studio.memory.project' | translate }}</span>
            <span class="harness-agent-editor__scope-item">{{ 'harness.studio.memory.cross' | translate }}</span>
          </div>
        </section>

        <section class="harness-agent-editor__panel">
          <div class="harness-agent-editor__plabel">{{ 'harness.studio.panel.handoff' | translate }}</div>
          <label class="harness-agent-editor__field">
            <span>{{ 'harness.studio.field.handoff' | translate }}</span>
            <input
              class="harness-agent-editor__input"
              type="text"
              [ngModel]="handoff()"
              (ngModelChange)="handoff.set($event)"
              name="handoff"
              data-testid="agent-handoff-input"
            />
          </label>
          <div class="harness-agent-editor__kv">
            <span>{{ 'harness.studio.handoff.reviews' | translate }}</span>
            <b>{{ handoff() || '—' }}</b>
          </div>
        </section>
      </div>

      <div class="harness-agent-editor__actions">
        <button
          type="submit"
          class="harness-agent-editor__button harness-agent-editor__button--primary"
          data-testid="agent-save"
        >
          {{ 'harness.studio.action.save' | translate }}
        </button>
        <button
          type="button"
          class="harness-agent-editor__button"
          data-testid="agent-publish"
          [disabled]="!agent()"
          (click)="publish.emit()"
        >
          {{ 'harness.studio.action.publish' | translate }}
        </button>
      </div>
    </form>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .harness-agent-editor {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
      .harness-agent-editor__header {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        flex-wrap: wrap;
      }
      .harness-agent-editor__avatar {
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        border-radius: 0.625rem;
        flex: none;
        background: color-mix(in srgb, var(--dcf-alias-brand-primary, #2563eb) 72%, black);
        color: #fff;
        font-size: 0.85rem;
        font-weight: 700;
      }
      .harness-agent-editor__heading {
        display: flex;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
      }
      .harness-agent-editor__title {
        margin: 0;
        font-size: 1rem;
        font-weight: 700;
      }
      .harness-agent-editor__revision {
        font-size: 0.72rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agent-editor__spacer {
        flex: 1;
      }
      .harness-agent-editor__pill {
        display: inline-flex;
        align-items: center;
        height: 20px;
        padding: 0 0.5rem;
        border-radius: 999px;
        font-size: 0.65rem;
        font-weight: 600;
        background: var(--dcf-alias-surface-layer-2, rgba(0, 0, 0, 0.06));
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agent-editor__pill--success {
        background: color-mix(in srgb, var(--dcf-alias-state-success, #15803d) 16%, transparent);
        color: var(--dcf-alias-state-success, #15803d);
      }
      .harness-agent-editor__grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.625rem;
      }
      .harness-agent-editor__panel {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
        padding: 0.75rem 0.875rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.75rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-agent-editor__panel--span {
        grid-column: 1 / -1;
      }
      .harness-agent-editor__plabel {
        font-size: 0.625rem;
        font-weight: 700;
        letter-spacing: 0.07em;
        text-transform: uppercase;
        color: var(--dcf-alias-text-tertiary, #9ca3af);
      }
      .harness-agent-editor__row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.5rem;
      }
      .harness-agent-editor__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.8125rem;
      }
      .harness-agent-editor__input {
        padding: 0.375rem 0.5rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-agent-editor__vars {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 0.35rem;
      }
      .harness-agent-editor__var {
        padding: 1px 6px;
        border-radius: 5px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 18%, transparent));
        font-family: var(--dcf-alias-font-mono, monospace);
        font-size: 0.62rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agent-editor__kv {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        padding: 3px 0;
        font-size: 0.75rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agent-editor__kv b {
        color: var(--dcf-alias-text-primary, CanvasText);
        font-weight: 600;
      }
      .harness-agent-editor__mono {
        font-family: var(--dcf-alias-font-mono, monospace);
      }
      .harness-agent-editor__tool-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .harness-agent-editor__tool-row {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 4px 0;
        font-size: 0.75rem;
      }
      .harness-agent-editor__tool-dot {
        display: grid;
        place-items: center;
        width: 16px;
        height: 16px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--dcf-alias-state-success, #15803d) 16%, transparent);
        color: var(--dcf-alias-state-success, #15803d);
        font-size: 0.55rem;
      }
      .harness-agent-editor__toggle {
        width: 26px;
        height: 15px;
        border-radius: 999px;
        background: var(--dcf-alias-brand-primary, #2563eb);
        position: relative;
        flex: none;
      }
      .harness-agent-editor__toggle::after {
        content: '';
        position: absolute;
        right: 2px;
        top: 2px;
        width: 11px;
        height: 11px;
        border-radius: 50%;
        background: #fff;
      }
      .harness-agent-editor__muted {
        margin: 0;
        font-size: 0.75rem;
        color: var(--dcf-alias-text-tertiary, #9ca3af);
      }
      .harness-agent-editor__scope {
        display: flex;
        padding: 2px;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        background: var(--dcf-alias-surface-layer-2, rgba(0, 0, 0, 0.06));
      }
      .harness-agent-editor__scope-item {
        flex: 1;
        padding: 4px 3px;
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        text-align: center;
        font-size: 0.65rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-agent-editor__scope-item.is-active {
        background: var(--dcf-alias-surface-elevated, Canvas);
        font-weight: 600;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-agent-editor__actions {
        display: flex;
        gap: 0.5rem;
      }
      .harness-agent-editor__button {
        padding: 0.375rem 0.75rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        cursor: pointer;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-agent-editor__button--primary {
        background: var(--dcf-alias-brand-primary, #2563eb);
        border-color: transparent;
        color: var(--dcf-alias-text-inverse, #fff);
      }
      @media (max-width: 640px) {
        .harness-agent-editor__row,
        .harness-agent-editor__grid {
          grid-template-columns: 1fr;
        }
        .harness-agent-editor__panel--span {
          grid-column: auto;
        }
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessAgentEditor
export class HarnessAgentEditor {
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

  setting(key: string): string {
    const settings = this.agent()?.settings;
    const value = settings ? settings[key] : undefined;
    if (value === undefined || value === null || value === '') return '—';
    return String(value);
  }

  constructor() {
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
