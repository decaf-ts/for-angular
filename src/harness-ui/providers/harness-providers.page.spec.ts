import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import {
  HarnessProvidersPage,
  type HarnessContributionCatalogLike,
  type HarnessProviderSettingsSave,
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
});
