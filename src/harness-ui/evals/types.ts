/**
 * @description UI-facing projections of the harness eval plane.
 * @summary These types mirror the shapes returned by the harness `/evals`
 * REST surface so the harness-ui eval components stay self-contained and do
 * not import the server package. They cover suites, frozen cases, runs,
 * per-case results, and the prompt-evaluation variant matrix.
 * @memberOf module:for-angular/harness-ui/evals
 */

/**
 * @description Kind of target an eval suite measures.
 * @summary `agent` scores a saved agent profile, `workflow_node` scores one LLM
 * block of a workflow document, and `prompt` scores a standalone prompt owned
 * by the suite itself.
 * @typedef {('agent'|'workflow_node'|'prompt')} EvalTargetKind
 * @memberOf module:for-angular/harness-ui/evals
 */
export type EvalTargetKind = "agent" | "workflow_node" | "prompt";

/**
 * @description Gate policy applied when a run regresses against its baseline.
 * @summary `block` fails the gated publish, `warn` records the regression and
 * continues, and `off` disables gating for exploratory runs.
 * @typedef {('block'|'warn'|'off')} EvalGatePolicy
 * @memberOf module:for-angular/harness-ui/evals
 */
export type EvalGatePolicy = "block" | "warn" | "off";

/**
 * @description Lifecycle state of one eval run.
 * @typedef {('queued'|'running'|'passed'|'failed'|'error')} EvalRunStatus
 * @memberOf module:for-angular/harness-ui/evals
 */
export type EvalRunStatus =
  | "queued"
  | "running"
  | "passed"
  | "failed"
  | "error";

/**
 * @description Built-in grader kinds a suite may reference.
 * @summary `exact` compares trimmed strings, `contains` checks substring
 * inclusion, `regex` applies a pattern, `schema` validates a JSON object's
 * required keys, `llm-judge` is resolved against a plugin-contributed grader,
 * and `custom` defers scoring to a registered implementation.
 * @typedef {('exact'|'contains'|'regex'|'schema'|'llm-judge'|'custom')} EvalGraderKind
 * @memberOf module:for-angular/harness-ui/evals
 */
export type EvalGraderKind =
  | "exact"
  | "contains"
  | "regex"
  | "schema"
  | "llm-judge"
  | "custom";

/**
 * @description One grader configured on a suite.
 * @summary `weight` scales the grader's contribution to the weighted score;
 * `config` carries kind-specific options such as a `schema` grader's
 * `requiredKeys` or a `regex` grader's `pattern`.
 * @interface EvalGraderSpec
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalGraderSpec {
  id: string;
  kind: EvalGraderKind;
  weight?: number;
  config?: Record<string, unknown>;
}

/**
 * @description Per-grader score recorded for one case in a run.
 * @interface EvalGraderScore
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalGraderScore {
  graderId: string;
  kind: EvalGraderKind;
  weight: number;
  score: number;
  passed: boolean;
  reason?: string;
}

/**
 * @description UI projection of a persisted eval suite.
 * @summary Combines the scored target (agent, workflow block, or prompt) with
 * the frozen dataset identity, its ordered graders, the regression threshold,
 * the gate policy, and the optional cron schedule.
 * @interface EvalSuiteView
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalSuiteView {
  id: string;
  projectId?: string;
  title: string;
  description?: string;
  targetKind: EvalTargetKind;
  targetId?: string;
  prompt?: string;
  datasetId: string;
  datasetRevision: string;
  graders: EvalGraderSpec[];
  baselineRunId?: string;
  regressionThreshold: number;
  gatePolicy: EvalGatePolicy;
  schedule?: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * @description UI projection of one frozen dataset case bound to a suite.
 * @summary Carries the case input, the optional expected/recorded output, and
 * the ordering used to lay cases out in a run.
 * @interface EvalCaseView
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalCaseView {
  id: string;
  suiteId: string;
  datasetRevision: string;
  order: number;
  input: string;
  expected?: string;
  output?: string;
  tags?: string[];
  createdAt: number;
}

/**
 * @description UI projection of one eval run.
 * @summary Reports the run's gate outcome, pass rate, weighted score, cost
 * inputs, and case counts, plus the delta against an optional baseline run.
 * @interface EvalRunView
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalRunView {
  id: string;
  suiteId: string;
  datasetRevision: string;
  status: EvalRunStatus;
  model?: string;
  provider?: string;
  passRate: number;
  weightedScore: number;
  gate?: "pass" | "fail" | "warn" | "off";
  baselineRunId?: string;
  deltaVsBaseline?: number;
  totalCases: number;
  passedCases: number;
  failedCases: number;
  error?: string;
  startedAt: number;
  finishedAt?: number;
}

/**
 * @description UI projection of one per-case result in a run.
 * @summary Records the produced output, the pass/score verdict, the individual
 * grader scores, and the case's duration.
 * @interface EvalCaseResultView
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalCaseResultView {
  id: string;
  runId: string;
  suiteId: string;
  caseId: string;
  input: string;
  expected?: string;
  output?: string;
  passed: boolean;
  score: number;
  graderScores: EvalGraderScore[];
  reason?: string;
  durationMs: number;
}

/**
 * @description One prompt variant submitted for comparison.
 * @summary A label and prompt body, optionally restricted to a subset of the
 * available model ids.
 * @interface EvalVariantInput
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalVariantInput {
  id: string;
  label: string;
  prompt: string;
  modelIds?: string[];
}

/**
 * @description One case where a prompt variant regressed against the baseline.
 * @summary Identifies the case, the score delta, and the reason recorded by the
 * failing grader.
 * @interface EvalVariantRegression
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalVariantRegression {
  caseId: string;
  delta: number;
  reason: string;
}

/**
 * @description Aggregated result for one prompt variant (optionally per model).
 * @summary Reports the pass count, weighted score, delta against the baseline
 * variant, and the cases that regressed.
 * @interface EvalVariantResult
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalVariantResult {
  variantId: string;
  modelId?: string;
  pass: number;
  score: number;
  deltaVsBaseline: number;
  regressions: EvalVariantRegression[];
}

/**
 * @description Request to run a suite.
 * @summary Selects the model/provider and optionally supplies inline cases or a
 * baseline run; when cases are omitted the persisted suite cases are used.
 * @interface EvalRunRequest
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalRunRequest {
  model?: string;
  provider?: string;
  cases?: { input: string; expected?: string; output?: string }[];
  baselineRunId?: string;
}

/**
 * @description Request to compare prompt variants across models.
 * @summary Binds an optional suite and inline cases to the ordered variants and
 * the model ids each variant should run against.
 * @interface EvalPromptCompareRequest
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalPromptCompareRequest {
  suiteId?: string;
  cases?: { input: string; expected?: string; output?: string }[];
  variants: EvalVariantInput[];
  modelIds?: string[];
}

/**
 * @description One row of the model / prompt comparison table.
 * @summary `pass` and `score` are fractions; `delta` is the pass-rate delta
 * versus the baseline variant; `best` marks the recommended row.
 * @interface EvalComparisonRow
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface EvalComparisonRow {
  id: string;
  label: string;
  model?: string;
  runner?: string;
  pass: number;
  score: number;
  costUsd?: number;
  p50Ms?: number;
  delta?: number;
  best?: boolean;
}

/**
 * @description Case-level detail for the prompt-evaluation playground.
 * @summary Captures the case that changed between the baseline and a variant:
 * the frozen input, ground truth, each variant's output, whether the variant
 * fixed it, the prompt diff lines, and any cases where the variant regressed.
 * @interface PromptEvalCaseDetail
 * @memberOf module:for-angular/harness-ui/evals
 */
export interface PromptEvalCaseDetail {
  caseId: string;
  input?: string;
  expected?: string;
  baselineOutput?: string;
  variantOutput?: string;
  fixed?: boolean;
  diffRemoved?: string;
  diffAdded?: string;
  regressions: { caseId: string; delta: number; reason: string }[];
}
