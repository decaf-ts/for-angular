import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import {
  HarnessUsagePage,
  type HarnessContributionCatalogLike,
  type HarnessCostRow,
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
): ComponentFixture<HarnessUsagePage> {
  const fixture = TestBed.createComponent(HarnessUsagePage);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessUsagePage>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function expectedNumber(value: number): string {
  return new Intl.NumberFormat().format(value);
}

function expectedCost(value: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(value);
}

function expectedTimestamp(value: string | number | Date): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

const ROWS: HarnessCostRow[] = [
  {
    id: "row-1",
    provider: "openai",
    model: "gpt-4o",
    projectId: "project-1",
    taskId: "task-1",
    agentId: "agent-1",
    runId: "run-1",
    sessionId: "session-1",
    inputTokens: 100,
    outputTokens: 200,
    totalCost: 1.5,
    currency: "USD",
    createdAt: "2026-01-02T03:04:05.000Z",
  },
  {
    id: "row-2",
    provider: "anthropic",
    model: "claude-3",
    inputTokens: 50,
    outputTokens: 60,
    totalCost: 2,
    currency: "EUR",
    createdAt: "2026-01-03T04:05:06.000Z",
  },
  {
    id: "row-3",
    provider: "openai",
    model: "gpt-4o-mini",
    inputTokens: 10,
    outputTokens: 20,
    totalCost: 0.5,
    currency: "USD",
    createdAt: "2026-01-04T05:06:07.000Z",
  },
];

const WIDGET_CATALOG: HarnessContributionCatalogLike = {
  byKind: {
    usageWidget: [
      { id: "spend-trend", label: "Spend trend", order: 1 },
      { id: "top-models", label: "Top models", order: 2 },
    ],
  },
};

describe("HarnessUsagePage", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessUsagePage],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders every table column from the CostRow contract", () => {
    const fixture = mount({ rows: ROWS });
    const headers = Array.from(root(fixture).querySelectorAll("thead th")).map(
      (node) => normalize(node.textContent),
    );

    expect(headers).toEqual([
      resolve(en, "harness.ai.usage.createdAt"),
      resolve(en, "harness.ai.usage.provider"),
      resolve(en, "harness.ai.usage.model"),
      resolve(en, "harness.ai.usage.project"),
      resolve(en, "harness.ai.usage.task"),
      resolve(en, "harness.ai.usage.agent"),
      resolve(en, "harness.ai.usage.run"),
      resolve(en, "harness.ai.usage.session"),
      resolve(en, "harness.ai.usage.inputTokens"),
      resolve(en, "harness.ai.usage.outputTokens"),
      resolve(en, "harness.ai.usage.cost"),
    ]);

    const firstRow = root(fixture).querySelectorAll("tbody tr")[0];
    const cells = Array.from(firstRow.querySelectorAll("td")).map((cell) =>
      normalize(cell.textContent),
    );

    expect(cells).toEqual([
      expectedTimestamp(ROWS[0].createdAt),
      "openai",
      "gpt-4o",
      "project-1",
      "task-1",
      "agent-1",
      "run-1",
      "session-1",
      expectedNumber(100),
      expectedNumber(200),
      expectedCost(1.5, "USD"),
    ]);
  });

  it("renders an em dash for optional ids that are absent", () => {
    const fixture = mount({ rows: ROWS });
    const secondRow = root(fixture).querySelectorAll("tbody tr")[1];
    const cells = Array.from(secondRow.querySelectorAll("td")).map((cell) =>
      normalize(cell.textContent),
    );

    expect(cells[3]).toBe("—");
    expect(cells[4]).toBe("—");
    expect(cells[5]).toBe("—");
    expect(cells[6]).toBe("—");
    expect(cells[7]).toBe("—");
  });

  it("renders one total card per currency with aggregated spend and tokens", () => {
    const fixture = mount({ rows: ROWS });
    const totals = Array.from(
      root(fixture).querySelectorAll(".harness-ai-total"),
    ) as HTMLElement[];

    expect(totals).toHaveLength(2);

    const byCurrency = new Map(
      totals.map((total) => [
        normalize(total.querySelector(".harness-ai-total__currency")?.textContent),
        total,
      ]),
    );
    expect([...byCurrency.keys()]).toEqual(["EUR", "USD"]);

    const usd = byCurrency.get("USD") as HTMLElement;
    expect(
      normalize(usd.querySelector(".harness-ai-total__value")?.textContent),
    ).toBe(expectedCost(2, "USD"));
    expect(
      Array.from(usd.querySelectorAll(".harness-ai-total__stats dd")).map(
        (node) => normalize(node.textContent),
      ),
    ).toEqual([expectedNumber(2), expectedNumber(110), expectedNumber(220)]);

    const eur = byCurrency.get("EUR") as HTMLElement;
    expect(
      normalize(eur.querySelector(".harness-ai-total__value")?.textContent),
    ).toBe(expectedCost(2, "EUR"));
    expect(
      Array.from(eur.querySelectorAll(".harness-ai-total__stats dd")).map(
        (node) => normalize(node.textContent),
      ),
    ).toEqual([expectedNumber(1), expectedNumber(50), expectedNumber(60)]);
  });

  it("consumes catalog.byKind.usageWidget widgets", () => {
    const fixture = mount({ rows: ROWS, catalog: WIDGET_CATALOG });

    expect(
      Array.from(root(fixture).querySelectorAll(".harness-ai-widgets .harness-ai-chip")).map(
        (node) => normalize(node.textContent),
      ),
    ).toEqual(["Spend trend", "Top models"]);
  });

  it("includes explicit usageWidgets input alongside the catalog", () => {
    const fixture = mount({
      rows: ROWS,
      catalog: WIDGET_CATALOG,
      usageWidgets: [{ id: "coverage", label: "Coverage", order: 3 }],
    });

    expect(
      Array.from(root(fixture).querySelectorAll(".harness-ai-widgets .harness-ai-chip")).map(
        (node) => normalize(node.textContent),
      ),
    ).toEqual(["Spend trend", "Top models", "Coverage"]);
  });

  it("renders the empty state with role=status when there are no rows", () => {
    const fixture = mount({ rows: [] });
    const empty = root(fixture).querySelector(".harness-ai-empty");

    expect(empty).not.toBeNull();
    expect(empty?.getAttribute("role")).toBe("status");
    expect(normalize(empty?.textContent)).toBe(
      resolve(en, "harness.ai.usage.empty"),
    );
    expect(root(fixture).querySelector("table")).toBeNull();
  });

  it("renders a role=status loading state instead of the empty state", () => {
    const fixture = mount({ rows: [], loading: true });
    const status = root(fixture).querySelector(".harness-ai-status");

    expect(status).not.toBeNull();
    expect(status?.getAttribute("role")).toBe("status");
    expect(normalize(status?.textContent)).toBe(
      resolve(en, "harness.ai.usage.loading"),
    );
    expect(root(fixture).querySelector(".harness-ai-empty")).toBeNull();
  });

  it("renders a role=alert error state", () => {
    const fixture = mount({ rows: [], error: "network down" });
    const alert = root(fixture).querySelector(".harness-ai-error");

    expect(alert).not.toBeNull();
    expect(alert?.getAttribute("role")).toBe("alert");
    expect(normalize(alert?.textContent)).toBe("network down");
    expect(root(fixture).querySelector(".harness-ai-empty")).toBeNull();
  });
});
