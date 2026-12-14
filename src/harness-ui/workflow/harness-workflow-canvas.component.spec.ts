import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ActivatedRoute, convertToParamMap } from "@angular/router";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Subject, of, throwError } from "rxjs";
import { HarnessWorkflowCanvas } from "@decaf-ts/for-angular/harness-ui";
import {
  agentProfileView,
  buttonByText,
  componentStyles,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  settleFixture,
  workflowBlock,
  workflowRunEvent,
  workflowRunView,
  workflowValidation,
  workflowVersion,
  workflowView,
} from "../testing/harness-ui-testing";

const WORKFLOW_SOURCE =
  "src/harness-ui/workflow/harness-workflow-canvas.component.ts";
const LAST_WORKFLOW_KEY = "decaf.harness.workflow.last";

function workflowBody(): ReturnType<typeof workflowView> {
  return workflowView({
    id: "wf-1",
    name: "Release gate",
    publishedRevision: 2,
    document: {
      nodes: [
        workflowBlock("trigger", "trigger"),
        workflowBlock("llm", "llm", {
          prompt: "Summarise {{input}}",
          provider: "deepseek",
          model: "deepseek-chat",
        }),
        workflowBlock("human", "human", { options: ["approve", "reject"] }),
        workflowBlock("notify", "notify", { message: "{{last}}" }),
      ],
      edges: [
        { from: "trigger", to: "llm" },
        { from: "llm", to: "human" },
        { from: "human", to: "notify" },
      ],
      entry: "trigger",
    },
  });
}

describe("HarnessWorkflowCanvas", () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    window.localStorage.removeItem(LAST_WORKFLOW_KEY);
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessWorkflowCanvas],
      providers: harnessTestProviders(api),
    });
  });

  afterEach(() => {
    window.localStorage.removeItem(LAST_WORKFLOW_KEY);
    TestBed.resetTestingModule();
  });

  function mount(): ComponentFixture<HarnessWorkflowCanvas> {
    return mountHarness(HarnessWorkflowCanvas, {});
  }

  async function selectFirst(
    fixture: ComponentFixture<HarnessWorkflowCanvas>
  ): Promise<void> {
    fixture.componentInstance.select(workflowBody());
    await settleFixture(fixture);
  }

  it("shows the loading state while the workflow list is in flight", async () => {
    const pending = new Subject<never>();
    api.workflows.mockReturnValue(pending.asObservable());

    const fixture = mount();
    const section = harnessRoot(fixture).querySelector(
      ".harness-workflow"
    ) as HTMLElement;

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(section.getAttribute("aria-busy")).toBe("true");
    expect(api.workflows).toHaveBeenCalledTimes(1);
    expect(api.agents).toHaveBeenCalledTimes(1);
  });

  it("renders the error state when the workflow list fails", async () => {
    api.workflows.mockReturnValue(
      throwError(() => ({ status: 500, error: "kernel panic" }))
    );

    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector(
      ".harness-workflow__alert"
    ) as HTMLElement;

    expect(alert.getAttribute("role")).toBe("alert");
    expect(normalizeText(alert.textContent)).toContain("kernel panic");
  });

  it("renders workflow chips and selects one into the editor", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();

    const chip = harnessRoot(fixture).querySelector(
      ".harness-workflow__chip"
    ) as HTMLButtonElement;
    expect(normalizeText(chip.textContent)).toContain("Release gate");
    expect(normalizeText(chip.textContent)).toContain("v2 · deterministic");

    chip.click();
    await settleFixture(fixture);

    expect(fixture.componentInstance.selected()?.id).toBe("wf-1");
    expect(fixture.componentInstance.doc().nodes).toHaveLength(4);
    expect(
      (harnessRoot(fixture).querySelector(
        ".harness-workflow__input[type='text']"
      ) as HTMLInputElement).value
    ).toBe("Release gate");
  });

  it("auto-selects the first saved workflow when no route or last-used id exists (SAA-4568)", async () => {
    const first = workflowBody();
    const second = workflowView({ id: "wf-2", name: "Second flow" });
    api.workflows.mockReturnValue(of([first, second]));

    const fixture = mount();
    await settleFixture(fixture);

    expect(fixture.componentInstance.selected()?.id).toBe("wf-1");
    expect(fixture.componentInstance.doc().nodes).toHaveLength(4);
    expect(
      (harnessRoot(fixture).querySelector(
        ".harness-workflow__input[type='text']"
      ) as HTMLInputElement).value
    ).toBe("Release gate");
    expect(window.localStorage.getItem(LAST_WORKFLOW_KEY)).toBe("wf-1");
    expect(api.workflowRuns).toHaveBeenCalledWith("wf-1");
  });

  it("auto-selects the last-used workflow from localStorage over the first saved (SAA-4568)", async () => {
    window.localStorage.setItem(LAST_WORKFLOW_KEY, "wf-2");
    const first = workflowBody();
    const second = workflowView({ id: "wf-2", name: "Second flow" });
    api.workflows.mockReturnValue(of([first, second]));

    const fixture = mount();
    await settleFixture(fixture);

    expect(fixture.componentInstance.selected()?.id).toBe("wf-2");
    expect(
      (harnessRoot(fixture).querySelector(
        ".harness-workflow__input[type='text']"
      ) as HTMLInputElement).value
    ).toBe("Second flow");
    expect(api.workflowRuns).toHaveBeenCalledWith("wf-2");
  });

  it("falls back to the first saved workflow when the last-used id is stale (SAA-4568)", async () => {
    window.localStorage.setItem(LAST_WORKFLOW_KEY, "wf-missing");
    const first = workflowBody();
    const second = workflowView({ id: "wf-2", name: "Second flow" });
    api.workflows.mockReturnValue(of([first, second]));

    const fixture = mount();
    await settleFixture(fixture);

    expect(fixture.componentInstance.selected()?.id).toBe("wf-1");
    expect(window.localStorage.getItem(LAST_WORKFLOW_KEY)).toBe("wf-1");
    expect(api.workflowRuns).toHaveBeenCalledWith("wf-1");
  });

  it("prefers the route workflowId over the last-used and first saved workflows (SAA-4568)", async () => {
    window.localStorage.setItem(LAST_WORKFLOW_KEY, "wf-1");
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HarnessWorkflowCanvas],
      providers: [
        ...harnessTestProviders(api),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ workflowId: "wf-2" }),
            },
          },
        },
      ],
    });
    const first = workflowBody();
    const second = workflowView({ id: "wf-2", name: "Second flow" });
    api.workflows.mockReturnValue(of([first, second]));

    const fixture = mount();
    await settleFixture(fixture);

    expect(fixture.componentInstance.selected()?.id).toBe("wf-2");
    expect(api.workflowRuns).toHaveBeenCalledWith("wf-2");
    expect(window.localStorage.getItem(LAST_WORKFLOW_KEY)).toBe("wf-2");
  });

  it("remembers a workflow selected from the chips as last used (SAA-4568)", async () => {
    const first = workflowBody();
    const second = workflowView({ id: "wf-2", name: "Second flow" });
    api.workflows.mockReturnValue(of([first, second]));
    const fixture = mount();
    await settleFixture(fixture);
    expect(fixture.componentInstance.selected()?.id).toBe("wf-1");

    const chips = Array.from(
      harnessRoot(fixture).querySelectorAll(".harness-workflow__chip")
    ) as HTMLButtonElement[];
    expect(chips).toHaveLength(2);
    chips[1].click();
    await settleFixture(fixture);

    expect(fixture.componentInstance.selected()?.id).toBe("wf-2");
    expect(window.localStorage.getItem(LAST_WORKFLOW_KEY)).toBe("wf-2");
  });

  it("renders the workflow meta line with node/gate counts and the declared cap", async () => {
    const capped = workflowView({
      id: "wf-meta",
      name: "Capped flow",
      document: {
        nodes: [
          workflowBlock("trigger", "trigger"),
          workflowBlock("llm", "llm"),
          workflowBlock("human", "human", { options: ["approve"] }),
          workflowBlock("notify", "notify"),
        ],
        edges: [],
        entry: "trigger",
        variables: { cap: 25 },
      },
    });
    api.workflows.mockReturnValue(of([capped]));
    const fixture = mount();
    fixture.componentInstance.select(capped);
    await settleFixture(fixture);

    const meta = harnessRoot(fixture).querySelector(
      '[data-testid="workflow-meta"]'
    ) as HTMLElement;
    expect(meta).toBeTruthy();
    const text = normalizeText(meta.textContent);
    expect(text).toContain("4");
    expect(text).toContain("1");
    expect(text).toContain("harness.workflow.meta.nodes");
    expect(text).toContain("harness.workflow.meta.gates");

    const cap = harnessRoot(fixture).querySelector(
      '[data-testid="workflow-meta-cap"]'
    ) as HTMLElement;
    expect(cap).toBeTruthy();
    expect(normalizeText(cap.textContent)).toContain("$25.00");
  });

  it("omits the cap line when no cap is declared", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);

    expect(
      harnessRoot(fixture).querySelector('[data-testid="workflow-meta"]')
    ).toBeTruthy();
    expect(
      harnessRoot(fixture).querySelector('[data-testid="workflow-meta-cap"]')
    ).toBeNull();
  });

  it("derives and renders the mix badge as blocks are added", async () => {
    const fixture = mount();
    const mix = harnessRoot(fixture).querySelector(
      ".harness-workflow__mix"
    ) as HTMLElement;

    expect(mix.dataset["mix"]).toBe("deterministic");

    (
      harnessRoot(fixture).querySelector(
        '[data-block-kind="llm"]'
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.mix().badge).toBe("mixed");
    expect(
      (harnessRoot(fixture).querySelector(".harness-workflow__mix") as HTMLElement)
        .dataset["mix"]
    ).toBe("mixed");
  });

  it("adds a block from the palette and removes it through the inspector", async () => {
    const fixture = mount();
    const before = fixture.componentInstance.doc().nodes.length;

    (
      harnessRoot(fixture).querySelector(
        '[data-block-kind="command"]'
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    const doc = fixture.componentInstance.doc();
    expect(doc.nodes).toHaveLength(before + 1);
    const added = doc.nodes[doc.nodes.length - 1];
    expect(added.kind).toBe("command");
    expect(fixture.componentInstance.selectedNodeId()).toBe(added.id);
    expect(
      harnessRoot(fixture).querySelectorAll(".harness-workflow__node")
    ).toHaveLength(before + 1);

    (
      harnessRoot(fixture).querySelector(
        ".harness-inspector__remove"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.doc().nodes).toHaveLength(before);
    expect(
      fixture.componentInstance.doc().nodes.find((node) => node.id === added.id)
    ).toBeUndefined();
  });

  it("renders the add/select toolbar and adds the chosen block kind (SAA-4568)", async () => {
    const fixture = mount();
    const root = harnessRoot(fixture);

    const toolbar = root.querySelector(
      '[data-testid="workflow-canvas-toolbar"]'
    ) as HTMLElement;
    expect(toolbar).not.toBeNull();

    const kindSelect = root.querySelector(
      '[data-testid="workflow-add-block-kind"]'
    ) as HTMLSelectElement;
    expect(kindSelect).not.toBeNull();
    expect(kindSelect.options).toHaveLength(
      fixture.componentInstance.palette.length
    );

    kindSelect.value = "notify";
    kindSelect.dispatchEvent(new Event("change"));
    await settleFixture(fixture);
    expect(fixture.componentInstance.addBlockKind()).toBe("notify");

    const before = fixture.componentInstance.doc().nodes.length;
    (
      root.querySelector('[data-testid="workflow-add-block"]') as HTMLButtonElement
    ).click();
    await settleFixture(fixture);

    const doc = fixture.componentInstance.doc();
    expect(doc.nodes).toHaveLength(before + 1);
    const added = doc.nodes[doc.nodes.length - 1];
    expect(added.kind).toBe("notify");
    expect(fixture.componentInstance.selectedNodeId()).toBe(added.id);

    const addedCard = root.querySelector(
      `.harness-workflow__node[data-block-kind="notify"]`
    ) as HTMLElement;
    expect(addedCard.getAttribute("aria-pressed")).toBe("true");
    expect(
      normalizeText(addedCard.querySelector(".harness-workflow__node-selected")?.textContent)
    ).toContain("harness.workflow.stage.selected");
    expect(
      normalizeText(root.querySelector(".harness-inspector__id")?.textContent)
    ).toBe(added.id);
  });

  it("selects a node from the toolbar dropdown, a click and Enter and keeps one selection (SAA-4568)", async () => {
    const fixture = mount();
    fixture.componentInstance.addBlock("llm");
    fixture.componentInstance.addBlock("notify");
    fixture.detectChanges();
    const root = harnessRoot(fixture);
    const ids = fixture.componentInstance.doc().nodes.map((node) => node.id);

    const select = root.querySelector(
      '[data-testid="workflow-select-node"]'
    ) as HTMLSelectElement;
    expect(select).not.toBeNull();

    select.value = ids[1];
    select.dispatchEvent(new Event("change"));
    await settleFixture(fixture);

    expect(fixture.componentInstance.selectedNodeId()).toBe(ids[1]);
    const cards = () =>
      Array.from(
        root.querySelectorAll(".harness-workflow__node")
      ) as HTMLElement[];
    expect(
      cards().filter((card) => card.getAttribute("aria-pressed") === "true")
    ).toHaveLength(1);
    expect(
      normalizeText(root.querySelector(".harness-inspector__id")?.textContent)
    ).toBe(ids[1]);

    // A direct click moves the selection and updates the pressed state.
    const first = cards()[0];
    first.click();
    await settleFixture(fixture);

    expect(fixture.componentInstance.selectedNodeId()).toBe(ids[0]);
    expect(first.getAttribute("aria-pressed")).toBe("true");
    expect(first.querySelector(".harness-workflow__node-selected")).not.toBeNull();
    expect(
      cards().filter((card) => card.getAttribute("aria-pressed") === "true")
    ).toHaveLength(1);

    // Enter on another card selects it as well.
    const last = cards()[cards().length - 1];
    last.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await settleFixture(fixture);
    expect(fixture.componentInstance.selectedNodeId()).toBe(
      fixture.componentInstance.doc().nodes[
        fixture.componentInstance.doc().nodes.length - 1
      ].id
    );
    expect(last.getAttribute("aria-pressed")).toBe("true");
  });

  it("makes the page and canvas stage scrollable and keeps every section reachable (SAA-4568)", async () => {
    const fixture = mount();
    const root = harnessRoot(fixture);

    expect(
      root.querySelector('[data-testid="workflow-stage-scroll-hint"]')
    ).not.toBeNull();
    expect(root.querySelector(".harness-workflow__edges")).not.toBeNull();
    expect(
      root.querySelector('[data-testid="workflow-runs"]')
    ).not.toBeNull();

    const css = componentStyles(WORKFLOW_SOURCE);
    const hostBlock = css.match(/:host\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(hostBlock).toMatch(/display:\s*block/);
    expect(hostBlock).toMatch(/flex:\s*1 1 auto/);
    expect(hostBlock).toMatch(/width:\s*100%/);
    expect(hostBlock).toMatch(/height:\s*100%/);
    expect(hostBlock).toMatch(/max-height:\s*100%/);
    expect(hostBlock).toMatch(/min-height:\s*0/);
    expect(hostBlock).toMatch(/overflow-y:\s*auto/);
    expect(hostBlock).toMatch(/overflow-x:\s*hidden/);
    expect(hostBlock).toMatch(/overscroll-behavior:\s*contain/);
    const stageScroll =
      css.match(/\.harness-workflow__stagescroll\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(stageScroll).toMatch(/overflow:\s*auto/);
    expect(stageScroll).toMatch(/max-height:\s*\d+rem/);
    expect(stageScroll).toMatch(/scrollbar-gutter:\s*stable/);

    // The validation, run and log sections all live inside the same scrolling
    // page; they are present in the template even when not yet populated.
    const source = readFileSync(resolve(process.cwd(), WORKFLOW_SOURCE), "utf8");
    for (const marker of [
      "harness-workflow__edges",
      "harness-workflow__validation",
      "harness-workflow__run\"",
      'data-testid="workflow-runs"',
      'data-testid="workflow-run-logs"',
    ]) {
      expect(source).toContain(marker);
    }
  });

  it("adds and removes an edge between blocks", async () => {
    const fixture = mount();
    fixture.componentInstance.addBlock("llm");
    fixture.componentInstance.addBlock("notify");
    fixture.detectChanges();

    const ids = fixture.componentInstance.doc().nodes.map((node) => node.id);
    const from = ids[0];
    const to = ids[ids.length - 1];

    fixture.componentInstance.edgeFrom.set(from);
    fixture.componentInstance.edgeTo.set(to);
    fixture.detectChanges();

    buttonByText(fixture, "harness.workflow.edges.add")!.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.doc().edges).toEqual([{ from, to }]);
    const edgeItem = harnessRoot(fixture).querySelector(
      ".harness-workflow__edge"
    ) as HTMLElement;
    expect(normalizeText(edgeItem.textContent)).toContain(`${from} → ${to}`);

    (
      harnessRoot(fixture).querySelector(
        ".harness-workflow__link"
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.doc().edges).toEqual([]);
  });

  it("renders validation issues and the valid state", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);

    api.validateWorkflowDocument.mockReturnValue(
      of(
        workflowValidation({
          valid: false,
          issues: [
            {
              code: "trigger.missing",
              message: "A workflow requires exactly one trigger block",
            },
          ],
        })
      )
    );
    buttonByText(fixture, "harness.workflow.action.validate")!.click();
    fixture.detectChanges();

    const invalid = harnessRoot(fixture).querySelector(
      ".harness-workflow__validation"
    ) as HTMLElement;
    expect(invalid.dataset["valid"]).toBe("false");
    expect(normalizeText(invalid.textContent)).toContain(
      "harness.workflow.validation.invalid"
    );
    expect(normalizeText(invalid.textContent)).toContain(
      "A workflow requires exactly one trigger block"
    );

    api.validateWorkflowDocument.mockReturnValue(of(workflowValidation()));
    buttonByText(fixture, "harness.workflow.action.validate")!.click();
    fixture.detectChanges();
    expect(
      (harnessRoot(fixture).querySelector(
        ".harness-workflow__validation"
      ) as HTMLElement).dataset["valid"]
    ).toBe("true");
  });

  function byTestId(
    fixture: ComponentFixture<HarnessWorkflowCanvas>,
    testId: string
  ): HTMLElement | null {
    return harnessRoot(fixture).querySelector(
      `[data-testid="${testId}"]`
    ) as HTMLElement | null;
  }

  type StreamOptions = {
    signal: AbortSignal;
    onEvent: (event: ReturnType<typeof workflowRunEvent>) => void;
    onOpen?: () => void;
    onError?: (error: unknown) => void;
    onClose?: () => void;
  };

  function captureStream(): { current: StreamOptions | undefined } {
    const captured: { current: StreamOptions | undefined } = {
      current: undefined,
    };
    api.streamWorkflowRun.mockImplementation(
      (_runId: string, options: StreamOptions) => {
        captured.current = options;
        return new Promise<void>(() => undefined);
      }
    );
    return captured;
  }

  async function settleLive(
    fixture: ComponentFixture<HarnessWorkflowCanvas>
  ): Promise<void> {
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();
  }

  async function startRun(
    fixture: ComponentFixture<HarnessWorkflowCanvas>,
    run = workflowRunView({
      id: "run-1",
      workflowId: "wf-1",
      status: "running",
      startedAt: Date.now() - 5000,
    })
  ): Promise<void> {
    api.runWorkflow.mockReturnValue(of(run));
    (
      harnessRoot(fixture).querySelector(
        '[data-testid="workflow-run-start"]'
      ) as HTMLButtonElement
    ).click();
    await settleLive(fixture);
  }

  it("starts the run with wait:false and renders the live run id, status, and elapsed time", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);
    const stream = captureStream();

    await startRun(fixture);

    expect(api.runWorkflow).toHaveBeenCalledWith("wf-1", {
      input: "",
      wait: false,
    });
    expect(api.streamWorkflowRun).toHaveBeenCalledWith(
      "run-1",
      expect.objectContaining({ signal: expect.anything() })
    );
    expect(stream.current).toBeDefined();

    expect(normalizeText(byTestId(fixture, "workflow-run-id")?.textContent)).toBe(
      "run-1"
    );
    expect(byTestId(fixture, "workflow-run-status")?.dataset["status"]).toBe(
      "running"
    );
    expect(byTestId(fixture, "workflow-run-live")).not.toBeNull();
    expect(byTestId(fixture, "workflow-run-elapsed")).not.toBeNull();
  });

  it("applies streamed block statuses, chunks, and logs to the live detail", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);
    const stream = captureStream();
    await startRun(fixture);

    stream.current!.onEvent(
      workflowRunEvent({
        seq: 1,
        type: "workflow/block-start",
        blockId: "trigger",
        payload: { nodeId: "trigger", kind: "trigger" },
      })
    );
    stream.current!.onEvent(
      workflowRunEvent({
        seq: 2,
        type: "workflow/block-end",
        blockId: "trigger",
        payload: { nodeId: "trigger", status: "succeeded", output: "go" },
      })
    );
    stream.current!.onEvent(
      workflowRunEvent({
        seq: 3,
        type: "workflow/block-start",
        blockId: "llm",
        payload: { nodeId: "llm", kind: "llm" },
      })
    );
    stream.current!.onEvent(
      workflowRunEvent({
        seq: 4,
        type: "workflow/chunk",
        blockId: "llm",
        payload: { nodeId: "llm", text: "Partial " },
      })
    );
    stream.current!.onEvent(
      workflowRunEvent({
        seq: 5,
        type: "workflow/chunk",
        blockId: "llm",
        payload: { nodeId: "llm", text: "answer" },
      })
    );
    stream.current!.onEvent(
      workflowRunEvent({
        seq: 6,
        type: "workflow/log",
        blockId: "llm",
        payload: { nodeId: "llm", message: "thinking hard" },
      })
    );
    fixture.detectChanges();

    expect(byTestId(fixture, "workflow-block-trigger")?.dataset["status"]).toBe(
      "succeeded"
    );
    expect(byTestId(fixture, "workflow-block-llm")?.dataset["status"]).toBe(
      "running"
    );
    expect(
      normalizeText(byTestId(fixture, "workflow-log-output-llm")?.textContent)
    ).toContain("Partial answer");
    expect(normalizeText(harnessRoot(fixture).textContent)).toContain(
      "thinking hard"
    );
  });

  it("cancels a live run through cancelWorkflowRun and reaches cancelled", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);
    const stream = captureStream();
    await startRun(fixture);

    stream.current!.onEvent(
      workflowRunEvent({
        seq: 1,
        type: "workflow/block-start",
        blockId: "llm",
        payload: { nodeId: "llm", kind: "llm" },
      })
    );
    fixture.detectChanges();

    const cancelled = workflowRunView({
      id: "run-1",
      workflowId: "wf-1",
      status: "cancelled",
      startedAt: Date.now() - 4000,
      finishedAt: Date.now(),
    });
    api.cancelWorkflowRun.mockReturnValue(
      of({ runId: "run-1", cancelled: true, status: "cancelled" as const })
    );
    api.workflowRun.mockReturnValue(of(cancelled));

    (byTestId(fixture, "workflow-run-cancel") as HTMLButtonElement).click();
    await settleLive(fixture);

    expect(api.cancelWorkflowRun).toHaveBeenCalledWith("run-1");
    expect(byTestId(fixture, "workflow-run-status")?.dataset["status"]).toBe(
      "cancelled"
    );
    expect(byTestId(fixture, "workflow-run-live")).toBeNull();
    expect(byTestId(fixture, "workflow-run-cancel")).toBeNull();
  });

  it("clears the live indicator on a terminal failed run and shows the error", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);
    const stream = captureStream();
    await startRun(fixture);

    api.workflowRun.mockReturnValue(
      of(
        workflowRunView({
          id: "run-1",
          workflowId: "wf-1",
          status: "failed",
          startedAt: Date.now() - 3000,
          finishedAt: Date.now(),
          error: "provider exploded",
        })
      )
    );
    stream.current!.onEvent(
      workflowRunEvent({
        seq: 1,
        type: "workflow/run-end",
        payload: { status: "failed", error: "provider exploded" },
      })
    );
    await settleLive(fixture);

    expect(byTestId(fixture, "workflow-run-status")?.dataset["status"]).toBe(
      "failed"
    );
    expect(byTestId(fixture, "workflow-run-live")).toBeNull();
    expect(
      normalizeText(byTestId(fixture, "workflow-run-error")?.textContent)
    ).toContain("provider exploded");
  });

  it("reaches a terminal succeeded state and clears the live indicator", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);
    const stream = captureStream();
    await startRun(fixture);

    api.workflowRun.mockReturnValue(
      of(
        workflowRunView({
          id: "run-1",
          workflowId: "wf-1",
          status: "succeeded",
          startedAt: Date.now() - 3000,
          finishedAt: Date.now(),
          totalCost: 0.3,
          results: [{ nodeId: "llm", kind: "llm", status: "succeeded" }],
        })
      )
    );
    stream.current!.onEvent(
      workflowRunEvent({
        seq: 1,
        type: "workflow/run-end",
        payload: { status: "succeeded", totalCost: 0.3 },
      })
    );
    await settleLive(fixture);

    expect(byTestId(fixture, "workflow-run-status")?.dataset["status"]).toBe(
      "succeeded"
    );
    expect(byTestId(fixture, "workflow-run-live")).toBeNull();
    expect(
      normalizeText(byTestId(fixture, "workflow-run-total")?.textContent)
    ).toContain("0.3");
  });

  it("resumes a human gate delivered over the stream", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);
    const stream = captureStream();
    await startRun(fixture);

    stream.current!.onEvent(
      workflowRunEvent({
        seq: 1,
        type: "workflow/block-start",
        blockId: "human",
        payload: { nodeId: "human", kind: "human" },
      })
    );
    stream.current!.onEvent(
      workflowRunEvent({
        seq: 2,
        type: "workflow/gate",
        blockId: "human",
        payload: { nodeId: "human", options: ["approve", "reject"] },
      })
    );
    fixture.detectChanges();

    const gate = harnessRoot(fixture).querySelector(
      ".harness-workflow__gate"
    ) as HTMLElement;
    expect(gate.getAttribute("role")).toBe("group");
    expect(normalizeText(gate.textContent)).toContain("human");

    api.resumeWorkflowRun.mockReturnValue(
      of(
        workflowRunView({
          id: "run-1",
          workflowId: "wf-1",
          status: "succeeded",
          totalCost: 0.25,
          results: [{ nodeId: "llm", kind: "llm", status: "succeeded" }],
        })
      )
    );
    (
      harnessRoot(fixture).querySelector(
        '[data-testid="workflow-run-resume-approve"]'
      ) as HTMLButtonElement
    ).click();
    await settleLive(fixture);

    expect(api.resumeWorkflowRun).toHaveBeenCalledWith("run-1", "approve");
    expect(fixture.componentInstance.run()?.status).toBe("succeeded");
    expect(byTestId(fixture, "workflow-run-detail")?.dataset["status"]).toBe(
      "succeeded"
    );
  });

  it.each(["succeeded", "failed", "cancelled", "blocked"] as const)(
    "clears the pending human gate and resume controls when resume resolves to %s",
    async (status) => {
      api.workflows.mockReturnValue(of([workflowBody()]));
      const fixture = mount();
      await selectFirst(fixture);
      const stream = captureStream();
      await startRun(fixture);

      stream.current!.onEvent(
        workflowRunEvent({
          seq: 1,
          type: "workflow/block-start",
          blockId: "human",
          payload: { nodeId: "human", kind: "human" },
        })
      );
      stream.current!.onEvent(
        workflowRunEvent({
          seq: 2,
          type: "workflow/gate",
          blockId: "human",
          payload: { nodeId: "human", options: ["approve", "reject"] },
        })
      );
      fixture.detectChanges();

      expect(byTestId(fixture, "workflow-run-pending")).not.toBeNull();
      expect(
        harnessRoot(fixture).querySelectorAll(
          '[data-testid^="workflow-run-resume-"]'
        )
      ).toHaveLength(2);

      api.resumeWorkflowRun.mockReturnValue(
        of(
          workflowRunView({
            id: "run-1",
            workflowId: "wf-1",
            status,
            startedAt: Date.now() - 4000,
            finishedAt: Date.now(),
            results: [{ nodeId: "human", kind: "human", status }],
          })
        )
      );

      (
        harnessRoot(fixture).querySelector(
          '[data-testid="workflow-run-resume-approve"]'
        ) as HTMLButtonElement
      ).click();
      await settleLive(fixture);

      expect(api.resumeWorkflowRun).toHaveBeenCalledWith("run-1", "approve");
      expect(
        harnessRoot(fixture).querySelector(
          '[data-testid^="workflow-run-resume-"]'
        )
      ).toBeNull();
      expect(byTestId(fixture, "workflow-run-pending")).toBeNull();
      expect(byTestId(fixture, "workflow-run-detail")?.dataset["status"]).toBe(
        status
      );
    }
  );

  it("shows history chips and replays a past run's events into blocks and logs", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const startedAt = Date.now() - 60_000;
    const finishedAt = Date.now() - 57_000;
    api.workflowRuns.mockReturnValue(
      of([
        workflowRunView({
          id: "run-old",
          workflowId: "wf-1",
          status: "succeeded",
          totalCost: 0.12,
          currency: "USD",
          startedAt,
          finishedAt,
        }),
        workflowRunView({
          id: "run-fail",
          workflowId: "wf-1",
          status: "failed",
          totalCost: 0.05,
          startedAt: startedAt - 10_000,
          finishedAt: startedAt - 8_000,
        }),
      ])
    );
    const fixture = mount();
    await selectFirst(fixture);

    const chip = byTestId(fixture, "workflow-run-run-old") as HTMLElement;
    expect(chip.dataset["status"]).toBe("succeeded");
    const chipText = normalizeText(chip.textContent);
    expect(chipText).toContain("run-old");
    expect(chipText).toContain("succeeded");
    expect(chipText).toContain("0.12");
    expect(chipText).toContain("3s");

    const past = workflowRunView({
      id: "run-old",
      workflowId: "wf-1",
      status: "succeeded",
      totalCost: 0.12,
      startedAt,
      finishedAt,
      results: [
        { nodeId: "trigger", kind: "trigger", status: "succeeded" },
        {
          nodeId: "llm",
          kind: "llm",
          status: "succeeded",
          output: "historical answer",
        },
      ],
    });
    api.workflowRun.mockReturnValue(of(past));
    api.workflowRunEvents.mockReturnValue(
      of([
        workflowRunEvent({
          seq: 1,
          type: "workflow/block-start",
          blockId: "llm",
          payload: { nodeId: "llm", kind: "llm" },
        }),
        workflowRunEvent({
          seq: 2,
          type: "workflow/log",
          blockId: "llm",
          payload: { nodeId: "llm", message: "history note" },
        }),
        workflowRunEvent({
          seq: 3,
          type: "workflow/run-end",
          payload: { status: "succeeded" },
        }),
      ])
    );

    chip.click();
    await settleFixture(fixture);

    expect(api.workflowRun).toHaveBeenCalledWith("run-old");
    expect(api.workflowRunEvents).toHaveBeenCalledWith("run-old");
    expect(byTestId(fixture, "workflow-block-llm")?.dataset["status"]).toBe(
      "succeeded"
    );
    expect(
      normalizeText(byTestId(fixture, "workflow-log-output-llm")?.textContent)
    ).toContain("historical answer");
    expect(normalizeText(harnessRoot(fixture).textContent)).toContain(
      "history note"
    );
  });

  it("is accessible while a run is live and once it is terminal", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);
    const stream = captureStream();
    await startRun(fixture);

    stream.current!.onEvent(
      workflowRunEvent({
        seq: 1,
        type: "workflow/block-start",
        blockId: "llm",
        payload: { nodeId: "llm", kind: "llm" },
      })
    );
    stream.current!.onEvent(
      workflowRunEvent({
        seq: 2,
        type: "workflow/chunk",
        blockId: "llm",
        payload: { nodeId: "llm", text: "streaming" },
      })
    );
    fixture.detectChanges();
    await expectNoAxeViolations(harnessRoot(fixture));

    api.workflowRun.mockReturnValue(
      of(
        workflowRunView({
          id: "run-1",
          workflowId: "wf-1",
          status: "succeeded",
          startedAt: Date.now() - 2000,
          finishedAt: Date.now(),
          results: [
            {
              nodeId: "llm",
              kind: "llm",
              status: "succeeded",
              output: "streaming",
            },
          ],
        })
      )
    );
    stream.current!.onEvent(
      workflowRunEvent({
        seq: 3,
        type: "workflow/run-end",
        payload: { status: "succeeded" },
      })
    );
    await settleLive(fixture);
    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it("publishes the selected workflow and reports the new revision", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);

    api.publishWorkflow.mockReturnValue(
      of(workflowVersion({ id: "wf-1:v3", workflowId: "wf-1", revision: 3 }))
    );
    buttonByText(fixture, "harness.workflow.action.publish")!.click();
    await settleFixture(fixture);

    expect(api.publishWorkflow).toHaveBeenCalledWith("wf-1");
    expect(api.workflow).toHaveBeenCalledWith("wf-1");
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector(".harness-workflow__status")
          ?.textContent
      )
    ).toContain("Published v3");
  });

  it("creates a new workflow through save", async () => {
    const fixture = mount();
    const created = workflowView({ id: "wf-new", name: "Untitled workflow" });
    api.createWorkflow.mockReturnValue(of(created));

    fixture.componentInstance.name.set("New flow");
    buttonByText(fixture, "harness.workflow.action.save")!.click();
    await settleFixture(fixture);

    expect(api.createWorkflow).toHaveBeenCalledTimes(1);
    expect(api.createWorkflow.mock.calls[0][0]).toMatchObject({
      name: "New flow",
      document: { entry: "trigger-1" },
    });
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector(".harness-workflow__status")
          ?.textContent
      )
    ).toBe("Saved");
  });

  it("resets the editor for a new workflow", async () => {
    const fixture = mount();
    await selectFirst(fixture);
    expect(fixture.componentInstance.selected()).toBeDefined();

    buttonByText(fixture, "harness.workflow.action.new")!.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBeUndefined();
    expect(fixture.componentInstance.name()).toBe("Untitled workflow");
    expect(fixture.componentInstance.doc().nodes).toHaveLength(1);
  });

  it("is accessible with a workflow loaded", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    api.agents.mockReturnValue(
      of([agentProfileView({ id: "a1", name: "Reviewer" })])
    );
    const fixture = mount();
    await selectFirst(fixture);

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
