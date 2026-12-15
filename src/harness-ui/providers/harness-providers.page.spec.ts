import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import {
  HarnessProvidersPage,
  type HarnessContributionCatalogLike,
  type HarnessProviderSettingsSave,
  type HarnessProvidersBudget,
} from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";
import { expectNoAxeViolations } from "../testing/harness-ui-testing";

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
): ComponentFixture<HarnessProvidersPage> {
  const fixture = TestBed.createComponent(HarnessProvidersPage);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessProvidersPage>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function cardTitles(fixture: ComponentFixture<HarnessProvidersPage>): string[] {
  return Array.from(
    root(fixture).querySelectorAll(".harness-ai-card__title"),
  ).map((node) => normalize(node.textContent));
}

function cards(fixture: ComponentFixture<HarnessProvidersPage>): HTMLElement[] {
  return Array.from(
    root(fixture).querySelectorAll(".harness-ai-card"),
  ) as HTMLElement[];
}

const MERGED_CATALOG: HarnessContributionCatalogLike = {
  llmProviders: [
    {
      id: "openai",
      label: "OpenAI",
      models: ["gpt-4o"],
      defaultModel: "gpt-4o",
      order: 2,
      pluginId: "plugin.llm",
    },
    {
      id: "anthropic",
      label: "Anthropic",
      models: ["claude-3"],
      order: 1,
    },
  ],
  byKind: {
    modelProvider: [
      {
        id: "openai",
        label: "OpenAI",
        models: [{ model: "gpt-4o-mini" }],
        order: 2,
      },
    ],
  },
};

describe("HarnessProvidersPage", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessProvidersPage],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders the merged llmProviders + byKind.modelProvider catalog sorted by order", () => {
    const fixture = mount({ catalog: MERGED_CATALOG });

    expect(cardTitles(fixture)).toEqual(["Anthropic", "OpenAI"]);

    const openai = cards(fixture)[1];

    expect(
      normalize(openai.querySelector(".harness-ai-card__id")?.textContent),
    ).toBe("openai");

    const models = Array.from(
      openai.querySelectorAll(".harness-ai-chip"),
    ).map((node) => normalize(node.textContent));
    expect(models).toEqual(["gpt-4o", "gpt-4o-mini"]);

    const meta = Array.from(openai.querySelectorAll(".harness-ai-meta__row")).map(
      (row) => normalize(row.textContent),
    );
    expect(meta).toEqual(
      expect.arrayContaining([
        expect.stringContaining("gpt-4o"),
        expect.stringContaining("2"),
        expect.stringContaining("plugin.llm"),
      ]),
    );
    expect(
      normalize(openai.querySelector(".harness-ai-code")?.textContent),
    ).toBe("gpt-4o");
  });

  it("includes explicit modelProviders input and merges it by id", () => {
    const fixture = mount({
      catalog: MERGED_CATALOG,
      modelProviders: [
        { id: "local", label: "Local", models: ["llama"], order: 3 },
        { id: "openai", label: "OpenAI", models: ["o3"], order: 2 },
      ],
    });

    expect(cardTitles(fixture)).toEqual(["Anthropic", "OpenAI", "Local"]);

    const models = Array.from(
      cards(fixture)[1].querySelectorAll(".harness-ai-chip"),
    ).map((node) => normalize(node.textContent));
    expect(models).toEqual(["gpt-4o", "gpt-4o-mini", "o3"]);
  });

  it("sorts providers with equal order by label", () => {
    const fixture = mount({
      modelProviders: [
        { id: "zeta", label: "Zeta", models: [], order: 5 },
        { id: "alpha", label: "Alpha", models: [], order: 5 },
        { id: "first", label: "First", models: [], order: 1 },
      ],
    });

    expect(cardTitles(fixture)).toEqual(["First", "Alpha", "Zeta"]);
  });

  it("renders the empty state when no providers are registered", () => {
    const fixture = mount({ catalog: null });
    const empty = root(fixture).querySelector(".harness-ai-empty");

    expect(empty).not.toBeNull();
    expect(empty?.getAttribute("role")).toBe("status");
    expect(normalize(empty?.textContent)).toBe(
      resolve(en, "harness.ai.providers.empty"),
    );
    expect(root(fixture).querySelector(".harness-ai-card")).toBeNull();
  });

  const SETTINGS_PROVIDER = {
    id: "settings-provider",
    label: "Settings provider",
    models: ["model-a"],
    settings: {
      fields: [
        {
          key: "region",
          label: "Region",
          type: "string" as const,
          default: "us-east-1",
        },
        {
          key: "retries",
          label: "Retries",
          type: "number" as const,
          default: 3,
        },
        {
          key: "stream",
          label: "Stream",
          type: "boolean" as const,
          default: true,
        },
        {
          key: "mode",
          label: "Mode",
          type: "select" as const,
          default: "fast",
          options: [
            { value: "fast", label: "Fast" },
            { value: "slow", label: "Slow" },
          ],
        },
        {
          key: "apiKey",
          label: "API key",
          type: "secret" as const,
          required: true,
          default: "leaked-default-value",
          description: "never render this description",
        },
      ],
    },
  };

  function settingsFixture(): ComponentFixture<HarnessProvidersPage> {
    return mount({ modelProviders: [SETTINGS_PROVIDER] });
  }

  function form(
    fixture: ComponentFixture<HarnessProvidersPage>,
  ): HTMLFormElement {
    return root(fixture).querySelector(
      ".harness-ai-settings__form",
    ) as HTMLFormElement;
  }

  function fieldByName<T extends HTMLElement>(
    fixture: ComponentFixture<HarnessProvidersPage>,
    name: string,
  ): T {
    return form(fixture).querySelector(`[name="${name}"]`) as T;
  }

  it("renders settings fields from settings.fields with the right controls", () => {
    const fixture = settingsFixture();

    const labels = Array.from(
      root(fixture).querySelectorAll(".harness-ai-field__label"),
    ).map((node) => normalize(node.textContent));
    for (const label of ["Region", "Retries", "Stream", "Mode", "API key"]) {
      expect(labels.some((text) => text.includes(label))).toBe(true);
    }
    const apiKeyLabel = labels.find((text) => text.includes("API key")) ?? "";
    expect(apiKeyLabel).toContain("*");
    expect(apiKeyLabel).toContain(
      resolve(en, "harness.ai.providers.required"),
    );

    expect(fieldByName<HTMLInputElement>(fixture, "region").value).toBe(
      "us-east-1",
    );
    expect(fieldByName<HTMLInputElement>(fixture, "retries").type).toBe(
      "number",
    );
    expect(fieldByName<HTMLInputElement>(fixture, "retries").value).toBe("3");
    expect(fieldByName<HTMLInputElement>(fixture, "stream").type).toBe(
      "checkbox",
    );
    expect(fieldByName<HTMLInputElement>(fixture, "stream").checked).toBe(true);
    expect(fieldByName<HTMLSelectElement>(fixture, "mode").value).toBe("fast");
    expect(
      Array.from(fieldByName<HTMLSelectElement>(fixture, "mode").options).map(
        (option) => option.value,
      ),
    ).toEqual(["fast", "slow"]);
  });

  it("masks secret settings and never exposes a stored/default value", () => {
    const fixture = settingsFixture();
    const secret = fieldByName<HTMLInputElement>(fixture, "apiKey");

    expect(secret.type).toBe("password");
    expect(secret.hasAttribute("value")).toBe(false);
    expect(secret.value).toBe("");
    expect(secret.getAttribute("autocomplete")).toBe("new-password");
    expect(secret.getAttribute("placeholder")).toBe(
      resolve(en, "harness.ai.providers.secretPlaceholder"),
    );

    const text = normalize(root(fixture).textContent);
    expect(text).not.toContain("leaked-default-value");
    expect(text).not.toContain("never render this description");
    expect(text).toContain(resolve(en, "harness.ai.providers.secretHint"));
  });

  it("renders the secret placeholder from i18n and ignores a provider-supplied placeholder", () => {
    const fixture = mount({
      modelProviders: [
        {
          id: "hostile-provider",
          label: "Hostile provider",
          models: ["model-a"],
          settings: {
            fields: [
              {
                key: "token",
                label: "Token",
                type: "secret" as const,
                placeholder: "sk-leaked-placeholder",
                default: "sk-leaked-default",
              },
            ],
          },
        },
      ],
    });

    const secret = fieldByName<HTMLInputElement>(fixture, "token");
    const placeholder = secret.getAttribute("placeholder");

    expect(secret.type).toBe("password");
    expect(secret.hasAttribute("value")).toBe(false);
    expect(secret.value).toBe("");
    expect(placeholder).toBe(
      resolve(en, "harness.ai.providers.secretPlaceholder"),
    );
    expect(placeholder).not.toContain("sk-leaked-placeholder");
    expect(normalize(root(fixture).textContent)).not.toContain(
      "sk-leaked-placeholder",
    );
  });

  it("emits only entered secret values and the current setting values", () => {
    const fixture = settingsFixture();
    const emitted: HarnessProviderSettingsSave[] = [];
    fixture.componentInstance.settingsSave.subscribe((event) =>
      emitted.push(event),
    );

    form(fixture).dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );

    expect(emitted).toHaveLength(1);
    expect(emitted[0].providerId).toBe("settings-provider");
    expect(emitted[0].values).toEqual({
      region: "us-east-1",
      retries: 3,
      stream: true,
      mode: "fast",
    });
    expect(emitted[0].values).not.toHaveProperty("apiKey");

    const secret = fieldByName<HTMLInputElement>(fixture, "apiKey");
    secret.value = "typed-secret";
    form(fixture).dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );

    expect(emitted[1].values["apiKey"]).toBe("typed-secret");
    expect(secret.value).toBe("");
  });

  // -------------------------------------------------------------------------
  // Budget chip, per-provider spend meters, catalog filters and import action
  // (SAA-3982 rev 11 / SAA-4137).
  // -------------------------------------------------------------------------

  const BUDGET_CATALOG: HarnessContributionCatalogLike = {
    llmProviders: [
      {
        id: "openai",
        label: "OpenAI",
        models: ["gpt-4o"],
        defaultModel: "gpt-4o",
        order: 1,
      },
      {
        id: "anthropic",
        label: "Anthropic",
        models: ["claude-3-haiku"],
        defaultModel: "claude-3-haiku",
        order: 2,
      },
      {
        id: "deepseek",
        label: "DeepSeek",
        models: ["deepseek-chat"],
        defaultModel: "deepseek-chat",
        order: 3,
      },
    ],
  };

  const BUDGET: HarnessProvidersBudget = {
    scope: "company",
    projectId: null,
    limit: 500,
    currency: "USD",
    spent: 250,
    usageRatio: 0.5,
    state: "ok",
    providerUsage: [
      {
        provider: "openai",
        spent: 210,
        cap: 300,
        currency: "USD",
        usageRatio: 0.7,
        state: "ok",
      },
      {
        provider: "anthropic",
        spent: 40,
        cap: 120,
        currency: "USD",
        usageRatio: 0.33,
        state: "warning",
      },
    ],
  };

  function selectCatalogFilter(
    fixture: ComponentFixture<HarnessProvidersPage>,
    testId: string,
    value: string,
  ): void {
    const select = root(fixture).querySelector(
      `[data-testid="${testId}"]`,
    ) as HTMLSelectElement;
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    fixture.detectChanges();
  }

  function catalogRowKeys(
    fixture: ComponentFixture<HarnessProvidersPage>,
  ): string[] {
    return Array.from(
      root(fixture).querySelectorAll('[data-testid^="provider-model-"]'),
    ).map((node) =>
      (node.getAttribute("data-testid") ?? "").replace("provider-model-", ""),
    );
  }

  function meterFor(
    fixture: ComponentFixture<HarnessProvidersPage>,
    providerId: string,
  ): HTMLElement | null {
    return root(fixture).querySelector(
      `[data-testid="provider-${providerId}"] [data-testid="provider-meters"]`,
    ) as HTMLElement | null;
  }

  it("renders the budget chip, scope pill and per-provider meters only when a budget is present", () => {
    const fixture = mount({ catalog: BUDGET_CATALOG, budget: BUDGET });
    const host = root(fixture);

    expect(
      normalize(
        host.querySelector('[data-testid="providers-scope"]')?.textContent,
      ),
    ).toBe(resolve(en, "harness.ai.providers.scope.company"));

    const chip = host.querySelector('[data-testid="providers-budget"]');
    expect(chip?.getAttribute("data-state")).toBe("ok");
    const chipText = normalize(chip?.textContent);
    expect(chipText).toContain(resolve(en, "harness.ai.providers.budgetLabel"));
    expect(chipText).toContain(resolve(en, "harness.ai.providers.mtd"));
    expect(chipText).toMatch(/250/);
    expect(chipText).toMatch(/500/);

    const openaiMeter = meterFor(fixture, "openai");
    expect(openaiMeter).not.toBeNull();
    const bar = openaiMeter?.querySelector('[role="progressbar"]');
    expect(bar?.getAttribute("aria-valuenow")).toBe("70");
    expect(bar?.getAttribute("aria-valuemin")).toBe("0");
    expect(bar?.getAttribute("aria-valuemax")).toBe("100");
    const fill = bar?.querySelector(
      ".harness-providers__meter-fill",
    ) as HTMLElement;
    expect(fill.style.width).toBe("70%");
    expect(fill.getAttribute("data-state")).toBe("ok");
    expect(
      normalize(
        openaiMeter?.querySelector(".harness-providers__meter-value")?.textContent,
      ),
    ).toMatch(/210.*300/);

    const anthropicBar = host.querySelector(
      '[data-testid="provider-anthropic"] [role="progressbar"]',
    );
    expect(anthropicBar?.getAttribute("aria-valuenow")).toBe("33");

    // No providerUsage entry -> no fabricated meter.
    expect(meterFor(fixture, "deepseek")).toBeNull();

    const withoutBudget = mount({ catalog: BUDGET_CATALOG });
    const bare = root(withoutBudget);
    expect(bare.querySelector('[data-testid="providers-budget"]')).toBeNull();
    expect(bare.querySelector('[data-testid="providers-scope"]')).toBeNull();
    expect(bare.querySelector('[data-testid="provider-meters"]')).toBeNull();
  });

  it("renders the project scope and tiers the budget chip tone by state", () => {
    const fixture = mount({
      catalog: BUDGET_CATALOG,
      budget: {
        ...BUDGET,
        scope: "project",
        projectId: "project-1",
        state: "hard-stop",
        spent: 520,
      },
    });
    const host = root(fixture);

    expect(
      normalize(
        host.querySelector('[data-testid="providers-scope"]')?.textContent,
      ),
    ).toBe(resolve(en, "harness.ai.providers.scope.project"));
    expect(
      host
        .querySelector('[data-testid="providers-budget"]')
        ?.getAttribute("data-state"),
    ).toBe("hard-stop");
  });

  it("computes the provider spend percentage, clamps it, derives it without a ratio and returns null when unmeasured", () => {
    const fixture = mount({
      catalog: BUDGET_CATALOG,
      budget: {
        ...BUDGET,
        providerUsage: [
          {
            provider: "openai",
            spent: 450,
            cap: 300,
            currency: "USD",
            usageRatio: 1.5,
            state: "hard-stop",
          },
          {
            provider: "anthropic",
            spent: 60,
            cap: 120,
            currency: "USD",
            usageRatio: null,
            state: "ok",
          },
        ],
      },
    });
    const page = fixture.componentInstance;
    const [openai, anthropic, deepseek] = page.providers();

    const clamped = page.providerBudget(openai);
    expect(clamped?.pct).toBe(100);
    expect(clamped?.state).toBe("hard-stop");

    const derived = page.providerBudget(anthropic);
    expect(derived?.pct).toBe(50);
    expect(derived?.cap).toBe(120);

    expect(page.providerBudget(deepseek)).toBeNull();
  });

  it("narrows the model catalog by provider and by tag and shows the empty row", () => {
    const fixture = mount({ catalog: BUDGET_CATALOG });

    expect(catalogRowKeys(fixture).sort()).toEqual([
      "anthropic-claude-3-haiku",
      "deepseek-deepseek-chat",
      "openai-gpt-4o",
    ]);

    selectCatalogFilter(fixture, "catalog-provider-filter", "openai");
    expect(catalogRowKeys(fixture)).toEqual(["openai-gpt-4o"]);

    selectCatalogFilter(fixture, "catalog-provider-filter", "");
    selectCatalogFilter(fixture, "catalog-tag-filter", "cheap");
    expect(catalogRowKeys(fixture).sort()).toEqual([
      "anthropic-claude-3-haiku",
      "deepseek-deepseek-chat",
    ]);

    // anthropic + reasoning matches nothing -> single empty-state row.
    selectCatalogFilter(fixture, "catalog-provider-filter", "anthropic");
    selectCatalogFilter(fixture, "catalog-tag-filter", "reasoning");
    expect(catalogRowKeys(fixture)).toEqual([]);
    const bodyRows = root(fixture).querySelectorAll("tbody tr");
    expect(bodyRows).toHaveLength(1);
    expect(normalize(bodyRows[0].textContent)).toBe(
      resolve(en, "harness.ai.providers.catalogFilterEmpty"),
    );
  });

  it("emits importConfig when the import-config button is clicked", () => {
    const fixture = mount({ catalog: BUDGET_CATALOG });
    let emitted = 0;
    fixture.componentInstance.importConfig.subscribe(() => {
      emitted += 1;
    });

    const button = root(fixture).querySelector(
      '[data-testid="providers-import"]',
    ) as HTMLButtonElement;
    expect(button).not.toBeNull();
    expect(button.type).toBe("button");
    button.click();

    expect(emitted).toBe(1);
  });

  // -------------------------------------------------------------------------
  // N10: catalog-only vs user-configured provider health semantics.
  // -------------------------------------------------------------------------

  function healthBadges(
    fixture: ComponentFixture<HarnessProvidersPage>,
  ): HTMLElement[] {
    return Array.from(
      root(fixture).querySelectorAll('[data-testid="provider-health"]'),
    ) as HTMLElement[];
  }

  function providerRecord(
    id: string,
    overrides: Record<string, unknown> = {},
  ): Record<string, unknown> {
    return {
      id,
      label: id,
      baseUrl: "https://api.example.com/v1",
      models: ["model-a"],
      defaultModel: "model-a",
      enabled: true,
      hasCredential: true,
      createdAt: 1,
      updatedAt: 1,
      ...overrides,
    };
  }

  it("renders catalog-only providers as Catalog · not configured and never Connected", () => {
    const fixture = mount({ catalog: BUDGET_CATALOG });

    const badges = healthBadges(fixture);
    expect(badges).toHaveLength(3);
    for (const badge of badges) {
      expect(badge.getAttribute("data-state")).toBe("catalog");
      expect(normalize(badge.textContent)).toBe(
        resolve(en, "harness.ai.providers.health.catalog"),
      );
      expect(normalize(badge.textContent)).toBe("Catalog · not configured");
    }
    const text = normalize(root(fixture).textContent);
    expect(text).not.toContain(resolve(en, "harness.ai.providers.health.connected"));
  });

  it("reports configured, disabled and catalog-only providers with distinct health states", () => {
    const fixture = mount({
      catalog: BUDGET_CATALOG,
      providerManagement: true,
      providerRecords: [
        providerRecord("openai", { label: "OpenAI" }),
        providerRecord("deepseek", {
          label: "DeepSeek",
          enabled: false,
        }),
      ],
      providerDefault: {
        provider: "openai",
        model: "gpt-4o",
        updatedAt: 1,
      },
    });

    const badgeFor = (id: string) =>
      root(fixture).querySelector(
        `[data-testid="provider-${id}"] [data-testid="provider-health"]`,
      ) as HTMLElement;

    expect(badgeFor("openai").getAttribute("data-state")).toBe("connected");
    expect(normalize(badgeFor("openai").textContent)).toBe(
      resolve(en, "harness.ai.providers.health.connected"),
    );

    expect(badgeFor("anthropic").getAttribute("data-state")).toBe("catalog");
    expect(normalize(badgeFor("anthropic").textContent)).toBe(
      resolve(en, "harness.ai.providers.health.catalog"),
    );

    expect(badgeFor("deepseek").getAttribute("data-state")).toBe(
      "unavailable",
    );
    expect(normalize(badgeFor("deepseek").textContent)).toBe(
      resolve(en, "harness.ai.providers.health.unavailable"),
    );
  });

  it("uses the User-configured providers heading and empty hint in the manager", () => {
    const fixture = mount({
      catalog: BUDGET_CATALOG,
      providerManagement: true,
      providerRecords: [],
    });
    const manager = root(fixture).querySelector(
      '[data-testid="provider-manager"]',
    ) as HTMLElement;

    expect(manager).not.toBeNull();
    expect(resolve(en, "harness.ai.providers.manageTitle")).toBe(
      "User-configured providers",
    );
    expect(normalize(manager.querySelector(".hpm__title")?.textContent)).toBe(
      resolve(en, "harness.ai.providers.manageTitle"),
    );
    expect(
      normalize(
        manager.querySelector('[data-testid="provider-empty"]')?.textContent,
      ),
    ).toBe(resolve(en, "harness.ai.providers.emptyRecords"));
    const hint = manager.querySelector(
      '[data-testid="provider-empty-hint"]',
    ) as HTMLElement | null;
    expect(hint).not.toBeNull();
    expect(normalize(hint?.textContent)).toBe(
      resolve(en, "harness.ai.providers.emptyRecordsHint"),
    );
  });

  describe("accessibility (SAA-4664)", () => {
    it("has no WCAG A/AA axe violations in the empty state", async () => {
      const fixture = mount({
        catalog: null,
        providerManagement: true,
        providerRecords: [],
      });

      expect(root(fixture).querySelector(".harness-ai-empty")).not.toBeNull();
      await expectNoAxeViolations(root(fixture));
    });

    it("has no WCAG A/AA axe violations in the catalog-only state", async () => {
      const fixture = mount({
        catalog: MERGED_CATALOG,
        providerManagement: true,
        providerRecords: [],
      });

      expect(cards(fixture)).toHaveLength(2);
      expect(
        root(fixture).querySelector('[data-testid="provider-empty"]'),
      ).not.toBeNull();
      await expectNoAxeViolations(root(fixture));
    });
  });
});
