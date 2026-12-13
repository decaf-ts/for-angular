import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";

import { RunGraphMini } from "@decaf-ts/for-angular/harness-ui";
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

const GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: "a", title: "Alpha", status: "todo" },
    { id: "b", title: "Beta", status: "in_progress" },
  ],
  edges: [{ id: "e1", from: "a", to: "b", kind: "decomposes" }],
  order: ["a", "b"],
});

describe("RunGraphMini", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [RunGraphMini],
      providers: harnessTestProviders(api),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<RunGraphMini> {
    return mountHarness(RunGraphMini, inputs);
  }

  it("renders the loading state while fetching the graph", () => {
    api.graph.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const status = harnessRoot(fixture).querySelector(
      ".harness-run-graph__state[role='status']"
    );

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(normalizeText(status?.textContent)).toBe("harness.graph.loading");
  });

  it("renders the error state when the graph request fails", () => {
    api.graph.mockReturnValue(throwError(() => ({ status: 500, error: "boom" })));

    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector(
      ".harness-run-graph__state--error"
    );

    expect(alert?.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert?.textContent)).toBe("boom");
  });

  it("renders the empty state when the graph has no nodes", () => {
    api.graph.mockReturnValue(of(graphView()));

    const fixture = mount();
    const status = harnessRoot(fixture).querySelector(
      ".harness-run-graph__state[role='status']"
    );

    expect(normalizeText(status?.textContent)).toBe("harness.graph.empty");
  });

  it("renders nodes and an accessible summary for a supplied graph", () => {
    const fixture = mount({ graph: GRAPH });
    const root = harnessRoot(fixture);
    const svg = root.querySelector("svg") as SVGElement;

    expect(root.querySelector(".harness-run-graph__title")?.textContent?.trim()).toBe(
      "harness.graph.miniTitle"
    );
    expect(svg.getAttribute("role")).toBe("img");
    expect(svg.getAttribute("aria-label")).toBe(
      "harness.graph.miniSummary edges=1 nodes=2"
    );
    expect(root.querySelectorAll(".harness-run-graph__node")).toHaveLength(2);
    expect(root.querySelectorAll(".harness-run-graph__edge")).toHaveLength(1);
  });

  it("uses the label input as the visible title when provided", () => {
    const fixture = mount({ graph: GRAPH, label: "Steps" });

    expect(
      harnessRoot(fixture).querySelector(".harness-run-graph__title")?.textContent?.trim()
    ).toBe("Steps");
  });

  it("makes the scroll viewport keyboard-reachable and labelled", () => {
    const fixture = mount({ graph: GRAPH });
    const viewport = harnessRoot(fixture).querySelector(
      ".harness-run-graph__viewport"
    );

    expect(viewport?.getAttribute("tabindex")).toBe("0");
    expect(viewport?.getAttribute("role")).toBe("group");
    expect(viewport?.getAttribute("aria-label")).toBe("harness.graph.miniTitle");
  });

  it("has no WCAG A/AA axe violations for a rendered mini graph", async () => {
    const fixture = mount({ graph: GRAPH });

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
