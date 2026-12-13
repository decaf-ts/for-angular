import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import { HarnessDecisionsComponent } from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";
import { decision } from "../evals/eval-fixtures";

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang("en");
  translate.use("en");
  translate.setTranslation("en", en, true);
}

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<HarnessDecisionsComponent> {
  const fixture = TestBed.createComponent(HarnessDecisionsComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessDecisionsComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessDecisionsComponent>,
  testId: string,
): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

const PENDING = decision({
  id: "decision-1",
  header: "Target",
  question: "Which environment should the harness target?",
});

describe("HarnessDecisionsComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessDecisionsComponent],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders the empty state when there are no decisions", () => {
    const fixture = mount();

    expect(byTestId(fixture, "chat-decisions")).not.toBeNull();
    expect(byTestId(fixture, "chat-decisions-count")?.textContent).toContain("0");
    expect(byTestId(fixture, "chat-decisions-empty")).not.toBeNull();
  });

  it("renders a pending decision with options, consequences and the recommendation", () => {
    const fixture = mount({ decisions: [PENDING] });

    expect(byTestId(fixture, "chat-decisions-count")?.textContent).toContain("1");
    const card = byTestId(fixture, "chat-decision-decision-1");
    expect(card).not.toBeNull();
    expect(card?.getAttribute("data-status")).toBe("pending");
    expect(card?.textContent).toContain(
      "Which environment should the harness target?",
    );
    expect(card?.textContent).toContain("Target");
    expect(card?.textContent).toContain("Staging");
    expect(card?.textContent).toContain("Safe rehearsal target.");
    expect(card?.textContent).toContain("Production");
    expect(card?.textContent).toContain("~5 min");
    expect(card?.textContent).toContain("recommended");

    expect(
      byTestId(fixture, "chat-decision-option-decision-1-0"),
    ).not.toBeNull();
    expect(
      byTestId(fixture, "chat-decision-discuss-decision-1"),
    ).not.toBeNull();
    expect(
      byTestId(fixture, "chat-decision-option-decision-1-0")?.classList.contains(
        "is-recommended",
      ),
    ).toBe(true);
  });

  it("badges options with A/B/C in order", () => {
    const fixture = mount({
      decisions: [
        decision({
          id: "decision-abc",
          question: "Pick a lane",
          options: [
            { label: "Alpha", consequence: "First lane." },
            { label: "Beta", consequence: "Second lane." },
            { label: "Gamma", consequence: "Third lane." },
          ],
          recommendation: undefined,
        }),
      ],
    });

    const badges = Array.from(
      root(fixture).querySelectorAll(
        '[data-testid^="chat-decision-option-decision-abc-"] .dc-option__index',
      ),
    ).map((node) => normalize(node.textContent));
    expect(badges).toEqual(["A", "B", "C"]);
  });

  it("emits choose with the decision id and option label", () => {
    const fixture = mount({ decisions: [PENDING] });
    const chosen: { id: string; option: string }[] = [];
    fixture.componentInstance.choose.subscribe((event) => chosen.push(event));

    byTestId<HTMLButtonElement>(
      fixture,
      "chat-decision-option-decision-1-1",
    )?.click();

    expect(chosen).toEqual([{ id: "decision-1", option: "Production" }]);
  });

  it("emits discuss with the decision id", () => {
    const fixture = mount({ decisions: [PENDING] });
    const discussed: string[] = [];
    fixture.componentInstance.discuss.subscribe((id) => discussed.push(id));

    byTestId<HTMLButtonElement>(
      fixture,
      "chat-decision-discuss-decision-1",
    )?.click();

    expect(discussed).toEqual(["decision-1"]);
  });

  it("renders settled decisions read-only with the chosen option", () => {
    const answered = decision({
      id: "decision-2",
      question: "Ship to production?",
      status: "answered",
      chosen: "Staging",
      decidedBy: "mara",
      recommendation: undefined,
    });
    const approved = decision({
      id: "decision-3",
      kind: "approval",
      header: "shell",
      question: "Run npm run build?",
      status: "approved",
      chosen: "Approve",
      decidedBy: "mara",
    });
    const fixture = mount({ decisions: [answered, approved] });

    const first = byTestId(fixture, "chat-decision-decision-2");
    expect(first?.classList.contains("dc-card")).toBe(true);
    expect(
      byTestId(fixture, "chat-decision-decision-2")?.textContent,
    ).toContain("Chosen");
    expect(
      byTestId(fixture, "chat-decision-chosen-decision-2")?.textContent,
    ).toContain("Staging");
    expect(
      byTestId(fixture, "chat-decision-chosen-decision-2")?.textContent,
    ).toContain("mara");
    expect(
      byTestId<HTMLButtonElement>(fixture, "chat-decision-option-decision-2-0")
        ?.disabled,
    ).toBe(true);
    expect(
      byTestId(fixture, "chat-decision-discuss-decision-2"),
    ).toBeNull();

    const statusClass = (id: string): string[] => {
      const node = byTestId(fixture, `chat-decision-${id}`)?.querySelector(
        ".dc-status",
      );
      return Array.from(node?.classList ?? []);
    };
    expect(statusClass("decision-2")).toContain("is-pass");
    expect(statusClass("decision-3")).toContain("is-pass");
    expect(normalize(byTestId(fixture, "chat-decision-decision-3")?.textContent)).toContain(
      "approval",
    );
  });

  it("styles rejected and cancelled decisions as failed", () => {
    const fixture = mount({
      decisions: [
        decision({
          id: "decision-4",
          question: "Retry the run?",
          status: "rejected",
          chosen: "Production",
        }),
        decision({
          id: "decision-5",
          question: "Cancel the run?",
          status: "cancelled",
        }),
      ],
    });

    const status = (id: string): string[] =>
      Array.from(
        byTestId(fixture, `chat-decision-${id}`)?.querySelector(".dc-status")
          ?.classList ?? [],
      );
    expect(status("decision-4")).toContain("is-fail");
    expect(status("decision-5")).toContain("is-fail");
  });
});
