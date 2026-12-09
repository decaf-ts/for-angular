import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import {
  HarnessRunnersPage,
  type HarnessContributionCatalogLike,
} from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";

function resolve(source: unknown, path: string): string {
  return path.split(".").reduce<unknown>(
    (node, part) => (node as Record<string, unknown>)[part],
    source,
  ) as string;
}

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang("en");
  translate.use("en");
  translate.setTranslation("en", en, true);
}

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<HarnessRunnersPage> {
  const fixture = TestBed.createComponent(HarnessRunnersPage);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessRunnersPage>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function cards(fixture: ComponentFixture<HarnessRunnersPage>): HTMLElement[] {
  return Array.from(
    root(fixture).querySelectorAll(".harness-ai-card"),
  ) as HTMLElement[];
}

const CATALOG: HarnessContributionCatalogLike = {
  byKind: {
    agentRunner: [
      {
        id: "planner",
        label: "Planner",
        description: "Decomposes work into steps",
        capabilities: ["plan", "reason"],
        order: 2,
      },
      {
        id: "coder",
        label: "Coder",
        capabilities: [],
        order: 1,
      },
    ],
  },
};

describe("HarnessRunnersPage", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessRunnersPage],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders catalog.byKind.agentRunner entries sorted by order", () => {
    const fixture = mount({ catalog: CATALOG });
    const rendered = cards(fixture);

    expect(rendered).toHaveLength(2);
    expect(
      rendered.map((card) =>
        normalize(card.querySelector(".harness-ai-card__title")?.textContent),
      ),
    ).toEqual(["Coder", "Planner"]);
    expect(
      normalize(rendered[0].querySelector(".harness-ai-card__id")?.textContent),
    ).toBe("coder");
    expect(
      normalize(rendered[1].querySelector(".harness-ai-card__id")?.textContent),
    ).toBe("planner");
    expect(
      normalize(
        rendered[1].querySelector(".harness-ai-card__description")?.textContent,
      ),
    ).toBe("Decomposes work into steps");
  });

  it("renders capabilities chips and the order metadata", () => {
    const fixture = mount({ catalog: CATALOG });
    const planner = cards(fixture)[1];

    expect(
      Array.from(planner.querySelectorAll(".harness-ai-chip")).map((chip) =>
        normalize(chip.textContent),
      ),
    ).toEqual(["plan", "reason"]);

    expect(
      normalize(planner.querySelector(".harness-ai-meta__row")?.textContent),
    ).toContain("2");
    expect(
      normalize(
        planner.querySelector(".harness-ai-block__title")?.textContent,
      ),
    ).toBe(resolve(en, "harness.ai.runners.capabilities"));
  });

  it("shows the no-capabilities message for a runner without capabilities", () => {
    const fixture = mount({ catalog: CATALOG });
    const coder = cards(fixture)[0];

    expect(coder.querySelector(".harness-ai-chip")).toBeNull();
    expect(
      normalize(coder.querySelector(".harness-ai-muted")?.textContent),
    ).toBe(resolve(en, "harness.ai.runners.noCapabilities"));
  });

  it("includes explicit runners input and sorts by order then label", () => {
    const fixture = mount({
      catalog: CATALOG,
      runners: [
        { id: "zeta", label: "Zeta", capabilities: [], order: 9 },
        { id: "alpha", label: "Alpha", capabilities: [], order: 9 },
      ],
    });

    expect(
      cards(fixture).map((card) =>
        normalize(card.querySelector(".harness-ai-card__title")?.textContent),
      ),
    ).toEqual(["Coder", "Planner", "Alpha", "Zeta"]);
  });

  it("renders the empty state when no runners are registered", () => {
    const fixture = mount({ catalog: null });
    const empty = root(fixture).querySelector(".harness-ai-empty");

    expect(empty).not.toBeNull();
    expect(empty?.getAttribute("role")).toBe("status");
    expect(normalize(empty?.textContent)).toBe(
      resolve(en, "harness.ai.runners.empty"),
    );
    expect(root(fixture).querySelector(".harness-ai-card")).toBeNull();
  });
});
