import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import {
  HarnessEvalsPage,
  type EvalSuiteView,
} from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";
import {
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
): ComponentFixture<HarnessEvalsPage> {
  const fixture = TestBed.createComponent(HarnessEvalsPage);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessEvalsPage>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessEvalsPage>,
  testId: string,
): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

const SUITE_ONE = evalSuite({
  id: "suite-support",
  title: "Support triage",
  targetKind: "agent",
  datasetId: "support-golden",
  updatedAt: Date.now() - 2 * 60 * 60 * 1000,
});
const SUITE_TWO = evalSuite({
  id: "suite-billing",
  title: "Billing prompt",
  targetKind: "prompt",
  datasetId: "billing-golden",
});
const RUN_ONE = evalRun({
  id: "run-1",
  suiteId: "suite-support",
  status: "passed",
  gate: "pass",
  passRate: 0.75,
  weightedScore: 0.82,
  totalCases: 4,
  passedCases: 3,
  failedCases: 1,
});
const RUN_TWO = evalRun({
  id: "run-0",
  suiteId: "suite-support",
  status: "failed",
  gate: "fail",
  passRate: 0.5,
  weightedScore: 0.51,
});

function populated(): ComponentFixture<HarnessEvalsPage> {
  return mount({
    suites: [SUITE_ONE, SUITE_TWO],
    selected: SUITE_ONE,
    runs: [RUN_ONE, RUN_TWO],
    latest: RUN_ONE,
  });
}

describe("HarnessEvalsPage", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessEvalsPage],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders the suite rail, definition, stats tiles and recent runs", () => {
    const fixture = populated();

    expect(byTestId(fixture, "evals-page")).not.toBeNull();
    expect(byTestId(fixture, "evals-suite-list")).not.toBeNull();
    expect(byTestId(fixture, "evals-search")).not.toBeNull();
    expect(byTestId(fixture, "evals-tabs")).not.toBeNull();
    expect(byTestId(fixture, "evals-definition")).not.toBeNull();
    expect(byTestId(fixture, "evals-recent-runs")).not.toBeNull();

    const selectedSuite = byTestId(fixture, "evals-suite-suite-support");
    expect(selectedSuite?.getAttribute("data-target-kind")).toBe("agent");
    expect(selectedSuite?.classList.contains("is-active")).toBe(true);
    expect(
      byTestId(fixture, "evals-suite-suite-billing")?.classList.contains(
        "is-active",
      ),
    ).toBe(false);

    expect(byTestId(fixture, "evals-tile-pass")?.textContent).toContain("75%");
    expect(byTestId(fixture, "evals-tile-pass")?.textContent).toContain("3 / 4");
    expect(byTestId(fixture, "evals-tile-score")?.textContent).toContain("0.82");
    expect(byTestId(fixture, "evals-tile-gate")?.textContent).toContain("pass");
    expect(byTestId(fixture, "evals-tile-cases")?.textContent).toContain("4");

    const definition = normalize(byTestId(fixture, "evals-definition")?.textContent);
    expect(definition).toContain("support-agent");
    expect(definition).toContain("support-golden · rev-3");
    expect(definition).toContain("exact · schema");
    expect(definition).toContain("0 6 * * *");

    expect(byTestId(fixture, "evals-run-run-1")).not.toBeNull();
    expect(byTestId(fixture, "evals-run-run-0")).not.toBeNull();
    expect(byTestId(fixture, "evals-no-runs")).toBeNull();
  });

  it("renders the empty and no-selection states", () => {
    const fixture = mount();

    expect(byTestId(fixture, "evals-empty")).not.toBeNull();
    expect(byTestId(fixture, "evals-no-selection")).not.toBeNull();
  });

  it("filters the suite list by search and emits searchChange", () => {
    const fixture = populated();
    const changes: string[] = [];
    fixture.componentInstance.searchChange.subscribe((value) =>
      changes.push(value),
    );

    const search = byTestId<HTMLInputElement>(fixture, "evals-search");
    expect(search).not.toBeNull();
    search!.value = "billing";
    search!.dispatchEvent(new Event("input"));
    fixture.detectChanges();

    expect(byTestId(fixture, "evals-suite-suite-billing")).not.toBeNull();
    expect(byTestId(fixture, "evals-suite-suite-support")).toBeNull();
    expect(changes).toEqual(["billing"]);
  });

  it("emits selectSuite, newRun and duplicateSuite with the selection id", () => {
    const fixture = populated();
    const selected: string[] = [];
    const newRuns: string[] = [];
    const duplicates: string[] = [];
    fixture.componentInstance.selectSuite.subscribe((id) => selected.push(id));
    fixture.componentInstance.newRun.subscribe((id) => newRuns.push(id));
    fixture.componentInstance.duplicateSuite.subscribe((id) =>
      duplicates.push(id),
    );

    byTestId<HTMLButtonElement>(fixture, "evals-suite-suite-billing")?.click();
    byTestId<HTMLButtonElement>(fixture, "evals-new-run")?.click();
    byTestId<HTMLButtonElement>(fixture, "evals-duplicate")?.click();

    expect(selected).toEqual(["suite-billing"]);
    expect(newRuns).toEqual(["suite-support"]);
    expect(duplicates).toEqual(["suite-support"]);
  });

  it("opens a run on click and on Enter", () => {
    const fixture = populated();
    const opened: string[] = [];
    fixture.componentInstance.openRun.subscribe((id) => opened.push(id));

    const row = byTestId(fixture, "evals-run-run-1");
    row?.click();
    row?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );

    expect(opened).toEqual(["run-1", "run-1"]);
  });

  it("switches tabs and renders the non-overview panel", () => {
    const fixture = populated();

    byTestId<HTMLButtonElement>(fixture, "evals-tab-cases")?.click();
    fixture.detectChanges();

    expect(byTestId(fixture, "evals-panel-cases")).not.toBeNull();
    expect(byTestId(fixture, "evals-tiles")).toBeNull();
    expect(
      byTestId(fixture, "evals-tab-cases")?.getAttribute("aria-selected"),
    ).toBe("true");
    expect(
      byTestId(fixture, "evals-tab-overview")?.getAttribute("aria-selected"),
    ).toBe("false");
  });

  it("shows the no-runs empty state when the selected suite has no runs", () => {
    const fixture = mount({
      suites: [SUITE_ONE],
      selected: SUITE_ONE,
      runs: [],
      latest: null,
    });

    expect(byTestId(fixture, "evals-no-runs")).not.toBeNull();
    expect(byTestId(fixture, "evals-tile-gate")?.textContent).toContain(
      "pending",
    );
  });

  describe("known gaps (SAA-3554 defects, not product fixes)", () => {
    it.failing("renders the error input as an alert", () => {
      const fixture = mount({ suites: [], selected: null, error: "boom" });
      expect(root(fixture).querySelector('[role="alert"]')).not.toBeNull();
    });

    it.failing("renders a loading state for the loading input", () => {
      const fixture = mount({ suites: [], selected: null, loading: true });
      expect(byTestId(fixture, "evals-loading")).not.toBeNull();
    });

    it("renders the raw gate token when a warn run has no dedicated translation", () => {
      const warnRun = evalRun({
        id: "run-warn",
        suiteId: "suite-support",
        status: "failed",
        gate: "warn",
        passRate: 0.6,
      });
      const fixture = mount({
        suites: [SUITE_ONE],
        selected: SUITE_ONE,
        runs: [warnRun],
        latest: warnRun,
      });
      expect(normalize(byTestId(fixture, "evals-tile-gate")?.textContent)).toContain(
        "warn",
      );
    });
  });
});
