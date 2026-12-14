import { ComponentFixture, TestBed } from "@angular/core/testing";
import {
  HarnessAgentEditor,
  type AgentProfileRequest,
} from "@decaf-ts/for-angular/harness-ui";
import {
  agentProfileView,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from "../testing/harness-ui-testing";

describe("HarnessAgentEditor", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessAgentEditor],
      providers: harnessTestProviders(undefined as never),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    agent?: ReturnType<typeof agentProfileView>
  ): ComponentFixture<HarnessAgentEditor> {
    const fixture = mountHarness(HarnessAgentEditor, { agent });
    fixture.detectChanges();
    return fixture;
  }

  it("renders the new-agent form with publish disabled", async () => {
    const fixture = mount();
    const root = harnessRoot(fixture);

    expect(
      normalizeText(root.querySelector(".harness-agent-editor__title")?.textContent)
    ).toBe("harness.studio.editor.newTitle");
    const publish = Array.from(root.querySelectorAll("button")).find(
      (button) => normalizeText(button.textContent) === "harness.studio.action.publish"
    ) as HTMLButtonElement;
    expect(publish.disabled).toBe(true);
    expect(root.querySelector(".harness-agent-editor__revision")).toBeNull();

    await expectNoAxeViolations(root);
  });

  it("populates every field from the selected agent", () => {
    const fixture = mount(
      agentProfileView({
        id: "a1",
        name: "Reviewer",
        persona: "Be careful",
        provider: "deepseek",
        model: "deepseek-chat",
        cheapModel: "cheap",
        fallbackModel: "fallback",
        tools: ["read", "grep"],
        memory: "mem",
        handoff: "hand",
        revision: 3,
        publishedRevision: 2,
      })
    );
    const component = fixture.componentInstance;

    expect(component.name()).toBe("Reviewer");
    expect(component.persona()).toBe("Be careful");
    expect(component.provider()).toBe("deepseek");
    expect(component.model()).toBe("deepseek-chat");
    expect(component.cheapModel()).toBe("cheap");
    expect(component.fallbackModel()).toBe("fallback");
    expect(component.tools()).toBe("read, grep");
    expect(component.memory()).toBe("mem");
    expect(component.handoff()).toBe("hand");

    const revision = harnessRoot(fixture).querySelector(
      ".harness-agent-editor__revision"
    );
    expect(normalizeText(revision?.textContent)).toContain("v3");
    expect(
      normalizeText(harnessRoot(fixture).querySelector(".harness-agent-editor__title")?.textContent)
    ).toBe("harness.studio.editor.editTitle");
  });

  it("emits a normalized create request on submit", () => {
    const fixture = mount();
    const saved: AgentProfileRequest[] = [];
    fixture.componentInstance.save.subscribe((request) => saved.push(request));

    const component = fixture.componentInstance;
    component.name.set("Builder");
    component.persona.set("Build things");
    component.provider.set("");
    component.model.set("deepseek-chat");
    component.cheapModel.set("");
    component.fallbackModel.set("fallback");
    component.tools.set("read, grep, read, ");
    component.memory.set("");
    component.handoff.set("");

    const form = harnessRoot(fixture).querySelector("form") as HTMLFormElement;
    form.dispatchEvent(new Event("submit"));

    expect(saved).toHaveLength(1);
    expect(saved[0]).toEqual({
      name: "Builder",
      persona: "Build things",
      provider: undefined,
      model: "deepseek-chat",
      cheapModel: undefined,
      fallbackModel: "fallback",
      tools: ["read", "grep", "read"],
      memory: undefined,
      handoff: undefined,
    });
  });

  it("emits publish only when an agent is selected", () => {
    const newFixture = mount();
    const newPublish: number[] = [];
    newFixture.componentInstance.publish.subscribe(() => newPublish.push(1));
    (
      Array.from(harnessRoot(newFixture).querySelectorAll("button")).find(
        (button) =>
          normalizeText(button.textContent) === "harness.studio.action.publish"
      ) as HTMLButtonElement
    ).click();
    expect(newPublish).toEqual([]);

    const editFixture = mount(agentProfileView({ id: "a1", name: "A" }));
    const publish: number[] = [];
    editFixture.componentInstance.publish.subscribe(() => publish.push(1));
    (
      Array.from(harnessRoot(editFixture).querySelectorAll("button")).find(
        (button) =>
          normalizeText(button.textContent) === "harness.studio.action.publish"
      ) as HTMLButtonElement
    ).click();
    expect(publish).toEqual([1]);
  });
});
