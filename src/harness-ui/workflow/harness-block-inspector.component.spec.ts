import { ComponentFixture, TestBed } from "@angular/core/testing";
import {
  HarnessBlockInspector,
  type WorkflowBlock,
} from "@decaf-ts/for-angular/harness-ui";
import {
  agentProfileView,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  settleFixture,
} from "../testing/harness-ui-testing";

describe("HarnessBlockInspector", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessBlockInspector],
      providers: harnessTestProviders(undefined as never),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    block: WorkflowBlock | undefined,
    agents = [] as ReturnType<typeof agentProfileView>[]
  ): ComponentFixture<HarnessBlockInspector> {
    const fixture = mountHarness(HarnessBlockInspector, { block, agents });
    fixture.detectChanges();
    return fixture;
  }

  it("shows the empty state when no block is selected", async () => {
    const fixture = mount(undefined);
    await settleFixture(fixture);
    const root = harnessRoot(fixture);

    const empty = root.querySelector(".harness-inspector__empty") as HTMLElement;
    expect(normalizeText(empty.textContent)).toBe(
      "harness.workflow.inspector.empty"
    );
    expect(empty.getAttribute("role")).toBe("status");
    expect(root.querySelector(".harness-inspector__remove")).toBeNull();

    await expectNoAxeViolations(root);
  });

  it("renders the label field for every block and emits a patch", async () => {
    const fixture = mount({ id: "cmd-1", kind: "command", label: "Run" });
    await settleFixture(fixture);
    const patches: Array<{ id: string; patch: Partial<WorkflowBlock> }> = [];
    fixture.componentInstance.change.subscribe((event) => patches.push(event));

    const root = harnessRoot(fixture);
    expect(
      normalizeText(root.querySelector(".harness-inspector__kind")?.textContent)
    ).toBe("command");
    expect(
      normalizeText(root.querySelector(".harness-inspector__id")?.textContent)
    ).toBe("cmd-1");

    const label = root.querySelector(
      ".harness-inspector__field input"
    ) as HTMLInputElement;
    label.value = "Deploy";
    label.dispatchEvent(new Event("input"));

    expect(patches).toEqual([{ id: "cmd-1", patch: { label: "Deploy" } }]);
  });

  it("renders prompt and model fields for llm blocks", async () => {
    const fixture = mount({
      id: "llm-1",
      kind: "llm",
      label: "Summarise",
      prompt: "Say hi",
      model: "deepseek-chat",
    });
    await fixture.whenStable();
    await Promise.resolve();
    fixture.detectChanges();
    const root = harnessRoot(fixture);

    expect(root.querySelector("textarea.harness-inspector__input")).toBeTruthy();
    expect(
      (root.querySelector("textarea.harness-inspector__input") as HTMLTextAreaElement)
        .value
    ).toBe("Say hi");
    expect(root.querySelectorAll("input.harness-inspector__input")).toHaveLength(2);
  });

  it("offers agent options for agent blocks", async () => {
    const fixture = mount(
      { id: "agent-1", kind: "agent", agentId: "a1", prompt: "go" },
      [
        agentProfileView({ id: "a1", name: "Reviewer" }),
        agentProfileView({ id: "a2", name: "Builder" }),
      ]
    );
    await settleFixture(fixture);
    const root = harnessRoot(fixture);
    const select = root.querySelector(
      "select.harness-inspector__input"
    ) as HTMLSelectElement;

    expect(Array.from(select.options).map((option) => option.textContent?.trim())).toEqual([
      "harness.workflow.inspector.pickAgent",
      "Reviewer",
      "Builder",
    ]);
    expect(select.value).toBe("a1");
  });

  it("renders kind-specific fields and parses human options", async () => {
    const branch = mount({
      id: "branch-1",
      kind: "branch",
      condition: "input == 'yes'",
    });
    await settleFixture(branch);
    expect(
      (harnessRoot(branch).querySelectorAll("input.harness-inspector__input")[1] as HTMLInputElement)
        .value
    ).toBe("input == 'yes'");

    const notify = mount({ id: "notify-1", kind: "notify", message: "done" });
    await settleFixture(notify);
    expect(
      (harnessRoot(notify).querySelectorAll("input.harness-inspector__input")[1] as HTMLInputElement)
        .value
    ).toBe("done");

    const fixture = mount({
      id: "human-1",
      kind: "human",
      options: ["approve", "reject"],
    });
    await settleFixture(fixture);
    const patches: Array<{ id: string; patch: Partial<WorkflowBlock> }> = [];
    fixture.componentInstance.change.subscribe((event) => patches.push(event));

    const input = harnessRoot(fixture).querySelectorAll(
      "input.harness-inspector__input"
    )[1] as HTMLInputElement;
    expect(input.value).toBe("approve, reject");
    input.value = "approve, reject, escalate";
    input.dispatchEvent(new Event("input"));

    expect(patches).toEqual([
      {
        id: "human-1",
        patch: { options: ["approve", "reject", "escalate"] },
      },
    ]);
  });

  it("emits remove with the selected block id", async () => {
    const fixture = mount({ id: "cmd-9", kind: "command" });
    await settleFixture(fixture);
    const removed: string[] = [];
    fixture.componentInstance.remove.subscribe((id) => removed.push(id));

    (
      harnessRoot(fixture).querySelector(
        ".harness-inspector__remove"
      ) as HTMLButtonElement
    ).click();

    expect(removed).toEqual(["cmd-9"]);
  });
});
