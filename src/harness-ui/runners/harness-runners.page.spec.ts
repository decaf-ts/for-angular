import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";

import {
  HarnessRunnersPage,
  type HarnessContributionCatalogLike,
  type HarnessRunnerCatalogView,
  type HarnessRunnerView,
} from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";
import pt from "../../lib/i18n/data/pt.json";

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
  translate.setTranslation("pt", pt, true);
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

function runner(overrides: Partial<HarnessRunnerView> = {}): HarnessRunnerView {
  const id = overrides.id ?? "runner-1";
  return {
    id,
    label: overrides.label ?? `Runner ${id}`,
    description: overrides.description ?? null,
    capabilities: overrides.capabilities ?? [],
    order: overrides.order ?? null,
    pluginId: overrides.pluginId ?? null,
    plugin: overrides.plugin ?? {
      installed: true,
      id: null,
      name: null,
      enabled: true,
      error: null,
    },
    health: overrides.health ?? { state: "healthy", reasons: [] },
    auth: overrides.auth ?? {
      state: "authenticated",
      required: [],
      present: [],
      missing: [],
    },
    registration: overrides.registration ?? {
      registered: false,
      registeredAt: null,
    },
    assignment: overrides.assignment ?? {
      assigned: false,
      assignedAt: null,
    },
  };
}

function snapshot(
  ...runners: HarnessRunnerView[]
): HarnessRunnerCatalogView {
  const assigned = runners.find((item) => item.assignment.assigned);
  return {
    catalogRevision: 1,
    assignedRunnerId: assigned ? assigned.id : null,
    runners,
  };
}

function testId(fixture: ComponentFixture<HarnessRunnersPage>, id: string) {
  return root(fixture).querySelector<HTMLElement>(`[data-testid="${id}"]`);
}

function button(
  fixture: ComponentFixture<HarnessRunnersPage>,
  id: string,
): HTMLButtonElement {
  const element = testId(fixture, id);
  expect(element).not.toBeNull();
  return element as HTMLButtonElement;
}

function useLanguage(language: "en" | "pt"): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang(language);
  translate.setTranslation(language, language === "en" ? en : pt, true);
  translate.use(language);
}

function leafKeys(node: unknown, prefix = ""): string[] {
  if (node === null || typeof node !== "object" || Array.isArray(node)) {
    return [prefix];
  }
  return Object.entries(node as Record<string, unknown>).flatMap(
    ([key, value]) => leafKeys(value, prefix ? `${prefix}.${key}` : key),
  );
}

const ALL_STATES: HarnessRunnerCatalogView = snapshot(
  runner({
    id: "healthy-auth",
    health: { state: "healthy", reasons: [] },
    auth: {
      state: "authenticated",
      required: [{ provider: "openai", key: "OPENAI_API_KEY" }],
      present: ["OPENAI_API_KEY"],
      missing: [],
    },
    registration: { registered: true, registeredAt: "2026-01-02T03:04:05Z" },
    assignment: { assigned: true, assignedAt: "2026-01-02T04:05:06Z" },
  }),
  runner({
    id: "degraded-notrequired",
    health: { state: "degraded", reasons: ["slow probe"] },
    auth: {
      state: "not-required",
      required: [],
      present: [],
      missing: [],
    },
  }),
  runner({
    id: "unavailable-missing",
    health: { state: "unavailable", reasons: ["runner offline"] },
    auth: {
      state: "missing",
      required: [{ provider: "anthropic", key: "ANTHROPIC_API_KEY" }],
      present: [],
      missing: ["ANTHROPIC_API_KEY"],
    },
    registration: { registered: false, registeredAt: null },
    assignment: { assigned: false, assignedAt: null },
  }),
  runner({
    id: "unknown-auth",
    health: { state: "healthy", reasons: [] },
    auth: {
      state: "unknown",
      required: [{ provider: "custom", key: "CUSTOM_TOKEN" }],
      present: [],
      missing: [],
    },
  }),
);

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

  describe("snapshot mode", () => {
    it("renders one card per snapshot runner with documented testids and data-state values", () => {
      const fixture = mount({ snapshot: ALL_STATES });
      const rendered = cards(fixture);

      expect(rendered).toHaveLength(4);
      expect(root(fixture).querySelector('[data-testid="runners-list"]')).not.toBeNull();
      for (const view of ALL_STATES.runners) {
        expect(testId(fixture, `runner-${view.id}`)).not.toBeNull();
        expect(testId(fixture, `runner-${view.id}-health`)).not.toBeNull();
        expect(testId(fixture, `runner-${view.id}-health-badge`)).not.toBeNull();
        expect(testId(fixture, `runner-${view.id}-auth`)).not.toBeNull();
        expect(testId(fixture, `runner-${view.id}-registration`)).not.toBeNull();
        expect(testId(fixture, `runner-${view.id}-assignment`)).not.toBeNull();
        expect(testId(fixture, `runner-${view.id}-register`)).not.toBeNull();
        expect(testId(fixture, `runner-${view.id}-assign`)).not.toBeNull();
      }

      expect(
        testId(fixture, "runner-healthy-auth-health")?.getAttribute("data-state"),
      ).toBe("healthy");
      expect(
        testId(fixture, "runner-healthy-auth-health-badge")?.getAttribute(
          "data-state",
        ),
      ).toBe("healthy");
      expect(
        testId(fixture, "runner-degraded-notrequired-health")?.getAttribute(
          "data-state",
        ),
      ).toBe("degraded");
      expect(
        testId(fixture, "runner-unavailable-missing-health")?.getAttribute(
          "data-state",
        ),
      ).toBe("unavailable");

      expect(
        testId(fixture, "runner-healthy-auth-auth")?.getAttribute("data-state"),
      ).toBe("authenticated");
      expect(
        testId(fixture, "runner-degraded-notrequired-auth")?.getAttribute(
          "data-state",
        ),
      ).toBe("not-required");
      expect(
        testId(fixture, "runner-unavailable-missing-auth")?.getAttribute(
          "data-state",
        ),
      ).toBe("missing");
      expect(
        testId(fixture, "runner-unknown-auth-auth")?.getAttribute("data-state"),
      ).toBe("unknown");

      expect(
        testId(fixture, "runner-healthy-auth-registration")?.getAttribute(
          "data-state",
        ),
      ).toBe("registered");
      expect(
        testId(fixture, "runner-unavailable-missing-registration")?.getAttribute(
          "data-state",
        ),
      ).toBe("not-registered");
      expect(
        testId(fixture, "runner-healthy-auth-assignment")?.getAttribute(
          "data-state",
        ),
      ).toBe("assigned");
      expect(
        testId(fixture, "runner-unavailable-missing-assignment")?.getAttribute(
          "data-state",
        ),
      ).toBe("not-assigned");
      expect(
        button(fixture, "runner-healthy-auth-assign").getAttribute(
          "data-assigned",
        ),
      ).toBe("true");
      expect(
        button(fixture, "runner-unavailable-missing-assign").getAttribute(
          "data-assigned",
        ),
      ).toBe("false");
    });

    it("renders health reasons, translated state labels, and timestamps", () => {
      const fixture = mount({
        snapshot: snapshot(
          runner({
            id: "alpha",
            health: { state: "degraded", reasons: ["probe timeout", "queue backlog"] },
            registration: {
              registered: true,
              registeredAt: "2026-01-02T03:04:05Z",
            },
            assignment: {
              assigned: true,
              assignedAt: "2026-01-02T04:05:06Z",
            },
          }),
        ),
      });

      expect(
        Array.from(
          testId(fixture, "runner-alpha-health")?.querySelectorAll(
            ".harness-ai-reasons > li",
          ) ?? [],
        ).map((li) => normalize(li.textContent)),
      ).toEqual(["probe timeout", "queue backlog"]);
      expect(
        normalize(testId(fixture, "runner-alpha-health")?.textContent),
      ).toContain(resolve(en, "harness.ai.runners.healthState.degraded"));
      expect(
        normalize(testId(fixture, "runner-alpha-registration")?.textContent),
      ).toContain(resolve(en, "harness.ai.runners.registered"));
      expect(
        testId(fixture, "runner-alpha-registration")?.querySelector("time")
          ?.getAttribute("datetime"),
      ).toBe("2026-01-02T03:04:05Z");
      expect(
        testId(fixture, "runner-alpha-assignment")?.querySelector("time")
          ?.getAttribute("datetime"),
      ).toBe("2026-01-02T04:05:06Z");
    });

    it("shows credential key names only and marks missing keys", () => {
      const fixture = mount({
        snapshot: snapshot(
          runner({
            id: "creds",
            auth: {
              state: "authenticated",
              required: [
                { provider: "openai", key: "OPENAI_API_KEY" },
                { provider: "openai", key: "OPENAI_ORG" },
              ],
              present: ["OPENAI_API_KEY"],
              missing: ["OPENAI_ORG"],
            },
          }),
        ),
      });
      const chips = Array.from(
        testId(fixture, "runner-creds-auth")?.querySelectorAll(
          ".harness-ai-chips .harness-ai-chip",
        ) ?? [],
      ) as HTMLElement[];

      expect(chips.map((chip) => normalize(chip.textContent))).toEqual([
        "OPENAI_API_KEY",
        "OPENAI_ORG",
      ]);
      expect(chips[0].classList.contains("harness-ai-chip--missing")).toBe(
        false,
      );
      expect(chips[1].classList.contains("harness-ai-chip--missing")).toBe(
        true,
      );
      expect(chips[0].getAttribute("title")).toBe(
        resolve(en, "harness.ai.runners.presentCredentials"),
      );
      expect(chips[1].getAttribute("title")).toBe(
        resolve(en, "harness.ai.runners.missingCredentials"),
      );
      const detail = normalize(
        testId(fixture, "runner-creds-auth")?.textContent,
      );
      expect(detail).toContain("OPENAI_API_KEY");
      expect(detail).not.toContain("sk-");
    });

    it("disables register for registered, unavailable, missing/unknown auth, or pending runners", () => {
      const cases: Array<[string, Partial<HarnessRunnerView>, boolean]> = [
        ["healthy unregistered", {}, false],
        [
          "degraded authenticated",
          { health: { state: "degraded", reasons: [] } },
          false,
        ],
        [
          "already registered",
          { registration: { registered: true, registeredAt: null } },
          true,
        ],
        [
          "health unavailable",
          { health: { state: "unavailable", reasons: [] } },
          true,
        ],
        [
          "auth missing",
          {
            auth: {
              state: "missing",
              required: [{ provider: "p", key: "K" }],
              present: [],
              missing: ["K"],
            },
          },
          true,
        ],
        [
          "auth unknown",
          {
            auth: {
              state: "unknown",
              required: [],
              present: [],
              missing: [],
            },
          },
          true,
        ],
      ];

      for (const [label, overrides, disabled] of cases) {
        const fixture = mount({
          snapshot: snapshot(runner({ id: "probe", ...overrides })),
        });
        expect([
          label,
          button(fixture, "runner-probe-register").disabled,
        ]).toEqual([label, disabled]);
        fixture.destroy();
      }

      const pendingFixture = mount({
        snapshot: snapshot(runner({ id: "probe" })),
        pending: { runnerId: "probe", action: "register" },
      });
      expect(button(pendingFixture, "runner-probe-register").disabled).toBe(
        true,
      );
    });

    it("enables assign only for registered healthy runners, while unassign stays available", () => {
      const cases: Array<[string, Partial<HarnessRunnerView>, boolean]> = [
        [
          "unassigned registered healthy",
          { registration: { registered: true, registeredAt: null } },
          false,
        ],
        ["unassigned not registered", {}, true],
        [
          "unassigned registered unavailable",
          {
            registration: { registered: true, registeredAt: null },
            health: { state: "unavailable", reasons: [] },
          },
          true,
        ],
        [
          "assigned unavailable",
          { assignment: { assigned: true, assignedAt: null } },
          false,
        ],
      ];

      for (const [label, overrides, disabled] of cases) {
        const fixture = mount({
          snapshot: snapshot(runner({ id: "probe", ...overrides })),
        });
        expect([
          label,
          button(fixture, "runner-probe-assign").disabled,
        ]).toEqual([label, disabled]);
        fixture.destroy();
      }

      const pendingAssign = mount({
        snapshot: snapshot(
          runner({
            id: "probe",
            registration: { registered: true, registeredAt: null },
          }),
        ),
        pending: { runnerId: "probe", action: "assign" },
      });
      expect(button(pendingAssign, "runner-probe-assign").disabled).toBe(true);

      const pendingUnassign = mount({
        snapshot: snapshot(
          runner({
            id: "probe",
            assignment: { assigned: true, assignedAt: null },
          }),
        ),
        pending: { runnerId: "probe", action: "unassign" },
      });
      expect(button(pendingUnassign, "runner-probe-assign").disabled).toBe(
        true,
      );
    });

    it("emits register and assign intents without mutating rendered state", () => {
      const registerFixture = mount({
        snapshot: snapshot(
          runner({
            id: "alpha",
            registration: { registered: false, registeredAt: null },
          }),
        ),
      });
      const registered: string[] = [];
      registerFixture.componentInstance.registerRunner.subscribe((id) =>
        registered.push(id),
      );

      button(registerFixture, "runner-alpha-register").click();
      registerFixture.detectChanges();

      expect(registered).toEqual(["alpha"]);
      expect(
        testId(registerFixture, "runner-alpha-registration")?.getAttribute(
          "data-state",
        ),
      ).toBe("not-registered");
      expect(button(registerFixture, "runner-alpha-register").disabled).toBe(
        false,
      );

      const assignFixture = mount({
        snapshot: snapshot(
          runner({
            id: "beta",
            registration: { registered: true, registeredAt: null },
            assignment: { assigned: false, assignedAt: null },
          }),
        ),
      });
      const assigned: Array<{ id: string; assigned: boolean }> = [];
      assignFixture.componentInstance.assignRunner.subscribe((intent) =>
        assigned.push(intent),
      );

      button(assignFixture, "runner-beta-assign").click();
      assignFixture.detectChanges();

      expect(assigned).toEqual([{ id: "beta", assigned: true }]);
      expect(
        button(assignFixture, "runner-beta-assign").getAttribute("data-assigned"),
      ).toBe("false");
      expect(
        testId(assignFixture, "runner-beta-assignment")?.getAttribute(
          "data-state",
        ),
      ).toBe("not-assigned");
    });

    it("emits an unassign intent for an assigned runner", () => {
      const fixture = mount({
        snapshot: snapshot(
          runner({
            id: "alpha",
            assignment: { assigned: true, assignedAt: "2026-01-02T04:05:06Z" },
          }),
        ),
      });
      const assigned: Array<{ id: string; assigned: boolean }> = [];
      fixture.componentInstance.assignRunner.subscribe((intent) =>
        assigned.push(intent),
      );

      button(fixture, "runner-alpha-assign").click();
      fixture.detectChanges();

      expect(assigned).toEqual([{ id: "alpha", assigned: false }]);
    });

    it("shows pending labels for register, assign, and unassign actions", () => {
      const register = mount({
        snapshot: snapshot(runner({ id: "probe" })),
        pending: { runnerId: "probe", action: "register" },
      });
      expect(normalize(button(register, "runner-probe-register").textContent)).toBe(
        resolve(en, "harness.ai.runners.registering"),
      );
      expect(normalize(button(register, "runner-probe-assign").textContent)).toBe(
        resolve(en, "harness.ai.runners.assign"),
      );

      const assign = mount({
        snapshot: snapshot(runner({ id: "probe" })),
        pending: { runnerId: "probe", action: "assign" },
      });
      expect(normalize(button(assign, "runner-probe-assign").textContent)).toBe(
        resolve(en, "harness.ai.runners.assigning"),
      );
      expect(normalize(button(assign, "runner-probe-register").textContent)).toBe(
        resolve(en, "harness.ai.runners.register"),
      );

      const unassign = mount({
        snapshot: snapshot(
          runner({
            id: "probe",
            assignment: { assigned: true, assignedAt: null },
          }),
        ),
        pending: { runnerId: "probe", action: "unassign" },
      });
      expect(normalize(button(unassign, "runner-probe-assign").textContent)).toBe(
        resolve(en, "harness.ai.runners.unassigning"),
      );
    });

    it("shows loading with no cards and keeps the busy list when cards exist", () => {
      const loadingOnly = mount({ loading: true });
      expect(testId(loadingOnly, "runners-loading")).not.toBeNull();
      expect(testId(loadingOnly, "runners-empty")).toBeNull();
      expect(normalize(testId(loadingOnly, "runners-loading")?.textContent)).toBe(
        resolve(en, "harness.ai.runners.loading"),
      );

      const loadingWithCards = mount({
        snapshot: snapshot(runner({ id: "alpha" })),
        loading: true,
      });
      expect(testId(loadingWithCards, "runners-loading")).toBeNull();
      expect(cards(loadingWithCards)).toHaveLength(1);
      expect(
        testId(loadingWithCards, "runners-list")?.getAttribute("aria-busy"),
      ).toBe("true");
      expect(button(loadingWithCards, "runners-refresh").disabled).toBe(true);
    });

    it("shows an alert banner with retry on error and suppresses the empty state", () => {
      const fixture = mount({ error: "catalog offline", loading: false });
      const banner = testId(fixture, "runners-error");
      const retried: number[] = [];
      fixture.componentInstance.refresh.subscribe(() => retried.push(1));

      expect(banner).not.toBeNull();
      expect(banner?.getAttribute("role")).toBe("alert");
      expect(normalize(banner?.textContent)).toContain(
        resolve(en, "harness.ai.runners.error"),
      );
      expect(normalize(banner?.textContent)).toContain("catalog offline");
      expect(testId(fixture, "runners-empty")).toBeNull();

      button(fixture, "runners-error-retry").click();
      fixture.detectChanges();
      expect(retried).toEqual([1]);
    });

    it("shows the empty state only when not loading and not in error", () => {
      const empty = mount({ loading: false, error: null });
      expect(testId(empty, "runners-empty")).not.toBeNull();

      const loading = mount({ loading: true });
      expect(testId(loading, "runners-empty")).toBeNull();

      const errored = mount({ loading: false, error: "boom" });
      expect(testId(errored, "runners-empty")).toBeNull();
    });

    it("emits refresh from the header action", () => {
      const fixture = mount({ snapshot: snapshot(runner({ id: "alpha" })) });
      const refreshed: number[] = [];
      fixture.componentInstance.refresh.subscribe(() => refreshed.push(1));

      button(fixture, "runners-refresh").click();
      fixture.detectChanges();

      expect(refreshed).toEqual([1]);
    });

    it("renders no raw harness.ai key in en or pt and keeps runner key sets equal", () => {
      const fixture = mount({ snapshot: ALL_STATES });

      expect(normalize(root(fixture).textContent)).not.toContain("harness.ai.");
      for (const chip of Array.from(
        root(fixture).querySelectorAll<HTMLElement>(
          ".harness-ai-chips .harness-ai-chip",
        ),
      )) {
        expect(chip.getAttribute("title") ?? "").not.toContain("harness.ai.");
      }

      useLanguage("pt");
      fixture.componentRef.changeDetectorRef.markForCheck();
      fixture.detectChanges();
      const ptFixture = mount({ snapshot: ALL_STATES });

      const text = normalize(root(ptFixture).textContent);
      expect(text).not.toContain("harness.ai.");
      expect(text).toContain(resolve(pt, "harness.ai.runners.title"));
      expect(text).toContain(resolve(pt, "harness.ai.runners.healthState.degraded"));
      expect(text).toContain(resolve(pt, "harness.ai.runners.authState.notRequired"));

      const enKeys = leafKeys(resolve(en, "harness.ai.runners")).sort();
      const ptKeys = leafKeys(resolve(pt, "harness.ai.runners")).sort();
      expect(ptKeys).toEqual(enKeys);
    });
  });

  describe("spec rows and runner readiness", () => {
    function specPairs(
      fixture: ComponentFixture<HarnessRunnersPage>,
      id: string,
    ): Array<[string, string]> {
      const spec = testId(fixture, `runner-${id}-spec`);
      expect(spec).not.toBeNull();
      return Array.from(
        spec?.querySelectorAll(".harness-ai-spec__row") ?? [],
      ).map((row) => [
        normalize(row.querySelector("dt")?.textContent),
        normalize(row.querySelector("dd")?.textContent),
      ]);
    }

    it("renders CLI mode and streaming/resume/tools spec rows for a CLI runner", () => {
      const fixture = mount({
        snapshot: snapshot(
          runner({
            id: "cli-runner",
            capabilities: ["cli", "streaming", "resume", "tools"],
          }),
        ),
      });

      expect(specPairs(fixture, "cli-runner")).toEqual([
        [
          resolve(en, "harness.ai.runners.spec.mode"),
          resolve(en, "harness.ai.runners.spec.modeCli"),
        ],
        [
          resolve(en, "harness.ai.runners.spec.streaming"),
          resolve(en, "harness.ai.runners.spec.yes"),
        ],
        [
          resolve(en, "harness.ai.runners.spec.resume"),
          resolve(en, "harness.ai.runners.spec.yes"),
        ],
        [
          resolve(en, "harness.ai.runners.spec.tools"),
          resolve(en, "harness.ai.runners.spec.yes"),
        ],
      ]);
    });

    it("renders In-process mode and No streaming/resume/tools for a non-CLI runner", () => {
      const fixture = mount({
        snapshot: snapshot(
          runner({ id: "native-runner", capabilities: ["plan", "reason"] }),
        ),
      });

      expect(specPairs(fixture, "native-runner")).toEqual([
        [
          resolve(en, "harness.ai.runners.spec.mode"),
          resolve(en, "harness.ai.runners.spec.modeNative"),
        ],
        [
          resolve(en, "harness.ai.runners.spec.streaming"),
          resolve(en, "harness.ai.runners.spec.no"),
        ],
        [
          resolve(en, "harness.ai.runners.spec.resume"),
          resolve(en, "harness.ai.runners.spec.no"),
        ],
        [
          resolve(en, "harness.ai.runners.spec.tools"),
          resolve(en, "harness.ai.runners.spec.no"),
        ],
      ]);
    });

    it("derives one spec row set per card without fabricating capabilities", () => {
      const fixture = mount({
        snapshot: snapshot(
          runner({ id: "bare-runner", capabilities: [] }),
        ),
      });
      const spec = specPairs(fixture, "bare-runner");

      expect(spec).toHaveLength(4);
      expect(spec.map(([, value]) => value)).toEqual([
        resolve(en, "harness.ai.runners.spec.modeNative"),
        resolve(en, "harness.ai.runners.spec.no"),
        resolve(en, "harness.ai.runners.spec.no"),
        resolve(en, "harness.ai.runners.spec.no"),
      ]);
    });

    it("renders one readiness row per interactive runner with pass/warn/fail/pending", () => {
      const fixture = mount({
        snapshot: snapshot(
          runner({
            id: "ready",
            health: { state: "healthy", reasons: [] },
            registration: { registered: true, registeredAt: null },
          }),
          runner({
            id: "degraded",
            health: { state: "degraded", reasons: ["slow probe"] },
            registration: { registered: true, registeredAt: null },
          }),
          runner({
            id: "blocked",
            health: { state: "unavailable", reasons: ["offline"] },
            registration: { registered: true, registeredAt: null },
          }),
          runner({
            id: "unregistered",
            health: { state: "healthy", reasons: [] },
          }),
        ),
      });

      expect(testId(fixture, "runners-test")).not.toBeNull();
      expect(
        testId(fixture, "runner-ready-test")?.getAttribute("data-state"),
      ).toBe("pass");
      expect(
        testId(fixture, "runner-degraded-test")?.getAttribute("data-state"),
      ).toBe("warn");
      expect(
        testId(fixture, "runner-blocked-test")?.getAttribute("data-state"),
      ).toBe("fail");
      expect(
        testId(fixture, "runner-unregistered-test")?.getAttribute("data-state"),
      ).toBe("pending");

      const passRow = testId(fixture, "runner-ready-test");
      expect(passRow?.querySelectorAll(".harness-ai-test__check")).toHaveLength(
        3,
      );
      expect(
        normalize(passRow?.querySelector(".harness-ai-test__pill")?.textContent),
      ).toBe(resolve(en, "harness.ai.runners.test.state.pass"));
      expect(
        normalize(
          testId(fixture, "runner-unregistered-test")?.querySelector(
            ".harness-ai-test__pill",
          )?.textContent,
        ),
      ).toBe(resolve(en, "harness.ai.runners.test.state.pending"));

      // D1/D2 surfaces: the fail pill carries data-state="fail" and every
      // check exposes a label span for the text-secondary contrast token.
      const failRow = testId(fixture, "runner-blocked-test");
      expect(
        failRow
          ?.querySelector(".harness-ai-test__pill")
          ?.getAttribute("data-state"),
      ).toBe("fail");
      expect(
        failRow?.querySelectorAll(".harness-ai-test__check-label").length,
      ).toBeGreaterThan(0);
    });

    it("shows no readiness card when only a contribution catalog is available", () => {
      const fixture = mount({ catalog: CATALOG });

      expect(testId(fixture, "runners-test")).toBeNull();
      expect(root(fixture).querySelector(".harness-ai-test__row")).toBeNull();
    });
  });
});
