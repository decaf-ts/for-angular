import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import {
  HarnessPlanTableComponent,
  type HarnessPlanStep,
} from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang("en");
  translate.use("en");
  translate.setTranslation("en", en, true);
}

function mount(
  steps: HarnessPlanStep[] = [],
): ComponentFixture<HarnessPlanTableComponent> {
  const fixture = TestBed.createComponent(HarnessPlanTableComponent);
  fixture.componentRef.setInput("steps", steps);
  fixture.detectChanges();
  return fixture;
}

function root(
  fixture: ComponentFixture<HarnessPlanTableComponent>,
): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessPlanTableComponent>,
  testId: string,
): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

const STEPS: HarnessPlanStep[] = [
  { id: "plan-0", label: "Inspect the workspace", status: "completed" },
  { id: "plan-1", label: "Apply the patch", status: "in_progress" },
  { id: "plan-2", label: "Run the checks", status: "pending" },
];

describe("HarnessPlanTableComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessPlanTableComponent],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders an honest empty state when there is no plan", () => {
    const fixture = mount();

    expect(byTestId(fixture, "chat-plan-table")).not.toBeNull();
    expect(byTestId(fixture, "chat-plan-count")?.textContent).toContain("0");
    expect(byTestId(fixture, "chat-plan-empty")?.textContent).toContain(
      "No plan for this session yet.",
    );
    expect(byTestId(fixture, "chat-plan-step-0")).toBeNull();
    expect(root(fixture).querySelector("table")).toBeNull();
  });

  it("renders the prioritized steps with their status", () => {
    const fixture = mount(STEPS);

    expect(byTestId(fixture, "chat-plan-count")?.textContent).toContain("3");
    expect(byTestId(fixture, "chat-plan-empty")).toBeNull();

    const rows = [0, 1, 2].map((index) =>
      byTestId(fixture, `chat-plan-step-${index}`),
    );
    expect(rows.map((row) => row?.getAttribute("data-status"))).toEqual([
      "completed",
      "in_progress",
      "pending",
    ]);
    expect(normalize(rows[0]?.textContent)).toContain("Inspect the workspace");
    expect(normalize(rows[0]?.textContent)).toContain("done");
    expect(normalize(rows[1]?.textContent)).toContain("Apply the patch");
    expect(normalize(rows[1]?.textContent)).toContain("running");
    expect(normalize(rows[2]?.textContent)).toContain("Run the checks");
    expect(normalize(rows[2]?.textContent)).toContain("queued");
  });

  it("renders each step's treating state class from its status", () => {
    const fixture = mount(STEPS);

    const stateOf = (index: number): string[] =>
      Array.from(
        byTestId(fixture, `chat-plan-step-${index}`)?.querySelector(
          ".plan-state",
        )?.classList ?? [],
      );

    expect(stateOf(0)).toContain("is-done");
    expect(stateOf(1)).toContain("is-active");
    expect(stateOf(2)).not.toContain("is-done");
    expect(stateOf(2)).not.toContain("is-active");
  });
});
