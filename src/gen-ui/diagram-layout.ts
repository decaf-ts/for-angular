/**
 * Pure diagram layout shared by the SVG architecture-diagram renderer
 * @summary Ported from the upstream gen-ui renderer and free of Angular or DOM
 * dependencies. It fits node text to its box (CJK/full-width aware), preserves
 * explicit geometry, auto-places coordinate-less nodes into free slots, and
 * routes connectors around occupied nodes with obstacle-avoiding orthogonal
 * paths. Keeping it pure makes the geometry independently testable.
 * @module gen-ui/diagram-layout
 */

import type { GenuiDiagramEdge, GenuiDiagramNode } from './types';

/**
 * @description One laid-out diagram node box
 * @summary Carries the resolved rectangle plus the wrapped label/sub lines and
 * their anchored baselines, so the template only has to position `<tspan>`s.
 * @typedef {Object} DiagramBox
 * @property {string} id Node id.
 * @property {string} label Original node label.
 * @property {string} [sub] Original secondary label.
 * @property {string} type Visual category (defaults to `"backend"`).
 * @property {number} x Box left edge.
 * @property {number} y Box top edge.
 * @property {number} w Box width, explicit or fitted to the text.
 * @property {number} h Box height, explicit or fitted to the text.
 * @property {string} [tag] Corner tag text.
 * @property {string[]} labelLines Wrapped label lines.
 * @property {string[]} subLines Wrapped secondary lines (empty when absent).
 * @property {number} labelTop Baseline y of the first label line.
 * @property {number} subTop Baseline y of the first secondary line.
 * @property {number} centerX Horizontal center used to anchor the text.
 * @memberOf module:gen-ui
 */
export interface DiagramBox {
  id: string;
  label: string;
  sub?: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tag?: string;
  labelLines: string[];
  subLines: string[];
  labelTop: number;
  subTop: number;
  centerX: number;
}

/**
 * @description One laid-out diagram edge
 * @summary Describes a routed connector as SVG path data together with the
 * resolved style, label, and label anchor.
 * @typedef {Object} DiagramEdgePath
 * @property {string} from Source node id.
 * @property {string} to Target node id.
 * @property {string} kind Edge style (defaults to `"solid"`).
 * @property {string} label Edge label (empty when absent).
 * @property {string} d SVG path data for the connector.
 * @property {number} labelX Label anchor x.
 * @property {number} labelY Label anchor y.
 * @memberOf module:gen-ui
 */
export interface DiagramEdgePath {
  from: string;
  to: string;
  kind: string;
  label: string;
  d: string;
  labelX: number;
  labelY: number;
}

/**
 * @description Complete layout result for one diagram
 * @typedef {Object} DiagramLayout
 * @property {DiagramBox[]} boxes Positioned node boxes.
 * @property {DiagramEdgePath[]} edges Routed connectors.
 * @property {number} width Viewport width covering all boxes.
 * @property {number} height Viewport height covering all boxes.
 * @memberOf module:gen-ui
 */
export interface DiagramLayout {
  boxes: DiagramBox[];
  edges: DiagramEdgePath[];
  width: number;
  height: number;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Point {
  x: number;
  y: number;
}

type Port = 'left' | 'right' | 'top' | 'bottom';

interface Attach {
  x: number;
  y: number;
  port: Port;
}

const LABEL_SIZE = 11;
const SUB_SIZE = 8;
const LABEL_LINE_H = 13;
const SUB_LINE_H = 10;
const PAD_X = 12;
const PAD_Y = 10;
const MIN_W = 110;
const MAX_W = 220;
const MIN_H = 42;
const GRID_X = 150;
const GRID_Y = 74;
const R = 8;

function isWideCodePoint(codePoint: number): boolean {
  return (
    (codePoint >= 0x1100 && codePoint <= 0x11ff) ||
    (codePoint >= 0x2e80 && codePoint <= 0xa4cf) ||
    (codePoint >= 0xac00 && codePoint <= 0xd7af) ||
    (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
    (codePoint >= 0xfe10 && codePoint <= 0xfe6f) ||
    (codePoint >= 0xff01 && codePoint <= 0xff60) ||
    (codePoint >= 0xffe0 && codePoint <= 0xffe6) ||
    (codePoint >= 0x1f000 && codePoint <= 0x1faff) ||
    (codePoint >= 0x20000 && codePoint <= 0x3fffd)
  );
}

function charAdvance(grapheme: string, fontSize: number): number {
  return Array.from(grapheme).some((character) => isWideCodePoint(character.codePointAt(0) ?? 0))
    ? fontSize
    : fontSize * 0.6;
}

function wrapText(text: string, width: number, fontSize: number, maxLines: number): string[] {
  const lines: string[] = [];
  const line: string[] = [];
  let advance = 0;
  for (const grapheme of Array.from(text)) {
    const size = charAdvance(grapheme, fontSize);
    if (line.length > 0 && advance + size > width) {
      if (lines.length + 1 === maxLines) {
        while (line.length > 0 && advance + fontSize > width) {
          advance -= charAdvance(line.pop()!, fontSize);
        }
        lines.push(line.join('') + '…');
        return lines;
      }
      lines.push(line.join(''));
      line.length = 0;
      advance = 0;
    }
    line.push(grapheme);
    advance += size;
  }
  if (line.length > 0) lines.push(line.join(''));
  return lines.length > 0 ? lines : [''];
}

function textWidth(text: string, fontSize: number): number {
  let width = 0;
  for (const grapheme of Array.from(text)) width += charAdvance(grapheme, fontSize);
  return width;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function overlaps(a: Box, b: Box, gap = 8): boolean {
  return a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;
}

function centerOf(box: Box): Point {
  return { x: box.x + box.w / 2, y: box.y + box.h / 2 };
}

function attachPoint(box: Box, toward: Box, prefer?: Port): Attach {
  if (prefer === 'left') return { x: box.x, y: box.y + box.h / 2, port: 'left' };
  if (prefer === 'right') return { x: box.x + box.w, y: box.y + box.h / 2, port: 'right' };
  if (prefer === 'top') return { x: box.x + box.w / 2, y: box.y, port: 'top' };
  if (prefer === 'bottom') return { x: box.x + box.w / 2, y: box.y + box.h, port: 'bottom' };

  const horizSeparated = toward.x >= box.x + box.w || box.x >= toward.x + toward.w;
  const vertSeparated = toward.y >= box.y + box.h || box.y >= toward.y + toward.h;
  const c = centerOf(box);
  const t = centerOf(toward);
  const dx = t.x - c.x;
  const dy = t.y - c.y;

  if (vertSeparated && !horizSeparated) {
    return dy >= 0
      ? { x: box.x + box.w / 2, y: box.y + box.h, port: 'bottom' }
      : { x: box.x + box.w / 2, y: box.y, port: 'top' };
  }
  if (horizSeparated && !vertSeparated) {
    return dx >= 0
      ? { x: box.x + box.w, y: box.y + box.h / 2, port: 'right' }
      : { x: box.x, y: box.y + box.h / 2, port: 'left' };
  }
  if (vertSeparated && horizSeparated) {
    if (Math.abs(dx) > Math.abs(dy) * 1.8) {
      return dx >= 0
        ? { x: box.x + box.w, y: box.y + box.h / 2, port: 'right' }
        : { x: box.x, y: box.y + box.h / 2, port: 'left' };
    }
    return dy >= 0
      ? { x: box.x + box.w / 2, y: box.y + box.h, port: 'bottom' }
      : { x: box.x + box.w / 2, y: box.y, port: 'top' };
  }
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { x: box.x + box.w, y: box.y + box.h / 2, port: 'right' }
      : { x: box.x, y: box.y + box.h / 2, port: 'left' };
  }
  return dy >= 0
    ? { x: box.x + box.w / 2, y: box.y + box.h, port: 'bottom' }
    : { x: box.x + box.w / 2, y: box.y, port: 'top' };
}

function orthogonalPoints(a: Attach, b: Attach): Point[] {
  if (a.x === b.x || a.y === b.y)
    return [
      { x: a.x, y: a.y },
      { x: b.x, y: b.y },
    ];
  const horizA = a.port === 'left' || a.port === 'right';
  const horizB = b.port === 'left' || b.port === 'right';
  if (horizA && horizB) {
    const midX = (a.x + b.x) / 2;
    return [
      { x: a.x, y: a.y },
      { x: midX, y: a.y },
      { x: midX, y: b.y },
      { x: b.x, y: b.y },
    ];
  }
  if (!horizA && !horizB) {
    const midY = (a.y + b.y) / 2;
    return [
      { x: a.x, y: a.y },
      { x: a.x, y: midY },
      { x: b.x, y: midY },
      { x: b.x, y: b.y },
    ];
  }
  if (horizA)
    return [
      { x: a.x, y: a.y },
      { x: b.x, y: a.y },
      { x: b.x, y: b.y },
    ];
  return [
    { x: a.x, y: a.y },
    { x: a.x, y: b.y },
    { x: b.x, y: b.y },
  ];
}

function distance(a: Point, b: Point): number {
  return Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
}

function roundedPath(points: Point[]): string {
  const first = points[0]!;
  const last = points[points.length - 1]!;
  if (points.length === 2) return `M ${first.x} ${first.y} L ${last.x} ${last.y}`;
  let d = `M ${first.x} ${first.y}`;
  for (let i = 1; i < points.length; i++) {
    const p = points[i]!;
    const before = points[i - 1]!;
    const after = points[i + 1];
    const r = after ? Math.min(R, distance(before, p) / 2, distance(p, after) / 2) : 0;
    d += p.x === before.x ? ` V ${p.y - Math.sign(p.y - before.y) * r}` : ` H ${p.x - Math.sign(p.x - before.x) * r}`;
    if (after) d += ` Q ${p.x} ${p.y} ${p.x + Math.sign(after.x - p.x) * r} ${p.y + Math.sign(after.y - p.y) * r}`;
  }
  return d;
}

function segmentHitsBox(p1: Point, p2: Point, box: Box, pad = 2): boolean {
  const minX = Math.min(p1.x, p2.x);
  const maxX = Math.max(p1.x, p2.x);
  const minY = Math.min(p1.y, p2.y);
  const maxY = Math.max(p1.y, p2.y);
  return maxX > box.x - pad && minX < box.x + box.w + pad && maxY > box.y - pad && minY < box.y + box.h + pad;
}

const PORTS: Port[] = ['right', 'bottom', 'left', 'top'];

function detourAroundNodes(from: Box, to: Box, obstacles: Box[]): Point[] | undefined {
  const a = attachPoint(from, to);
  const b = attachPoint(to, from);
  const direct = orthogonalPoints(a, b);
  const blocked = direct.some((p, i) => i > 0 && obstacles.some((box) => segmentHitsBox(direct[i - 1]!, p, box)));
  if (from !== to && !blocked) return undefined;

  const boxes = [from, to, ...obstacles];
  const channel = R * 2;
  const xs = [...new Set(boxes.flatMap((box) => [box.x - channel, box.x + box.w / 2, box.x + box.w + channel]))]
    .filter((x) => x >= 0)
    .sort((x, y) => x - y);
  const ys = [...new Set(boxes.flatMap((box) => [box.y - channel, box.y + box.h / 2, box.y + box.h + channel]))]
    .filter((y) => y >= 0)
    .sort((x, y) => x - y);
  if (xs.length === 0 || ys.length === 0) return undefined;
  const gridPoint = (id: number): Point => ({ x: xs[id % xs.length]!, y: ys[Math.floor(id / xs.length)]! });
  const exits = (box: Box, other: Box) =>
    PORTS.flatMap((port) => {
      const at = attachPoint(box, other, port);
      const outside = {
        x: at.x + (port === 'left' ? -channel : port === 'right' ? channel : 0),
        y: at.y + (port === 'top' ? -channel : port === 'bottom' ? channel : 0),
      };
      if (outside.x < 0 || outside.y < 0 || boxes.some((n) => n !== box && segmentHitsBox(at, outside, n))) return [];
      return [{ at, id: ys.indexOf(outside.y) * xs.length + xs.indexOf(outside.x), horizontal: at.y === outside.y }];
    });
  const starts = exits(from, to);
  if (from === to) starts.splice(1);
  const ends = new Map(
    exits(to, from)
      .filter((exit) => from !== to || exit.id !== starts[0]?.id)
      .map((exit) => [exit.id, exit.at])
  );
  if (ends.size === 0) return undefined;

  interface Step {
    id: number;
    horizontal: boolean;
    cost: number;
    start: Point;
    previous?: Step;
  }
  const queue: Step[] = starts.map((exit) => ({ id: exit.id, horizontal: exit.horizontal, cost: 0, start: exit.at }));
  const best = new Map(queue.map((step) => [step.id * 2 + Number(step.horizontal), step.cost]));
  const visited = new Set<number>();
  while (queue.length > 0) {
    queue.sort((x, y) => y.cost - x.cost);
    const step = queue.pop()!;
    const key = step.id * 2 + Number(step.horizontal);
    if (visited.has(key)) continue;
    visited.add(key);
    const point = gridPoint(step.id);
    const end = ends.get(step.id);
    if (end !== undefined) {
      const reverse: Point[] = [end];
      for (let at: Step | undefined = step; at !== undefined; at = at.previous) reverse.push(gridPoint(at.id));
      reverse.push(step.start);
      const path = reverse.reverse();
      return path.filter((p, i) => {
        const before = path[i - 1];
        const after = path[i + 1];
        return (
          before === undefined ||
          after === undefined ||
          !((before.x === p.x && p.x === after.x) || (before.y === p.y && p.y === after.y))
        );
      });
    }
    const x = step.id % xs.length;
    const y = Math.floor(step.id / xs.length);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (xs[nx] === undefined || ys[ny] === undefined) continue;
      const id = ny * xs.length + nx;
      const horizontal = dx !== 0;
      const nextKey = id * 2 + Number(horizontal);
      if (visited.has(nextKey)) continue;
      const next = gridPoint(id);
      const cost = step.cost + distance(point, next) + (horizontal === step.horizontal ? 0 : channel);
      if (cost >= (best.get(nextKey) ?? Infinity)) continue;
      if (boxes.some((box) => segmentHitsBox(point, next, box, R))) continue;
      best.set(nextKey, cost);
      queue.push({ id, horizontal, start: step.start, previous: step, cost });
    }
  }
  return undefined;
}

function longestSegmentMidpoint(points: Point[]): { x: number; y: number } {
  let bestIndex = 1;
  let bestDistance = -1;
  for (let i = 1; i < points.length; i++) {
    const span = distance(points[i - 1]!, points[i]!);
    if (span > bestDistance) {
      bestDistance = span;
      bestIndex = i;
    }
  }
  const a = points[bestIndex - 1]!;
  const b = points[bestIndex]!;
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * @description Lay out a diagram's nodes and edges into positioned geometry
 * @summary Measures each node against its label/sub text with CJK/full-width
 * aware advances, honoring explicit `x`/`y`/`w`/`h` when present and placing
 * coordinate-less nodes into free grid slots that avoid overlap. Each edge is
 * then routed between the nearest facing ports, detouring through a channel
 * grid when a direct orthogonal path would cross an occupied node, with rounded
 * corners and a label at the longest segment. Returns the boxes, routed edges,
 * and a viewport that covers every box.
 * @param {GenuiDiagramNode[]} nodes Diagram nodes, with or without coordinates.
 * @param {GenuiDiagramEdge[]} edges Directed edges between node ids.
 * @returns {DiagramLayout} Positioned boxes, routed edges, and viewport size.
 * @function
 * @memberOf module:gen-ui
 * @mermaid
 * sequenceDiagram
 *   autonumber
 *   participant R as Diagram component
 *   participant L as layoutDiagram
 *   participant M as measure/wrapText
 *   participant P as placement
 *   participant E as router
 *   activate R
 *   R->>L: layoutDiagram(nodes, edges)
 *   L->>M: fit each label and sub to its box (CJK-aware)
 *   M-->>L: wrapped lines, width, height
 *   L->>P: keep explicit geometry, place the rest in free slots
 *   P-->>L: non-overlapping boxes
 *   L->>E: attach ports, detour around obstacles, round corners
 *   E-->>L: routed edges and label anchors
 *   L-->>R: boxes, edges, width, height
 *   deactivate R
 */
export function layoutDiagram(nodes: GenuiDiagramNode[], edges: GenuiDiagramEdge[]): DiagramLayout {
  const hasCoordinates = nodes.some((node) => typeof node.x === 'number' && typeof node.y === 'number');
  const columns = hasCoordinates ? 1 : Math.max(1, Math.ceil(Math.sqrt(Math.max(1, nodes.length))));
  const boxes: DiagramBox[] = [];
  const placed: Box[] = [];

  const measure = (node: GenuiDiagramNode) => {
    const labelLines = wrapText(node.label, MAX_W - PAD_X * 2, LABEL_SIZE, 3);
    const subLines = node.sub === undefined ? [] : wrapText(node.sub, MAX_W - PAD_X * 2, SUB_SIZE, 2);
    const contentWidth = Math.max(
      ...labelLines.map((line) => textWidth(line, LABEL_SIZE)),
      ...subLines.map((line) => textWidth(line, SUB_SIZE)),
      0
    );
    const width = node.w ?? clamp(contentWidth + PAD_X * 2, MIN_W, MAX_W);
    const blockHeight = labelLines.length * LABEL_LINE_H + (subLines.length > 0 ? 4 + subLines.length * SUB_LINE_H : 0);
    const height = node.h ?? Math.max(MIN_H, blockHeight + PAD_Y * 2);
    return { labelLines, subLines, width, height, blockHeight };
  };

  for (let index = 0; index < nodes.length; index++) {
    const node = nodes[index]!;
    const { labelLines, subLines, width, height, blockHeight } = measure(node);
    let x = node.x;
    let y = node.y;
    if (x === undefined || y === undefined) {
      const column = index % columns;
      const row = Math.floor(index / columns);
      x = 12 + column * GRID_X;
      y = 12 + row * GRID_Y;
      let guard = 0;
      while (placed.some((box) => overlaps({ x: x!, y: y!, w: width, h: height }, box)) && guard < 400) {
        x = 12 + (guard % 6) * GRID_X + Math.floor(guard / 6) * GRID_X;
        y = 12 + (row + Math.floor(guard / 6)) * GRID_Y;
        guard += 1;
      }
    }
    const box: Box = { x: x!, y: y!, w: width, h: height };
    placed.push(box);
    const labelTop = y! + (height - blockHeight) / 2 + LABEL_SIZE;
    const subTop = labelTop + (labelLines.length - 1) * LABEL_LINE_H + (subLines.length > 0 ? 4 + SUB_SIZE : 0);
    boxes.push({
      id: node.id,
      label: node.label,
      ...(node.sub === undefined ? {} : { sub: node.sub }),
      type: node.type ?? 'backend',
      x: x!,
      y: y!,
      w: width,
      h: height,
      ...(node.tag === undefined ? {} : { tag: node.tag }),
      labelLines,
      subLines,
      labelTop,
      subTop,
      centerX: x! + width / 2,
    });
  }

  const byId = new Map(boxes.map((box) => [box.id, box]));
  const paths: DiagramEdgePath[] = [];
  for (const edge of edges) {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (from === undefined || to === undefined) continue;
    const fromBox: Box = { x: from.x, y: from.y, w: from.w, h: from.h };
    const toBox: Box = { x: to.x, y: to.y, w: to.w, h: to.h };
    const obstacles = boxes
      .filter((box) => box.id !== from.id && box.id !== to.id)
      .map((box) => ({ x: box.x, y: box.y, w: box.w, h: box.h }));
    let points: Point[];
    if (edge.route === 'straight') {
      points = [centerOf(fromBox), centerOf(toBox)];
    } else {
      const detour = detourAroundNodes(fromBox, toBox, obstacles);
      const a = attachPoint(fromBox, toBox);
      const b = attachPoint(toBox, fromBox);
      points = detour ?? orthogonalPoints(a, b);
    }
    const d =
      points.length === 2 && edge.route === 'straight'
        ? `M ${points[0]!.x} ${points[0]!.y} L ${points[1]!.x} ${points[1]!.y}`
        : roundedPath(points);
    const labelPoint = longestSegmentMidpoint(points);
    paths.push({
      from: from.id,
      to: to.id,
      kind: edge.kind ?? 'solid',
      label: edge.label ?? '',
      d,
      labelX: labelPoint.x,
      labelY: labelPoint.y - 4,
    });
  }

  const width = Math.max(320, ...boxes.map((box) => box.x + box.w + 12), 0);
  const height = Math.max(160, ...boxes.map((box) => box.y + box.h + 12), 0);
  return { boxes, edges: paths, width, height };
}
