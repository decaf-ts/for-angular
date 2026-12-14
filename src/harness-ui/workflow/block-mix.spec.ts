import {
  BLOCK_KINDS,
  type BlockKind,
} from "@decaf-ts/for-angular/harness-ui";
import {
  blockClassOf,
  defaultDocument,
  deriveBlockMix,
  isLlmKind,
  newBlock,
} from "@decaf-ts/for-angular/harness-ui";

describe("workflow block mix helpers", () => {
  it("classifies every kind and identifies llm kinds", () => {
    const llm = BLOCK_KINDS.filter((kind) => isLlmKind(kind));
    expect(llm).toEqual(["llm", "agent"]);
    expect(blockClassOf("trigger")).toBe("control");
    expect(blockClassOf("human")).toBe("control");
    expect(blockClassOf("parallel")).toBe("control");
    expect(blockClassOf("merge")).toBe("control");
    expect(blockClassOf("command")).toBe("deterministic");
    expect(blockClassOf("branch")).toBe("deterministic");
    expect(blockClassOf("notify")).toBe("deterministic");
    expect(blockClassOf("llm")).toBe("llm");
    expect(blockClassOf("agent")).toBe("llm");
  });

  it("derives deterministic, llm, and mixed badges", () => {
    const deterministic = deriveBlockMix({
      nodes: [
        { id: "t", kind: "trigger" },
        { id: "c", kind: "command" },
        { id: "n", kind: "notify" },
      ],
      edges: [],
    });
    expect(deterministic.badge).toBe("deterministic");
    expect(deterministic).toMatchObject({
      llm: 0,
      control: 1,
      deterministic: 3,
      total: 3,
    });

    const llmOnly = deriveBlockMix({
      nodes: [
        { id: "l", kind: "llm" },
        { id: "a", kind: "agent" },
      ],
      edges: [],
    });
    expect(llmOnly.badge).toBe("llm");
    expect(llmOnly.llm).toBe(2);

    const mixed = deriveBlockMix({
      nodes: [
        { id: "t", kind: "trigger" },
        { id: "l", kind: "llm" },
        { id: "a", kind: "agent" },
        { id: "h", kind: "human" },
        { id: "c", kind: "command" },
      ],
      edges: [],
    });
    expect(mixed.badge).toBe("mixed");
    expect(mixed.counts).toMatchObject({
      trigger: 1,
      llm: 1,
      agent: 1,
      human: 1,
      command: 1,
    });
  });

  it("creates kind-specific block defaults", () => {
    const llm = newBlock("llm");
    expect(llm).toMatchObject({ kind: "llm", prompt: "{{input}}" });
    expect(newBlock("agent")).toMatchObject({ kind: "agent", agentId: "" });
    expect(newBlock("human")).toMatchObject({
      kind: "human",
      options: ["approve", "reject"],
    });
    expect(newBlock("branch")).toMatchObject({ kind: "branch", condition: "input" });
    expect(newBlock("notify")).toMatchObject({ kind: "notify", message: "{{last}}" });
    expect(newBlock("command")).toMatchObject({ kind: "command", command: "echo" });
    expect(newBlock("trigger").prompt).toBeUndefined();

    const ids = new Set(
      BLOCK_KINDS.map((kind: BlockKind) => newBlock(kind).id)
    );
    expect(ids.size).toBe(BLOCK_KINDS.length);
  });

  it("starts a new document with a single trigger entry", () => {
    const document = defaultDocument();
    expect(document.entry).toBe("trigger-1");
    expect(document.nodes).toEqual([
      { id: "trigger-1", kind: "trigger", label: "Trigger" },
    ]);
    expect(document.edges).toEqual([]);
  });
});
