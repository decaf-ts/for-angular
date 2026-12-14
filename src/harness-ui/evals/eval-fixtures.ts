import type { HarnessDecision } from "../chat/harness-decisions.component";
import type { HarnessCostRow } from "../ai/types";
import type {
  EvalCaseResultView,
  EvalComparisonRow,
  EvalRunView,
  EvalSuiteView,
  EvalVariantResult,
} from "./types";

const NOW = 1_700_000_000_000;

/**
 * @description Build a representative {@link EvalSuiteView} for UI tests.
 * @summary Starts from a deterministic agent suite and overrides the required
 * `id`/`title` plus any caller-supplied fields.
 * @param {Object} overrides - `id`/`title` identity plus any suite field overrides.
 * @return {EvalSuiteView} the fixture suite.
 * @function evalSuite
 * @memberOf module:for-angular/harness-ui/evals
 */
export function evalSuite(
  overrides: Partial<EvalSuiteView> & { id: string; title: string },
): EvalSuiteView {
  return {
    targetKind: "agent",
    targetId: "support-agent",
    datasetId: "support-golden",
    datasetRevision: "rev-3",
    graders: [
      { id: "g-exact", kind: "exact", weight: 1 },
      { id: "g-schema", kind: "schema", weight: 0.5 },
    ],
    regressionThreshold: 0.05,
    gatePolicy: "block",
    schedule: "0 6 * * *",
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  } as EvalSuiteView;
}

/**
 * @description Build a representative {@link EvalRunView} for UI tests.
 * @summary Starts from a passed run and overrides the required `id`/`suiteId`
 * plus any caller-supplied fields.
 * @param {Object} overrides - `id`/`suiteId` identity plus any run field overrides.
 * @return {EvalRunView} the fixture run.
 * @function evalRun
 * @memberOf module:for-angular/harness-ui/evals
 */
export function evalRun(
  overrides: Partial<EvalRunView> & { id: string; suiteId: string },
): EvalRunView {
  return {
    datasetRevision: "rev-3",
    status: "passed",
    model: "gpt-5-mini",
    provider: "openai",
    passRate: 0.75,
    weightedScore: 0.82,
    gate: "pass",
    totalCases: 4,
    passedCases: 3,
    failedCases: 1,
    startedAt: NOW,
    finishedAt: NOW + 1000,
    ...overrides,
  } as EvalRunView;
}

/**
 * @description Build a representative {@link EvalCaseResultView} for UI tests.
 * @summary Seeds a single exact-match grader score from the supplied pass flag
 * and applies the caller's overrides.
 * @param {Object} overrides - case identity, `passed`/`score` verdict, and any field overrides.
 * @return {EvalCaseResultView} the fixture case result.
 * @function evalCaseResult
 * @memberOf module:for-angular/harness-ui/evals
 */
export function evalCaseResult(
  overrides: Partial<EvalCaseResultView> & {
    id: string;
    runId: string;
    suiteId: string;
    caseId: string;
    input: string;
    passed: boolean;
    score: number;
  },
): EvalCaseResultView {
  return {
    graderScores: [
      {
        graderId: "g-exact",
        kind: "exact",
        weight: 1,
        score: overrides.passed ? 1 : 0,
        passed: overrides.passed,
        reason: overrides.passed ? "exact match" : "expected a classification",
      },
    ],
    durationMs: 42,
    ...overrides,
  } as EvalCaseResultView;
}

/**
 * @description Build one model/prompt comparison row for UI tests.
 * @summary Starts from a non-best runner row and overrides the required
 * `id`/`label` plus any caller-supplied fields.
 * @param {Object} overrides - `id`/`label` identity plus any row field overrides.
 * @return {EvalComparisonRow} the fixture comparison row.
 * @function comparisonRow
 * @memberOf module:for-angular/harness-ui/evals
 */
export function comparisonRow(
  overrides: Partial<EvalComparisonRow> & { id: string; label: string },
): EvalComparisonRow {
  return {
    runner: "openai",
    pass: 0.75,
    score: 0.82,
    costUsd: 0.12,
    p50Ms: 1800,
    delta: 0.05,
    best: false,
    ...overrides,
  };
}

/**
 * @description Build a representative {@link EvalVariantResult} for UI tests.
 * @summary Starts from a non-regressing variant and overrides the required
 * `variantId` plus any caller-supplied fields.
 * @param {Object} overrides - `variantId` identity plus any variant field overrides.
 * @return {EvalVariantResult} the fixture variant result.
 * @function variantResult
 * @memberOf module:for-angular/harness-ui/evals
 */
export function variantResult(
  overrides: Partial<EvalVariantResult> & { variantId: string },
): EvalVariantResult {
  return {
    modelId: "gpt-5-mini",
    pass: 0.75,
    score: 0.82,
    deltaVsBaseline: 0.05,
    regressions: [],
    ...overrides,
  };
}

/**
 * @description Build one cost row for the usage/cost fixtures.
 * @summary Derives a stable `id` from the required provider/model/totalCost and
 * applies any caller-supplied overrides.
 * @param {Object} overrides - `provider`/`model`/`totalCost` identity plus any cost field overrides.
 * @return {HarnessCostRow} the fixture cost row.
 * @function costRow
 * @memberOf module:for-angular/harness-ui/evals
 */
export function costRow(
  overrides: Partial<HarnessCostRow> & {
    provider: string;
    model: string;
    totalCost: number;
  },
): HarnessCostRow {
  return {
    id: `${overrides.provider}-${overrides.model}-${overrides.totalCost}`,
    projectId: "project-1",
    inputTokens: 100,
    outputTokens: 200,
    currency: "USD",
    createdAt: "2026-01-02T03:04:05.000Z",
    ...overrides,
  } as HarnessCostRow;
}

/**
 * @description Build a representative chat decision for UI tests.
 * @summary Seeds a pending question with a recommendation and two options, then
 * applies the required `id`/`question` plus any caller-supplied overrides.
 * @param {Object} overrides - `id`/`question` identity plus any decision field overrides.
 * @return {HarnessDecision} the fixture decision.
 * @function decision
 * @memberOf module:for-angular/harness-ui/evals
 */
export function decision(
  overrides: Partial<HarnessDecision> & { id: string; question: string },
): HarnessDecision {
  return {
    kind: "question",
    options: [
      { label: "Staging", consequence: "Safe rehearsal target." },
      {
        label: "Production",
        consequence: "Live traffic.",
        estimate: "~5 min",
      },
    ],
    recommendation: "Staging",
    status: "pending",
    createdAt: NOW,
    ...overrides,
  };
}
