import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import { HarnessEvalResultsPage } from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";
import {
  comparisonRow,
  evalCaseResult,
  evalRun,
  evalSuite,
} from "./eval-fixtures";

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang("en");
  translate.use("en");
  translate.setTranslation("en", en, true);
}

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<HarnessEvalResultsPage> {
  const fixture = TestBed.createComponent(HarnessEvalResultsPage);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessEvalResultsPage>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessEvalResultsPage>,
  testId: string,
): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

const SUITE = evalSuite({ id: "suite-support", title: "Support triage" });
const RUN = evalRun({
  id: "run-1",
  suiteId: "suite-support",
  status: "failed",
  gate: "fail",
  passRate: 0.5,
  weightedScore: 0.51,
  totalCases: 2,
  passedCases: 1,
  failedCases: 1,
});
const RUNS = [
  RUN,
  evalRun({
    id: "run-0",
    suiteId: "suite-support",
    status: "passed",
    gate: "pass",
    passRate: 0.9,
    weightedScore: 0.9,
  }),
];
const RESULTS = [
  evalCaseResult({
    id: "result-1",
    runId: "run-1",
    suiteId: "suite-support",
    caseId: "case-a",
    input: "Where is my refund?",
    expected: "refund",
    output: "refund",
    passed: true,
    score: 1,
  }),
  evalCaseResult({
    id: "result-2",
    runId: "run-1",
    suiteId: "suite-support",
    caseId: "case-b",
    input: "Cancel my subscription",
    expected: "cancel",
    output: "billing",
    passed: false,
    score: 0.2,
  }),
];
const COMPARISON = [
  comparisonRow({
    id: "run-0",
    label: "gpt-5-mini · run-0",
    model: "gpt-5-mini",
    pass: 0.9,
    score: 0.9,
    costUsd: 0.2,
    best: true,
  }),
  comparisonRow({
    id: "run-1",
    label: "haiku-4.5 · run-1",
    model: "haiku-4.5",
    pass: 0.5,
    score: 0.51,
    costUsd: 0.05,
    p50Ms: undefined,
    delta: -0.4,
  }),
];

function populated(): ComponentFixture<HarnessEvalResultsPage> {
  return mount({
    suite: SUITE,
    run: RUN,
    runs: RUNS,
    results: RESULTS,
    comparison: COMPARISON,
  });
}

describe("HarnessEvalResultsPage", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessEvalResultsPage],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders the result tiles, comparison, charts and failing cases", () => {
    const fixture = populated();

    expect(byTestId(fixture, "eval-results-page")).not.toBeNull();
    expect(byTestId(fixture, "eval-results-tiles")).not.toBeNull();
    expect(byTestId(fixture, "eval-results-pass")?.textContent).toContain("50%");
    expect(byTestId(fixture, "eval-results-pass")?.textContent).toContain(
      "1 / 2",
    );
    expect(byTestId(fixture, "eval-results-score")?.textContent).toContain(
      "0.51",
    );
    expect(byTestId(fixture, "eval-results-gate")?.textContent).toContain("FAIL");
    expect(byTestId(fixture, "eval-results-cost")?.textContent).toContain(
      "gpt-5-mini",
    );

    expect(byTestId(fixture, "eval-compare-run-0")?.classList.contains(
      "is-best",
    )).toBe(true);
    expect(byTestId(fixture, "eval-compare-run-1")?.classList.contains(
      "is-best",
    )).toBe(false);
    expect(normalize(byTestId(fixture, "eval-compare-run-1")?.textContent)).toContain(
      "-40%",
    );
    expect(byTestId(fixture, "eval-results-comparison")?.textContent).not.toContain(
      "harness.evals.noComparison",
    );

    const trend = byTestId(fixture, "eval-results-trend");
    expect(trend?.querySelectorAll(".rs-chart__col")).toHaveLength(2);
    expect(trend?.textContent).not.toContain("harness.evals.noTrend");

    const distribution = byTestId(fixture, "eval-results-distribution");
    expect(distribution?.textContent).toContain("0.9 – 1.0");
    expect(normalize(distribution?.textContent)).toContain("exact");

    const failing = byTestId(fixture, "eval-results-failing");
    expect(byTestId(fixture, "eval-failing-case-b")).not.toBeNull();
    expect(byTestId(fixture, "eval-failing-case-a")).toBeNull();
    expect(failing?.textContent).toContain("billing");
    expect(normalize(failing?.textContent)).toContain("1 / 2");
  });

  it("shows the empty comparison, trend and failures states", () => {
    const fixture = mount({
      suite: SUITE,
      run: null,
      runs: [],
      results: [],
      comparison: [],
    });

    expect(
      byTestId(fixture, "eval-results-comparison")?.textContent,
    ).toContain("No comparison rows yet.");
    expect(byTestId(fixture, "eval-results-trend")?.textContent).toContain(
      "No runs yet.",
    );
    expect(byTestId(fixture, "eval-results-failing")?.textContent).toContain(
      "No failing cases.",
    );
    expect(byTestId(fixture, "eval-results-pass")?.textContent).toContain("0 / 0");
  });

  it("emits exportReport and promote from the header", () => {
    const fixture = populated();
    let exported = 0;
    let promoted = 0;
    fixture.componentInstance.exportReport.subscribe(() => (exported += 1));
    fixture.componentInstance.promote.subscribe(() => (promoted += 1));

    byTestId<HTMLButtonElement>(fixture, "eval-results-export")?.click();
    byTestId<HTMLButtonElement>(fixture, "eval-results-promote")?.click();

    expect(exported).toBe(1);
    expect(promoted).toBe(1);
  });

  it("emits openCase with the failing case id", () => {
    const fixture = populated();
    const opened: string[] = [];
    fixture.componentInstance.openCase.subscribe((id) => opened.push(id));

    byTestId(fixture, "eval-failing-case-b")?.click();

    expect(opened).toEqual(["case-b"]);
  });

  it.failing("exposes loading and error inputs for render states", () => {
    const fixture = populated();
    expect("loading" in fixture.componentInstance).toBe(true);
    expect("error" in fixture.componentInstance).toBe(true);
  });
});
