import {
  layoutAgentHierarchy,
  layoutAgentHierarchyNodes,
  type AgentHierarchyEditGraphNode,
  type AgentHierarchyGraphNode,
} from "./agent-hierarchy-graph";
import {
  agentHierarchyNodeView,
  resolvedHierarchyNode,
  resolvedAgentHierarchy,
} from "../testing/harness-ui-testing";

function tree() {
  return resolvedAgentHierarchy({
    hierarchyId: "h-graph",
    rootAgentId: "agent-root",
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
        resolvedHierarchyNode({
          nodeId: "n-beta",
          agentProfileId: "agent-beta",
          name: "Writer",
          depth: 1,
          order: 1,
        }),
      ],
    }),
  }).root;
}

function byId(
  nodes: AgentHierarchyGraphNode[],
  nodeId: string
): AgentHierarchyGraphNode {
  const found = nodes.find((node) => node.node.nodeId === nodeId);
  if (!found) throw new Error(`Missing graph node ${nodeId}`);
  return found;
}

describe("layoutAgentHierarchy (SAA-4568)", () => {
  it("lays out every resolved node with a depth and a sized card", () => {
    const layout = layoutAgentHierarchy(tree());

    expect(layout.nodes.map((node) => node.node.nodeId).sort()).toEqual([
      "n-alpha",
      "n-beta",
      "n-gamma",
      "n-root",
    ]);
    expect(layout.nodes.map((node) => node.depth).sort()).toEqual([0, 1, 1, 2]);
    for (const node of layout.nodes) {
      expect(node.width).toBeGreaterThan(0);
      expect(node.height).toBeGreaterThan(0);
      expect(node.x).toBeGreaterThanOrEqual(0);
      expect(node.y).toBeGreaterThanOrEqual(0);
    }
  });

  it("draws one parent-to-child wire per tree edge", () => {
    const layout = layoutAgentHierarchy(tree());

    expect(layout.edges.map((edge) => edge.id).sort()).toEqual([
      "n-alpha->n-gamma",
      "n-root->n-alpha",
      "n-root->n-beta",
    ]);
    for (const edge of layout.edges) {
      expect(edge.from).toBeTruthy();
      expect(edge.to).toBeTruthy();
      expect(edge.path).toMatch(/^M\s/);
      expect(edge.path).toContain("C");
    }
  });

  it("places children to the right of their parent and the root at depth 0", () => {
    const layout = layoutAgentHierarchy(tree());
    const root = byId(layout.nodes, "n-root");
    const alpha = byId(layout.nodes, "n-alpha");
    const gamma = byId(layout.nodes, "n-gamma");

    expect(root.depth).toBe(0);
    expect(root.x).toBeLessThan(alpha.x);
    expect(alpha.x).toBeLessThan(gamma.x);
  });

  it("sizes the scrollable canvas to contain every card", () => {
    const layout = layoutAgentHierarchy(tree());

    for (const node of layout.nodes) {
      expect(node.x + node.width).toBeLessThanOrEqual(layout.width);
      expect(node.y + node.height).toBeLessThanOrEqual(layout.height);
    }
    expect(layout.width).toBeGreaterThanOrEqual(320);
    expect(layout.height).toBeGreaterThanOrEqual(180);
  });

  it("handles a single-node tree with no wires", () => {
    const root = resolvedHierarchyNode({
      nodeId: "only",
      agentProfileId: "agent-only",
      name: "Solo",
    });

    const layout = layoutAgentHierarchy(root);

    expect(layout.nodes).toHaveLength(1);
    expect(layout.edges).toHaveLength(0);
    expect(layout.nodes[0].depth).toBe(0);
  });
});

function editNode(
  id: string,
  parentNodeId: string | undefined,
  order: number
): ReturnType<typeof agentHierarchyNodeView> {
  return agentHierarchyNodeView({
    id,
    hierarchyId: "h-edit",
    agentProfileId: `agent-${id}`,
    parentNodeId,
    depth: parentNodeId ? 1 : 0,
    order,
  });
}

function editById(
  nodes: AgentHierarchyEditGraphNode[],
  nodeId: string
): AgentHierarchyEditGraphNode {
  const found = nodes.find((node) => node.node.id === nodeId);
  if (!found) throw new Error(`Missing edit graph node ${nodeId}`);
  return found;
}

describe("layoutAgentHierarchyNodes (SAA-4568)", () => {
  it("lays out persisted nodes by depth column and sibling order with parent-child edges", () => {
    const nodes = [
      editNode("gamma", "alpha", 0),
      editNode("beta", "root", 1),
      editNode("root", undefined, 0),
      editNode("alpha", "root", 0),
    ];

    const layout = layoutAgentHierarchyNodes(nodes);

    expect(layout.nodes.map((entry) => entry.node.id)).toEqual([
      "root",
      "alpha",
      "gamma",
      "beta",
    ]);
    expect(layout.nodes.map((entry) => entry.depth)).toEqual([0, 1, 2, 1]);
    expect(layout.edges.map((edge) => edge.id)).toEqual([
      "root->alpha",
      "alpha->gamma",
      "root->beta",
    ]);
    for (const edge of layout.edges) {
      expect(edge.path).toMatch(/^M\s/);
      expect(edge.path).toContain("C");
    }

    const root = editById(layout.nodes, "root");
    const alpha = editById(layout.nodes, "alpha");
    const gamma = editById(layout.nodes, "gamma");
    const beta = editById(layout.nodes, "beta");
    expect(root.x).toBeLessThan(alpha.x);
    expect(alpha.x).toBeLessThan(gamma.x);
    expect(alpha.y).toBeLessThan(beta.y);
    for (const entry of layout.nodes) {
      expect(entry.x + entry.width).toBeLessThanOrEqual(layout.width);
      expect(entry.y + entry.height).toBeLessThanOrEqual(layout.height);
    }
  });

  it("treats orphaned nodes as roots and survives persisted parent cycles", () => {
    const orphan = editNode("orphan", "missing-parent", 0);
    const first = editNode("a", "b", 0);
    const second = editNode("b", "a", 0);

    const layout = layoutAgentHierarchyNodes([orphan, first, second]);

    expect(layout.nodes.map((entry) => entry.node.id).sort()).toEqual([
      "a",
      "b",
      "orphan",
    ]);
    expect(layout.nodes.find((entry) => entry.node.id === "orphan")?.depth).toBe(
      0
    );
    expect(layout.edges.map((edge) => edge.id)).toEqual(["a->b"]);
    expect(layout.width).toBeGreaterThanOrEqual(320);
    expect(layout.height).toBeGreaterThanOrEqual(180);
  });
});
