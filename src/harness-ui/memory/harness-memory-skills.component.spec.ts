/**
 * @module for-angular/harness-ui/memory/harness-memory-skills.component.spec
 * @summary Unit coverage for {@link HarnessMemorySkillsComponent} (SAA-4365 /
 * SAA-4394): the discovery table, the rename and merge before/after previews,
 * the confirmation gate that disables Apply, the reversible history ledger with
 * undo, the custom-root form validation, and the no-surface-when-disabled rule.
 */
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TranslateService } from "@ngx-translate/core";

import { HarnessMemorySkillsComponent } from "./harness-memory-skills.component";
import {
  createTranslateStub,
  harnessRoot,
  mountHarness,
  normalizeText,
} from "../testing/harness-ui-testing";
import type {
  HarnessMemoryApplyRequest,
  HarnessMemoryDiscoveryLink,
  HarnessMemoryHistoryEntry,
  HarnessMemorySkillSettings,
  HarnessMemorySkillSettingsUpdate,
  HarnessMemorySkillView,
} from "./harness-memory.types";

function skill(
  overrides: Partial<HarnessMemorySkillView> &
    Pick<HarnessMemorySkillView, "id" | "name">
): HarnessMemorySkillView {
  return {
    layer: "project",
    source: "project",
    root: "builtin",
    scope: null,
    outOfScope: [],
    evolutionDisabled: false,
    version: 1,
    linkCount: 1,
    evalCaseCount: 0,
    updatedAt: 1_700_000_000_000,
    ...overrides,
  };
}

function link(
  overrides: Partial<HarnessMemoryDiscoveryLink> & { id: string }
): HarnessMemoryDiscoveryLink {
  return {
    skill: "alpha",
    path: "/skills/alpha/SKILL.md",
    root: "builtin",
    writable: true,
    ...overrides,
  };
}

const ALPHA = skill({ id: "s-alpha", name: "alpha", version: 3 });
const BETA = skill({
  id: "s-beta",
  name: "beta",
  root: "custom",
  evolutionDisabled: true,
  evalCaseCount: 2,
  scope: "beta scope",
  outOfScope: ["beta-out"],
});
const GAMMA = skill({
  id: "s-gamma",
  name: "gamma",
  evalCaseCount: 1,
  scope: "gamma scope",
  outOfScope: ["beta-out"],
});

const LINKS: HarnessMemoryDiscoveryLink[] = [
  link({ id: "l-alpha", skill: "alpha", path: "memory://project/alpha" }),
  link({ id: "l-beta", skill: "beta", path: "/skills/beta/SKILL.md" }),
  link({ id: "l-gamma", skill: "gamma", path: "memory://project/gamma" }),
  link({
    id: "l-ro",
    skill: "beta",
    path: "/skills/beta/readonly.md",
    writable: false,
  }),
];

function query<T extends Element>(
  fixture: ComponentFixture<HarnessMemorySkillsComponent>,
  selector: string
): T {
  return harnessRoot(fixture).querySelector(selector) as T;
}

function queryAll<T extends Element>(
  fixture: ComponentFixture<HarnessMemorySkillsComponent>,
  selector: string
): T[] {
  return Array.from(harnessRoot(fixture).querySelectorAll(selector)) as T[];
}

function typeInto(input: HTMLInputElement, value: string): void {
  input.value = value;
  // Swallow a handler exception so a known DOM-wiring defect surfaces as an
  // explicit assertion failure (see the `.failing` settings specs) instead of an
  // unhandled listener error printed by zone.
  try {
    input.dispatchEvent(new Event("input", { bubbles: true }));
  } catch {
    /* assertion below reports the missing state update */
  }
}

function toggle(checkbox: HTMLInputElement, checked = true): void {
  checkbox.checked = checked;
  try {
    checkbox.dispatchEvent(new Event("change", { bubbles: true }));
  } catch {
    /* assertion below reports the missing state update */
  }
}

function submit(form: HTMLFormElement): void {
  form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
}

describe("HarnessMemorySkillsComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessMemorySkillsComponent],
      providers: [{ provide: TranslateService, useValue: createTranslateStub() }],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    inputs: Record<string, unknown> = {}
  ): ComponentFixture<HarnessMemorySkillsComponent> {
    return mountHarness(HarnessMemorySkillsComponent, inputs);
  }

  it("renders no management surface when the plugin is unavailable", () => {
    const fixture = mount({ available: false, skills: [ALPHA] });

    expect(query(fixture, '[data-testid="memory-skills"]')).toBeNull();
    expect(normalizeText(harnessRoot(fixture).textContent)).toBe("");
  });

  it("lists the discovered skills and flags the evolution opt-out", () => {
    const fixture = mount({ skills: [ALPHA, BETA] });

    const rows = queryAll<HTMLTableRowElement>(
      fixture,
      '[data-testid="memory-skill-row"]'
    );
    expect(rows).toHaveLength(2);
    expect(rows[0].getAttribute("data-skill")).toBe("alpha");
    expect(rows[0].getAttribute("data-layer")).toBe("project");
    expect(rows[0].querySelector('[data-state="opt-out"]')).toBeNull();

    expect(rows[1].getAttribute("data-skill")).toBe("beta");
    expect(rows[1].querySelector('[data-state="opt-out"]')).not.toBeNull();
    expect(
      rows[1].querySelector<HTMLButtonElement>(
        '[data-testid="memory-merge-s-beta"]'
      )?.disabled
    ).toBe(false);
  });

  it("renders the empty state when no skill is discovered", () => {
    const fixture = mount({ skills: [] });
    expect(
      query(fixture, '[data-testid="memory-skills-empty"]')
    ).not.toBeNull();
  });

  it("emits a discovery refresh", () => {
    const fixture = mount({ skills: [ALPHA] });
    const refreshed: void[] = [];
    fixture.componentInstance.discoveryRefresh.subscribe(() =>
      refreshed.push(undefined)
    );

    query<HTMLButtonElement>(
      fixture,
      '[data-testid="memory-discovery-refresh"]'
    ).click();

    expect(refreshed).toHaveLength(1);
  });

  describe("rename panel", () => {
    it("renders the before/after preview and gates Apply on the root acknowledgement", () => {
      const fixture = mount({ skills: [BETA], links: LINKS });

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-rename-s-beta"]'
      ).click();
      fixture.detectChanges();

      const panel = query<HTMLFormElement>(
        fixture,
        '[data-testid="memory-rename-panel"]'
      );
      expect(panel).not.toBeNull();

      typeInto(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-rename-name"]'
        ),
        "beta-renamed"
      );
      fixture.detectChanges();

      const previewRow = queryAll<HTMLTableRowElement>(
        fixture,
        '[data-testid="memory-preview-row"]'
      ).find((row) => row.getAttribute("data-changed") === "true");
      expect(previewRow).toBeDefined();
      const cells = previewRow!.querySelectorAll("td code");
      expect(normalizeText(cells[0].textContent)).toBe("/skills/beta/SKILL.md");
      expect(normalizeText(cells[1].textContent)).toBe(
        "/skills/beta-renamed/SKILL.md"
      );

      const apply = query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-rename-apply"]'
      );
      expect(apply.disabled).toBe(true);
      expect(
        query(fixture, '[data-testid="memory-apply-blockers"]')
      ).not.toBeNull();

      const rootConfirm = query<HTMLInputElement>(
        fixture,
        '[data-testid="memory-rename-confirm-root"]'
      );
      expect(rootConfirm).not.toBeNull();
      toggle(rootConfirm);
      fixture.detectChanges();

      expect(apply.disabled).toBe(false);

      const emitted: HarnessMemoryApplyRequest[] = [];
      fixture.componentInstance.applyRequest.subscribe((request) =>
        emitted.push(request)
      );
      submit(panel);

      expect(emitted).toHaveLength(1);
      expect(emitted[0]).toMatchObject({
        op: "rename",
        targetSkillId: "s-beta",
        targetName: "beta-renamed",
        sourceSkillIds: [],
      });
      expect(emitted[0].rewrites.map((row) => row.linkId)).toEqual(["l-beta"]);
      expect(emitted[0].confirmation.rootVerified).toBe(true);
    });

    it("disables Apply and shows the error for an invalid name", () => {
      const fixture = mount({ skills: [ALPHA], links: LINKS });

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-rename-s-alpha"]'
      ).click();
      fixture.detectChanges();
      typeInto(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-rename-name"]'
        ),
        "Bad Name!"
      );
      fixture.detectChanges();

      expect(
        query<HTMLButtonElement>(
          fixture,
          '[data-testid="memory-rename-apply"]'
        ).disabled
      ).toBe(true);
      expect(
        query(fixture, '[data-testid="memory-preview-blocked"]')
      ).not.toBeNull();
      expect(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-rename-name"]'
        ).getAttribute("aria-invalid")
      ).toBe("true");
      expect(
        query(fixture, ".hms__field-error")
      ).not.toBeNull();
      expect(
        query(fixture, '[data-testid="memory-rename-confirm-root"]')
      ).toBeNull();
    });

    it("enables Apply without confirmations for a builtin rename", () => {
      const fixture = mount({ skills: [ALPHA], links: LINKS });

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-rename-s-alpha"]'
      ).click();
      fixture.detectChanges();
      typeInto(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-rename-name"]'
        ),
        "alpha-renamed"
      );
      fixture.detectChanges();

      const apply = query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-rename-apply"]'
      );
      expect(apply.disabled).toBe(false);
      expect(
        query(fixture, '[data-testid="memory-apply-blockers"]')
      ).toBeNull();
      expect(
        query(fixture, '[data-testid="memory-rename-confirm-root"]')
      ).toBeNull();
    });
  });

  describe("merge panel", () => {
    it("folds sources with scope/eval/evolution confirmation and rewrites links", () => {
      const fixture = mount({ skills: [ALPHA, BETA, GAMMA], links: LINKS });

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-merge-s-alpha"]'
      ).click();
      fixture.detectChanges();
      expect(
        query(fixture, '[data-testid="memory-merge-panel"]')
      ).not.toBeNull();

      toggle(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-merge-source-s-beta"]'
        )
      );
      toggle(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-merge-source-s-gamma"]'
        )
      );
      fixture.detectChanges();

      const preview = fixture.componentInstance.mergePreview();
      expect(preview).not.toBeNull();
      expect(preview!.sources.map((source) => source.id)).toEqual([
        "s-beta",
        "s-gamma",
      ]);
      expect(preview!.scope.inScope).toEqual(["beta scope", "gamma scope"]);
      expect(preview!.scope.outOfScope).toEqual(["beta-out"]);
      expect(preview!.evalCaseCount).toBe(3);
      expect(preview!.evolutionOptOut).toBe(true);

      const scopeCell = query(fixture, '[data-testid="memory-merge-scope"]');
      expect(normalizeText(scopeCell.textContent)).toContain("beta scope");
      expect(normalizeText(scopeCell.textContent)).toContain("gamma scope");

      const apply = query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-merge-apply"]'
      );
      expect(apply.disabled).toBe(true);

      toggle(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-merge-confirm-scope"]'
        )
      );
      toggle(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-merge-confirm-eval"]'
        )
      );
      toggle(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-merge-confirm-evolution"]'
        )
      );
      fixture.detectChanges();
      expect(apply.disabled).toBe(false);

      const emitted: HarnessMemoryApplyRequest[] = [];
      fixture.componentInstance.applyRequest.subscribe((request) =>
        emitted.push(request)
      );
      submit(query<HTMLFormElement>(fixture, '[data-testid="memory-merge-panel"]'));

      expect(emitted).toHaveLength(1);
      expect(emitted[0]).toMatchObject({
        op: "merge",
        targetSkillId: "s-alpha",
        targetName: "alpha",
        sourceSkillIds: ["s-beta", "s-gamma"],
      });
      expect(emitted[0].rewrites.map((row) => row.linkId)).toEqual([
        "l-beta",
        "l-gamma",
      ]);
      expect(emitted[0].rewrites.every((row) => row.changed)).toBe(true);
    });
  });

  describe("history panel", () => {
    const history: HarnessMemoryHistoryEntry[] = [
      {
        id: "h-rename",
        op: "rename",
        targetName: "alpha",
        sourceNames: [],
        at: 1_700_000_000_000,
        reversible: true,
      },
      {
        id: "h-merge",
        op: "merge",
        targetName: "alpha",
        sourceNames: ["beta"],
        at: 1_700_000_060_000,
        reversible: false,
      },
    ];

    it("requests the ledger, renders it, and emits undo only for reversible rows", () => {
      const fixture = mount({ skills: [ALPHA], history });
      const requested: string[] = [];
      const undone: string[] = [];
      fixture.componentInstance.historyRequest.subscribe((id) =>
        requested.push(id)
      );
      fixture.componentInstance.undoRequest.subscribe((id) => undone.push(id));

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-history-s-alpha"]'
      ).click();
      fixture.detectChanges();

      expect(requested).toEqual(["s-alpha"]);
      expect(
        query(fixture, '[data-testid="memory-history-panel"]')
      ).not.toBeNull();

      const rows = queryAll<HTMLLIElement>(
        fixture,
        '[data-testid="memory-history-entry"]'
      );
      expect(rows).toHaveLength(2);
      expect(
        rows[0].querySelector('[data-testid="memory-undo"]')
      ).not.toBeNull();
      expect(
        rows[1].querySelector('[data-testid="memory-undo"]')
      ).toBeNull();

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-undo"]'
      ).click();
      expect(undone).toEqual(["h-rename"]);
    });

    it("renders the empty ledger hint", () => {
      const fixture = mount({ skills: [ALPHA], history: [] });
      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-history-s-alpha"]'
      ).click();
      fixture.detectChanges();

      expect(
        query(fixture, '[data-testid="memory-history-empty"]')
      ).not.toBeNull();
    });
  });

  describe("custom-root settings", () => {
    // SAA-4417: the template now binds the writable source signals
    // (`rootDraftSignal.set(...)` / `evolutionDraftSignal.set(...)`) while the
    // `rootDraft` / `evolutionDraft` `asReadonly()` aliases stay read-only for
    // the public API, so a change updates the draft instead of throwing.
    const settings: HarnessMemorySkillSettings = {
      customRoot: null,
      customLinks: [],
      evolutionEnabled: false,
      dedupedRoots: ["/builtin/skills"],
    };

    it("renders the current custom root and evolution state", () => {
      const fixture = mount({
        skills: [ALPHA],
        settings: { ...settings, customRoot: "/opt/memory/skills" },
      });

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-root-open"]'
      ).click();
      fixture.detectChanges();

      expect(
        query(fixture, '[data-testid="memory-root-panel"]')
      ).not.toBeNull();
      expect(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-root-input"]'
        ).value
      ).toBe("/opt/memory/skills");
      expect(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-evolution-toggle"]'
        ).checked
      ).toBe(false);
      expect(
        query<HTMLButtonElement>(
          fixture,
          '[data-testid="memory-root-save"]'
        ).disabled
      ).toBe(false);
    });

    it("validates the root draft and enables save for an absolute path", () => {
      const fixture = mount({ skills: [ALPHA], settings });

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-root-open"]'
      ).click();
      fixture.detectChanges();

      const input = query<HTMLInputElement>(
        fixture,
        '[data-testid="memory-root-input"]'
      );
      typeInto(input, "relative/skills");
      fixture.detectChanges();

      expect(
        query<HTMLButtonElement>(
          fixture,
          '[data-testid="memory-root-save"]'
        ).disabled
      ).toBe(true);
      expect(input.getAttribute("aria-invalid")).toBe("true");
      expect(
        normalizeText(harnessRoot(fixture).textContent)
      ).toContain("harness.memory.skills.root.invalid");

      typeInto(input, "/opt/memory/skills");
      fixture.detectChanges();
      expect(
        query<HTMLButtonElement>(
          fixture,
          '[data-testid="memory-root-save"]'
        ).disabled
      ).toBe(false);
    });

    it("emits the typed custom root on submit", () => {
      const fixture = mount({ skills: [ALPHA], settings });
      const saved: HarnessMemorySkillSettingsUpdate[] = [];
      fixture.componentInstance.settingsSave.subscribe((update) =>
        saved.push(update)
      );

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-root-open"]'
      ).click();
      fixture.detectChanges();
      typeInto(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-root-input"]'
        ),
        "/opt/memory/skills"
      );
      fixture.detectChanges();
      submit(query<HTMLFormElement>(fixture, '[data-testid="memory-root-panel"]'));

      expect(saved).toEqual([
        { customRoot: "/opt/memory/skills", evolutionEnabled: false },
      ]);
    });

    it("clears the custom root back to the built-in root", () => {
      const fixture = mount({
        skills: [ALPHA],
        settings: { ...settings, customRoot: "/opt/memory/skills" },
      });
      const saved: HarnessMemorySkillSettingsUpdate[] = [];
      fixture.componentInstance.settingsSave.subscribe((update) =>
        saved.push(update)
      );

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-root-open"]'
      ).click();
      fixture.detectChanges();
      typeInto(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-root-input"]'
        ),
        ""
      );
      fixture.detectChanges();
      submit(query<HTMLFormElement>(fixture, '[data-testid="memory-root-panel"]'));

      expect(saved).toEqual([{ customRoot: null, evolutionEnabled: false }]);
    });

    it("toggles the global evolution setting", () => {
      const fixture = mount({ skills: [ALPHA], settings });
      const saved: HarnessMemorySkillSettingsUpdate[] = [];
      fixture.componentInstance.settingsSave.subscribe((update) =>
        saved.push(update)
      );

      query<HTMLButtonElement>(
        fixture,
        '[data-testid="memory-root-open"]'
      ).click();
      fixture.detectChanges();
      toggle(
        query<HTMLInputElement>(
          fixture,
          '[data-testid="memory-evolution-toggle"]'
        )
      );
      fixture.detectChanges();
      submit(query<HTMLFormElement>(fixture, '[data-testid="memory-root-panel"]'));

      expect(saved).toEqual([{ customRoot: null, evolutionEnabled: true }]);
    });
  });
});
