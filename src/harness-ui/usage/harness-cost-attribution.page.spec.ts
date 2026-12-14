import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import {
  HarnessCostAttributionPage,
  type HarnessProviderLimit,
} from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";
import { costRow } from "../evals/eval-fixtures";

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang("en");
  translate.use("en");
  translate.setTranslation("en", en, true);
}

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<HarnessCostAttributionPage> {
  const fixture = TestBed.createComponent(HarnessCostAttributionPage);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessCostAttributionPage>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessCostAttributionPage>,
  testId: string,
): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function money(value: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(value);
}

function count(value: number): string {
  return new Intl.NumberFormat().format(value);
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\r" || char === "\n") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const ROWS = [
  costRow({
    id: "row-1",
    projectId: "project-1",
    provider: "openai",
    model: "gpt-4o",
    inputTokens: 100,
    outputTokens: 200,
    totalCost: 1.5,
  }),
  costRow({
    id: "row-2",
    projectId: "project-1",
    provider: "openai",
    model: "gpt-4o",
    inputTokens: 50,
    outputTokens: 60,
    totalCost: 0.5,
  }),
  costRow({
    id: "row-3",
    projectId: "project-2",
    provider: "anthropic",
    model: "claude-3",
    inputTokens: 10,
    outputTokens: 20,
    totalCost: 2,
  }),
  costRow({
    id: "row-4",
    projectId: "project-1",
    provider: "openai",
    model: "gpt-4o",
    inputTokens: 5,
    outputTokens: 5,
    totalCost: 1,
    currency: "EUR",
  }),
];

const BUDGET = { currency: "USD", limit: 10, spent: 9.5 };
const LIMITS: HarnessProviderLimit[] = [
  { id: "openai", label: "OpenAI", used: 9, limit: 10 },
  { id: "anthropic", label: "Anthropic", used: 10, limit: 10 },
];

describe("HarnessCostAttributionPage", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessCostAttributionPage],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders spend, token, call and average-cost KPIs per currency", () => {
    const fixture = mount({ rows: ROWS });

    expect(byTestId(fixture, "usage-cost-page")).not.toBeNull();
    expect(byTestId(fixture, "usage-cost-tiles")).not.toBeNull();
    expect(byTestId(fixture, "usage-cost-calls")?.textContent).toContain(
      count(4),
    );

    expect(byTestId(fixture, "usage-cost-total-USD")?.textContent).toContain(
      money(4, "USD"),
    );
    expect(byTestId(fixture, "usage-cost-total-USD")?.textContent).toContain(
      count(3),
    );
    expect(byTestId(fixture, "usage-cost-total-EUR")?.textContent).toContain(
      money(1, "EUR"),
    );
    expect(byTestId(fixture, "usage-cost-tokens")?.textContent).toContain(
      count(165),
    );
    expect(byTestId(fixture, "usage-cost-tokens")?.textContent).toContain(
      count(285),
    );
    expect(byTestId(fixture, "usage-cost-avg")?.textContent).toContain(
      money(1, "EUR"),
    );
  });

  it("folds rows into project → model attribution sorted by spend", () => {
    const fixture = mount({ rows: ROWS });

    expect(byTestId(fixture, "usage-cost-empty")).toBeNull();

    const first = byTestId(fixture, "usage-cost-row-project-1-openai-gpt-4o");
    const second = byTestId(
      fixture,
      "usage-cost-row-project-2-anthropic-claude-3",
    );
    expect(first).not.toBeNull();
    expect(second).not.toBeNull();

    const cells = Array.from(first!.querySelectorAll("td")).map((cell) =>
      normalize(cell.textContent),
    );
    expect(cells).toEqual([
      "project-1",
      "gpt-4o",
      "openai",
      count(3),
      count(155),
      count(265),
      money(3, "USD"),
      money(1, "USD"),
    ]);

    const rows = Array.from(
      byTestId(fixture, "usage-cost-attribution")?.querySelectorAll("tbody tr") ??
        [],
    );
    expect(rows[0]).toBe(first);
    expect(rows[1]).toBe(second);
  });

  it("renders the budget meter and hard-stop threshold", () => {
    const fixture = mount({ rows: ROWS, budget: BUDGET });

    const budget = byTestId(fixture, "usage-cost-budget");
    expect(budget).not.toBeNull();
    expect(
      budget?.querySelector('[role="progressbar"]')?.getAttribute(
        "aria-valuenow",
      ),
    ).toBe("95");
    expect(budget?.textContent).toContain(money(9.5, "USD"));
    expect(budget?.textContent).toContain(money(10, "USD"));
    expect(budget?.textContent).not.toContain("hard stop");

    fixture.componentRef.setInput("budget", { ...BUDGET, spent: 10 });
    fixture.detectChanges();
    expect(byTestId(fixture, "usage-cost-budget")?.textContent).toContain(
      "hard stop",
    );

    // Guardrail card carries the hard-stop and ask-first toggles.
    expect(byTestId(fixture, "usage-guardrail-hard-stop")).not.toBeNull();
    expect(byTestId(fixture, "usage-guardrail-ask-first")).not.toBeNull();
  });

  it("renders the project → task → agent drill-down from attributed rows", () => {
    const rows = [
      costRow({
        id: "drill-1",
        projectId: "project-1",
        taskId: "task-1",
        agentId: "agent-1",
        provider: "openai",
        model: "gpt-4o",
        totalCost: 1.5,
      }),
      costRow({
        id: "drill-2",
        projectId: "project-1",
        taskId: "task-1",
        agentId: "agent-2",
        provider: "openai",
        model: "gpt-4o",
        totalCost: 0.5,
      }),
      costRow({
        id: "drill-3",
        projectId: "project-2",
        taskId: "task-2",
        agentId: "agent-3",
        provider: "anthropic",
        model: "claude-3",
        totalCost: 2,
      }),
    ];
    const fixture = mount({ rows });

    expect(byTestId(fixture, "usage-cost-drilldown")).not.toBeNull();
    expect(
      byTestId(fixture, "usage-cost-drill-project-project-1"),
    ).not.toBeNull();
    expect(
      byTestId(fixture, "usage-cost-drill-project-project-2"),
    ).not.toBeNull();
    expect(
      byTestId(fixture, "usage-cost-drill-task-project-1-task-1"),
    ).not.toBeNull();
    expect(
      byTestId(fixture, "usage-cost-drill-agent-project-1-task-1-agent-1"),
    ).not.toBeNull();
    expect(
      byTestId(fixture, "usage-cost-drill-agent-project-1-task-1-agent-2"),
    ).not.toBeNull();

    const project = byTestId(fixture, "usage-cost-drill-project-project-1");
    expect(normalize(project?.querySelector("summary")?.textContent)).toContain(
      "project-1",
    );
    // Drill-down total reconciles with the flat attribution total (1.5 + 0.5).
    expect(normalize(project?.textContent)).toContain(money(2, "USD"));
  });

  it("renders daily stacked spend and per-project / per-model breakdowns", () => {
    const rows = [
      costRow({
        id: "stack-1",
        projectId: "project-1",
        taskId: "task-1",
        agentId: "agent-1",
        provider: "openai",
        model: "gpt-4o",
        totalCost: 1,
        createdAt: "2026-01-02T03:04:05.000Z",
      }),
      costRow({
        id: "stack-2",
        projectId: "project-1",
        taskId: "task-1",
        agentId: "agent-1",
        provider: "openai",
        model: "gpt-4o",
        totalCost: 0.5,
        createdAt: "2026-01-03T03:04:05.000Z",
      }),
      costRow({
        id: "stack-3",
        projectId: "project-2",
        taskId: "task-2",
        agentId: "agent-2",
        provider: "anthropic",
        model: "claude-3",
        totalCost: 2,
        createdAt: "2026-01-03T04:04:05.000Z",
      }),
    ];
    const fixture = mount({ rows });

    const byProject = byTestId(fixture, "usage-cost-by-project");
    expect(byProject).not.toBeNull();
    expect(byTestId(fixture, "usage-cost-project-project-1")).not.toBeNull();
    expect(byTestId(fixture, "usage-cost-project-project-2")).not.toBeNull();
    expect(normalize(byProject?.textContent)).toContain("project-1");
    expect(normalize(byProject?.textContent)).toContain("project-2");

    const byModel = byTestId(fixture, "usage-cost-by-model");
    expect(byModel).not.toBeNull();
    expect(byTestId(fixture, "usage-cost-model-gpt-4o")).not.toBeNull();
    expect(byTestId(fixture, "usage-cost-model-claude-3")).not.toBeNull();

    expect(byTestId(fixture, "usage-cost-daily-stacked")).not.toBeNull();
    // One stacked column per distinct day (2026-01-02 and 2026-01-03).
    expect(
      root(fixture).querySelectorAll('[data-testid^="usage-cost-stacked-"]')
        .length,
    ).toBe(2);
  });

  it("renders provider usage limits with clamped percentages", () => {
    const fixture = mount({ rows: ROWS, providerLimits: LIMITS });

    expect(
      byTestId(fixture, "usage-cost-limit-openai")?.textContent,
    ).toContain("90%");
    expect(
      byTestId(fixture, "usage-cost-limit-anthropic")?.textContent,
    ).toContain("100%");
  });

  it("renders the empty attribution state with zero KPIs", () => {
    const fixture = mount();

    expect(byTestId(fixture, "usage-cost-empty")).not.toBeNull();
    expect(byTestId(fixture, "usage-cost-calls")?.textContent).toContain("0");
    expect(byTestId(fixture, "usage-cost-avg")?.textContent).toContain("—");
    expect(byTestId(fixture, "usage-cost-budget")).toBeNull();
    expect(byTestId(fixture, "usage-cost-provider-limits")).toBeNull();
  });

  it("renders the error input as an alert", () => {
    const fixture = mount({ error: "cost ledger unavailable" });

    expect(root(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      "cost ledger unavailable",
    );
  });

  it("neutralizes spreadsheet formula injection in CSV export cells", () => {
    const adversarial = [
      '=HYPERLINK("http://x","x")',
      "+1",
      "-1",
      "@cmd",
      "\tleading-tab",
      "\rleading-cr",
    ];
    const rows = [
      costRow({
        id: "normal",
        provider: "openai",
        model: "gpt-4o",
        totalCost: 1,
      }),
      ...adversarial.map((value, index) =>
        costRow({
          id: `adv-${index}`,
          provider: value,
          model: value,
          totalCost: 1,
        }),
      ),
    ];
    const fixture = mount({ rows });
    const downloads: Array<{ filename: string; content: string }> = [];
    const instance = fixture.componentInstance as unknown as {
      exportUsage: (format: "csv" | "json") => void;
      downloadFile: (filename: string, mime: string, content: string) => void;
    };
    instance.downloadFile = (filename, _mime, content) => {
      downloads.push({ filename, content });
    };

    instance.exportUsage("csv");

    expect(downloads).toHaveLength(1);
    const table = parseCsv(downloads[0].content);
    const header = table[0];
    const idColumn = header.indexOf("id");
    const providerColumn = header.indexOf("provider");
    const modelColumn = header.indexOf("model");
    expect(providerColumn).toBeGreaterThanOrEqual(0);
    expect(modelColumn).toBeGreaterThanOrEqual(0);

    const byId = new Map(
      table.slice(1).map((cells) => [cells[idColumn], cells]),
    );

    const normal = byId.get("normal");
    expect(normal).toBeDefined();
    expect(normal![providerColumn]).toBe("openai");
    expect(normal![modelColumn]).toBe("gpt-4o");

    adversarial.forEach((value, index) => {
      const cells = byId.get(`adv-${index}`);
      expect(cells).toBeDefined();
      expect(cells![providerColumn].startsWith("'")).toBe(true);
      expect(cells![modelColumn].startsWith("'")).toBe(true);
      expect(cells![providerColumn].slice(1)).toBe(value);
      expect(cells![modelColumn].slice(1)).toBe(value);
    });
  });
});
