import { layoutDiagram } from "./diagram-layout";
import type { GenuiDiagramEdge, GenuiDiagramNode } from "./types";

function boxOf(layout: ReturnType<typeof layoutDiagram>, id: string) {
  const box = layout.boxes.find((entry) => entry.id === id);
  if (box === undefined) throw new Error(`missing box ${id}`);
  return box;
}

describe("layoutDiagram explicit geometry", () => {
  it("preserves explicit x/y/w/h verbatim", () => {
    const nodes: GenuiDiagramNode[] = [
      { id: "api", label: "API", x: 40, y: 30, w: 160, h: 70 },
      { id: "db", label: "DB", x: 320, y: 200, w: 120, h: 50 },
    ];
    const edges: GenuiDiagramEdge[] = [{ from: "api", to: "db", label: "reads" }];
    const layout = layoutDiagram(nodes, edges);

    const api = boxOf(layout, "api");
    expect({ x: api.x, y: api.y, w: api.w, h: api.h }).toEqual({ x: 40, y: 30, w: 160, h: 70 });
    const db = boxOf(layout, "db");
    expect({ x: db.x, y: db.y, w: db.w, h: db.h }).toEqual({ x: 320, y: 200, w: 120, h: 50 });

    expect(layout.width).toBeGreaterThanOrEqual(320 + 120 + 12);
    expect(layout.height).toBeGreaterThanOrEqual(200 + 50 + 12);
    expect(layout.edges).toHaveLength(1);
  });

  it("auto-places a coordinate-less node into a free slot without overlapping", () => {
    const nodes: GenuiDiagramNode[] = [
      { id: "a", label: "Alpha" },
      { id: "b", label: "Beta" },
    ];
    const layout = layoutDiagram(nodes, []);
    const [a, b] = layout.boxes;
    expect(a).toBeDefined();
    expect(b).toBeDefined();
    const overlaps =
      a!.x < b!.x + b!.w && a!.x + a!.w > b!.x && a!.y < b!.y + b!.h && a!.y + a!.h > b!.y;
    expect(overlaps).toBe(false);
  });
});

describe("layoutDiagram CJK sizing", () => {
  it("fits full-width CJK labels wider than an equal-length ASCII label", () => {
    const cjk = layoutDiagram([{ id: "c", label: "数据服务网关层接口" }], []);
    const ascii = layoutDiagram([{ id: "a", label: "abcdefgh" }], []);
    const cjkBox = boxOf(cjk, "c");
    const asciiBox = boxOf(ascii, "a");

    expect(cjkBox.labelLines.join("")).toBe("数据服务网关层接口");
    expect(cjkBox.w).toBeGreaterThan(asciiBox.w);
    expect(cjkBox.w).toBeGreaterThan(110);
  });
});

describe("layoutDiagram obstacle routing", () => {
  it("routes a connector around an occupied node instead of through it", () => {
    const nodes: GenuiDiagramNode[] = [
      { id: "a", label: "Source", x: 20, y: 60, w: 120, h: 50 },
      { id: "blocker", label: "Blocker", x: 180, y: 60, w: 120, h: 50 },
      { id: "c", label: "Target", x: 340, y: 60, w: 120, h: 50 },
    ];
    const layout = layoutDiagram(nodes, [{ from: "a", to: "c", label: "link" }]);
    const edge = layout.edges[0]!;
    const blocker = boxOf(layout, "blocker");

    // A direct horizontal connector at the shared row centre would cut through
    // the blocker. The routed path must bend vertically to clear it.
    expect(edge.d).toContain("V");
    expect(edge.d).not.toBe("M 140 85 L 340 85");

    // The label sits on the longest segment; for an obstacle detour that
    // segment is the run above or below the blocker, outside its vertical span.
    const anchorY = edge.labelY + 4;
    expect(anchorY < blocker.y || anchorY > blocker.y + blocker.h).toBe(true);
  });

  it("honors an explicit straight route even across an obstacle", () => {
    const nodes: GenuiDiagramNode[] = [
      { id: "a", label: "Source", x: 20, y: 60, w: 120, h: 50 },
      { id: "blocker", label: "Blocker", x: 180, y: 60, w: 120, h: 50 },
      { id: "c", label: "Target", x: 340, y: 60, w: 120, h: 50 },
    ];
    const layout = layoutDiagram(nodes, [{ from: "a", to: "c", route: "straight" }]);
    const edge = layout.edges[0]!;
    expect(edge.d).toBe("M 80 85 L 400 85");
  });
});
