import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import { HarnessEvalRunPage } from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";
import { evalCaseResult, evalRun, evalSuite } from "./eval-fixtures";

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang("en");
  translate.use("en");
  translate.setTranslation("en", en, true);
}

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<HarnessEvalRunPage> {
  const fixture = TestBed.createComponent(HarnessEvalRunPage);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessEvalRunPage>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessEvalRunPage>,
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
  totalCases: 2,
  passedCases: 1,
  failedCases: 1,
});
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
    input: "Cancel my subscription\nplease",
    expected: "cancel",
    output: "billing",
    passed: false,
    score: 0.2,
    reason: "classification mismatch",
  }),
];

function populated(): ComponentFixture<HarnessEvalRunPage> {
  return mount({ suite: SUITE, run: RUN, results: RESULTS });
}

describe("HarnessEvalRunPage", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessEvalRunPage],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders the case list, run bar and the first case trace", () => {
    const fixture = populated();

    expect(byTestId(fixture, "eval-run-page")).not.toBeNull();
    expect(byTestId(fixture, "eval-run-cases")).not.toBeNull();
    expect(byTestId(fixture, "eval-run-bar")).not.toBeNull();
    expect(byTestId(fixture, "eval-run-trace")).not.toBeNull();

    expect(byTestId(fixture, "eval-case-case-a")).not.toBeNull();
    expect(byTestId(fixture, "eval-case-case-b")).not.toBeNull();
    expect(byTestId(fixture, "eval-case-case-a")?.textContent).toContain("✓");
    expect(byTestId(fixture, "eval-case-case-b")?.textContent).toContain("✕");
    expect(byTestId(fixture, "eval-run-empty")).toBeNull();

    const bar = byTestId(fixture, "eval-run-bar");
    expect(bar?.querySelector('[role="progressbar"]')?.getAttribute(
      "aria-valuenow",
    )).toBe("50");
    expect(normalize(bar?.textContent)).toContain("gpt-5-mini");

    const trace = byTestId(fixture, "eval-case-trace");
    expect(trace?.textContent).toContain("case-a");
    expect(trace?.textContent).toContain("Where is my refund?");
    expect(trace?.textContent).toContain("exact match");
    expect(trace?.textContent).toContain("1.00");

    const traceRows = byTestId(fixture, "eval-run-trace")?.querySelectorAll(
      "tbody tr",
    );
    expect(traceRows).toHaveLength(2);
  });

  it("moves the trace pane to the selected case", () => {
    const fixture = populated();

    fixture.componentRef.setInput("activeId", "result-2");
    fixture.detectChanges();

    const trace = byTestId(fixture, "eval-case-trace");
    expect(trace?.textContent).toContain("case-b");
    expect(trace?.textContent).toContain("classification mismatch");
    expect(trace?.textContent).toContain("0.20");
    expect(trace?.textContent).toContain("billing");
  });

  it("activates the clicked case via its emitted caseId (regression: second case)", () => {
    const fixture = populated();
    // Seed the host's default selection: `activeId = results[0].id` (id path).
    fixture.componentRef.setInput("activeId", "result-1");
    fixture.detectChanges();
    // Mirror the harness host: forward the emitted caseId straight into activeId.
    fixture.componentInstance.selectCase.subscribe((id) => {
      fixture.componentRef.setInput("activeId", id);
      fixture.detectChanges();
    });

    const first = byTestId<HTMLButtonElement>(fixture, "eval-case-case-a");
    const second = byTestId<HTMLButtonElement>(fixture, "eval-case-case-b");

    expect(first?.classList.contains("is-active")).toBe(true);
    expect(second?.classList.contains("is-active")).toBe(false);
    expect(byTestId(fixture, "eval-case-trace")?.textContent).toContain("case-a");

    second?.click();
    expect(byTestId(fixture, "eval-case-trace")?.textContent).toContain("case-b");
    expect(second?.classList.contains("is-active")).toBe(true);
    expect(first?.classList.contains("is-active")).toBe(false);

    first?.click();
    expect(byTestId(fixture, "eval-case-trace")?.textContent).toContain("case-a");
    expect(first?.classList.contains("is-active")).toBe(true);
    expect(second?.classList.contains("is-active")).toBe(false);
  });

  it("emits selectCase when a case is chosen", () => {
    const fixture = populated();
    const selected: string[] = [];
    fixture.componentInstance.selectCase.subscribe((id) => selected.push(id));

    byTestId<HTMLButtonElement>(fixture, "eval-case-case-b")?.click();

    expect(selected).toEqual(["case-b"]);
  });

  it("emits stop, rerunFailed and openResults intents", () => {
    const fixture = populated();
    let stopped = 0;
    let rerun = 0;
    let results = 0;
    fixture.componentInstance.stop.subscribe(() => (stopped += 1));
    fixture.componentInstance.rerunFailed.subscribe(() => (rerun += 1));
    fixture.componentInstance.openResults.subscribe(() => (results += 1));

    byTestId<HTMLButtonElement>(fixture, "eval-run-stop")?.click();
    byTestId<HTMLButtonElement>(fixture, "eval-run-rerun")?.click();
    byTestId<HTMLButtonElement>(fixture, "eval-run-results")?.click();

    expect(stopped).toBe(1);
    expect(rerun).toBe(1);
    expect(results).toBe(1);
  });

  it("renders the empty state and placeholders without results or run", () => {
    const fixture = mount();

    expect(byTestId(fixture, "eval-run-empty")).not.toBeNull();
    expect(normalize(byTestId(fixture, "eval-run-page")?.textContent)).toContain(
      "Select a case to inspect its trace.",
    );
    expect(byTestId(fixture, "eval-case-trace")).toBeNull();
  });

  describe("known gaps (SAA-3554 defects, not product fixes)", () => {
    it.failing("renders the error input as an alert", () => {
      const fixture = mount({ error: "run failed" });
      expect(root(fixture).querySelector('[role="alert"]')).not.toBeNull();
    });

    it.failing("renders a loading state for the loading input", () => {
      const fixture = mount({ loading: true });
      expect(byTestId(fixture, "eval-run-loading")).not.toBeNull();
    });
  });
});
