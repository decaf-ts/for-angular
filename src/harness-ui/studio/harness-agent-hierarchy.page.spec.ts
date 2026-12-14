import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { RouterTestingHarness } from "@angular/router/testing";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";
import axe from "axe-core";
import { EMPTY, of, throwError } from "rxjs";

import { HarnessAgentHierarchyPage } from "./harness-agent-hierarchy.page";
import type {
  AgentHierarchyNodeView,
  AgentHierarchyView,
} from "../api/types";
import en from "../../lib/i18n/data/en.json";
import {
  agentHierarchyNodeView,
  agentHierarchyView,
  agentProfileView,
  componentStyles,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  resolvedAgentHierarchy,
  resolvedHierarchyNode,
  settleFixture,
} from "../testing/harness-ui-testing";

const EN = en as unknown as { harness: { studio: { hierarchy: unknown } } };

function t(path: string): string {
  return path
    .split(".")
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown>)[part],
      EN
    ) as string;
}

const HIERARCHY_SOURCE = "src/harness-ui/studio/harness-agent-hierarchy.page.ts";

/**
 * The controls named by SAA-3702's dark-theme colour-contrast target list.
 * `hierarchy-create` only renders in the new-hierarchy state; the others render
 * in the editing state.
 */
const DARK_CONTRAST_TARGETS = [
  "hierarchy-create",
  "hierarchy-save",
  "hierarchy-new",
  "hierarchy-add-child",
  "hierarchy-node-save",
  "hierarchy-resolve",
  "hierarchy-run",
] as const;

/** Returns the bodies of every `selector { ... }` rule in a component source. */
function cssRuleBodies(css: string, selector: string): string[] {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, "g");
  return Array.from(css.matchAll(pattern), (match) => match[1]);
}

/** Reads the literal hex fallback/value of a CSS custom property declaration. */
function cssHexToken(block: string, token: string): string {
  const declaration = block.match(
    new RegExp(`${token}\\s*:\\s*([^;]+);`)
  )?.[1];
  const hex = declaration?.match(/#[0-9a-fA-F]{3,8}/)?.[0];
  if (!hex) throw new Error(`No literal hex value found for ${token}`);
  return hex.toLowerCase();
}

function srgbChannel(value: number): number {
  const channel = value / 255;
  return channel <= 0.03928
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const normalized = hex.replace("#", "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((channel) => channel + channel)
          .join("")
      : normalized;
  const [red, green, blue] = [0, 2, 4].map((offset) =>
    srgbChannel(parseInt(full.slice(offset, offset + 2), 16))
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** WCAG 2.x contrast ratio between two opaque hex colours. */
function contrastRatio(foreground: string, background: string): number {
  const [lighter, darker] = [
    relativeLuminance(foreground),
    relativeLuminance(background),
  ].sort((left, right) => right - left);
  return (lighter + 0.05) / (darker + 0.05);
}

const ROOT_AGENT = agentProfileView({ id: "agent-root", name: "Orchestrator" });
const ALPHA_AGENT = agentProfileView({ id: "agent-alpha", name: "Researcher" });
const BETA_AGENT = agentProfileView({ id: "agent-beta", name: "Writer" });
const GAMMA_AGENT = agentProfileView({ id: "agent-gamma", name: "Reviewer" });

function node(
  id: string,
  hierarchyId: string,
  agentProfileId: string,
  overrides: Partial<AgentHierarchyNodeView> = {}
): AgentHierarchyNodeView {
  return agentHierarchyNodeView({ id, hierarchyId, agentProfileId, ...overrides });
}

function twoLevelHierarchy(): AgentHierarchyView {
  const id = "h-1";
  return agentHierarchyView({
    id,
    name: "Support team",
    description: "Support organisation",
    rootAgentId: "agent-root",
    nodes: [
      node("n-root", id, "agent-root", { depth: 0, order: 0 }),
      node("n-alpha", id, "agent-alpha", {
        parentNodeId: "n-root",
        depth: 1,
        order: 0,
      }),
      node("n-beta", id, "agent-beta", {
        parentNodeId: "n-root",
        depth: 1,
        order: 1,
      }),
    ],
  });
}

function secondHierarchy(): AgentHierarchyView {
  const id = "h-2";
  return agentHierarchyView({
    id,
    name: "Second team",
    rootAgentId: "agent-alpha",
    nodes: [node("n2-root", id, "agent-alpha", { depth: 0, order: 0 })],
  });
}

describe("HarnessAgentHierarchyPage", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    api.agents.mockReturnValue(
      of([ROOT_AGENT, ALPHA_AGENT, BETA_AGENT, GAMMA_AGENT])
    );

    TestBed.configureTestingModule({
      imports: [HarnessAgentHierarchyPage],
      providers: [
        ...harnessTestProviders(api),
        provideTranslateService(),
        provideRouter([]),
      ],
    });

    const translate = TestBed.inject(TranslateService);
    translate.setDefaultLang("en");
    translate.use("en");
    translate.setTranslation("en", en, true);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(): ComponentFixture<HarnessAgentHierarchyPage> {
    return mountHarness(HarnessAgentHierarchyPage);
  }

  function byTestId(
    fixture: ComponentFixture<HarnessAgentHierarchyPage>,
    id: string
  ): HTMLElement | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${id}"]`);
  }

  function allByTestId(
    fixture: ComponentFixture<HarnessAgentHierarchyPage>,
    id: string
  ): HTMLElement[] {
    return Array.from(
      harnessRoot(fixture).querySelectorAll(`[data-testid="${id}"]`)
    ) as HTMLElement[];
  }

  function nodeButton(
    fixture: ComponentFixture<HarnessAgentHierarchyPage>,
    action: "up" | "down" | "remove" | "instructions" | "save",
    nodeId: string
  ): HTMLButtonElement {
    return harnessRoot(fixture).querySelector(
      `[data-testid="hierarchy-node-${action}"][data-node-id="${nodeId}"]`
    ) as HTMLButtonElement;
  }

  function editNode(
    fixture: ComponentFixture<HarnessAgentHierarchyPage>,
    nodeId: string
  ): HTMLElement {
    const element = harnessRoot(fixture).querySelector(
      `[data-testid="hierarchy-node"][data-node-id="${nodeId}"]`
    ) as HTMLElement | null;
    if (!element) throw new Error(`Missing hierarchy node ${nodeId}`);
    return element;
  }

  async function selectEditNode(
    fixture: ComponentFixture<HarnessAgentHierarchyPage>,
    nodeId: string
  ): Promise<void> {
    editNode(fixture, nodeId).click();
    await settleFixture(fixture);
  }

  function installHierarchy(
    view: AgentHierarchyView,
    resolved = resolvedAgentHierarchy({
      hierarchyId: view.id,
      rootAgentId: view.rootAgentId,
      name: view.name,
    })
  ): void {
    api.hierarchies.mockReturnValue(of([view]));
    api.hierarchy.mockReturnValue(of(view));
    api.resolveHierarchy.mockReturnValue(of(resolved));
  }

  it("renders the empty state when there are no hierarchies", async () => {
    api.hierarchies.mockReturnValue(of([]));
    const fixture = mount();
    await settleFixture(fixture);

    expect(byTestId(fixture, "studio-hierarchy-page")).not.toBeNull();
    expect(byTestId(fixture, "hierarchy-empty")).not.toBeNull();
    expect(byTestId(fixture, "hierarchy-list")).toBeNull();
    expect(byTestId(fixture, "hierarchy-no-selection")).not.toBeNull();

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it("renders no-selection when the list is populated but nothing is selected", async () => {
    api.hierarchies.mockReturnValue(of([twoLevelHierarchy()]));
    api.hierarchy.mockReturnValue(EMPTY);

    const fixture = mount();
    await settleFixture(fixture);

    expect(byTestId(fixture, "hierarchy-empty")).toBeNull();
    expect(byTestId(fixture, "hierarchy-list")).not.toBeNull();
    expect(byTestId(fixture, "hierarchy-item")).not.toBeNull();
    expect(byTestId(fixture, "hierarchy-no-selection")).not.toBeNull();
  });

  it("creates a hierarchy with a normalized body and renders the new row", async () => {
    api.hierarchies.mockReturnValue(of([]));
    const created = agentHierarchyView({
      id: "h-created",
      name: "Team",
      description: "Squad",
      rootAgentId: "agent-root",
      maxDepth: 4,
      maxNodes: 8,
      nodes: [node("n-created-root", "h-created", "agent-root")],
    });
    api.createHierarchy.mockReturnValue(of(created));
    api.resolveHierarchy.mockReturnValue(
      of(
        resolvedAgentHierarchy({
          hierarchyId: "h-created",
          rootAgentId: "agent-root",
          name: "Team",
        })
      )
    );

    const fixture = mount();
    await settleFixture(fixture);

    (byTestId(fixture, "hierarchy-new") as HTMLButtonElement).click();
    await settleFixture(fixture);
    expect(byTestId(fixture, "hierarchy-create")).not.toBeNull();

    fixture.componentInstance.name.set("  Team  ");
    fixture.componentInstance.description.set(" Squad ");
    fixture.componentInstance.rootAgentId.set("agent-root");
    fixture.componentInstance.maxDepth.set(4);
    fixture.componentInstance.maxNodes.set(8);
    fixture.detectChanges();

    const create = byTestId(fixture, "hierarchy-create") as HTMLButtonElement;
    expect(create.disabled).toBe(false);
    create.click();
    await settleFixture(fixture);

    expect(api.createHierarchy).toHaveBeenCalledTimes(1);
    expect(api.createHierarchy).toHaveBeenCalledWith({
      name: "Team",
      description: "Squad",
      rootAgentId: "agent-root",
      maxDepth: 4,
      maxNodes: 8,
    });

    const row = harnessRoot(fixture).querySelector(
      '[data-testid="hierarchy-item"][data-hierarchy-id="h-created"]'
    );
    expect(row).not.toBeNull();
    expect(byTestId(fixture, "hierarchy-metadata")).not.toBeNull();
    expect(
      normalizeText(byTestId(fixture, "hierarchy-status")?.textContent)
    ).toBe(t("harness.studio.hierarchy.status.created"));
  });

  it("flags dirty metadata, saves it, and guards a selection switch while dirty", async () => {
    const first = twoLevelHierarchy();
    const second = secondHierarchy();
    api.hierarchies.mockReturnValue(of([first, second]));
    api.hierarchy.mockImplementation((id: string) =>
      of(id === "h-2" ? second : first)
    );
    api.resolveHierarchy.mockReturnValue(
      of(
        resolvedAgentHierarchy({
          hierarchyId: "h-1",
          rootAgentId: "agent-root",
          name: "Support team",
        })
      )
    );

    const fixture = mount();
    await settleFixture(fixture);

    expect(api.hierarchy).toHaveBeenCalledWith("h-1");
    expect(byTestId(fixture, "hierarchy-metadata")).not.toBeNull();
    expect(byTestId(fixture, "hierarchy-dirty")).toBeNull();

    fixture.componentInstance.name.set("Support team v2");
    fixture.detectChanges();
    expect(byTestId(fixture, "hierarchy-dirty")).not.toBeNull();

    await expectNoAxeViolations(harnessRoot(fixture));

    const updated = agentHierarchyView({
      id: "h-1",
      name: "Support team v2",
      rootAgentId: "agent-root",
      description: "Support organisation",
      nodes: first.nodes,
    });
    api.updateHierarchy.mockReturnValue(of(updated));

    (byTestId(fixture, "hierarchy-save") as HTMLButtonElement).click();
    await settleFixture(fixture);

    expect(api.updateHierarchy).toHaveBeenCalledTimes(1);
    expect(api.updateHierarchy).toHaveBeenCalledWith("h-1", {
      name: "Support team v2",
      description: "Support organisation",
      rootAgentId: "agent-root",
      maxDepth: 3,
      maxNodes: 32,
    });
    expect(byTestId(fixture, "hierarchy-dirty")).toBeNull();
    expect(
      normalizeText(byTestId(fixture, "hierarchy-status")?.textContent)
    ).toBe(t("harness.studio.hierarchy.status.saved"));

    fixture.componentInstance.name.set("Unsaved again");
    fixture.detectChanges();

    const secondRow = harnessRoot(fixture).querySelector(
      '[data-testid="hierarchy-item"][data-hierarchy-id="h-2"]'
    ) as HTMLButtonElement;
    secondRow.click();
    await settleFixture(fixture);

    expect(byTestId(fixture, "hierarchy-discard-confirm")).not.toBeNull();
    expect(api.hierarchy).not.toHaveBeenCalledWith("h-2");

    (byTestId(fixture, "hierarchy-discard-cancel") as HTMLButtonElement).click();
    await settleFixture(fixture);
    expect(byTestId(fixture, "hierarchy-discard-confirm")).toBeNull();
    expect(api.hierarchy).not.toHaveBeenCalledWith("h-2");

    secondRow.click();
    await settleFixture(fixture);
    (
      byTestId(fixture, "hierarchy-discard-confirm") as HTMLButtonElement
    ).click();
    await settleFixture(fixture);

    expect(api.hierarchy).toHaveBeenCalledWith("h-2");
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector(
          '[data-testid="hierarchy-metadata"] .harness-hierarchy__panel-title'
        )?.textContent
      )
    ).toBe("Second team");

    fixture.componentInstance.name.set("Another edit");
    fixture.detectChanges();
    (byTestId(fixture, "hierarchy-new") as HTMLButtonElement).click();
    await settleFixture(fixture);

    expect(byTestId(fixture, "hierarchy-discard-confirm")).not.toBeNull();
    (
      byTestId(fixture, "hierarchy-discard-confirm") as HTMLButtonElement
    ).click();
    await settleFixture(fixture);
    expect(byTestId(fixture, "hierarchy-create")).not.toBeNull();
  });

  it("adds a child under the root and posts the parent agent profile id", async () => {
    const view = twoLevelHierarchy();
    installHierarchy(view);

    const fixture = mount();
    await settleFixture(fixture);

    fixture.componentInstance.addAgentId.set("agent-gamma");
    fixture.detectChanges();

    const add = byTestId(fixture, "hierarchy-add-child") as HTMLButtonElement;
    expect(add.disabled).toBe(false);

    const updated = agentHierarchyView({
      ...view,
      nodes: [
        ...view.nodes,
        node("n-gamma", view.id, "agent-gamma", {
          parentNodeId: "n-root",
          depth: 1,
          order: 2,
        }),
      ],
    });
    api.addHierarchyNode.mockReturnValue(of(updated));

    add.click();
    await settleFixture(fixture);

    expect(api.addHierarchyNode).toHaveBeenCalledTimes(1);
    expect(api.addHierarchyNode).toHaveBeenCalledWith(view.id, {
      agentProfileId: "agent-gamma",
      parentAgentProfileId: "agent-root",
    });
    expect(
      harnessRoot(fixture).querySelector(
        '[data-testid="hierarchy-node"][data-node-id="n-gamma"]'
      )
    ).not.toBeNull();
  });

  it("reorders siblings by posting the ordered node ids under the correct parent", async () => {
    const view = twoLevelHierarchy();
    installHierarchy(view);

    const fixture = mount();
    await settleFixture(fixture);

    api.reorderHierarchyNodes.mockReturnValue(of(view));

    await selectEditNode(fixture, "n-alpha");
    nodeButton(fixture, "down", "n-alpha").click();
    await settleFixture(fixture);

    expect(api.reorderHierarchyNodes).toHaveBeenCalledTimes(1);
    expect(api.reorderHierarchyNodes).toHaveBeenNthCalledWith(1, view.id, {
      parentNodeId: "n-root",
      nodeIds: ["n-beta", "n-alpha"],
    });

    await selectEditNode(fixture, "n-beta");
    nodeButton(fixture, "up", "n-beta").click();
    await settleFixture(fixture);

    expect(api.reorderHierarchyNodes).toHaveBeenCalledTimes(2);
    expect(api.reorderHierarchyNodes).toHaveBeenNthCalledWith(2, view.id, {
      parentNodeId: "n-root",
      nodeIds: ["n-beta", "n-alpha"],
    });
  });

  it("saves per-node label and instructions and renders the instructions badge", async () => {
    const view = twoLevelHierarchy();
    installHierarchy(view);

    const fixture = mount();
    await settleFixture(fixture);

    await selectEditNode(fixture, "n-alpha");
    nodeButton(fixture, "instructions", "n-alpha").click();
    await settleFixture(fixture);

    const instructionsInput = harnessRoot(fixture).querySelector(
      '[data-testid="hierarchy-node-instructions-input"][data-node-id="n-alpha"]'
    ) as HTMLTextAreaElement;
    expect(instructionsInput).not.toBeNull();

    fixture.componentInstance.instructionsDraft.set("  Always cite sources. ");
    fixture.componentInstance.labelDraft.set("  Researcher ");
    fixture.detectChanges();

    const updated = agentHierarchyView({
      ...view,
      nodes: view.nodes.map((entry) =>
        entry.id === "n-alpha"
          ? {
              ...entry,
              instructions: "Always cite sources.",
              label: "Researcher",
            }
          : entry
      ),
    });
    api.updateHierarchyNode.mockReturnValue(of(updated));

    nodeButton(fixture, "save", "n-alpha").click();
    await settleFixture(fixture);

    expect(api.updateHierarchyNode).toHaveBeenCalledTimes(1);
    expect(api.updateHierarchyNode).toHaveBeenCalledWith(view.id, "n-alpha", {
      instructions: "Always cite sources.",
      label: "Researcher",
    });
    expect(
      harnessRoot(fixture).querySelector(
        '[data-testid="hierarchy-node-has-instructions"][data-node-id="n-alpha"]'
      )
    ).not.toBeNull();
  });

  it("requires confirmation before deleting a hierarchy", async () => {
    const view = twoLevelHierarchy();
    installHierarchy(view);

    const fixture = mount();
    await settleFixture(fixture);

    (byTestId(fixture, "hierarchy-delete") as HTMLButtonElement).click();
    await settleFixture(fixture);

    expect(byTestId(fixture, "hierarchy-delete-confirm")).not.toBeNull();
    expect(api.deleteHierarchy).not.toHaveBeenCalled();

    api.deleteHierarchy.mockReturnValue(of({ id: view.id, removed: true }));
    (
      byTestId(fixture, "hierarchy-delete-confirm") as HTMLButtonElement
    ).click();
    await settleFixture(fixture);

    expect(api.deleteHierarchy).toHaveBeenCalledTimes(1);
    expect(api.deleteHierarchy).toHaveBeenCalledWith(view.id);
    expect(
      normalizeText(byTestId(fixture, "hierarchy-status")?.textContent)
    ).toBe(t("harness.studio.hierarchy.status.deleted"));
  });

  it("requires confirmation before removing a node", async () => {
    const view = twoLevelHierarchy();
    installHierarchy(view);

    const fixture = mount();
    await settleFixture(fixture);

    await selectEditNode(fixture, "n-alpha");
    nodeButton(fixture, "remove", "n-alpha").click();
    await settleFixture(fixture);

    expect(
      harnessRoot(fixture).querySelector(
        '[data-testid="hierarchy-node-remove-confirm"][data-node-id="n-alpha"]'
      )
    ).not.toBeNull();
    expect(api.removeHierarchyNode).not.toHaveBeenCalled();

    api.removeHierarchyNode.mockReturnValue(
      of(
        agentHierarchyView({
          ...view,
          nodes: view.nodes.filter((entry) => entry.id !== "n-alpha"),
        })
      )
    );

    (
      harnessRoot(fixture).querySelector(
        '[data-testid="hierarchy-node-remove-confirm"][data-node-id="n-alpha"]'
      ) as HTMLButtonElement
    ).click();
    await settleFixture(fixture);

    expect(api.removeHierarchyNode).toHaveBeenCalledTimes(1);
    expect(api.removeHierarchyNode).toHaveBeenCalledWith(view.id, "n-alpha");
    expect(
      harnessRoot(fixture).querySelector(
        '[data-testid="hierarchy-node"][data-node-id="n-alpha"]'
      )
    ).toBeNull();
  });

  it("renders backend 422 validation issues inline", async () => {
    const view = twoLevelHierarchy();
    installHierarchy(view);

    const fixture = mount();
    await settleFixture(fixture);

    fixture.componentInstance.name.set("Cycle team");
    fixture.detectChanges();

    api.updateHierarchy.mockReturnValue(
      throwError(() => ({
        status: 422,
        error: {
          status: 422,
          error: "invalid",
          issues: [
            { code: "cycle", message: "Hierarchy contains a cycle" },
            { code: "duplicate", message: "Duplicate agent in subtree" },
          ],
        },
      }))
    );

    (byTestId(fixture, "hierarchy-save") as HTMLButtonElement).click();
    await settleFixture(fixture);

    const issues = byTestId(fixture, "hierarchy-issues");
    expect(issues).not.toBeNull();

    const codes = Array.from(
      issues!.querySelectorAll("[data-issue-code]")
    ).map((entry) => entry.getAttribute("data-issue-code"));
    expect(codes).toEqual(["cycle", "duplicate"]);

    const text = normalizeText(issues!.textContent);
    expect(text).toContain("Hierarchy contains a cycle");
    expect(text).toContain("Duplicate agent in subtree");
    expect(normalizeText(byTestId(fixture, "hierarchy-error")?.textContent)).toBe(
      "invalid"
    );
  });

  it("renders the editable hierarchy as a node/edge graph with side-panel selection (SAA-4568)", async () => {
    const view = twoLevelHierarchy();
    installHierarchy(view);

    const fixture = mount();
    await settleFixture(fixture);

    expect(byTestId(fixture, "hierarchy-graph")).not.toBeNull();
    const edges = allByTestId(fixture, "hierarchy-edge");
    expect(
      edges.map((edge) => [edge.dataset["from"], edge.dataset["to"]])
    ).toEqual([
      ["n-root", "n-alpha"],
      ["n-root", "n-beta"],
    ]);
    for (const edge of edges) {
      const path = edge.getAttribute("d") ?? "";
      expect(path).toMatch(/^M\s/);
      expect(path).toContain("C");
    }

    const nodes = allByTestId(fixture, "hierarchy-node");
    expect(
      nodes.map((entry) => [
        entry.getAttribute("data-node-id"),
        entry.getAttribute("data-depth"),
      ])
    ).toEqual([
      ["n-root", "0"],
      ["n-alpha", "1"],
      ["n-beta", "1"],
    ]);

    // The root is selected by default and its actions live in the side panel.
    expect(nodes[0].getAttribute("aria-selected")).toBe("true");
    expect(nodes[1].getAttribute("aria-selected")).toBe("false");
    expect(nodes[2].getAttribute("aria-selected")).toBe("false");
    const panel = byTestId(fixture, "hierarchy-node-panel")!;
    expect(panel).not.toBeNull();
    expect(normalizeText(panel.textContent)).toContain("Orchestrator");
    expect(
      panel.querySelector('[data-testid="hierarchy-node-up"]')
    ).toBeNull();
    expect(
      panel.querySelector('[data-testid="hierarchy-node-down"]')
    ).toBeNull();
    expect(
      panel.querySelector('[data-testid="hierarchy-node-remove"]')
    ).toBeNull();
    expect(
      panel.querySelector('[data-testid="hierarchy-node-instructions"]')
    ).not.toBeNull();

    // Clicking a child moves the single selection and swaps the panel actions.
    await selectEditNode(fixture, "n-alpha");
    expect(nodes[0].getAttribute("aria-selected")).toBe("false");
    expect(nodes[1].getAttribute("aria-selected")).toBe("true");
    expect(nodes[2].getAttribute("aria-selected")).toBe("false");
    expect(normalizeText(panel.textContent)).toContain("Researcher");
    expect(
      (panel.querySelector(
        '[data-testid="hierarchy-node-up"]'
      ) as HTMLButtonElement).disabled
    ).toBe(true);
    expect(
      (panel.querySelector(
        '[data-testid="hierarchy-node-down"]'
      ) as HTMLButtonElement).disabled
    ).toBe(false);
    expect(
      panel.querySelector('[data-testid="hierarchy-node-remove"]')
    ).not.toBeNull();

    // Enter selects another card and completes it; Space selects a card too
    // and cancels the default scroll behavior.
    nodes[2].dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await settleFixture(fixture);
    expect(nodes[2].getAttribute("aria-selected")).toBe("true");
    expect(nodes[1].getAttribute("aria-selected")).toBe("false");
    expect(normalizeText(panel.textContent)).toContain("Writer");
    expect(
      (panel.querySelector(
        '[data-testid="hierarchy-node-up"]'
      ) as HTMLButtonElement).disabled
    ).toBe(false);
    expect(
      (panel.querySelector(
        '[data-testid="hierarchy-node-down"]'
      ) as HTMLButtonElement).disabled
    ).toBe(true);

    const spaceEvent = new KeyboardEvent("keydown", {
      key: " ",
      bubbles: true,
      cancelable: true,
    });
    nodes[0].dispatchEvent(spaceEvent);
    await settleFixture(fixture);
    expect(spaceEvent.defaultPrevented).toBe(true);
    expect(nodes[0].getAttribute("aria-selected")).toBe("true");
    expect(nodes[2].getAttribute("aria-selected")).toBe("false");
    expect(
      nodes.filter((entry) => entry.getAttribute("aria-selected") === "true")
    ).toHaveLength(1);
    expect(normalizeText(panel.textContent)).toContain("Orchestrator");
  });

  it("renders the resolved tree with depths and links the run to the hierarchy id", async () => {
    const view = twoLevelHierarchy();
    const resolved = resolvedAgentHierarchy({
      hierarchyId: view.id,
      rootAgentId: "agent-root",
      name: view.name,
      root: resolvedHierarchyNode({
        nodeId: "n-root",
        agentProfileId: "agent-root",
        name: "Orchestrator",
        depth: 0,
        children: [
          resolvedHierarchyNode({
            nodeId: "n-alpha",
            agentProfileId: "agent-alpha",
            name: "Researcher",
            depth: 1,
            order: 0,
            instructions: "Always cite sources.",
          }),
          resolvedHierarchyNode({
            nodeId: "n-beta",
            agentProfileId: "agent-beta",
            name: "Writer",
            depth: 1,
            order: 1,
            children: [
              resolvedHierarchyNode({
                nodeId: "n-gamma",
                agentProfileId: "agent-gamma",
                name: "Reviewer",
                depth: 2,
                order: 0,
              }),
            ],
          }),
        ],
      }),
    });
    installHierarchy(view, resolved);

    const fixture = mount();
    await settleFixture(fixture);

    const rows = allByTestId(fixture, "hierarchy-resolved-node");
    expect(rows.map((row) => row.getAttribute("data-depth"))).toEqual([
      "0",
      "1",
      "1",
      "2",
    ]);
    expect(normalizeText(rows[0].textContent)).toContain("Orchestrator");
    expect(normalizeText(rows[3].textContent)).toContain("Reviewer");

    const run = byTestId(fixture, "hierarchy-run") as HTMLAnchorElement;
    expect(run.getAttribute("href")).toBe(
      `/studio/team-run?hierarchy=${view.id}`
    );
  });

  it("renders the resolved hierarchy as a node/edge graph with selectable cards and a detail panel (SAA-4568)", async () => {
    const view = twoLevelHierarchy();
    const resolved = resolvedAgentHierarchy({
      hierarchyId: view.id,
      rootAgentId: "agent-root",
      name: view.name,
      root: resolvedHierarchyNode({
        nodeId: "n-root",
        agentProfileId: "agent-root",
        name: "Orchestrator",
        depth: 0,
        children: [
          resolvedHierarchyNode({
            nodeId: "n-alpha",
            agentProfileId: "agent-alpha",
            name: "Researcher",
            depth: 1,
            order: 0,
            instructions: "Always cite sources.",
          }),
          resolvedHierarchyNode({
            nodeId: "n-beta",
            agentProfileId: "agent-beta",
            name: "Writer",
            depth: 1,
            order: 1,
            children: [
              resolvedHierarchyNode({
                nodeId: "n-gamma",
                agentProfileId: "agent-gamma",
                name: "Reviewer",
                depth: 2,
                order: 0,
              }),
            ],
          }),
        ],
      }),
    });
    installHierarchy(view, resolved);

    const fixture = mount();
    await settleFixture(fixture);

    expect(byTestId(fixture, "hierarchy-resolved-graph")).not.toBeNull();
    const edges = allByTestId(fixture, "hierarchy-resolved-edge");
    expect(edges.map((edge) => [edge.dataset["from"], edge.dataset["to"]])).toEqual(
      [
        ["n-root", "n-alpha"],
        ["n-root", "n-beta"],
        ["n-beta", "n-gamma"],
      ]
    );
    expect(edges.every((edge) => edge.getAttribute("d")?.startsWith("M "))).toBe(
      true
    );

    const cards = allByTestId(fixture, "hierarchy-resolved-node");
    expect(cards).toHaveLength(4);
    const alpha = cards.find(
      (card) => card.getAttribute("data-node-id") === "n-alpha"
    )!;
    expect(normalizeText(alpha.textContent)).toContain("Researcher");
    expect(normalizeText(alpha.textContent)).toContain("mock-model");
    expect(normalizeText(alpha.textContent)).toContain("Always cite sources.");

    // Resolving defaults the detail panel to the root card.
    const root = cards.find(
      (card) => card.getAttribute("data-node-id") === "n-root"
    )!;
    expect(root.getAttribute("aria-selected")).toBe("true");
    expect(
      normalizeText(byTestId(fixture, "hierarchy-resolved-detail")!.textContent)
    ).toContain("Orchestrator");

    alpha.click();
    await settleFixture(fixture);

    expect(alpha.getAttribute("aria-selected")).toBe("true");
    expect(alpha.getAttribute("tabindex")).toBe("0");
    expect(normalizeText(byTestId(fixture, "hierarchy-resolved-detail")!.textContent)).toContain(
      "Researcher"
    );
    expect(
      cards.filter((card) => card.getAttribute("aria-selected") === "true")
    ).toHaveLength(1);

    // Enter selects a different card and moves the single selection.
    const gamma = cards.find(
      (card) => card.getAttribute("data-node-id") === "n-gamma"
    )!;
    gamma.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await settleFixture(fixture);

    expect(gamma.getAttribute("aria-selected")).toBe("true");
    expect(alpha.getAttribute("aria-selected")).toBe("false");
    expect(normalizeText(byTestId(fixture, "hierarchy-resolved-detail")!.textContent)).toContain(
      "Reviewer"
    );

    // Space selects a non-selected card too, moving the single selection to
    // it, and the handler cancels the default so the page does not scroll.
    const beta = cards.find(
      (card) => card.getAttribute("data-node-id") === "n-beta"
    )!;
    const spaceEvent = new KeyboardEvent("keydown", {
      key: " ",
      bubbles: true,
      cancelable: true,
    });
    beta.dispatchEvent(spaceEvent);
    await settleFixture(fixture);

    expect(beta.getAttribute("aria-selected")).toBe("true");
    expect(gamma.getAttribute("aria-selected")).toBe("false");
    expect(
      cards.filter((card) => card.getAttribute("aria-selected") === "true")
    ).toHaveLength(1);
    expect(
      normalizeText(byTestId(fixture, "hierarchy-resolved-detail")!.textContent)
    ).toContain("Writer");
    expect(spaceEvent.defaultPrevented).toBe(true);
  });

  it("makes the graph region and the page itself scrollable (SAA-4568)", async () => {
    const view = twoLevelHierarchy();
    installHierarchy(view);

    const fixture = mount();
    await settleFixture(fixture);

    const scroll = harnessRoot(fixture).querySelector(
      ".harness-hierarchy__graphscroll"
    ) as HTMLElement;
    expect(scroll).not.toBeNull();
    expect(scroll.getAttribute("role")).toBe("region");
    expect(scroll.getAttribute("tabindex")).toBe("0");

    const css = componentStyles(HIERARCHY_SOURCE);
    const hostBlock = cssRuleBodies(css, ":host")[0] ?? "";
    expect(hostBlock).toMatch(/overflow-y:\s*auto/);
    const graphScroll =
      cssRuleBodies(css, ".harness-hierarchy__graphscroll")[0] ?? "";
    expect(graphScroll).toMatch(/overflow:\s*auto/);
    expect(graphScroll).toMatch(/max-height:\s*\d+rem/);
  });

  it("keeps dark-theme primary buttons at >=4.5:1 (SAA-3702 D1)", async () => {
    const css = componentStyles(HIERARCHY_SOURCE);
    const hostBlock = cssRuleBodies(css, ":host")[0] ?? "";
    const primaryRule =
      cssRuleBodies(css, ".harness-hierarchy__button--primary")[0] ?? "";

    expect(hostBlock).not.toBe("");
    expect(primaryRule).not.toBe("");

    const fill = cssHexToken(hostBlock, "--harness-hierarchy-primary-fill");
    const on = cssHexToken(hostBlock, "--harness-hierarchy-primary-on");
    expect(fill).toBe("#2563eb");
    expect(on).toBe("#ffffff");
    expect(contrastRatio(fill, on)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(fill, on)).toBeCloseTo(5.17, 2);

    expect(primaryRule).toMatch(
      /background:\s*var\(--harness-hierarchy-primary-fill\)/
    );
    expect(primaryRule).toMatch(
      /color:\s*var\(--harness-hierarchy-primary-on\)/
    );

    const view = twoLevelHierarchy();
    installHierarchy(view);
    document.body.setAttribute("data-ds-dark-theme", "");
    try {
      const fixture = mount();
      await settleFixture(fixture);
      nodeButton(fixture, "instructions", "n-root").click();
      await settleFixture(fixture);

      for (const id of [
        "hierarchy-new",
        "hierarchy-save",
        "hierarchy-add-child",
        "hierarchy-node-save",
        "hierarchy-run",
      ]) {
        const control = byTestId(fixture, id);
        expect(control).not.toBeNull();
        expect(
          control!.classList.contains("harness-hierarchy__button--primary")
        ).toBe(true);
      }
      expect(byTestId(fixture, "hierarchy-resolve")).not.toBeNull();

      const host = harnessRoot(fixture);
      const attached = !document.body.contains(host);
      if (attached) document.body.appendChild(host);
      try {
        const results = await axe.run(host, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
          rules: { "color-contrast": { enabled: true } },
        });
        const targeted = results.violations
          .filter((violation) => violation.id === "color-contrast")
          .flatMap((violation) => violation.nodes)
          .map((node) => node.target.join(" "))
          .filter((target) =>
            DARK_CONTRAST_TARGETS.some((id) =>
              target.includes(`data-testid="${id}"`)
            )
          );
        expect(targeted).toEqual([]);
      } finally {
        if (attached) host.remove();
      }

      (byTestId(fixture, "hierarchy-new") as HTMLButtonElement).click();
      await settleFixture(fixture);
      const create = byTestId(fixture, "hierarchy-create");
      expect(create).not.toBeNull();
      expect(
        create!.classList.contains("harness-hierarchy__button--primary")
      ).toBe(true);
    } finally {
      document.body.removeAttribute("data-ds-dark-theme");
    }
  });

  it("keeps danger buttons at >=4.5:1 in both themes (SAA-3702 D3)", () => {
    const css = componentStyles(HIERARCHY_SOURCE);
    const hostBlock = cssRuleBodies(css, ":host")[0] ?? "";
    const darkBlock =
      cssRuleBodies(css, ":host-context(body[data-ds-dark-theme])")[0] ?? "";
    const dangerRule =
      cssRuleBodies(css, ".harness-hierarchy__button--danger")[0] ?? "";

    expect(hostBlock).not.toBe("");
    expect(darkBlock).not.toBe("");
    expect(dangerRule).not.toBe("");

    const lightDanger = cssHexToken(hostBlock, "--harness-hierarchy-danger-fg");
    const darkDanger = cssHexToken(darkBlock, "--harness-hierarchy-danger-fg");
    expect(lightDanger).toBe("#b91c1c");
    expect(darkDanger).toBe("#ff8080");

    expect(dangerRule).toMatch(
      /color:\s*var\(--harness-hierarchy-danger-fg\)/
    );

    // The danger button sits on the elevated surface: Canvas is white in the
    // light theme; #1f2937 is a representative dark elevated surface.
    expect(contrastRatio(lightDanger, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkDanger, "#1f2937")).toBeGreaterThanOrEqual(4.5);
  });

  describe("deep link (SAA-3702 D2)", () => {
    beforeEach(() => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          ...harnessTestProviders(api),
          provideTranslateService(),
          provideRouter([
            {
              path: "studio/hierarchy/:hierarchyId",
              component: HarnessAgentHierarchyPage,
            },
            {
              path: "studio/hierarchy",
              component: HarnessAgentHierarchyPage,
            },
          ]),
        ],
      });

      const translate = TestBed.inject(TranslateService);
      translate.setDefaultLang("en");
      translate.use("en");
      translate.setTranslation("en", en, true);
    });

    function installTwoHierarchies(): void {
      const first = twoLevelHierarchy();
      const second = secondHierarchy();
      api.hierarchies.mockReturnValue(of([first, second]));
      api.hierarchy.mockImplementation((id: string) =>
        of(id === "h-2" ? second : first)
      );
      api.resolveHierarchy.mockImplementation((id: string) =>
        of(
          resolvedAgentHierarchy({
            hierarchyId: id,
            rootAgentId: id === "h-2" ? "agent-alpha" : "agent-root",
            name: id === "h-2" ? "Second team" : "Support team",
          })
        )
      );
    }

    async function openRoute(url: string): Promise<{
      harness: RouterTestingHarness;
      page: HarnessAgentHierarchyPage;
      root: HTMLElement;
    }> {
      const harness = await RouterTestingHarness.create(url);
      harness.detectChanges();
      await harness.fixture.whenStable();
      harness.detectChanges();
      const page = harness.routeDebugElement
        ?.componentInstance as HarnessAgentHierarchyPage;
      return {
        harness,
        page,
        root: harness.fixture.nativeElement as HTMLElement,
      };
    }

    it("selects the hierarchy named by the path param", async () => {
      installTwoHierarchies();

      const { page, root } = await openRoute("/studio/hierarchy/h-2");

      expect(page.selected()?.id).toBe("h-2");
      expect(api.hierarchy).toHaveBeenCalledWith("h-2");
      const name = root.querySelector(
        '[data-testid="hierarchy-name"]'
      ) as HTMLInputElement;
      expect(name.value).toBe("Second team");
      const active = root.querySelector(
        ".harness-hierarchy__item--active"
      ) as HTMLElement;
      expect(active.getAttribute("data-hierarchy-id")).toBe("h-2");
    });

    it("falls back to the first hierarchy for an unknown path param", async () => {
      installTwoHierarchies();

      const { page, root } = await openRoute(
        "/studio/hierarchy/does-not-exist"
      );

      expect(page.selected()?.id).toBe("h-1");
      expect(api.hierarchy).toHaveBeenCalledWith("h-1");
      const name = root.querySelector(
        '[data-testid="hierarchy-name"]'
      ) as HTMLInputElement;
      expect(name.value).toBe("Support team");
      const active = root.querySelector(
        ".harness-hierarchy__item--active"
      ) as HTMLElement;
      expect(active.getAttribute("data-hierarchy-id")).toBe("h-1");
    });

    it("falls back to the first hierarchy when the path has no id", async () => {
      installTwoHierarchies();

      const { page } = await openRoute("/studio/hierarchy");

      expect(page.selected()?.id).toBe("h-1");
      expect(api.hierarchy).toHaveBeenCalledWith("h-1");
    });

    it("switches to the hierarchy when the path param changes", async () => {
      installTwoHierarchies();

      const { harness, page } = await openRoute("/studio/hierarchy/h-1");
      expect(page.selected()?.id).toBe("h-1");
      api.hierarchy.mockClear();

      await harness.navigateByUrl("/studio/hierarchy/h-2");
      harness.detectChanges();
      await harness.fixture.whenStable();
      harness.detectChanges();

      const next = harness.routeDebugElement
        ?.componentInstance as HarnessAgentHierarchyPage;
      expect(next.selected()?.id).toBe("h-2");
      expect(api.hierarchy).toHaveBeenCalledWith("h-2");
    });
  });
});
