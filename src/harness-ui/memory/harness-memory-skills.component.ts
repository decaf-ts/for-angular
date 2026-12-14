import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from "@angular/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import {
  buildMemoryMergePreview,
  buildMemoryRenamePreview,
  canApplyMemoryPreview,
  emptyMemoryConfirmation,
  isValidMemorySkillRoot,
  memoryPreviewBlockers,
  toMemoryApplyRequest,
  type HarnessMemoryApplyRequest,
  type HarnessMemoryConfirmation,
  type HarnessMemoryDiscoveryLink,
  type HarnessMemoryHistoryEntry,
  type HarnessMemoryPreview,
  type HarnessMemorySkillSettings,
  type HarnessMemorySkillSettingsUpdate,
  type HarnessMemorySkillView,
} from "./harness-memory.types";

/** Monotonic id source so multiple managers never share aria ids. */
let memorySkillsSequence = 0;

type MemoryPanel = "none" | "rename" | "merge" | "history" | "settings";

/**
 * @description Memory-skill management surface for the `memory` plugin (P2-3)
 * @summary Renders the discovered memory-backed skills with Rename, Merge, and
 * History actions, a live **before/after link-rewrite preview** before any
 * confirm, the scope/eval confirmation gates, an evolution opt-out, and the
 * custom skill root. Purely presentational: the host supplies the skill
 * catalogue, discovery links, ledger, and settings, and applies the emitted
 * intents through the `memory` plugin controller.
 *
 * The component renders nothing when {@link available} is `false`. The host
 * passes `isPluginEnabled("memory")` there, so a disabled plugin has no Skills
 * section, no rename/merge actions, and no custom-root control — there is no
 * "not enabled" placeholder, ghost card, or dead route.
 * @class HarnessMemorySkillsComponent
 * @category HarnessMemory
 */
@Component({
  selector: "ngx-decaf-harness-memory-skills",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe, NgTemplateOutlet],
  template: `
    @if (available()) {
      <section
        class="hms"
        data-testid="memory-skills"
        role="region"
        [attr.aria-labelledby]="headingId"
        [attr.aria-busy]="busy()"
      >
        <header class="hms__header">
          <div class="hms__heading">
            <h3 class="hms__title" [id]="headingId">
              {{ "harness.memory.skills.title" | translate }}
            </h3>
            <p class="hms__hint">
              {{ "harness.memory.skills.hint" | translate }}
            </p>
          </div>
          <div class="hms__actions">
            <button
              type="button"
              class="hms__button"
              data-testid="memory-discovery-refresh"
              [disabled]="busy()"
              (click)="refresh()"
            >
              {{ "harness.memory.skills.refresh" | translate }}
            </button>
            <button
              type="button"
              class="hms__button"
              data-testid="memory-root-open"
              [disabled]="busy()"
              (click)="openSettings()"
            >
              {{ "harness.memory.skills.root.button" | translate }}
            </button>
          </div>
        </header>

        @if (error(); as message) {
          <p class="hms__error" role="alert" data-testid="memory-skills-error">
            {{ "harness.memory.skills.error" | translate: { message: message } }}
          </p>
        }

        @if (panel() === "settings") {
          <form
            class="hms__panel"
            data-testid="memory-root-panel"
            (submit)="saveSettings($event)"
          >
            <h4 class="hms__panel-title">
              {{ "harness.memory.skills.root.title" | translate }}
            </h4>
            <div class="hms__field">
              <label class="hms__label" [for]="fieldId('root')">
                {{ "harness.memory.skills.root.label" | translate }}
              </label>
              <input
                class="hms__input"
                type="text"
                autocomplete="off"
                [id]="fieldId('root')"
                data-testid="memory-root-input"
                [value]="rootDraft()"
                [attr.aria-invalid]="rootInvalid() ? 'true' : null"
                [attr.aria-describedby]="fieldHintId('root')"
                (input)="rootDraftSignal.set($any($event.target).value)"
              />
              <p class="hms__field-hint" [id]="fieldHintId('root')">
                {{ "harness.memory.skills.root.hint" | translate }}
              </p>
              @if (rootInvalid()) {
                <p class="hms__field-error" role="alert">
                  {{ "harness.memory.skills.root.invalid" | translate }}
                </p>
              }
            </div>

            <label class="hms__toggle">
              <input
                type="checkbox"
                data-testid="memory-evolution-toggle"
                [checked]="evolutionDraft()"
                (change)="evolutionDraftSignal.set($any($event.target).checked)"
              />
              <span>{{ "harness.memory.skills.evolution.toggle" | translate }}</span>
            </label>
            <p class="hms__field-hint">
              {{ "harness.memory.skills.evolution.hint" | translate }}
            </p>

            @if (settings()?.dedupedRoots?.length) {
              <div class="hms__dedupe">
                <p class="hms__label">
                  {{ "harness.memory.skills.root.deduped" | translate }}
                </p>
                <ul class="hms__list-inline" role="list">
                  @for (root of settings()!.dedupedRoots; track root) {
                    <li class="hms__code" [attr.title]="root">{{ root }}</li>
                  }
                </ul>
              </div>
            }

            <div class="hms__actions">
              <button
                type="submit"
                class="hms__button hms__button--primary"
                data-testid="memory-root-save"
                [disabled]="busy() || rootInvalid()"
              >
                {{ "harness.memory.skills.root.save" | translate }}
              </button>
              <button
                type="button"
                class="hms__button"
                data-testid="memory-root-cancel"
                (click)="close()"
              >
                {{ "harness.memory.skills.cancel" | translate }}
              </button>
            </div>
          </form>
        }

        @if (panel() === "rename" && renamePreview(); as preview) {
          <form
            class="hms__panel"
            data-testid="memory-rename-panel"
            (submit)="apply($event)"
          >
            <h4 class="hms__panel-title">
              {{ "harness.memory.skills.rename.title" | translate: { name: preview.target.name } }}
            </h4>
            <div class="hms__field">
              <label class="hms__label" [for]="fieldId('rename')">
                {{ "harness.memory.skills.rename.label" | translate }}
              </label>
              <input
                class="hms__input"
                type="text"
                autocomplete="off"
                [id]="fieldId('rename')"
                data-testid="memory-rename-name"
                [value]="renameName()"
                [attr.aria-invalid]="invalidName() ? 'true' : null"
                [attr.aria-describedby]="fieldHintId('rename')"
                (input)="renameName.set($any($event.target).value)"
              />
              <p class="hms__field-hint" [id]="fieldHintId('rename')">
                {{ "harness.memory.skills.rename.hint" | translate }}
              </p>
              @if (invalidName()) {
                <p class="hms__field-error" role="alert">
                  {{ "harness.memory.skills.blocker.invalid-name" | translate }}
                </p>
              }
            </div>

            @if (preview.requiresRootConfirmation) {
              <label class="hms__toggle">
                <input
                  type="checkbox"
                  data-testid="memory-rename-confirm-root"
                  [checked]="confirmation().rootVerified"
                  (change)="setConfirm('rootVerified', $any($event.target).checked)"
                />
                <span>{{ "harness.memory.skills.blocker.root" | translate }}</span>
              </label>
            }

            <ng-container *ngTemplateOutlet="rewritePreview; context: { $implicit: preview }" />

            <div class="hms__actions">
              <button
                type="submit"
                class="hms__button hms__button--primary"
                data-testid="memory-rename-apply"
                [disabled]="!canApply() || busy()"
                [attr.title]="canApply() ? null : blockersTitle()"
              >
                {{ "harness.memory.skills.rename.apply" | translate }}
              </button>
              <button
                type="button"
                class="hms__button"
                data-testid="memory-rename-cancel"
                (click)="close()"
              >
                {{ "harness.memory.skills.cancel" | translate }}
              </button>
            </div>
          </form>
        }

        @if (panel() === "merge" && mergePreview(); as preview) {
          <form
            class="hms__panel"
            data-testid="memory-merge-panel"
            (submit)="apply($event)"
          >
            <h4 class="hms__panel-title">
              {{ "harness.memory.skills.merge.title" | translate: { name: preview.target.name } }}
            </h4>

            <fieldset class="hms__fieldset">
              <legend class="hms__label">
                {{ "harness.memory.skills.merge.sources" | translate }}
              </legend>
              @for (skill of mergeCandidates(); track skill.id) {
                <label class="hms__toggle">
                  <input
                    type="checkbox"
                    [attr.data-testid]="'memory-merge-source-' + skill.id"
                    [checked]="isMergeSource(skill.id)"
                    (change)="toggleMergeSource(skill.id, $any($event.target).checked)"
                  />
                  <span>{{ skill.name }}</span>
                  <span class="hms__muted">{{ skill.layer }}</span>
                </label>
              }
              @if (!mergeCandidates().length) {
                <p class="hms__field-hint">
                  {{ "harness.memory.skills.merge.noSources" | translate }}
                </p>
              }
            </fieldset>

            <dl class="hms__facts">
              <dt>{{ "harness.memory.skills.merge.scopeTitle" | translate }}</dt>
              <dd data-testid="memory-merge-scope">
                @if (preview.scope.inScope.length) {
                  <span>{{ "harness.memory.skills.merge.inScope" | translate }}:</span>
                  <ul class="hms__list-inline" role="list">
                    @for (scope of preview.scope.inScope; track scope) {
                      <li>{{ scope }}</li>
                    }
                  </ul>
                }
                @if (preview.scope.outOfScope.length) {
                  <span>{{ "harness.memory.skills.merge.outOfScope" | translate }}:</span>
                  <ul class="hms__list-inline" role="list">
                    @for (scope of preview.scope.outOfScope; track scope) {
                      <li>{{ scope }}</li>
                    }
                  </ul>
                }
                @if (!preview.scope.inScope.length && !preview.scope.outOfScope.length) {
                  <span class="hms__muted">{{ "harness.memory.skills.merge.noScope" | translate }}</span>
                }
              </dd>
              <dt>{{ "harness.memory.skills.merge.evalTitle" | translate }}</dt>
              <dd data-testid="memory-merge-eval">
                {{ "harness.memory.skills.merge.evalCount" | translate: { count: preview.evalCaseCount } }}
              </dd>
            </dl>

            @if (preview.requiresScopeConfirmation) {
              <label class="hms__toggle">
                <input
                  type="checkbox"
                  data-testid="memory-merge-confirm-scope"
                  [checked]="confirmation().scopeConfirmed"
                  (change)="setConfirm('scopeConfirmed', $any($event.target).checked)"
                />
                <span>{{ "harness.memory.skills.merge.confirmScope" | translate }}</span>
              </label>
            }
            @if (preview.requiresEvalConfirmation) {
              <label class="hms__toggle">
                <input
                  type="checkbox"
                  data-testid="memory-merge-confirm-eval"
                  [checked]="confirmation().evalConfirmed"
                  (change)="setConfirm('evalConfirmed', $any($event.target).checked)"
                />
                <span>{{ "harness.memory.skills.merge.confirmEval" | translate }}</span>
              </label>
            }
            @if (preview.requiresEvolutionConfirmation) {
              <label class="hms__toggle">
                <input
                  type="checkbox"
                  data-testid="memory-merge-confirm-evolution"
                  [checked]="confirmation().evolutionAcknowledged"
                  (change)="setConfirm('evolutionAcknowledged', $any($event.target).checked)"
                />
                <span>{{ "harness.memory.skills.merge.confirmEvolution" | translate }}</span>
              </label>
            }
            @if (preview.requiresRootConfirmation) {
              <label class="hms__toggle">
                <input
                  type="checkbox"
                  data-testid="memory-merge-confirm-root"
                  [checked]="confirmation().rootVerified"
                  (change)="setConfirm('rootVerified', $any($event.target).checked)"
                />
                <span>{{ "harness.memory.skills.blocker.root" | translate }}</span>
              </label>
            }

            <ng-container *ngTemplateOutlet="rewritePreview; context: { $implicit: preview }" />

            <div class="hms__actions">
              <button
                type="submit"
                class="hms__button hms__button--primary"
                data-testid="memory-merge-apply"
                [disabled]="!canApply() || busy()"
                [attr.title]="canApply() ? null : blockersTitle()"
              >
                {{ "harness.memory.skills.merge.apply" | translate }}
              </button>
              <button
                type="button"
                class="hms__button"
                data-testid="memory-merge-cancel"
                (click)="close()"
              >
                {{ "harness.memory.skills.cancel" | translate }}
              </button>
            </div>
          </form>
        }

        @if (panel() === "history") {
          <section class="hms__panel" data-testid="memory-history-panel">
            <h4 class="hms__panel-title">
              {{ "harness.memory.skills.history.title" | translate: { name: historySkillName() } }}
            </h4>
            @if (!history().length) {
              <p class="hms__field-hint" data-testid="memory-history-empty">
                {{ "harness.memory.skills.history.empty" | translate }}
              </p>
            } @else {
              <ul class="hms__ledger" role="list">
                @for (entry of history(); track entry.id) {
                  <li class="hms__ledger-row" data-testid="memory-history-entry">
                    <span class="hms__badge">{{ entry.op }}</span>
                    <span class="hms__ledger-name">{{ entry.targetName }}</span>
                    @if (entry.sourceNames.length) {
                      <span class="hms__muted">
                        {{ "harness.memory.skills.history.from" | translate }}
                        {{ entry.sourceNames.join(", ") }}
                      </span>
                    }
                    <span class="hms__muted">{{ formatTime(entry.at) }}</span>
                    @if (entry.reversible) {
                      <button
                        type="button"
                        class="hms__button hms__button--danger"
                        data-testid="memory-undo"
                        [disabled]="busy()"
                        (click)="undo(entry.id)"
                      >
                        {{ "harness.memory.skills.history.undo" | translate }}
                      </button>
                    }
                  </li>
                }
              </ul>
            }
            <div class="hms__actions">
              <button
                type="button"
                class="hms__button"
                data-testid="memory-history-close"
                (click)="close()"
              >
                {{ "harness.memory.skills.close" | translate }}
              </button>
            </div>
          </section>
        }

        @if (panel() === "none") {
          @if (!skills().length) {
            <p class="hms__empty" role="status" data-testid="memory-skills-empty">
              {{ "harness.memory.skills.empty" | translate }}
            </p>
          } @else {
            <table class="hms__table" data-testid="memory-skills-table">
              <caption class="hms__visually-hidden">
                {{ "harness.memory.skills.tableCaption" | translate }}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{{ "harness.memory.skills.col.name" | translate }}</th>
                  <th scope="col">{{ "harness.memory.skills.col.layer" | translate }}</th>
                  <th scope="col">{{ "harness.memory.skills.col.root" | translate }}</th>
                  <th scope="col">{{ "harness.memory.skills.col.links" | translate }}</th>
                  <th scope="col">{{ "harness.memory.skills.col.version" | translate }}</th>
                  <th scope="col">{{ "harness.memory.skills.col.actions" | translate }}</th>
                </tr>
              </thead>
              <tbody>
                @for (skill of skills(); track skill.id) {
                  <tr
                    data-testid="memory-skill-row"
                    [attr.data-skill]="skill.name"
                    [attr.data-layer]="skill.layer"
                  >
                    <th scope="row" class="hms__skill-name">
                      {{ skill.name }}
                      @if (skill.evolutionDisabled) {
                        <span class="hms__badge" data-state="opt-out">
                          {{ "harness.memory.skills.evolution.optOutBadge" | translate }}
                        </span>
                      }
                    </th>
                    <td>{{ skill.source }}</td>
                    <td><code class="hms__code">{{ skill.root }}</code></td>
                    <td>{{ skill.linkCount }}</td>
                    <td>{{ skill.version }}</td>
                    <td>
                      <div class="hms__actions">
                        <button
                          type="button"
                          class="hms__button"
                          [attr.data-testid]="'memory-rename-' + skill.id"
                          [disabled]="busy()"
                          (click)="startRename(skill)"
                        >
                          {{ "harness.memory.skills.rename.action" | translate }}
                        </button>
                        <button
                          type="button"
                          class="hms__button"
                          [attr.data-testid]="'memory-merge-' + skill.id"
                          [disabled]="busy() || skills().length < 2"
                          (click)="startMerge(skill)"
                        >
                          {{ "harness.memory.skills.merge.action" | translate }}
                        </button>
                        <button
                          type="button"
                          class="hms__button"
                          [attr.data-testid]="'memory-history-' + skill.id"
                          [disabled]="busy()"
                          (click)="startHistory(skill)"
                        >
                          {{ "harness.memory.skills.history.action" | translate }}
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        }

        <ng-template #rewritePreview let-preview>
          <section
            class="hms__preview"
            data-testid="memory-rewrite-preview"
            [attr.aria-label]="'harness.memory.skills.preview.title' | translate"
          >
            <header class="hms__preview-header">
              <h5 class="hms__panel-title">
                {{ "harness.memory.skills.preview.title" | translate }}
              </h5>
              <p class="hms__field-hint">
                {{ "harness.memory.skills.preview.summary" | translate: {
                  changed: preview.diff.changed.length,
                  unchanged: preview.diff.unchanged.length,
                  readOnly: preview.diff.readOnly.length
                } }}
              </p>
            </header>
            @if (!preview.rewrites.length) {
              <p class="hms__field-hint" data-testid="memory-preview-empty">
                {{ "harness.memory.skills.preview.noLinks" | translate }}
              </p>
            } @else {
              <table class="hms__table hms__table--compact">
                <thead>
                  <tr>
                    <th scope="col">{{ "harness.memory.skills.preview.before" | translate }}</th>
                    <th scope="col">{{ "harness.memory.skills.preview.after" | translate }}</th>
                    <th scope="col">{{ "harness.memory.skills.preview.state" | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of preview.rewrites; track row.linkId) {
                    <tr
                      data-testid="memory-preview-row"
                      [attr.data-changed]="row.changed ? 'true' : 'false'"
                    >
                      <td><code class="hms__code">{{ row.before }}</code></td>
                      <td>
                        @if (row.changed) {
                          <code class="hms__code hms__code--after">{{ row.after }}</code>
                        } @else {
                          <code class="hms__code">{{ row.after }}</code>
                        }
                      </td>
                      <td>
                        <span
                          class="hms__badge"
                          [attr.data-state]="row.reason === 'read-only' ? 'read-only' : (row.changed ? 'changed' : 'unchanged')"
                        >
                          {{
                            (row.reason === "read-only"
                              ? "harness.memory.skills.preview.readOnly"
                              : row.changed
                                ? "harness.memory.skills.preview.changed"
                                : "harness.memory.skills.preview.unchanged"
                            ) | translate
                          }}
                        </span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            }
            @if (preview.blockedReasons.length) {
              <p class="hms__field-error" role="alert" data-testid="memory-preview-blocked">
                @for (reason of preview.blockedReasons; track reason) {
                  {{ "harness.memory.skills.blocker." + reason | translate }}
                }
              </p>
            }
            @if (blockers().length) {
              <ul class="hms__blockers" data-testid="memory-apply-blockers">
                @for (blocker of blockers(); track blocker) {
                  <li>{{ "harness.memory.skills.blocker." + blocker | translate }}</li>
                }
              </ul>
            }
          </section>
        </ng-template>
      </section>
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .hms {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
      }
      .hms__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .hms__heading {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .hms__title {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 650;
      }
      .hms__panel-title {
        margin: 0;
        font-size: 0.9rem;
        font-weight: 650;
      }
      .hms__hint,
      .hms__field-hint,
      .hms__muted {
        margin: 0;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.75rem;
      }
      .hms__panel {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
      }
      .hms__field {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .hms__fieldset {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
        margin: 0;
        padding: 0;
        border: 0;
      }
      .hms__label {
        font-size: 0.75rem;
        font-weight: 600;
      }
      .hms__input {
        width: 100%;
        min-height: 2.25rem;
        padding: 0 var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
        color: var(--dcf-alias-text-primary, CanvasText);
        font: inherit;
      }
      .hms__input:focus-visible,
      .hms__button:focus-visible,
      .hms__toggle input:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .hms__input[aria-invalid="true"] {
        border-color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .hms__field-error,
      .hms__error {
        margin: 0;
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
        font-size: 0.75rem;
      }
      .hms__error {
        padding: var(--dcf-alias-space-2, 0.5rem) var(--dcf-alias-space-3, 0.75rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-danger-soft, color-mix(in srgb, CanvasText 8%, transparent));
      }
      .hms__button {
        min-height: 2rem;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-layer-2, Canvas);
        color: var(--dcf-alias-text-primary, CanvasText);
        font: inherit;
        font-weight: 600;
        cursor: pointer;
      }
      .hms__button--primary {
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
        color: var(--dcf-alias-brand-primary, CanvasText);
      }
      .hms__button--danger {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .hms__button[disabled] {
        cursor: not-allowed;
        opacity: 0.6;
      }
      .hms__actions {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .hms__toggle {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        font-size: 0.8125rem;
      }
      .hms__table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.8125rem;
      }
      .hms__table th,
      .hms__table td {
        padding: var(--dcf-alias-space-2, 0.5rem);
        border-bottom: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        text-align: start;
        vertical-align: top;
      }
      .hms__table--compact {
        font-size: 0.75rem;
      }
      .hms__skill-name {
        font-weight: 650;
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .hms__badge {
        padding: 0.0625rem 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: 999px;
        font-size: 0.6875rem;
        font-weight: 650;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        white-space: nowrap;
      }
      .hms__badge[data-state="changed"] {
        border-color: var(--dcf-alias-success-border, color-mix(in srgb, Highlight 45%, transparent));
        background: var(--dcf-alias-success-soft, color-mix(in srgb, Highlight 14%, transparent));
      }
      .hms__badge[data-state="read-only"],
      .hms__badge[data-state="opt-out"] {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .hms__badge[data-state="unchanged"] {
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .hms__code {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        word-break: break-word;
      }
      .hms__code--after {
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .hms__preview {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        max-height: 22rem;
        overflow: auto;
      }
      .hms__preview-header {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .hms__blockers {
        margin: 0;
        padding-left: 1.1rem;
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
        font-size: 0.75rem;
      }
      .hms__facts {
        display: grid;
        grid-template-columns: max-content 1fr;
        gap: var(--dcf-alias-space-1, 0.25rem) var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
        font-size: 0.8125rem;
      }
      .hms__facts dt {
        font-weight: 600;
      }
      .hms__facts dd {
        margin: 0;
      }
      .hms__list-inline {
        display: inline-flex;
        gap: var(--dcf-alias-space-1, 0.25rem);
        flex-wrap: wrap;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .hms__list-inline li {
        padding: 0 0.375rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: 999px;
      }
      .hms__ledger {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .hms__ledger-row {
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
      }
      .hms__ledger-name {
        font-weight: 650;
      }
      .hms__empty {
        margin: 0;
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px dashed var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.8125rem;
      }
      .hms__dedupe {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .hms__visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `,
  ],
})
export class HarnessMemorySkillsComponent {
  private readonly uid = `harness-memory-skills-${memorySkillsSequence++}`;
  readonly headingId = `${this.uid}-title`;

  /**
   * Whether the owning `memory` plugin is enabled.
   * @summary The host passes `isPluginEnabled("memory")`; `false` renders
   * nothing, so a disabled plugin leaves no surface behind.
   */
  readonly available = input(true);
  /** Discovered memory-backed skills. */
  readonly skills = input<readonly HarnessMemorySkillView[]>([]);
  /** Writable discovery links a rewrite must update. */
  readonly links = input<readonly HarnessMemoryDiscoveryLink[]>([]);
  /** Current custom-root and evolution settings. */
  readonly settings = input<HarnessMemorySkillSettings | null>(null);
  /** Reversible ledger for the selected skill. */
  readonly history = input<readonly HarnessMemoryHistoryEntry[]>([]);
  /** `true` while a skill operation is in flight. */
  readonly busy = input(false);
  /** Message from the last failed operation, rendered as an alert. */
  readonly error = input<string | null>(null);

  /** Emits a confirmed rename or merge apply body. */
  readonly applyRequest = output<HarnessMemoryApplyRequest>();
  /** Emits a skill id when the operator opens its History. */
  readonly historyRequest = output<string>();
  /** Emits a settings patch when the custom root / evolution form submits. */
  readonly settingsSave = output<HarnessMemorySkillSettingsUpdate>();
  /** Emits when the operator asks to re-run discovery. */
  readonly discoveryRefresh = output<void>();
  /** Emits a ledger entry id when the operator asks to undo it. */
  readonly undoRequest = output<string>();

  private readonly panelSignal = signal<MemoryPanel>("none");
  private readonly renameId = signal<string | null>(null);
  private readonly mergeId = signal<string | null>(null);
  private readonly mergeIds = signal<readonly string[]>([]);
  private readonly confirmationSignal =
    signal<HarnessMemoryConfirmation>(emptyMemoryConfirmation());
  readonly rootDraftSignal = signal("");
  readonly evolutionDraftSignal = signal(true);

  /** Currently open panel. */
  readonly panel = this.panelSignal.asReadonly();
  /** Raw rename-target name input. */
  readonly renameName = signal("");
  /** Raw custom-root input. */
  readonly rootDraft = this.rootDraftSignal.asReadonly();
  /** Raw global evolution toggle. */
  readonly evolutionDraft = this.evolutionDraftSignal.asReadonly();
  /** Captured confirmations. */
  readonly confirmation = this.confirmationSignal.asReadonly();

  /** The skill being renamed, or `null`. */
  readonly renameTarget = computed(
    () => this.skills().find((skill) => skill.id === this.renameId()) ?? null
  );
  /** The merge target, or `null`. */
  readonly mergeTarget = computed(
    () => this.skills().find((skill) => skill.id === this.mergeId()) ?? null
  );
  /** Skills that may be folded into the merge target. */
  readonly mergeCandidates = computed(() =>
    this.skills().filter((skill) => skill.id !== this.mergeId())
  );
  /** The selected merge sources. */
  readonly mergeSources = computed(() =>
    this.skills().filter(
      (skill) =>
        skill.id !== this.mergeId() && this.mergeIds().includes(skill.id)
    )
  );
  /** Name of the skill whose ledger is open. */
  readonly historySkillName = computed(
    () => this.skills().find((skill) => skill.id === this.renameId())?.name ?? ""
  );
  /** Whether the rename draft is still the current name. */
  readonly invalidName = computed(() => {
    const preview = this.renamePreview();
    return Boolean(preview && preview.blockedReasons.includes("invalid-name"));
  });
  /** Whether the custom root draft is syntactically invalid. */
  readonly rootInvalid = computed(
    () =>
      this.rootDraft().trim().length > 0 &&
      !isValidMemorySkillRoot(this.rootDraft())
  );
  /** Client-side rename preview, or `null`. */
  readonly renamePreview = computed<HarnessMemoryPreview | null>(() => {
    const target = this.renameTarget();
    if (!target) return null;
    return buildMemoryRenamePreview(
      target,
      this.renameName(),
      this.links(),
      this.settings()
    );
  });
  /** Client-side merge preview, or `null`. */
  readonly mergePreview = computed<HarnessMemoryPreview | null>(() => {
    const target = this.mergeTarget();
    if (!target) return null;
    return buildMemoryMergePreview(
      target,
      this.mergeSources(),
      this.links(),
      this.settings()
    );
  });
  /** Preview for the open panel. */
  readonly activePreview = computed<HarnessMemoryPreview | null>(() => {
    if (this.panelSignal() === "rename") return this.renamePreview();
    if (this.panelSignal() === "merge") return this.mergePreview();
    return null;
  });
  /** Confirmation tokens still missing before Apply is enabled. */
  readonly blockers = computed(() => {
    const preview = this.activePreview();
    return preview
      ? memoryPreviewBlockers(preview, this.confirmationSignal())
      : [];
  });
  /** Whether the active preview may be applied. */
  readonly canApply = computed(() => {
    const preview = this.activePreview();
    return preview
      ? canApplyMemoryPreview(preview, this.confirmationSignal())
      : false;
  });
  /** Human-readable blocker summary used as the disabled-button title. */
  readonly blockersTitle = computed(() => this.blockers().join(", "));

  /**
   * @description Open the rename panel for a skill.
   * @param {HarnessMemorySkillView} skill - the skill to rename.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  startRename(skill: HarnessMemorySkillView): void {
    this.resetConfirmation();
    this.renameId.set(skill.id);
    this.renameName.set(skill.name);
    this.panelSignal.set("rename");
  }

  /**
   * @description Open the merge panel for a skill.
   * @param {HarnessMemorySkillView} skill - the surviving skill.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  startMerge(skill: HarnessMemorySkillView): void {
    this.resetConfirmation();
    this.mergeId.set(skill.id);
    this.mergeIds.set([]);
    this.panelSignal.set("merge");
  }

  /**
   * @description Select or clear a merge source.
   * @param {string} id - the candidate skill id.
   * @param {boolean} checked - whether it is selected.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  toggleMergeSource(id: string, checked: boolean): void {
    const current = new Set(this.mergeIds());
    if (checked) current.add(id);
    else current.delete(id);
    this.mergeIds.set([...current]);
  }

  /**
   * @description Test whether a skill is a selected merge source.
   * @param {string} id - the candidate skill id.
   * @returns {boolean} `true` when selected.
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  isMergeSource(id: string): boolean {
    return this.mergeIds().includes(id);
  }

  /**
   * @description Open the history panel for a skill and request its ledger.
   * @param {HarnessMemorySkillView} skill - the skill whose history to show.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  startHistory(skill: HarnessMemorySkillView): void {
    this.renameId.set(skill.id);
    this.panelSignal.set("history");
    this.historyRequest.emit(skill.id);
  }

  /**
   * @description Open the custom-root and evolution settings panel.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  openSettings(): void {
    this.rootDraftSignal.set(this.settings()?.customRoot ?? "");
    this.evolutionDraftSignal.set(this.settings()?.evolutionEnabled ?? true);
    this.panelSignal.set("settings");
  }

  /**
   * @description Close the active panel and clear its draft.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  close(): void {
    this.panelSignal.set("none");
    this.renameId.set(null);
    this.mergeId.set(null);
    this.mergeIds.set([]);
    this.resetConfirmation();
  }

  /**
   * @description Update one confirmation flag.
   * @param {string} key - the confirmation flag to set (a key of {@link HarnessMemoryConfirmation}).
   * @param {boolean} checked - its new value.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  setConfirm(key: keyof HarnessMemoryConfirmation, checked: boolean): void {
    this.confirmationSignal.update((current) => ({ ...current, [key]: checked }));
  }

  /**
   * @description Validate and emit a confirmed apply body.
   * @summary No-ops while a blocker remains, so a write is never emitted that
   * the operator did not confirm.
   * @param {Event} event - the form submit event.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  apply(event: Event): void {
    this.applyForm(event);
  }

  /**
   * @description Emit a settings patch from the custom-root form.
   * @param {Event} event - the form submit event.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  saveSettings(event: Event): void {
    event.preventDefault();
    if (this.rootInvalid()) return;
    const root = this.rootDraft().trim();
    this.settingsSave.emit({
      customRoot: root.length ? root : null,
      evolutionEnabled: this.evolutionDraftSignal(),
    });
  }

  /**
   * @description Request a discovery refresh.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  refresh(): void {
    this.discoveryRefresh.emit();
  }

  /**
   * @description Request an undo of a ledger entry.
   * @param {string} id - the ledger entry id.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  undo(id: string): void {
    this.undoRequest.emit(id);
  }

  /**
   * @description Format an epoch-ms timestamp for the ledger.
   * @param {number} value - epoch milliseconds.
   * @returns {string} an ISO `YYYY-MM-DD HH:mm` string.
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  formatTime(value: number): string {
    if (!Number.isFinite(value)) return "—";
    return new Date(value).toISOString().slice(0, 16).replace("T", " ");
  }

  /**
   * @description Build a stable DOM id for a field input.
   * @param {string} key - the field key.
   * @returns {string} the input element id.
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  fieldId(key: string): string {
    return `${this.uid}-field-${key}`;
  }

  /**
   * @description Build a stable DOM id for a field hint.
   * @param {string} key - the field key.
   * @returns {string} the hint element id.
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  fieldHintId(key: string): string {
    return `${this.uid}-hint-${key}`;
  }

  private applyForm(event: Event): void {
    event.preventDefault();
    const preview = this.activePreview();
    if (!preview) return;
    const request = toMemoryApplyRequest(preview, this.confirmationSignal());
    if (!request) return;
    this.applyRequest.emit(request);
  }

  private resetConfirmation(): void {
    this.confirmationSignal.set(emptyMemoryConfirmation());
  }
}

export { HarnessMemorySkillsComponent as HarnessMemorySkills };
