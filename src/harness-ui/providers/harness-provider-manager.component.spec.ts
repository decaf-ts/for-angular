import { ComponentFixture, TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import {
  HarnessProviderManagerComponent,
  HarnessProvidersPage,
  isValidCredentialReference,
  normalizeCredentialReference,
  parseProviderModels,
  PROVIDER_ID_PATTERN,
  RESERVED_PROVIDER_IDS,
  slugifyProviderId,
  validateProviderDraft,
  type HarnessContributionCatalogLike,
  type HarnessProviderConnectionTestResult,
  type HarnessProviderDefault,
  type HarnessProviderDraft,
  type HarnessProviderRemovalResult,
  type HarnessProviderUpdateRequest,
  type HarnessProviderView,
  type HarnessProviderWriteRequest,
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

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function record(overrides: Partial<HarnessProviderView> = {}): HarnessProviderView {
  const id = overrides.id ?? "custom-openai";
  return {
    id,
    label: `Provider ${id}`,
    baseUrl: "https://api.example.com/v1",
    models: ["model-a", "model-b"],
    defaultModel: "model-a",
    enabled: true,
    hasCredential: true,
    createdAt: 1,
    updatedAt: 2,
    ...overrides,
  };
}

function draft(overrides: Partial<HarnessProviderDraft> = {}): HarnessProviderDraft {
  return {
    id: "custom-openai",
    label: "Custom OpenAI",
    baseUrl: "https://api.example.com/v1",
    models: ["model-a", "model-b"],
    defaultModel: "model-a",
    enabled: true,
    ...overrides,
  };
}

describe("provider draft helpers", () => {
  describe("validateProviderDraft", () => {
    it("requires a non-blank label", () => {
      expect(validateProviderDraft(draft({ label: "" })).label).toBe(
        "label.required",
      );
      expect(validateProviderDraft(draft({ label: "   " })).label).toBe(
        "label.required",
      );
      expect(validateProviderDraft(draft({ label: "Custom" })).label).toBeUndefined();
    });

    it("accepts only an https base URL without embedded credentials", () => {
      expect(
        validateProviderDraft(draft({ baseUrl: "https://api.example.com/v1" }))
          .baseUrl,
      ).toBeUndefined();

      expect(
        validateProviderDraft(draft({ baseUrl: "http://api.example.com" })).baseUrl,
      ).toBe("baseUrl.invalid");
      expect(
        validateProviderDraft(
          draft({ baseUrl: "https://user:pass@api.example.com" }),
        ).baseUrl,
      ).toBe("baseUrl.invalid");
      expect(
        validateProviderDraft(draft({ baseUrl: "https://user@api.example.com" }))
          .baseUrl,
      ).toBe("baseUrl.invalid");
      expect(
        validateProviderDraft(draft({ baseUrl: "" })).baseUrl,
      ).toBe("baseUrl.required");
    });

    it("requires at least one model and rejects whitespace/blank/overlong ids", () => {
      expect(validateProviderDraft(draft({ models: [] })).models).toBe(
        "models.required",
      );
      expect(validateProviderDraft(draft({ models: ["model a"] })).models).toBe(
        "models.invalid",
      );
      expect(validateProviderDraft(draft({ models: ["  ", "ok"] })).models).toBe(
        "models.invalid",
      );
      expect(
        validateProviderDraft(draft({ models: ["a".repeat(201)] })).models,
      ).toBe("models.invalid");
      expect(
        validateProviderDraft(draft({ models: ["model-a"] })).models,
      ).toBeUndefined();
    });

    it("requires the default model to be in the model list", () => {
      expect(
        validateProviderDraft(draft({ defaultModel: "model-c" })).defaultModel,
      ).toBe("defaultModel.invalid");
      expect(
        validateProviderDraft(draft({ defaultModel: "model-b" })).defaultModel,
      ).toBeUndefined();
      expect(
        validateProviderDraft(draft({ defaultModel: "" })).defaultModel,
      ).toBeUndefined();
    });

    it("validates the id pattern, reserved names and duplicates", () => {
      expect(PROVIDER_ID_PATTERN.test("custom-openai")).toBe(true);
      expect(RESERVED_PROVIDER_IDS).toEqual(["deepseek", "mock"]);

      expect(validateProviderDraft(draft({ id: "" })).id).toBe("id.required");
      expect(validateProviderDraft(draft({ id: "1abc" })).id).toBe("id.invalid");
      expect(validateProviderDraft(draft({ id: "A" })).id).toBe("id.invalid");
      expect(validateProviderDraft(draft({ id: "a" })).id).toBe("id.invalid");
      expect(validateProviderDraft(draft({ id: "deepseek" })).id).toBe(
        "id.invalid",
      );
      expect(validateProviderDraft(draft({ id: "mock" })).id).toBe("id.invalid");
      expect(
        validateProviderDraft(draft({ id: "taken" }), {
          existingIds: ["taken"],
        }).id,
      ).toBe("id.duplicate");
      expect(
        validateProviderDraft(draft({ id: "taken" }), {
          existingIds: ["other"],
        }).id,
      ).toBeUndefined();
    });

    it("accepts reference tokens only and requires one on create unless stored", () => {
      expect(
        validateProviderDraft(
          draft({ credentialRef: "${credential:OPENAI_KEY}" }),
        ).credential,
      ).toBeUndefined();
      expect(
        validateProviderDraft(draft({ credentialRef: "secretRef:OPENAI_KEY" }))
          .credential,
      ).toBeUndefined();

      expect(
        validateProviderDraft(draft({ credentialRef: "sk-raw-key-material" }))
          .credential,
      ).toBe("credential.invalid");

      expect(
        validateProviderDraft(draft({ credentialRef: "" }), {
          requireCredential: true,
        }).credential,
      ).toBe("credential.required");
      expect(
        validateProviderDraft(draft({ credentialRef: "" }), {
          requireCredential: true,
          hasStoredCredential: true,
        }).credential,
      ).toBeUndefined();
      expect(
        validateProviderDraft(draft({ credentialRef: "" }), {
          requireCredential: false,
        }).credential,
      ).toBeUndefined();
    });

    it("returns an empty object for a fully valid draft", () => {
      expect(
        validateProviderDraft(
          draft({ credentialRef: "${credential:OPENAI_KEY}" }),
        ),
      ).toEqual({});
    });

    it("accepts dot-separated provider ids such as pdm.ai", () => {
      expect(PROVIDER_ID_PATTERN.test("pdm.ai")).toBe(true);
      expect(slugifyProviderId("pdm.ai")).toBe("pdm.ai");
      expect(
        validateProviderDraft(
          draft({
            id: "pdm.ai",
            label: "pdm.ai",
            credentialRef: "${credential:PDM_AI_KEY}",
          }),
        ),
      ).toEqual({});
    });
  });

  it("parseProviderModels trims, splits on commas/newlines and dedupes", () => {
    expect(parseProviderModels(" a, b\n a , c ")).toEqual(["a", "b", "c"]);
    expect(parseProviderModels("")).toEqual([]);
    expect(parseProviderModels(" , \n ")).toEqual([]);
  });

  it("slugifyProviderId always derives a pattern-valid id", () => {
    expect(slugifyProviderId("My Cool Provider!")).toBe("my-cool-provider");
    expect(slugifyProviderId("  X  ")).toBe("provider-x");
    expect(slugifyProviderId("123abc")).toBe("abc");
    for (const label of ["My Cool Provider!", "X", "123abc", ""]) {
      expect(PROVIDER_ID_PATTERN.test(slugifyProviderId(label))).toBe(true);
    }
  });

  it("normalizeCredentialReference canonicalises references and rejects keys", () => {
    expect(normalizeCredentialReference("${credential:NAME}")).toBe(
      "${credential:NAME}",
    );
    expect(normalizeCredentialReference("secretRef:NAME")).toBe(
      "${credential:NAME}",
    );
    expect(normalizeCredentialReference("SECRETREF:NAME")).toBe(
      "${credential:NAME}",
    );
    expect(normalizeCredentialReference("sk-raw-key")).toBeUndefined();
    expect(normalizeCredentialReference("")).toBeUndefined();

    expect(isValidCredentialReference("${credential:NAME}")).toBe(true);
    expect(isValidCredentialReference("secretRef:NAME")).toBe(true);
    expect(isValidCredentialReference("sk-raw-key")).toBe(false);
  });
});

describe("HarnessProviderManagerComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessProviderManagerComponent],
      providers: [provideTranslateService()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    inputs: Record<string, unknown> = {},
  ): ComponentFixture<HarnessProviderManagerComponent> {
    const fixture = TestBed.createComponent(HarnessProviderManagerComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  function host(fixture: ComponentFixture<unknown>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function byTestId(fixture: ComponentFixture<unknown>, id: string): HTMLElement | null {
    return host(fixture).querySelector(`[data-testid="${id}"]`) as HTMLElement | null;
  }

  describe("redaction", () => {
    it("never renders an existing reference/key and keeps the credential input blank on edit", () => {
      const view = record({
        id: "custom-secret",
        hasCredential: true,
        credentialRef: "${credential:CUSTOM_SECRET_KEY}",
      });
      const fixture = mount({ records: [view] });
      const root = host(fixture);

      expect(normalize(root.textContent)).toContain(
        resolve(en, "harness.ai.providers.credentialConfigured"),
      );
      expect(root.textContent).not.toContain("CUSTOM_SECRET_KEY");
      expect(root.textContent).not.toContain("credential:");

      (byTestId(fixture, "provider-edit-custom-secret") as HTMLButtonElement).click();
      fixture.detectChanges();

      const credential = byTestId(
        fixture,
        "provider-form-credential",
      ) as HTMLInputElement;
      expect(credential.type).toBe("password");
      expect(credential.value).toBe("");
      expect(credential.hasAttribute("value")).toBe(false);
      expect(credential.getAttribute("autocomplete")).toBe("new-password");
      expect(normalize(root.textContent)).toContain(
        resolve(en, "harness.ai.providers.credentialKeepHint"),
      );
      expect(root.textContent).not.toContain("CUSTOM_SECRET_KEY");
      expect(root.textContent).not.toContain("credential:");
    });

    it('only shows "Configured · not shown" when hasCredential is true', () => {
      const withCredential = mount({
        records: [record({ id: "has-cred", hasCredential: true })],
      });
      const configuredText = normalize(host(withCredential).textContent);
      expect(configuredText).toContain(
        resolve(en, "harness.ai.providers.credentialConfigured"),
      );
      expect(configuredText).not.toContain(
        resolve(en, "harness.ai.providers.credentialMissing"),
      );

      const withoutCredential = mount({
        records: [record({ id: "no-cred", hasCredential: false })],
      });
      const missingText = normalize(host(withoutCredential).textContent);
      expect(missingText).toContain(
        resolve(en, "harness.ai.providers.credentialMissing"),
      );
      expect(missingText).not.toContain(
        resolve(en, "harness.ai.providers.credentialConfigured"),
      );
    });

    it("blocks an invalid submission and shows inline errors without emitting", () => {
      const fixture = mount({ records: [] });
      const emitted: unknown[] = [];
      fixture.componentInstance.create.subscribe((event) => emitted.push(event));

      (byTestId(fixture, "provider-add-custom") as HTMLButtonElement).click();
      fixture.detectChanges();
      fixture.componentInstance.formId.set("BAD ID");
      fixture.componentInstance.formLabel.set("Custom");
      fixture.detectChanges();

      (byTestId(fixture, "provider-form") as HTMLFormElement).dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();

      expect(emitted).toHaveLength(0);
      expect(
        byTestId(fixture, "provider-form-id")?.getAttribute("aria-invalid"),
      ).toBe("true");
    });
  });

  describe("submit feedback and form preservation", () => {
    function fillPdmForm(fixture: ComponentFixture<HarnessProviderManagerComponent>): void {
      const component = fixture.componentInstance;
      component.formId.set("pdm.ai");
      component.formLabel.set("pdm.ai");
      component.formBaseUrl.set("https://router.ai.pdmfc.com/v1");
      component.formModels.set("pdm-model");
      component.formDefaultModel.set("pdm-model");
      component.formApiKey.set("pdm-raw-key-value");
      fixture.detectChanges();
    }

    it("shows inline validation errors and keeps entered values without emitting", () => {
      const fixture = mount({ records: [], requireCredential: true });
      const emitted: unknown[] = [];
      fixture.componentInstance.create.subscribe((event) => emitted.push(event));

      (byTestId(fixture, "provider-add-custom") as HTMLButtonElement).click();
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.formId.set("pdm.ai");
      component.formLabel.set("pdm.ai");
      component.formBaseUrl.set("http://insecure.example.com/v1");
      component.formModels.set("pdm-model");
      fixture.detectChanges();

      (byTestId(fixture, "provider-form") as HTMLFormElement).dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();

      expect(emitted).toHaveLength(0);
      const form = byTestId(fixture, "provider-form");
      expect(form).not.toBeNull();
      expect(
        byTestId(fixture, "provider-form-id")?.getAttribute("aria-invalid"),
      ).toBeNull();
      expect(
        byTestId(fixture, "provider-form-base-url")?.getAttribute("aria-invalid"),
      ).toBe("true");
      expect(
        byTestId(fixture, "provider-form-credential")?.getAttribute("aria-invalid"),
      ).toBe("true");
      const errors = Array.from(
        host(fixture).querySelectorAll(".hpm__field-error"),
      ).map((node) => normalize(node.textContent));
      expect(errors).toContain(resolve(en, "harness.ai.providers.invalidBaseUrl"));
      expect(errors).toContain(resolve(en, "harness.ai.providers.credentialRequired"));
      expect(
        (byTestId(fixture, "provider-form-id") as HTMLInputElement).value,
      ).toBe("pdm.ai");
      expect(
        (byTestId(fixture, "provider-form-base-url") as HTMLInputElement).value,
      ).toBe("http://insecure.example.com/v1");
    });

    it("keeps the form open with values after a valid submit until successMessage is published", () => {
      const fixture = mount({ records: [], requireCredential: true });
      const emitted: HarnessProviderWriteRequest[] = [];
      fixture.componentInstance.create.subscribe((event) => emitted.push(event));

      (byTestId(fixture, "provider-add-custom") as HTMLButtonElement).click();
      fixture.detectChanges();
      fillPdmForm(fixture);

      (byTestId(fixture, "provider-form") as HTMLFormElement).dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();

      expect(emitted).toHaveLength(1);
      expect(emitted[0]).toMatchObject({
        id: "pdm.ai",
        label: "pdm.ai",
        baseUrl: "https://router.ai.pdmfc.com/v1",
        models: ["pdm-model"],
        defaultModel: "pdm-model",
        apiKey: "pdm-raw-key-value",
      });
      expect(byTestId(fixture, "provider-form")).not.toBeNull();
      expect(
        (byTestId(fixture, "provider-form-id") as HTMLInputElement).value,
      ).toBe("pdm.ai");
      expect(
        (byTestId(fixture, "provider-form-api-key") as HTMLInputElement).value,
      ).toBe("pdm-raw-key-value");

      fixture.componentRef.setInput("submitError", "HTTP 502: save failed");
      fixture.detectChanges();
      const error = byTestId(fixture, "provider-submit-error");
      expect(normalize(error?.textContent)).toContain("HTTP 502: save failed");
      expect(byTestId(fixture, "provider-form")).not.toBeNull();

      fixture.componentRef.setInput("successMessage", "Provider configured.");
      fixture.detectChanges();
      fixture.detectChanges();
      expect(byTestId(fixture, "provider-form")).toBeNull();
    });
  });

  describe("create + update intents", () => {
    it("emits a create draft for a valid add form", () => {
      const fixture = mount({ records: [] });
      const emitted: HarnessProviderWriteRequest[] = [];
      fixture.componentInstance.create.subscribe((event) => emitted.push(event));

      (byTestId(fixture, "provider-add-custom") as HTMLButtonElement).click();
      fixture.detectChanges();
      const c = fixture.componentInstance;
      c.formId.set("custom-openai");
      c.formLabel.set("Custom OpenAI");
      c.formBaseUrl.set("https://api.example.com/v1");
      c.formModels.set("model-a, model-b");
      c.formDefaultModel.set("model-b");
      c.formCredential.set("${credential:CUSTOM_OPENAI_KEY}");
      fixture.detectChanges();

      (byTestId(fixture, "provider-form") as HTMLFormElement).dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();

      expect(emitted).toHaveLength(1);
      expect(emitted[0]).toEqual({
        id: "custom-openai",
        label: "Custom OpenAI",
        baseUrl: "https://api.example.com/v1",
        models: ["model-a", "model-b"],
        defaultModel: "model-b",
        enabled: true,
        credentialRef: "${credential:CUSTOM_OPENAI_KEY}",
      });
    });

    it("emits an update body for an edited provider without resending the credential", () => {
      const view = record({ id: "custom-openai", hasCredential: true });
      const fixture = mount({ records: [view] });
      const emitted: Array<{
        id: string;
        body: HarnessProviderUpdateRequest;
      }> = [];
      fixture.componentInstance.update.subscribe((event) => emitted.push(event));

      (byTestId(fixture, "provider-edit-custom-openai") as HTMLButtonElement).click();
      fixture.detectChanges();
      fixture.componentInstance.formLabel.set("Renamed provider");
      fixture.detectChanges();

      (byTestId(fixture, "provider-form") as HTMLFormElement).dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();

      expect(emitted).toHaveLength(1);
      expect(emitted[0].id).toBe("custom-openai");
      expect(emitted[0].body).toMatchObject({
        label: "Renamed provider",
        baseUrl: view.baseUrl,
        models: [...view.models],
        enabled: true,
      });
      expect(emitted[0].body).not.toHaveProperty("credentialRef");
    });
  });

  describe("default write", () => {
    it("emits the selected model and badges the current default row", () => {
      const view = record({ id: "custom-openai", models: ["model-a", "model-b"] });
      const selection: HarnessProviderDefault = {
        provider: "custom-openai",
        model: "model-a",
        updatedAt: 3,
      };
      const fixture = mount({ records: [view], defaultSelection: selection });
      const emitted: Array<{ provider: string; model: string }> = [];
      fixture.componentInstance.defaultSet.subscribe((event) => emitted.push(event));

      const row = byTestId(fixture, "provider-record-custom-openai") as HTMLElement;
      expect(normalize(row.textContent)).toContain(
        resolve(en, "harness.ai.providers.defaultBadge"),
      );

      const select = row.querySelector(".hpm__default select") as HTMLSelectElement;
      select.value = "model-b";
      (byTestId(
        fixture,
        "provider-set-default-custom-openai",
      ) as HTMLButtonElement).click();

      expect(emitted).toEqual([{ provider: "custom-openai", model: "model-b" }]);
    });

    it("falls back to the record default model when no model is chosen", () => {
      const view = record({ id: "custom-openai", defaultModel: "model-b" });
      const fixture = mount({ records: [view] });
      const emitted: Array<{ provider: string; model: string }> = [];
      fixture.componentInstance.defaultSet.subscribe((event) => emitted.push(event));

      fixture.componentInstance.setDefault(view, "");

      expect(emitted).toEqual([{ provider: "custom-openai", model: "model-b" }]);
    });
  });

  describe("test action", () => {
    it("emits the provider id when Test is clicked", () => {
      const fixture = mount({ records: [record({ id: "custom-openai" })] });
      const emitted: string[] = [];
      fixture.componentInstance.test.subscribe((event) => emitted.push(event));

      (byTestId(fixture, "provider-test-custom-openai") as HTMLButtonElement).click();

      expect(emitted).toEqual(["custom-openai"]);
    });

    it("renders a secret-safe success result", () => {
      const view = record({
        id: "custom-openai",
        credentialRef: "${credential:LEAK_KEY}",
      });
      const result: HarnessProviderConnectionTestResult = {
        ok: true,
        providerId: "custom-openai",
        url: "https://api.example.com/v1",
        status: 200,
        latencyMs: 42,
        models: 3,
      };
      const fixture = mount({
        records: [view],
        testResults: { "custom-openai": result },
      });
      const text = normalize(
        byTestId(fixture, "provider-test-result-custom-openai")?.textContent,
      );

      expect(text).toBe("Connected · 3 models · 42 ms");
      expect(host(fixture).textContent).not.toContain("LEAK_KEY");
      expect(host(fixture).textContent).not.toContain("credential:");
    });

    it("renders a secret-safe failure reason with no key material", () => {
      const view = record({
        id: "custom-openai",
        credentialRef: "${credential:LEAK_KEY}",
      });
      const result: HarnessProviderConnectionTestResult = {
        ok: false,
        providerId: "custom-openai",
        url: "https://api.example.com/v1",
        status: 401,
        latencyMs: 12,
        reason: "401 Unauthorized",
      };
      const fixture = mount({
        records: [view],
        testResults: { "custom-openai": result },
      });
      const node = byTestId(fixture, "provider-test-result-custom-openai");

      expect(normalize(node?.textContent)).toBe(
        "Connection failed · 401 Unauthorized",
      );
      expect(node?.getAttribute("data-state")).toBe("error");
      expect(host(fixture).textContent).not.toContain("LEAK_KEY");
    });

    it("renders the timeout state distinctly", () => {
      const result: HarnessProviderConnectionTestResult = {
        ok: false,
        providerId: "custom-openai",
        url: "https://api.example.com/v1",
        latencyMs: 30000,
        timedOut: true,
      };
      const fixture = mount({
        records: [record({ id: "custom-openai" })],
        testResults: { "custom-openai": result },
      });
      const text = normalize(
        byTestId(fixture, "provider-test-result-custom-openai")?.textContent,
      );

      expect(text).toBe(resolve(en, "harness.ai.providers.testTimeout"));
    });
  });

  describe("remove flow", () => {
    it("emits the provider id when Remove is requested", () => {
      const fixture = mount({ records: [record({ id: "custom-openai" })] });
      const emitted: string[] = [];
      fixture.componentInstance.removeRequest.subscribe((event) =>
        emitted.push(event),
      );

      (byTestId(fixture, "provider-remove-custom-openai") as HTMLButtonElement).click();

      expect(emitted).toEqual(["custom-openai"]);
    });

    it("renders pinned sessions and forwards confirm/cancel", () => {
      const removal: HarnessProviderRemovalResult = {
        deleted: true,
        providerId: "custom-openai",
        sessionsPinned: [
          { sessionId: "sess-1", title: "Chat one", model: "model-a" },
          { sessionId: "sess-2", title: "", model: "model-b" },
        ],
      };
      const fixture = mount({
        records: [record({ id: "custom-openai" })],
        removal,
      });
      const confirm = byTestId(fixture, "provider-remove-confirm") as HTMLElement;
      const text = normalize(confirm.textContent);

      expect(text).toContain("custom-openai");
      expect(text).toContain("sess-1");
      expect(text).toContain("Chat one");
      expect(text).toContain("sess-2");
      expect(text).toContain("model-b");

      const confirmed: string[] = [];
      let cancelled = 0;
      fixture.componentInstance.removeConfirm.subscribe((event) =>
        confirmed.push(event),
      );
      fixture.componentInstance.removeCancel.subscribe(() => {
        cancelled += 1;
      });

      (byTestId(fixture, "provider-remove-confirm-button") as HTMLButtonElement).click();
      (byTestId(fixture, "provider-remove-cancel") as HTMLButtonElement).click();

      expect(confirmed).toEqual(["custom-openai"]);
      expect(cancelled).toBe(1);
    });
  });

  describe("accessibility (SAA-4664)", () => {
    it("has no WCAG A/AA axe violations with the provider form dialog open", async () => {
      const fixture = mount({ records: [], autoOpen: true, requireCredential: true });

      expect(byTestId(fixture, "provider-form")).not.toBeNull();
      await expectNoAxeViolations(host(fixture));
    });

    it("has no WCAG A/AA axe violations in the inline field-error and submit-error states", async () => {
      const fixture = mount({
        records: [],
        autoOpen: true,
        requireCredential: true,
        submitError: "HTTP 502: provider save failed",
      });
      const component = fixture.componentInstance;
      component.formId.set("BAD ID");
      component.formLabel.set("Custom");
      component.formBaseUrl.set("http://insecure.example.com/v1");
      component.formModels.set("model-a");
      fixture.detectChanges();

      (byTestId(fixture, "provider-form") as HTMLFormElement).dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();

      expect(byTestId(fixture, "provider-submit-error")).not.toBeNull();
      expect(byTestId(fixture, "provider-form-id")?.getAttribute("aria-invalid")).toBe(
        "true",
      );
      expect(byTestId(fixture, "provider-form-base-url")?.getAttribute("aria-invalid")).toBe(
        "true",
      );
      expect(byTestId(fixture, "provider-form-credential")?.getAttribute("aria-invalid")).toBe(
        "true",
      );
      await expectNoAxeViolations(host(fixture));
    });

    it("has no WCAG A/AA axe violations for the removal confirmation dialog", async () => {
      const removal: HarnessProviderRemovalResult = {
        deleted: true,
        providerId: "custom-openai",
        sessionsPinned: [
          { sessionId: "sess-1", title: "Chat one", model: "model-a" },
        ],
      };
      const fixture = mount({
        records: [record({ id: "custom-openai" })],
        removal,
      });

      expect(byTestId(fixture, "provider-remove-confirm")).not.toBeNull();
      await expectNoAxeViolations(host(fixture));
    });
  });
});

describe("HarnessProvidersPage provider management integration", () => {
  const CATALOG: HarnessContributionCatalogLike = {
    llmProviders: [
      {
        id: "openai",
        label: "OpenAI",
        models: ["gpt-4o"],
        defaultModel: "gpt-4o",
        order: 1,
      },
    ],
  };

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

  function mountPage(
    inputs: Record<string, unknown> = {},
  ): ComponentFixture<HarnessProvidersPage> {
    const fixture = TestBed.createComponent(HarnessProvidersPage);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  function manager(
    fixture: ComponentFixture<HarnessProvidersPage>,
  ): HarnessProviderManagerComponent {
    return fixture.debugElement.query(By.directive(HarnessProviderManagerComponent))
      .componentInstance as HarnessProviderManagerComponent;
  }

  it("renders the manager only when providerManagement is true", () => {
    const withoutManagement = mountPage({ catalog: CATALOG });
    expect(
      (withoutManagement.nativeElement as HTMLElement).querySelector(
        '[data-testid="provider-manager"]',
      ),
    ).toBeNull();

    const withManagement = mountPage({
      catalog: CATALOG,
      providerManagement: true,
    });
    expect(
      (withManagement.nativeElement as HTMLElement).querySelector(
        '[data-testid="provider-manager"]',
      ),
    ).not.toBeNull();
  });

  it("passes provider inputs through and forwards every manager output", () => {
    const view = record({ id: "custom-openai", models: ["model-a", "model-b"] });
    const defaultSelection: HarnessProviderDefault = {
      provider: "custom-openai",
      model: "model-a",
      updatedAt: 4,
    };
    const removal: HarnessProviderRemovalResult = {
      deleted: true,
      providerId: "custom-openai",
      sessionsPinned: [
        { sessionId: "sess-9", title: "Pinned chat", model: "model-a" },
      ],
    };
    const testResult: HarnessProviderConnectionTestResult = {
      ok: true,
      providerId: "custom-openai",
      url: "https://api.example.com/v1",
      latencyMs: 18,
      models: 2,
    };
    const fixture = mountPage({
      catalog: CATALOG,
      providerManagement: true,
      providerRecords: [view],
      providerDefault: defaultSelection,
      providerTestResults: { "custom-openai": testResult },
      providerBusyId: "custom-openai",
      providerRemoval: removal,
      providerSubmitError: "backend unavailable",
    });
    fixture.detectChanges();
    const html = fixture.nativeElement as HTMLElement;
    const text = normalize(html.textContent);

    // Inputs visible on the rendered manager.
    expect(text).toContain(resolve(en, "harness.ai.providers.defaultBadge"));
    expect(text).toContain(`Connected · 2 models · 18 ms`);
    expect(text).toContain("sess-9");
    expect(
      html.querySelector('[data-testid="provider-submit-error"]'),
    ).not.toBeNull();
    expect(
      byTestIdIn(fixture, "provider-test-custom-openai").hasAttribute("disabled"),
    ).toBe(true);

    // Outputs forwarded from the embedded manager.
    const forwarded: string[] = [];
    let cancelCount = 0;
    fixture.componentInstance.providerCreate.subscribe(() =>
      forwarded.push("create"),
    );
    fixture.componentInstance.providerUpdate.subscribe(() =>
      forwarded.push("update"),
    );
    fixture.componentInstance.providerRemoveRequest.subscribe((id) =>
      forwarded.push(`removeRequest:${id}`),
    );
    fixture.componentInstance.providerRemoveConfirm.subscribe((id) =>
      forwarded.push(`removeConfirm:${id}`),
    );
    fixture.componentInstance.providerRemoveCancel.subscribe(() => {
      cancelCount += 1;
    });
    fixture.componentInstance.providerTest.subscribe((id) =>
      forwarded.push(`test:${id}`),
    );
    fixture.componentInstance.providerDefaultSet.subscribe((event) =>
      forwarded.push(`defaultSet:${event.provider}:${event.model}`),
    );

    const child = manager(fixture);
    child.create.emit({
      id: "new-provider",
      baseUrl: "https://api.example.com/v1",
      models: ["model-a"],
    });
    child.update.emit({ id: "custom-openai", body: { label: "x" } });
    child.removeRequest.emit("custom-openai");
    child.removeConfirm.emit("custom-openai");
    child.removeCancel.emit();
    child.test.emit("custom-openai");
    child.defaultSet.emit({ provider: "custom-openai", model: "model-b" });

    expect(forwarded).toEqual([
      "create",
      "update",
      "removeRequest:custom-openai",
      "removeConfirm:custom-openai",
      "test:custom-openai",
      "defaultSet:custom-openai:model-b",
    ]);
    expect(cancelCount).toBe(1);
  });
});

function byTestIdIn(
  fixture: ComponentFixture<unknown>,
  id: string,
): HTMLElement {
  return (fixture.nativeElement as HTMLElement).querySelector(
    `[data-testid="${id}"]`,
  ) as HTMLElement;
}
