import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { GraphCanvas } from "@decaf-ts/for-angular/harness-ui";
import type { TaskGraphView } from "../api/types";
import {
  componentStyles,
  createFakeHarnessApi,
  expectNoAxeViolations,
  graphView,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from "../testing/harness-ui-testing";

const KEYBOARD_GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: "a", title: "Alpha", status: "todo" },
    { id: "b", title: "Beta", status: "todo" },
    { id: "c", title: "Gamma", status: "in_progress" },
  ],
  edges: [{ id: "e1", from: "a", to: "c", kind: "decomposes" }],
  order: ["a", "b", "c"],
});

const DIRECTED_GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: "a", title: "Alpha", status: "todo" },
    { id: "b", title: "Beta", status: "todo" },
    { id: "c", title: "Gamma", status: "in_progress" },
  ],
  edges: [
    { id: "e1", from: "a", to: "b", kind: "decomposes" },
    { id: "e2", from: "a", to: "c", kind: "depends" },
  ],
  order: ["a", "b", "c"],
});

const LARGE_GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: "a", title: "Alpha", status: "todo" },
    { id: "b", title: "Beta", status: "todo" },
    { id: "c", title: "Gamma", status: "in_progress" },
    { id: "d", title: "Delta", status: "done" },
  ],
  edges: [
    { id: "e1", from: "a", to: "b", kind: "decomposes" },
    { id: "e2", from: "b", to: "c", kind: "depends" },
    { id: "e3", from: "c", to: "d", kind: "depends" },
  ],
  order: ["a", "b", "c", "d"],
});

const LONG_TITLE =
  "Investigate intermittent flaky rendering pipeline regression";

const TITLE_GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: "long", title: LONG_TITLE, status: "todo" },
    { id: "short", title: "Short", status: "todo" },
  ],
  edges: [],
  order: ["long", "short"],
});

function nodeIds(fixture: ComponentFixture<GraphCanvas>): string[] {
  return Array.from(
    harnessRoot(fixture).querySelectorAll("[data-graph-node]")
  ).map((node) => node.getAttribute("data-graph-node") ?? "");
}

function node(
  fixture: ComponentFixture<GraphCanvas>,
  id: string
): SVGElement {
  return harnessRoot(fixture).querySelector(
    `[data-graph-node="${id}"]`
  ) as SVGElement;
}

function keydown(target: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

function edgePaths(fixture: ComponentFixture<GraphCanvas>): SVGPathElement[] {
  return Array.from(
    harnessRoot(fixture).querySelectorAll(".harness-graph__edge")
  ) as SVGPathElement[];
}

function zoomButtons(
  fixture: ComponentFixture<GraphCanvas>
): HTMLButtonElement[] {
  return Array.from(
    harnessRoot(fixture).querySelectorAll(".harness-graph__zoom-button")
  ) as HTMLButtonElement[];
}

function zoomByLabel(
  fixture: ComponentFixture<GraphCanvas>,
  label: string
): HTMLButtonElement {
  return zoomButtons(fixture).find(
    (button) => button.getAttribute("aria-label") === label
  ) as HTMLButtonElement;
}

function nodeTitleRules(css: string): string[] {
  return Array.from(css.matchAll(/\.harness-graph__node-title[^{]*\{([^}]*)\}/g)).map(
    (match) => match[1]
  );
}

function fontSizes(rule: string): number[] {
  return Array.from(rule.matchAll(/font-size:\s*([\d.]+)px/g)).map((match) =>
    Number(match[1])
  );
}

describe("GraphCanvas", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [GraphCanvas],
      providers: harnessTestProviders(api),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<GraphCanvas> {
    return mountHarness(GraphCanvas, inputs);
  }

  it("renders the loading state and disables validation while the graph loads", () => {
    const pending = new Subject<never>();
    api.graph.mockReturnValue(pending.asObservable());

    const fixture = mount();
    const root = harnessRoot(fixture);
    const validate = Array.from(root.querySelectorAll("button")).find(
      (button) => normalizeText(button.textContent) === "harness.graph.validate"
    );

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(root.querySelector(".harness-graph")?.getAttribute("aria-busy")).toBe(
      "true"
    );
    expect(
      normalizeText(root.querySelector(".harness-graph__state[role='status']")?.textContent)
    ).toBe("harness.graph.loading");
    expect((validate as HTMLButtonElement).disabled).toBe(true);

    expect(root.querySelector(".harness-graph__alert")).toBeNull();
    expect(root.querySelector(".harness-graph__svg")).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain("harness.graph.empty");
  });

  it("renders the error state and retries the graph request", () => {
    api.graph.mockReturnValue(throwError(() => ({ status: 503, error: "boom" })));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const alert = root.querySelector(".harness-graph__alert") as HTMLElement;

    expect(alert.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert.textContent)).toContain("boom");

    expect(root.querySelector(".harness-graph__state")).toBeNull();
    expect(root.querySelector(".harness-graph__svg")).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain("harness.graph.empty");

    (alert.querySelector("button") as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(api.graph).toHaveBeenCalledTimes(2);
  });

  it("renders the empty state for a graph without nodes", () => {
    api.graph.mockReturnValue(of(graphView()));

    const fixture = mount();
    const root = harnessRoot(fixture);

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(
      normalizeText(root.querySelector(".harness-graph__state[role='status']")?.textContent)
    ).toBe("harness.graph.empty");
    expect(root.querySelector(".harness-graph__svg")).toBeNull();
    expect(root.querySelector(".harness-graph__alert")).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain("harness.graph.loading");
  });

  it("renders only the canvas content (no state or alert) for a populated graph", () => {
    const fixture = mount({ graph: DIRECTED_GRAPH });
    const root = harnessRoot(fixture);

    expect(root.querySelector(".harness-graph__viewport")).not.toBeNull();
    expect(root.querySelector(".harness-graph__svg")).not.toBeNull();
    expect(root.querySelector(".harness-graph__state")).toBeNull();
    expect(root.querySelector(".harness-graph__alert")).toBeNull();
  });

  it("draws directed edges with an arrow marker, kind-specific dashes, and a text legend", () => {
    const fixture = mount({ graph: DIRECTED_GRAPH });
    const root = harnessRoot(fixture);

    expect(root.querySelector("defs marker#harness-graph-arrow")).not.toBeNull();

    const edges = edgePaths(fixture);
    expect(edges).toHaveLength(2);
    for (const edge of edges) {
      expect(edge.getAttribute("marker-end")).toBe("url(#harness-graph-arrow)");
    }

    const decomposes = edges.find((edge) =>
      edge.classList.contains("is-decomposes")
    );
    const depends = edges.find((edge) => edge.classList.contains("is-depends"));
    expect(decomposes).toBeDefined();
    expect(depends).toBeDefined();
    expect(decomposes?.classList.contains("is-depends")).toBe(false);
    expect(depends?.classList.contains("is-decomposes")).toBe(false);

    const css = componentStyles("src/harness-ui/graph/graph-canvas.component.ts");
    expect(css).toMatch(
      /\.harness-graph__edge\.is-decomposes\s*\{[^}]*stroke-dasharray:\s*none/
    );
    expect(css).toMatch(
      /\.harness-graph__edge\.is-depends\s*\{[^}]*stroke-dasharray:\s*6\s+5/
    );

    const legend = root.querySelector(
      ".harness-graph__legend"
    ) as HTMLElement;
    expect(legend.getAttribute("role")).toBe("group");
    expect(legend.getAttribute("aria-label")).toBe("harness.graph.legend.title");
    expect(normalizeText(legend.textContent)).toContain(
      "harness.graph.legend.decomposes"
    );
    expect(normalizeText(legend.textContent)).toContain(
      "harness.graph.legend.depends"
    );
    expect(
      root.querySelector(".harness-graph__legend-line--solid")
    ).not.toBeNull();
    expect(
      root.querySelector(".harness-graph__legend-line--dashed")
    ).not.toBeNull();
  });

  it("wraps long titles to two lines while exposing the full title on hover and in the name", () => {
    const fixture = mount({ graph: TITLE_GRAPH });
    const long = fixture.componentInstance.layout()?.nodes.find(
      (item) => item.id === "long"
    );
    const short = fixture.componentInstance.layout()?.nodes.find(
      (item) => item.id === "short"
    );

    expect(long?.lines.length).toBeLessThanOrEqual(2);
    expect(long?.truncated).toBe(true);
    expect(short?.lines).toEqual(["Short"]);
    expect(short?.truncated).toBe(false);

    const longNode = node(fixture, "long");
    expect(longNode.querySelectorAll("tspan").length).toBeLessThanOrEqual(2);
    expect(normalizeText(longNode.querySelector("title")?.textContent)).toContain(
      LONG_TITLE
    );
    expect(longNode.getAttribute("aria-label")).toContain(LONG_TITLE);

    const shortNode = node(fixture, "short");
    expect(normalizeText(shortNode.querySelector("title")?.textContent)).toBe(
      "Short — harness.graph.status.todo"
    );
    expect(shortNode.getAttribute("aria-label")).toContain("Short");
  });

  it("reveals the full title banner only for a focused, truncated node", () => {
    const fixture = mount({ graph: TITLE_GRAPH });
    const root = harnessRoot(fixture);

    node(fixture, "long").dispatchEvent(new Event("focus"));
    fixture.detectChanges();

    const banner = root.querySelector(
      ".harness-graph__focus-title"
    ) as HTMLElement | null;
    expect(banner).not.toBeNull();
    expect(banner?.getAttribute("role")).toBe("note");
    expect(normalizeText(banner?.textContent)).toContain("harness.graph.fullTitle");
    expect(
      normalizeText(banner?.querySelector("strong")?.textContent)
    ).toBe(LONG_TITLE);

    node(fixture, "short").dispatchEvent(new Event("focus"));
    fixture.detectChanges();

    expect(root.querySelector(".harness-graph__focus-title")).toBeNull();
  });

  it("keeps the keyboard help sr-only until the help toggle reveals it", () => {
    const fixture = mount({ graph: DIRECTED_GRAPH });
    const root = harnessRoot(fixture);
    const viewport = root.querySelector(
      ".harness-graph__viewport"
    ) as HTMLElement;
    const help = root.querySelector("#harness-graph-help") as HTMLElement;

    expect(help).not.toBeNull();
    expect(help.classList.contains("harness-graph__sr")).toBe(true);
    expect(viewport.getAttribute("aria-describedby")).toBe("harness-graph-help");
    expect(root.querySelector(".harness-graph__help")).toBeNull();

    const toggle = Array.from(root.querySelectorAll("button")).find(
      (button) => normalizeText(button.textContent) === "harness.graph.helpToggle"
    ) as HTMLButtonElement;
    expect(toggle).toBeDefined();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    toggle.click();
    fixture.detectChanges();

    const visible = root.querySelector(
      ".harness-graph__help"
    ) as HTMLElement | null;
    expect(visible).not.toBeNull();
    expect(normalizeText(visible?.textContent)).toBe("harness.graph.help");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(root.querySelectorAll("#harness-graph-help").length).toBe(1);
    expect(help.classList.contains("harness-graph__sr")).toBe(true);

    toggle.click();
    fixture.detectChanges();

    expect(root.querySelector(".harness-graph__help")).toBeNull();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("exposes a focusable labelled region with the configured fixed height and a font floor", () => {
    const fixture = mount({ graph: DIRECTED_GRAPH, height: 360 });
    const root = harnessRoot(fixture);
    const viewport = root.querySelector(
      ".harness-graph__viewport"
    ) as HTMLElement;

    expect(viewport.getAttribute("role")).toBe("region");
    expect(viewport.getAttribute("tabindex")).toBe("0");
    expect(viewport.getAttribute("aria-label")).toBe("harness.graph.canvas");
    expect(viewport.style.height).toBe("360px");

    const buttons = zoomButtons(fixture);
    expect(buttons).toHaveLength(3);
    expect(
      buttons.map((button) => button.getAttribute("aria-label"))
    ).toEqual([
      "harness.graph.zoom.out",
      "harness.graph.zoom.reset",
      "harness.graph.zoom.in",
    ]);

    const css = componentStyles("src/harness-ui/graph/graph-canvas.component.ts");
    const rules = nodeTitleRules(css);
    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) {
      const sizes = fontSizes(rule);
      expect(sizes.length).toBeGreaterThan(0);
      expect(sizes).toContain(13);
      for (const size of sizes) expect(size).toBeGreaterThanOrEqual(12);
    }
  });

  it("zooms in and out but never below 100%", () => {
    const fixture = mount({ graph: DIRECTED_GRAPH, height: 100 });
    const out = zoomByLabel(fixture, "harness.graph.zoom.out");
    const reset = zoomByLabel(fixture, "harness.graph.zoom.reset");
    const zoomIn = zoomByLabel(fixture, "harness.graph.zoom.in");

    expect(fixture.componentInstance.scale()).toBe(1);
    expect(reset.textContent?.trim()).toBe("100%");
    expect(out.disabled).toBe(true);
    expect(zoomIn.disabled).toBe(false);

    zoomIn.click();
    fixture.detectChanges();
    expect(reset.textContent?.trim()).toBe("125%");
    expect(out.disabled).toBe(false);

    out.click();
    fixture.detectChanges();
    expect(reset.textContent?.trim()).toBe("100%");
    expect(out.disabled).toBe(true);

    fixture.componentInstance.zoomOut();
    fixture.detectChanges();
    expect(fixture.componentInstance.scale()).toBeGreaterThanOrEqual(1);
    expect(reset.textContent?.trim()).toBe("100%");
  });

  it("auto-scales a small graph to fill a wide viewport, capped at 150%", () => {
    const fixture = mount({ graph: KEYBOARD_GRAPH, height: 600 });
    fixture.componentInstance.viewportWidth.set(2000);
    fixture.detectChanges();

    const canvas = fixture.componentInstance.layout();
    expect(canvas).not.toBeNull();
    const width = canvas?.width ?? 0;
    const height = canvas?.height ?? 0;

    expect(fixture.componentInstance.autoScale()).toBe(1.5);
    expect(fixture.componentInstance.scale()).toBe(1.5);
    expect(fixture.componentInstance.scaledWidth()).toBe(
      Math.round(width * 1.5)
    );
    expect(fixture.componentInstance.scaledHeight()).toBe(
      Math.round(height * 1.5)
    );

    const svg = harnessRoot(fixture).querySelector(
      ".harness-graph__svg"
    ) as SVGElement;
    expect(svg.style.width).toBe(`${Math.round(width * 1.5)}px`);
    expect(svg.style.height).toBe(`${Math.round(height * 1.5)}px`);
  });

  it("never auto-shrinks below 100% for a viewport narrower than the graph", () => {
    const fixture = mount({ graph: KEYBOARD_GRAPH, height: 600 });
    fixture.componentInstance.viewportWidth.set(40);
    fixture.detectChanges();

    const canvas = fixture.componentInstance.layout();
    const width = canvas?.width ?? 0;

    expect(fixture.componentInstance.autoScale()).toBe(1);
    expect(fixture.componentInstance.scale()).toBe(1);
    expect(fixture.componentInstance.scaledWidth()).toBe(width);

    fixture.componentInstance.zoomOut();
    expect(fixture.componentInstance.scale()).toBe(1);
    expect(fixture.componentInstance.scaledWidth()).toBe(width);
  });

  it("keeps a large graph at 100% and scrolls it inside the focusable viewport", () => {
    const fixture = mount({ graph: LARGE_GRAPH, height: 300 });
    fixture.componentInstance.viewportWidth.set(390);
    fixture.detectChanges();

    const canvas = fixture.componentInstance.layout();
    const width = canvas?.width ?? 0;
    const root = harnessRoot(fixture);
    const viewport = root.querySelector(
      ".harness-graph__viewport"
    ) as HTMLElement;

    expect(width).toBeGreaterThan(390);
    expect(fixture.componentInstance.autoScale()).toBe(1);
    expect(fixture.componentInstance.scaledWidth()).toBe(width);

    expect(
      componentStyles("src/harness-ui/graph/graph-canvas.component.ts")
    ).toMatch(/\.harness-graph__viewport\s*\{[^}]*overflow:\s*auto/);
    expect(viewport.getAttribute("role")).toBe("region");
    expect(viewport.getAttribute("tabindex")).toBe("0");
    expect(viewport.style.height).toBe("300px");
  });

  it("keeps node titles legible and the canvas reachable by zoom/scroll at 390px", () => {
    const fixture = mount({ graph: LARGE_GRAPH, height: 480 });
    fixture.componentInstance.viewportWidth.set(390);
    fixture.detectChanges();

    const css = componentStyles(
      "src/harness-ui/graph/graph-canvas.component.ts"
    );
    const mobileIndex = css.indexOf("@media (max-width: 480px)");
    expect(mobileIndex).toBeGreaterThanOrEqual(0);
    const reducedIndex = css.indexOf("@media (prefers-reduced-motion");
    const mobile = css.slice(
      mobileIndex,
      reducedIndex > mobileIndex ? reducedIndex : undefined
    );
    const mobileTitleRules = Array.from(
      mobile.matchAll(/\.harness-graph__node-title[^{]*\{([^}]*)\}/g)
    ).map((match) => match[1]);
    expect(mobileTitleRules.length).toBeGreaterThan(0);
    const sizes = mobileTitleRules.flatMap((rule) => fontSizes(rule));
    expect(sizes).toContain(13);
    for (const size of sizes) expect(size).toBeGreaterThanOrEqual(12);

    const viewport = harnessRoot(fixture).querySelector(
      ".harness-graph__viewport"
    ) as HTMLElement;

    expect(fixture.componentInstance.autoScale()).toBe(1);
    expect(fixture.componentInstance.scaledWidth()).toBeGreaterThan(390);
    expect(viewport.getAttribute("tabindex")).toBe("0");

    const before = fixture.componentInstance.scaledWidth();
    zoomByLabel(fixture, "harness.graph.zoom.in").click();
    fixture.detectChanges();
    expect(fixture.componentInstance.scaledWidth()).toBeGreaterThan(before);

    const right = keydown(viewport, "ArrowRight");
    expect(right.defaultPrevented).toBe(true);
    expect(viewport.style.height).toBe("480px");
  });

  it("shows the cycle banner (role=alert) when validation reports a cycle", () => {
    api.validateGraph.mockReturnValue(
      of({ hasCycle: true, cycle: ["a", "c", "a"] })
    );

    const fixture = mount({ graph: KEYBOARD_GRAPH });
    const banner = harnessRoot(fixture).querySelector(
      ".harness-graph__cycle"
    ) as HTMLElement;

    expect(api.validateGraph).toHaveBeenCalledWith(
      KEYBOARD_GRAPH.edges
    );
    expect(banner.getAttribute("role")).toBe("alert");
    expect(normalizeText(banner.textContent)).toContain("harness.graph.cycle");
    expect(normalizeText(banner.textContent)).toContain("a → c → a");
  });

  it("reorders a picked node with the keyboard and announces every step", () => {
    const fixture = mount({ graph: KEYBOARD_GRAPH });
    const alpha = node(fixture, "a");

    alpha.dispatchEvent(new Event("focus"));
    fixture.detectChanges();
    expect(alpha.classList.contains("is-focused")).toBe(true);

    const pick = keydown(alpha, " ");
    fixture.detectChanges();
    expect(pick.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.pickedId()).toBe("a");
    expect(alpha.getAttribute("aria-pressed")).toBe("true");
    expect(fixture.componentInstance.announcement()).toContain(
      "harness.graph.announce.picked"
    );
    expect(fixture.componentInstance.announcement()).toContain("Alpha");
    expect(nodeIds(fixture)).toEqual(["a", "b", "c"]);

    const down = keydown(node(fixture, "a"), "ArrowDown");
    fixture.detectChanges();
    expect(down.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.orderOverride()).toEqual(["b", "a", "c"]);
    expect(nodeIds(fixture)).toEqual(["b", "a", "c"]);
    expect(fixture.componentInstance.announcement()).toContain(
      "harness.graph.announce.movedDown"
    );

    const live = harnessRoot(fixture).querySelector(".harness-graph__sr");
    expect(live?.getAttribute("aria-live")).toBe("polite");
    expect(normalizeText(live?.textContent)).toContain(
      "harness.graph.announce.movedDown"
    );

    const drop = keydown(node(fixture, "a"), "Enter");
    fixture.detectChanges();
    expect(drop.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.pickedId()).toBeNull();
    expect(fixture.componentInstance.announcement()).toContain(
      "harness.graph.announce.dropped"
    );
    expect(fixture.componentInstance.announcement()).toContain("Alpha");
  });

  it("moves a picked node back up and preserves the swap", () => {
    const fixture = mount({ graph: KEYBOARD_GRAPH });

    keydown(node(fixture, "b"), " ");
    fixture.detectChanges();
    keydown(node(fixture, "b"), "ArrowUp");
    fixture.detectChanges();

    expect(fixture.componentInstance.orderOverride()).toEqual(["b", "a", "c"]);
    expect(fixture.componentInstance.announcement()).toContain(
      "harness.graph.announce.movedUp"
    );
  });

  it("has no WCAG A/AA axe violations for a rendered graph", async () => {
    const fixture = mount({ graph: KEYBOARD_GRAPH });

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
