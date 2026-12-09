import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { GraphCanvas } from "@decaf-ts/for-angular/harness-ui";
import type { TaskGraphView } from "../api/types";
import {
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
  });

  it("renders the error state and retries the graph request", () => {
    api.graph.mockReturnValue(throwError(() => ({ status: 503, error: "boom" })));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const alert = root.querySelector(".harness-graph__alert") as HTMLElement;

    expect(alert.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert.textContent)).toContain("boom");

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
