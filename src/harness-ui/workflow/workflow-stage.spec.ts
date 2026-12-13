import type {
  BlockKind,
  WorkflowBlock,
  WorkflowBlockCost,
  WorkflowDocument,
} from "../api/types";
import {
  buildWorkflowStage,
  workflowStageTone,
  type WorkflowStageView,
} from "./workflow-stage";

function block(id: string, kind: BlockKind): WorkflowBlock {
  return { id, kind, label: id };
}

function cost(totalCost: number): WorkflowBlockCost {
  return {
    totalCost,
    inputCost: totalCost / 2,
    outputCost: totalCost / 2,
    currency: "USD",
    inputTokens: 10,
    outputTokens: 20,
    calls: 1,
    priceKnown: true,
  };
}

function document(
  nodes: WorkflowBlock[],
  edges: WorkflowDocument["edges"] = [],
  entry = nodes[0]?.id
): WorkflowDocument {
  return { nodes, edges, entry };
}

function node(view: WorkflowStageView, id: string) {
  const found = view.nodes.find((entry) => entry.node.id === id);
  if (!found) throw new Error(`stage node ${id} missing`);
  return found;
}

describe("workflow stage layout", () => {
  describe("workflowStageTone", () => {
    it("maps every block kind to its canvas tone", () => {
      expect(workflowStageTone("llm")).toBe("llm");
      expect(workflowStageTone("agent")).toBe("agent");
      expect(workflowStageTone("human")).toBe("human");
      expect(workflowStageTone("trigger")).toBe("control");
      expect(workflowStageTone("parallel")).toBe("control");
      expect(workflowStageTone("merge")).toBe("control");
      expect(workflowStageTone("command")).toBe("deterministic");
      expect(workflowStageTone("branch")).toBe("deterministic");
      expect(workflowStageTone("notify")).toBe("deterministic");
    });
  });

  it("lays a linear chain out in successive, absolutely-positioned columns", () => {
    const view = buildWorkflowStage(
      document(
        [
          block("trigger", "trigger"),
          block("llm", "llm"),
          block("human", "human"),
          block("notify", "notify"),
        ],
        [
          { from: "trigger", to: "llm" },
          { from: "llm", to: "human" },
          { from: "human", to: "notify" },
        ]
      )
    );

    expect(view.nodes).toHaveLength(4);
    expect(view.nodes.map((entry) => entry.node.id)).toEqual([
      "trigger",
      "llm",
      "human",
      "notify",
    ]);
    // Columns march right by the fixed pitch; a straight chain stays on one row.
    const xs = view.nodes.map((entry) => entry.x);
    expect(xs).toEqual([28, 236, 444, 652]);
    expect(view.nodes.every((entry) => entry.y === 28)).toBe(true);
    // Cards carry a fixed footprint and a tone derived from the block kind.
    expect(
      view.nodes.every((entry) => entry.width === 176 && entry.height === 92)
    ).toBe(true);
    expect(view.nodes.map((entry) => entry.tone)).toEqual([
      "control",
      "llm",
      "human",
      "deterministic",
    ]);
    expect(view.width).toBe(856);
    expect(view.height).toBe(340);
  });

  it("stacks siblings that share a depth into rows within the same column", () => {
    const view = buildWorkflowStage(
      document(
        [
          block("trigger", "trigger"),
          block("left", "llm"),
          block("right", "human"),
        ],
        [
          { from: "trigger", to: "left" },
          { from: "trigger", to: "right" },
        ]
      )
    );

    expect(node(view, "left").x).toBe(node(view, "right").x);
    expect(node(view, "left").y).toBe(28);
    expect(node(view, "right").y).toBe(150);
    expect(node(view, "right").y - node(view, "left").y).toBe(122);
  });

  it("honours an explicit node position over the computed layout", () => {
    const pinned = block("llm", "llm");
    pinned.position = { x: 5, y: 7 };
    const view = buildWorkflowStage(
      document([block("trigger", "trigger"), pinned], [
        { from: "trigger", to: "llm" },
      ])
    );

    expect(node(view, "llm").x).toBe(5);
    expect(node(view, "llm").y).toBe(7);
  });

  it("keeps the stage at least as large as its minimum canvas", () => {
    const view = buildWorkflowStage(document([block("solo", "trigger")]));
    expect(view.width).toBe(640);
    expect(view.height).toBe(340);
  });

  it("terminates and positions every node even when the graph has a cycle", () => {
    const view = buildWorkflowStage(
      document(
        [block("a", "llm"), block("b", "agent")],
        [
          { from: "a", to: "b" },
          { from: "b", to: "a" },
        ]
      )
    );
    expect(view.nodes).toHaveLength(2);
    expect(view.nodes.every((entry) => Number.isFinite(entry.x))).toBe(true);
    expect(view.nodes.every((entry) => Number.isFinite(entry.y))).toBe(true);
  });

  it("reports in/out ports from the edge endpoints", () => {
    const view = buildWorkflowStage(
      document(
        [
          block("trigger", "trigger"),
          block("llm", "llm"),
          block("notify", "notify"),
        ],
        [
          { from: "trigger", to: "llm" },
          { from: "llm", to: "notify" },
        ]
      )
    );

    expect(node(view, "trigger")).toMatchObject({
      hasIncoming: false,
      hasOutgoing: true,
    });
    expect(node(view, "llm")).toMatchObject({
      hasIncoming: true,
      hasOutgoing: true,
    });
    expect(node(view, "notify")).toMatchObject({
      hasIncoming: true,
      hasOutgoing: false,
    });
  });

  it("builds one bezier edge path per edge and skips dangling endpoints", () => {
    const view = buildWorkflowStage(
      document(
        [block("trigger", "trigger"), block("llm", "llm")],
        [
          { from: "trigger", to: "llm" },
          { from: "trigger", to: "ghost" },
          { from: "ghost", to: "llm" },
        ]
      )
    );

    expect(view.edges).toHaveLength(1);
    const [edge] = view.edges;
    expect(edge).toMatchObject({ from: "trigger", to: "llm" });
    // Cubic bezier from the source's right port to the target's left port.
    expect(edge.path.startsWith("M ")).toBe(true);
    expect(edge.path).toContain(" C ");
    expect(edge.labelX).toBe(220);
    expect(edge.labelY).toBe(68);
  });

  it("preserves edge ids, branch markers, and branch label coordinates", () => {
    const view = buildWorkflowStage(
      document(
        [
          block("trigger", "trigger"),
          block("left", "llm"),
          block("right", "notify"),
        ],
        [
          { id: "e-true", from: "trigger", to: "left", branch: "true" },
          { id: "e-false", from: "trigger", to: "right", branch: "false" },
        ]
      )
    );

    expect(view.edges.map((edge) => edge.id)).toEqual(["e-true", "e-false"]);
    expect(view.edges.map((edge) => edge.branch)).toEqual(["true", "false"]);
    expect(view.edges.every((edge) => Number.isFinite(edge.labelX))).toBe(true);
    expect(view.edges.every((edge) => Number.isFinite(edge.labelY))).toBe(true);
  });

  it("counts human blocks as gates", () => {
    const view = buildWorkflowStage(
      document([
        block("t", "trigger"),
        block("h1", "human"),
        block("h2", "human"),
      ])
    );
    expect(view.gates).toBe(2);
  });

  it("threads selection, the held gate, live status, and per-block cost", () => {
    const view = buildWorkflowStage(
      document(
        [
          block("trigger", "trigger"),
          block("llm", "llm"),
          block("human", "human"),
        ],
        [
          { from: "trigger", to: "llm" },
          { from: "llm", to: "human" },
        ]
      ),
      {
        selectedNodeId: "llm",
        pendingNodeId: "human",
        blocks: [
          { nodeId: "trigger", status: "succeeded", output: "", logs: [] },
          { nodeId: "llm", status: "running", output: "", logs: [] },
        ],
        costByBlock: { llm: cost(0.42) },
      }
    );

    expect(node(view, "llm").selected).toBe(true);
    expect(node(view, "trigger").selected).toBe(false);
    expect(node(view, "human").held).toBe(true);
    expect(node(view, "llm").held).toBe(false);
    expect(node(view, "trigger").status).toBe("succeeded");
    expect(node(view, "llm").status).toBe("running");
    expect(node(view, "human").status).toBeUndefined();
    expect(node(view, "llm").cost).toEqual(cost(0.42));
    expect(node(view, "trigger").cost).toBeUndefined();
  });
});
