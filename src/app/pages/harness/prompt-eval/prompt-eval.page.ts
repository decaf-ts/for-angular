/**
 * @module app/pages/harness/prompt-eval/prompt-eval.page
 * @description Prompt evaluation demo page for the harness prompt-eval playground.
 * @summary Hosts `HarnessPromptEvalPage` with deterministic prompt variants, models, dataset,
 * graders, comparison results and per-case detail. Every intent (variant edit, model selection,
 * add variant, run comparison, promote, save as suite) updates local page state so the playground
 * runs without a backend.
 */
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import type {
  EvalVariantInput,
  EvalVariantResult,
  PromptEvalCaseDetail,
} from '../../../../harness-ui/evals/types';
import { HarnessPromptEvalPage } from '../../../../harness-ui/evals/harness-prompt-eval.page';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';

/** Base prompt shown on the left rail. */
const BASE_PROMPT = [
  'Classify each inbound support ticket as billing, shipping or returns.',
  'Return a JSON object with the fields category and confidence.',
].join('\n');

/** Improved variant with few-shot rules for ambiguous tickets. */
const IMPROVED_PROMPT = [
  BASE_PROMPT,
  'If the ticket mentions a duplicate charge, respond with "billing".',
  'If the ticket mentions a delivery delay, respond with "shipping".',
].join('\n');

/** Concise variant added on demand from the left rail. */
const CONCISE_PROMPT = 'Classify the ticket as billing, shipping or returns. Return JSON.';

/** Model ids offered by the model selector. */
const MODEL_IDS = ['gpt-5-mini', 'claude-haiku-4.5'];

/** Initial prompt variants of the playground. */
const INITIAL_VARIANTS: EvalVariantInput[] = [
  { id: 'A', label: 'A · baseline', prompt: BASE_PROMPT },
  { id: 'B', label: 'B · few-shot + rules', prompt: IMPROVED_PROMPT },
];

/** Variant and per-model comparison results for the frozen dataset. */
const INITIAL_RESULTS: EvalVariantResult[] = [
  { variantId: 'A', modelId: 'gpt-5-mini', pass: 0.6, score: 0.62, deltaVsBaseline: 0, regressions: [] },
  {
    variantId: 'B',
    modelId: 'gpt-5-mini',
    pass: 0.85,
    score: 0.88,
    deltaVsBaseline: 0.25,
    regressions: [{ caseId: 'tickets-case-2', delta: -0.1, reason: 'missed duplicate-charge intent' }],
  },
  { variantId: 'B', modelId: 'claude-haiku-4.5', pass: 0.78, score: 0.8, deltaVsBaseline: 0.18, regressions: [] },
];

/** Result added together with the concise variant. */
const CONCISE_RESULT: EvalVariantResult = {
  variantId: 'C',
  modelId: 'claude-haiku-4.5',
  pass: 0.78,
  score: 0.8,
  deltaVsBaseline: 0.18,
  regressions: [],
};

/** Per-case detail showing a fixed case and one regression. */
const CASE_DETAIL: PromptEvalCaseDetail = {
  caseId: 'tickets-case-2',
  input: 'I was charged twice for the same order and the app shows two receipts.',
  expected: '{"category":"billing","confidence":0.96}',
  baselineOutput: '{"category":"returns","confidence":0.61}',
  variantOutput: '{"category":"billing","confidence":0.96}',
  fixed: true,
  diffRemoved: 'classify by the last line of the ticket',
  diffAdded: 'state the duplicate-charge rule',
  regressions: [{ caseId: 'tickets-case-7', delta: -0.1, reason: 'missed delivery-delay intent' }],
};

/** Prompt evaluation demo page. */
@Component({
  selector: 'app-prompt-eval-page',
  templateUrl: './prompt-eval.page.html',
  styleUrl: './prompt-eval.page.scss',
  imports: [
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    HarnessPromptEvalPage,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PromptEvalPage {
  private readonly translate = inject(TranslateService);

  /** Prompt title under evaluation. */
  protected readonly title = 'ticket-classify';
  /** Base prompt text. */
  protected readonly basePrompt = BASE_PROMPT;
  /** Editable prompt variants. */
  protected readonly variants = signal<EvalVariantInput[]>(INITIAL_VARIANTS);
  /** Models the comparison can run against. */
  protected readonly modelIds = MODEL_IDS;
  /** Models selected for the next comparison run. */
  protected readonly selectedModels = signal<string[]>(['gpt-5-mini']);
  /** Frozen dataset label. */
  protected readonly datasetLabel = 'tickets-eval · rev-3';
  /** Grader summary label. */
  protected readonly gradersLabel = 'exact · schema';
  /** Entry point the playground was opened from. */
  protected readonly entryLabel = 'Opened from the workflow';
  /** Variant and model comparison results. */
  protected readonly results = signal<EvalVariantResult[]>(INITIAL_RESULTS);
  /** Fixed/regressed case detail panel. */
  protected readonly caseDetail = signal<PromptEvalCaseDetail | null>(CASE_DETAIL);
  /** Whether a comparison run is in progress. */
  protected readonly running = signal(false);
  /** Comparison error message, if any. */
  protected readonly error = signal<string | null>(null);
  /** Last promote/save action confirmation. */
  protected readonly status = signal<string | null>(null);

  /**
   * Keep the edited draft in sync with the page variant list.
   * @param {{ id: string; prompt: string }} event - Variant id and updated prompt text.
   * @returns {void}
   */
  handleVariantChange(event: { id: string; prompt: string }): void {
    this.variants.update((variants) =>
      variants.map((variant) => (variant.id === event.id ? { ...variant, prompt: event.prompt } : variant))
    );
  }

  /**
   * Store the model chips selected on the playground.
   * @param {string[]} models - Selected model ids.
   * @returns {void}
   */
  handleSelectedModelsChange(models: string[]): void {
    this.selectedModels.set(models);
  }

  /**
   * Add the concise prompt variant and its result once.
   * @returns {void}
   */
  handleAddVariant(): void {
    if (this.variants().some((variant) => variant.id === 'C')) return;
    this.variants.update((variants) => [
      ...variants,
      { id: 'C', label: 'C · concise prompt', prompt: CONCISE_PROMPT },
    ]);
    this.results.update((results) => [...results, CONCISE_RESULT]);
  }

  /**
   * Run a deterministic comparison pass, keeping the running state visible until the next task.
   * @returns {void}
   */
  handleRunComparison(): void {
    if (this.running()) return;
    this.error.set(null);
    this.running.set(true);
    setTimeout(() => {
      this.results.set([...INITIAL_RESULTS].map((result) => ({ ...result })));
      this.running.set(false);
    }, 0);
  }

  /**
   * Acknowledge a promote intent from the case panel.
   * @param {string} variantId - Variant id requested for promotion.
   * @returns {void}
   */
  handlePromote(variantId: string): void {
    this.status.set(this.translate.instant('harnessDemo.promptEval.promoted', { variant: variantId }));
  }

  /**
   * Acknowledge the save-as-suite intent.
   * @returns {void}
   */
  handleSaveAsSuite(): void {
    this.status.set(this.translate.instant('harnessDemo.promptEval.saved'));
  }
}
