import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import {
  HarnessPromptEvalPage,
  type EvalVariantInput,
  type PromptEvalCaseDetail,
} from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";
import { variantResult } from "./eval-fixtures";

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang("en");
  translate.use("en");
  translate.setTranslation("en", en, true);
}

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<HarnessPromptEvalPage> {
  const fixture = TestBed.createComponent(HarnessPromptEvalPage);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessPromptEvalPage>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessPromptEvalPage>,
  testId: string,
): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

const VARIANTS: EvalVariantInput[] = [
  { id: "A", label: "A · baseline", prompt: "Classify the ticket." },
  { id: "B", label: "B · few-shot + rules", prompt: "Classify with rules." },
];
const RESULTS = [
  variantResult({ variantId: "A", pass: 0.6, score: 0.62, deltaVsBaseline: 0 }),
  variantResult({
    variantId: "B",
    pass: 0.85,
    score: 0.88,
    deltaVsBaseline: 0.25,
    regressions: [
      { caseId: "case-2", delta: -0.1, reason: "missed intent" },
    ],
  }),
];
const CASE_DETAIL: PromptEvalCaseDetail = {
  caseId: "case-2",
  expected: "refund",
  baselineOutput: "billing",
  variantOutput: "refund",
  fixed: true,
  diffRemoved: "be terse",
  diffAdded: "state the policy",
  regressions: [{ caseId: "case-2", delta: -0.1, reason: "missed intent" }],
};

function populated(): ComponentFixture<HarnessPromptEvalPage> {
  return mount({
    title: "Support classify",
    basePrompt: "Classify the ticket.",
    variants: VARIANTS,
    modelIds: ["gpt-5-mini", "haiku-4.5"],
    selectedModels: ["gpt-5-mini"],
    datasetLabel: "support-golden · rev-3",
    gradersLabel: "exact · schema",
    entryLabel: "Opened from the workflow",
    results: RESULTS,
    caseDetail: CASE_DETAIL,
  });
}

describe("HarnessPromptEvalPage", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessPromptEvalPage],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders the prompt rail, variants, model chips and comparison results", () => {
    const fixture = populated();

    expect(byTestId(fixture, "prompt-eval-page")).not.toBeNull();
    expect(byTestId(fixture, "prompt-eval-rail")).not.toBeNull();
    expect(byTestId(fixture, "prompt-eval-entry")?.textContent).toContain(
      "Opened from the workflow",
    );
    expect(byTestId(fixture, "prompt-variant-A")).not.toBeNull();
    expect(
      byTestId<HTMLTextAreaElement>(fixture, "prompt-variant-input-A")?.value,
    ).toBe("Classify the ticket.");
    expect(
      byTestId<HTMLTextAreaElement>(fixture, "prompt-variant-input-B")?.value,
    ).toBe("Classify with rules.");

    expect(
      byTestId(fixture, "prompt-model-gpt-5-mini")?.getAttribute(
        "aria-pressed",
      ),
    ).toBe("true");
    expect(
      byTestId(fixture, "prompt-model-haiku-4.5")?.getAttribute(
        "aria-pressed",
      ),
    ).toBe("false");

    expect(byTestId(fixture, "prompt-eval-leading")?.textContent).toContain(
      "85%",
    );
    expect(byTestId(fixture, "prompt-eval-baseline")?.textContent).toContain(
      "60%",
    );
    expect(byTestId(fixture, "prompt-eval-delta")?.textContent).toContain(
      "+25%",
    );

    expect(byTestId(fixture, "prompt-result-A-gpt-5-mini")).not.toBeNull();
    expect(
      byTestId(fixture, "prompt-result-B-gpt-5-mini")?.classList.contains(
        "is-best",
      ),
    ).toBe(true);
    expect(
      normalize(byTestId(fixture, "prompt-result-A-gpt-5-mini")?.textContent),
    ).toContain("control");
    expect(
      normalize(byTestId(fixture, "prompt-result-B-gpt-5-mini")?.textContent),
    ).toContain("adopt");
  });

  it("renders the case diff, outputs and regressions detail", () => {
    const fixture = populated();

    const detail = byTestId(fixture, "prompt-eval-case");
    expect(detail).not.toBeNull();
    expect(detail?.textContent).toContain("case-2");
    expect(detail?.textContent).toContain("- be terse");
    expect(detail?.textContent).toContain("+ state the policy");
    expect(detail?.textContent).toContain("billing");
    expect(detail?.textContent).toContain("refund");
    expect(detail?.textContent).toContain("fixed it");

    const regressions = byTestId(fixture, "prompt-eval-regressions");
    expect(regressions?.textContent).toContain("missed intent");
  });

  it("shows the empty run hint when no comparison has been run", () => {
    const fixture = mount({
      title: "Support classify",
      variants: VARIANTS,
      results: [],
    });

    expect(byTestId(fixture, "prompt-eval-comparison")?.textContent).toContain(
      "Run the comparison to see variant scores.",
    );
    expect(byTestId(fixture, "prompt-eval-case")).toBeNull();
    expect(byTestId(fixture, "prompt-eval-leading")?.textContent).toContain("—");
  });

  it("emits runComparison, addVariant, saveAsSuite and variantChange", () => {
    const fixture = populated();
    let ran = 0;
    let added = 0;
    let saved = 0;
    const changes: { id: string; prompt: string }[] = [];
    fixture.componentInstance.runComparison.subscribe(() => (ran += 1));
    fixture.componentInstance.addVariant.subscribe(() => (added += 1));
    fixture.componentInstance.saveAsSuite.subscribe(() => (saved += 1));
    fixture.componentInstance.variantChange.subscribe((change) =>
      changes.push(change),
    );

    byTestId<HTMLButtonElement>(fixture, "prompt-eval-run")?.click();
    byTestId<HTMLButtonElement>(fixture, "prompt-eval-add-variant")?.click();
    byTestId<HTMLButtonElement>(fixture, "prompt-eval-save")?.click();

    const input = byTestId<HTMLTextAreaElement>(
      fixture,
      "prompt-variant-input-B",
    );
    input!.value = "Classify with more rules.";
    input!.dispatchEvent(new Event("input"));

    expect(ran).toBe(1);
    expect(added).toBe(1);
    expect(saved).toBe(1);
    expect(changes).toEqual([
      { id: "B", prompt: "Classify with more rules." },
    ]);
  });

  it("toggles selected models and emits promote for the leading variant", () => {
    const fixture = populated();
    const promoted: string[] = [];
    fixture.componentInstance.promote.subscribe((id) => promoted.push(id));

    byTestId<HTMLButtonElement>(fixture, "prompt-model-haiku-4.5")?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedModels()).toEqual([
      "gpt-5-mini",
      "haiku-4.5",
    ]);
    expect(
      byTestId(fixture, "prompt-model-haiku-4.5")?.getAttribute(
        "aria-pressed",
      ),
    ).toBe("true");

    byTestId<HTMLButtonElement>(fixture, "prompt-eval-promote")?.click();
    expect(promoted).toEqual(["B"]);
  });

  it("disables the run button and shows the running label", () => {
    const fixture = mount({ variants: VARIANTS, running: true });

    const run = byTestId<HTMLButtonElement>(fixture, "prompt-eval-run");
    expect(run?.disabled).toBe(true);
    expect(normalize(run?.textContent)).toContain("Running…");
  });

  it("renders the error input as an alert", () => {
    const fixture = mount({ error: "comparison failed" });

    expect(root(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      "comparison failed",
    );
  });

  it("renders a translated verdict column header", () => {
    const fixture = populated();
    const headers = Array.from(
      byTestId(fixture, "prompt-eval-comparison")?.querySelectorAll(
        "thead th",
      ) ?? [],
    ).map((node) => normalize(node.textContent));
    expect(headers).toContain("Verdict");
  });
});
