import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import type { EvalVariantInput, EvalVariantResult, PromptEvalCaseDetail } from './types';

function pct(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return '—';
  return `${Math.round(value * 100)}%`;
}

/**
 * @description Prompt-evaluation playground (`ngx-decaf-harness-prompt-eval-page`).
 * @summary Promptmetheus-style surface opened from a chat prompt or a workflow
 * LLM node: a left rail with the base prompt, editable variants, the model set,
 * dataset and graders, and a right pane comparing variants × models on a frozen
 * dataset (pass, score, cost, latency, verdict), a "case fixed" panel and a
 * "where the variant regressed" panel, with promote/save actions. Purely
 * presentational; the host runs the comparison and reacts to the intents.
 * @class HarnessPromptEvalPage
 * @category HarnessEvals
 */
@Component({
  selector: 'ngx-decaf-harness-prompt-eval-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  template: `
    <section class="pe" data-testid="prompt-eval-page">
      <header class="pe-top">
        <span class="pe-crumb"
          >{{ 'harness.evals.title' | translate }} / {{ 'harness.evals.promptTitle' | translate }} /</span
        >
        <h1 class="pe-top__title">{{ title() }}</h1>
        <span class="pe-pill is-brand">{{ 'harness.evals.playground' | translate }}</span>
        <span class="pe-top__spacer"></span>
        <button type="button" class="pe-btn" data-testid="prompt-eval-save" (click)="saveAsSuite.emit()">
          {{ 'harness.evals.saveAsSuite' | translate }}
        </button>
        <button
          type="button"
          class="pe-btn pe-btn--primary"
          data-testid="prompt-eval-run"
          [disabled]="running()"
          (click)="runComparison.emit()"
        >
          {{ running() ? ('harness.evals.running' | translate) : ('harness.evals.runComparison' | translate) }}
        </button>
      </header>

      <div class="pe-grid">
        <aside class="pe-left" data-testid="prompt-eval-rail">
          <div class="pe-left__body">
            @if (entryLabel()) {
              <p class="pe-entry" data-testid="prompt-eval-entry">⤶ {{ entryLabel() }}</p>
            }

            <div class="pe-field">
              <p class="pe-label">{{ 'harness.evals.basePrompt' | translate }}</p>
              <pre class="pe-prompt">{{ basePrompt() }}</pre>
            </div>

            <div class="pe-field">
              <p class="pe-label">{{ 'harness.evals.variants' | translate }}</p>
              @for (variant of variants(); track variant.id) {
                <div
                  class="pe-var"
                  [class.is-b]="variant.id !== variants()[0]?.id"
                  [attr.data-testid]="'prompt-variant-' + variant.id"
                >
                  <div class="pe-var__row">
                    <span class="pe-var__badge">{{ variant.label }}</span>
                    @if (variant.label !== variant.id && !variant.label.includes(variant.id)) {
                      <span class="pe-var__name">{{ variant.id }}</span>
                    }
                  </div>
                  <textarea
                    class="pe-var__input"
                    [attr.aria-label]="('harness.evals.variant' | translate) + ' ' + variant.label"
                    [attr.data-testid]="'prompt-variant-input-' + variant.id"
                    [value]="variant.prompt"
                    (input)="onVariantInput(variant.id, $event)"
                  ></textarea>
                </div>
              }
              <button
                type="button"
                class="pe-btn pe-btn--ghost"
                data-testid="prompt-eval-add-variant"
                (click)="addVariant.emit()"
              >
                ＋ {{ 'harness.evals.addVariant' | translate }}
              </button>
            </div>

            <div class="pe-field">
              <p class="pe-label">{{ 'harness.evals.models' | translate }}</p>
              <div class="pe-chips">
                @for (id of modelIds(); track id) {
                  <button
                    type="button"
                    class="pe-chip"
                    [class.is-active]="selectedModels().includes(id)"
                    [attr.data-testid]="'prompt-model-' + id"
                    [attr.aria-pressed]="selectedModels().includes(id)"
                    (click)="toggleModel(id)"
                  >
                    {{ id }}
                  </button>
                }
              </div>
            </div>

            <div class="pe-field">
              <p class="pe-label">{{ 'harness.evals.dataset' | translate }}</p>
              <p class="pe-value">{{ datasetLabel() }}</p>
            </div>

            <div class="pe-field">
              <p class="pe-label">{{ 'harness.evals.graders' | translate }}</p>
              <p class="pe-value">{{ gradersLabel() }}</p>
            </div>
          </div>
        </aside>

        <div
          class="pe-right"
          role="region"
          tabindex="0"
          [attr.aria-label]="'harness.evals.promptWorkspace' | translate"
        >
          <div class="pe-body">
            @if (error()) {
              <p class="pe-error" role="alert">{{ error() }}</p>
            }

            <div class="pe-tiles" data-testid="prompt-eval-tiles">
              <article class="pe-tile" data-testid="prompt-eval-leading">
                <p class="pe-tile__k">{{ 'harness.evals.leadingVariant' | translate }}</p>
                <p class="pe-tile__v is-pass">{{ pct(leader()?.pass) }}</p>
                <p class="pe-tile__s">{{ leader()?.variantId || '—' }} · {{ leader()?.modelId || '—' }}</p>
              </article>
              <article class="pe-tile" data-testid="prompt-eval-baseline">
                <p class="pe-tile__k">{{ 'harness.evals.baseline' | translate }}</p>
                <p class="pe-tile__v">{{ pct(baseline()?.pass) }}</p>
                <p class="pe-tile__s">{{ baseline()?.variantId || '—' }}</p>
              </article>
              <article class="pe-tile" data-testid="prompt-eval-delta">
                <p class="pe-tile__k">{{ 'harness.evals.costDelta' | translate }}</p>
                <p class="pe-tile__v">{{ deltaLabel() }}</p>
                <p class="pe-tile__s">{{ 'harness.evals.vsBaseline' | translate }}</p>
              </article>
            </div>

            <section class="pe-card" data-testid="prompt-eval-comparison">
              <header class="pe-card__head">
                <h3 class="pe-card__title">{{ 'harness.evals.aVsB' | translate }}</h3>
                <span class="pe-muted">{{ 'harness.evals.sideBySide' | translate }}</span>
              </header>
              <table class="pe-table">
                <thead>
                  <tr>
                    <th scope="col">{{ 'harness.evals.variant' | translate }}</th>
                    <th scope="col">{{ 'harness.evals.model' | translate }}</th>
                    <th scope="col">{{ 'harness.evals.passRate' | translate }}</th>
                    <th scope="col">{{ 'harness.evals.score' | translate }}</th>
                    <th scope="col">{{ 'harness.evals.delta' | translate }}</th>
                    <th scope="col">{{ 'harness.evals.verdict' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  @for (result of results(); track result.variantId + (result.modelId || '')) {
                    <tr
                      [class.is-best]="isLeader(result)"
                      [attr.data-testid]="'prompt-result-' + result.variantId + '-' + (result.modelId || 'default')"
                    >
                      <td class="pe-strong">{{ labelOf(result.variantId) }}</td>
                      <td class="pe-mono">{{ result.modelId || '—' }}</td>
                      <td>
                        <span
                          class="pe-pill"
                          [class.is-pass]="result.pass >= 0.9"
                          [class.is-warn]="result.pass < 0.9 && result.pass >= 0.75"
                          [class.is-fail]="result.pass < 0.75"
                          >{{ pct(result.pass) }}</span
                        >
                      </td>
                      <td class="pe-num">{{ result.score.toFixed(2) }}</td>
                      <td
                        class="pe-num"
                        [class.is-pass]="result.deltaVsBaseline > 0"
                        [class.is-fail]="result.deltaVsBaseline < 0"
                      >
                        {{
                          result.deltaVsBaseline === 0
                            ? 'control'
                            : (result.deltaVsBaseline > 0 ? '+' : '') + pct(result.deltaVsBaseline)
                        }}
                      </td>
                      <td>
                        @if (isLeader(result)) {
                          <span class="pe-pill is-pass">{{ 'harness.evals.adopt' | translate }}</span>
                        } @else if (result.deltaVsBaseline === 0) {
                          <span class="pe-pill">{{ 'harness.evals.control' | translate }}</span>
                        } @else {
                          <span class="pe-pill">{{ 'harness.evals.candidate' | translate }}</span>
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="pe-empty">{{ 'harness.evals.runHint' | translate }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </section>

            @if (caseDetail(); as detail) {
              <div class="pe-grid2">
                <section class="pe-card" data-testid="prompt-eval-case">
                  <header class="pe-card__head">
                    <h3 class="pe-card__title">{{ 'harness.evals.case' | translate }} · {{ detail.caseId }}</h3>
                    <span class="pe-pill" [class.is-pass]="detail.fixed" [class.is-fail]="!detail.fixed">{{
                      detail.fixed ? ('harness.evals.fixed' | translate) : ('harness.evals.stillFailing' | translate)
                    }}</span>
                  </header>
                  <div class="pe-card__body pe-stack">
                    @if (detail.diffRemoved || detail.diffAdded) {
                      <pre class="pe-diff"><span class="pe-del">- {{ detail.diffRemoved }}</span>
<span class="pe-add">+ {{ detail.diffAdded }}</span></pre>
                    }
                    <div class="pe-outputs">
                      <div>
                        <p class="pe-label">{{ 'harness.evals.aOutput' | translate }}</p>
                        <pre class="pe-out is-fail">{{ detail.baselineOutput || '—' }}</pre>
                      </div>
                      <div>
                        <p class="pe-label">{{ 'harness.evals.bOutput' | translate }}</p>
                        <pre class="pe-out" [class.is-fail]="!detail.fixed" [class.is-pass]="detail.fixed">{{
                          detail.variantOutput || '—'
                        }}</pre>
                      </div>
                    </div>
                    <p class="pe-muted">
                      {{ 'harness.evals.groundTruth' | translate }}: <code>{{ detail.expected || '—' }}</code>
                    </p>
                  </div>
                </section>

                <section class="pe-card" data-testid="prompt-eval-regressions">
                  <header class="pe-card__head">
                    <h3 class="pe-card__title">{{ 'harness.evals.whereRegressed' | translate }}</h3>
                    <span class="pe-pill is-fail">{{ detail.regressions.length }}</span>
                  </header>
                  <div class="pe-card__body">
                    @for (regression of detail.regressions; track regression.caseId) {
                      <div class="pe-reg">
                        <b>{{ regression.caseId }}</b>
                        <span class="pe-reg__d">{{ regression.delta.toFixed(2) }}</span>
                        <span class="pe-reg__r">{{ regression.reason }}</span>
                      </div>
                    } @empty {
                      <p class="pe-empty">{{ 'harness.evals.noRegressions' | translate }}</p>
                    }
                    <div class="pe-actions">
                      <button
                        type="button"
                        class="pe-btn"
                        data-testid="prompt-eval-promote"
                        (click)="promote.emit(leader()?.variantId || '')"
                      >
                        {{ 'harness.evals.promoteTarget' | translate }}
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        min-height: 0;
        color: var(--dcf-alias-text-primary);
        background: var(--dcf-alias-bg-base, var(--dcf-alias-surface-canvas));
      }
      .pe {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 0;
      }
      .pe-top {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 18px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
        background: var(--dcf-alias-surface-elevated);
        flex-wrap: wrap;
      }
      .pe-top__title {
        margin: 0;
        font-size: 17px;
        font-weight: 700;
      }
      .pe-top__spacer {
        flex: 1;
      }
      .pe-crumb {
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
      }
      .pe-grid {
        display: flex;
        flex: 1;
        min-height: 0;
      }
      .pe-left {
        width: 360px;
        flex: none;
        border-right: 1px solid var(--dcf-alias-border-default);
        background: var(--dcf-alias-surface-elevated);
        overflow: auto;
      }
      .pe-left__body {
        display: flex;
        flex-direction: column;
        gap: 14px;
        padding: 14px 16px;
      }
      .pe-right {
        flex: 1;
        min-width: 0;
        overflow: auto;
      }
      .pe-right:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: -2px;
      }
      .pe-body {
        display: flex;
        flex-direction: column;
        gap: 14px;
        padding: 16px 18px 28px;
        max-width: 1120px;
        margin: 0 auto;
      }
      .pe-entry {
        margin: 0;
        padding: 7px 10px;
        border: 1px dashed var(--dcf-alias-border-default);
        border-radius: 8px;
        background: var(--dcf-alias-surface-layer-1, transparent);
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
      }
      .pe-field {
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .pe-label {
        margin: 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.05em;
        text-transform: uppercase;
      }
      .pe-prompt {
        margin: 0;
        padding: 10px 11px;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 9px;
        background: var(--dcf-alias-surface-layer-1, transparent);
        white-space: pre-wrap;
        word-break: break-word;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 11px;
        line-height: 1.6;
      }
      .pe-var {
        border: 1px solid var(--dcf-alias-border-default);
        border-left: 3px solid var(--dcf-alias-brand-primary);
        border-radius: 9px;
        padding: 9px 10px;
        background: var(--dcf-alias-surface-elevated);
        margin-bottom: 8px;
      }
      .pe-var.is-b {
        border-left-color: #7c5cff;
      }
      .pe-var__row {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .pe-var__badge {
        display: inline-grid;
        place-items: center;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--dcf-alias-surface-layer-2);
        font-size: 9px;
        font-weight: 700;
      }
      .pe-var__name {
        font-size: 11.5px;
        font-weight: 650;
      }
      .pe-var__input {
        width: 100%;
        margin-top: 6px;
        min-height: 64px;
        resize: vertical;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 7px;
        padding: 7px 8px;
        background: var(--dcf-alias-surface-layer-1, transparent);
        color: inherit;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 10.5px;
        line-height: 1.5;
      }
      .pe-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .pe-chip {
        height: 24px;
        padding: 0 9px;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 999px;
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: 11px;
        cursor: pointer;
      }
      .pe-chip.is-active {
        border-color: transparent;
        background: var(--dcf-alias-brand-primary);
        color: var(--dcf-alias-text-inverse, #fff);
      }
      .pe-value {
        margin: 0;
        font-size: 12px;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      .pe-tiles {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));
        gap: 12px;
      }
      .pe-tile,
      .pe-card {
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: var(--dcf-alias-radius-lg, 12px);
        background: var(--dcf-alias-surface-elevated);
      }
      .pe-tile {
        padding: 12px 14px;
      }
      .pe-tile__k {
        margin: 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .pe-tile__v {
        margin: 4px 0 0;
        font-size: 20px;
        font-weight: 750;
      }
      .pe-tile__s {
        margin: 2px 0 0;
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
      }
      .pe-card__head {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 11px 14px;
        border-bottom: 1px solid var(--dcf-alias-border-default);
      }
      .pe-card__title {
        margin: 0;
        font-size: 12.5px;
        font-weight: 700;
      }
      .pe-card__body {
        padding: 14px;
      }
      .pe-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
      }
      .pe-table th,
      .pe-table td {
        padding: 9px 12px;
        text-align: left;
        border-bottom: 1px solid var(--dcf-alias-border-default);
      }
      .pe-table th {
        color: var(--dcf-alias-text-secondary);
        font-size: 10px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .pe-table tr.is-best td {
        background: var(--dcf-alias-state-success-soft, #dafbe1);
      }
      .pe-strong {
        font-weight: 650;
      }
      .pe-mono {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      .pe-num {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .pe-grid2 {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
        gap: 14px;
      }
      .pe-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .pe-diff,
      .pe-out {
        margin: 0;
        padding: 9px 10px;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 8px;
        white-space: pre-wrap;
        word-break: break-word;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 10.5px;
        line-height: 1.55;
      }
      .pe-diff .pe-add {
        background: var(--dcf-alias-state-success-soft, #dafbe1);
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .pe-diff .pe-del {
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-danger, #b91c1c) 14%,
          var(--dcf-alias-surface-canvas, #ffffff)
        );
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .pe-out.is-fail {
        border-color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .pe-out.is-pass {
        border-color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .pe-outputs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .pe-reg {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 0;
        border-bottom: 1px dashed var(--dcf-alias-border-default);
        font-size: 11px;
      }
      .pe-reg__d {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      .pe-reg__r {
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
      }
      .pe-actions {
        display: flex;
        gap: 8px;
        margin-top: 10px;
        flex-wrap: wrap;
      }
      .pe-pill {
        display: inline-flex;
        align-items: center;
        height: 18px;
        padding: 0 8px;
        border-radius: 6px;
        background: var(--dcf-alias-surface-layer-2);
        color: var(--dcf-alias-text-secondary);
        font-size: 10.5px;
        font-weight: 650;
      }
      .pe-pill.is-brand {
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
        color: var(--dcf-alias-brand-primary);
      }
      .pe-btn {
        height: 28px;
        padding: 0 11px;
        border: 1px solid var(--dcf-alias-border-default);
        border-radius: 7px;
        background: var(--dcf-alias-surface-elevated);
        color: inherit;
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
      .pe-btn--primary {
        border-color: transparent;
        background: var(--dcf-alias-brand-primary);
        color: var(--dcf-alias-text-inverse, #fff);
        font-weight: 650;
      }
      .pe-btn--ghost {
        align-self: flex-start;
        background: transparent;
      }
      .pe-btn:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .pe-muted {
        color: var(--dcf-alias-text-secondary);
        font-size: 11px;
      }
      .pe-empty {
        padding: 14px;
        color: var(--dcf-alias-text-secondary);
        font-size: 12px;
        text-align: center;
      }
      .pe-error {
        margin: 0;
        padding: 10px 12px;
        border: 1px solid var(--dcf-alias-state-danger-strong, #b91c1c);
        border-radius: 8px;
        background: color-mix(
          in srgb,
          var(--dcf-alias-state-danger, #b91c1c) 14%,
          var(--dcf-alias-surface-canvas, #ffffff)
        );
        font-size: 12px;
      }
      .is-pass {
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .is-fail {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .is-warn {
        color: var(--dcf-alias-state-warning-strong, #92400e);
      }
      @media (max-width: 900px) {
        .pe-grid {
          flex-direction: column;
        }
        .pe-left {
          width: auto;
          max-height: 45%;
          border-right: 0;
          border-bottom: 1px solid var(--dcf-alias-border-default);
        }
        .pe-outputs {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class HarnessPromptEvalPage {
  readonly title = input('ticket-classify');
  readonly basePrompt = input('');
  readonly variants = input<readonly EvalVariantInput[]>([]);
  readonly modelIds = input<readonly string[]>([]);
  readonly selectedModels = model<string[]>([]);
  readonly datasetLabel = input('—');
  readonly gradersLabel = input('—');
  readonly entryLabel = input<string | null>(null);
  readonly results = input<readonly EvalVariantResult[]>([]);
  readonly caseDetail = input<PromptEvalCaseDetail | null>(null);
  readonly running = input(false);
  readonly error = input<string | null>(null);

  readonly runComparison = output<void>();
  readonly addVariant = output<void>();
  readonly promote = output<string>();
  readonly saveAsSuite = output<void>();
  readonly variantChange = output<{ id: string; prompt: string }>();

  protected readonly leader = computed(() => {
    const results = this.results();
    if (!results.length) return undefined;
    return [...results].sort((left, right) => right.pass - left.pass)[0];
  });

  protected readonly baseline = computed(() => this.results()[0]);

  protected readonly deltaLabel = computed(() => {
    const leader = this.leader();
    const baseline = this.baseline();
    if (!leader || !baseline || leader === baseline) return '—';
    const delta = leader.pass - baseline.pass;
    return `${delta > 0 ? '+' : ''}${Math.round(delta * 100)}%`;
  });

  protected pct(value: number | undefined): string {
    return pct(value);
  }

  protected labelOf(variantId: string): string {
    return this.variants().find((variant) => variant.id === variantId)?.label ?? variantId;
  }

  protected isLeader(result: EvalVariantResult): boolean {
    return this.leader() === result;
  }

  protected toggleModel(id: string): void {
    const current = this.selectedModels();
    this.selectedModels.set(current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]);
  }

  protected onVariantInput(id: string, event: Event): void {
    const prompt = (event.target as HTMLTextAreaElement | null)?.value ?? '';
    this.variantChange.emit({ id, prompt });
  }
}
