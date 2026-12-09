import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Subject, of, throwError } from "rxjs";
import { HarnessWorkflowCanvas } from "@decaf-ts/for-angular/harness-ui";
import {
  agentProfileView,
  buttonByText,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  settleFixture,
  workflowBlock,
  workflowRunView,
  workflowValidation,
  workflowVersion,
  workflowView,
} from "../testing/harness-ui-testing";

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
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessWorkflowCanvas],
      providers: harnessTestProviders(api),
    });
  });

  afterEach(() => {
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

  it("runs the workflow, renders per-block costs, and resumes the gate", async () => {
    api.workflows.mockReturnValue(of([workflowBody()]));
    const fixture = mount();
    await selectFirst(fixture);

    const paused = workflowRunView({
      id: "run-1",
      workflowId: "wf-1",
      status: "awaiting_human",
      pendingNodeId: "human",
      pendingOptions: ["approve", "reject"],
      totalCost: 0.25,
      results: [
        { nodeId: "trigger", kind: "trigger", status: "succeeded" },
        { nodeId: "llm", kind: "llm", status: "succeeded", cost: { totalCost: 0.25, inputCost: 0.1, outputCost: 0.15, currency: "USD", inputTokens: 100, outputTokens: 50, calls: 1, priceKnown: true } },
        { nodeId: "human", kind: "human", status: "awaiting_human" },
      ],
      costByBlock: {},
    });
    api.runWorkflow.mockReturnValue(of(paused));

    buttonByText(fixture, "harness.workflow.run.start")!.click();
    fixture.detectChanges();

    expect(api.runWorkflow).toHaveBeenCalledWith("wf-1", { input: "" });
    const gate = harnessRoot(fixture).querySelector(
      ".harness-workflow__gate"
    ) as HTMLElement;
    expect(gate.getAttribute("role")).toBe("group");
    expect(normalizeText(gate.textContent)).toContain("human");

    const rows = Array.from(
      harnessRoot(fixture).querySelectorAll(".harness-workflow__costs tbody tr")
    );
    expect(rows).toHaveLength(3);
    expect(normalizeText(rows[1].textContent)).toContain("llm");
    expect(normalizeText(rows[1].textContent)).toContain("0.25");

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
      harnessRoot(fixture).querySelectorAll(
        ".harness-workflow__gate button"
      )[0] as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(api.resumeWorkflowRun).toHaveBeenCalledWith("run-1", "approve");
    expect(fixture.componentInstance.run()?.status).toBe("succeeded");
    expect(
      (harnessRoot(fixture).querySelector(
        ".harness-workflow__run-result"
      ) as HTMLElement).dataset["status"]
    ).toBe("succeeded");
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
