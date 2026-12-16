import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { GraphCanvas } from '@decaf-ts/for-angular/harness-ui';
import type { TaskGraphView } from '../../api/types';
import { TASK_PRIORITIES, TASK_STATUSES } from '../../api/types';
import {
  createFakeHarnessApi,
  expectNoAxeViolations,
  graphView,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from '../../testing/harness-ui-testing';
import type { IHarnessGraphCanvasTheme } from './theme';
import { harnessGraphCanvasTheme } from './theme';

const KEYBOARD_GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: 'a', title: 'Alpha', status: 'todo' },
    { id: 'b', title: 'Beta', status: 'todo' },
    { id: 'c', title: 'Gamma', status: 'in_progress' },
  ],
  edges: [{ id: 'e1', from: 'a', to: 'c', kind: 'decomposes' }],
  order: ['a', 'b', 'c'],
});

const DIRECTED_GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: 'a', title: 'Alpha', status: 'todo' },
    { id: 'b', title: 'Beta', status: 'todo' },
    { id: 'c', title: 'Gamma', status: 'in_progress' },
  ],
  edges: [
    { id: 'e1', from: 'a', to: 'b', kind: 'decomposes' },
    { id: 'e2', from: 'a', to: 'c', kind: 'depends' },
  ],
  order: ['a', 'b', 'c'],
});

const LARGE_GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: 'a', title: 'Alpha', status: 'todo' },
    { id: 'b', title: 'Beta', status: 'todo' },
    { id: 'c', title: 'Gamma', status: 'in_progress' },
    { id: 'd', title: 'Delta', status: 'done' },
  ],
  edges: [
    { id: 'e1', from: 'a', to: 'b', kind: 'decomposes' },
    { id: 'e2', from: 'b', to: 'c', kind: 'depends' },
    { id: 'e3', from: 'c', to: 'd', kind: 'depends' },
  ],
  order: ['a', 'b', 'c', 'd'],
});

const LONG_TITLE = 'Investigate intermittent flaky rendering pipeline regression';

const TITLE_GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: 'long', title: LONG_TITLE, status: 'todo' },
    { id: 'short', title: 'Short', status: 'todo' },
  ],
  edges: [],
  order: ['long', 'short'],
});

const ALL_GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: 'n1', title: 'Backlog task', status: 'backlog' },
    { id: 'n2', title: 'Todo task', status: 'todo', priority: 'low', parentId: 'n1' },
    { id: 'n3', title: 'Done task', status: 'done', priority: 'medium' },
    { id: 'n4', title: LONG_TITLE, status: 'blocked', priority: 'critical', parentId: 'n1', assignee: 'Ada' },
    { id: 'n5', title: 'Review task', status: 'in_review' },
    { id: 'n6', title: 'Progress task', status: 'in_progress', priority: 'high' },
    { id: 'n7', title: 'Cancelled task', status: 'cancelled' },
  ],
  edges: [
    { id: 'e1', from: 'n1', to: 'n2', kind: 'decomposes' },
    { id: 'e2', from: 'n4', to: 'n5', kind: 'decomposes' },
    { id: 'e3', from: 'n4', to: 'n3', kind: 'depends' },
    { id: 'e4', from: 'n6', to: 'n4', kind: 'depends' },
    { id: 'e5', from: 'n1', to: 'n6', kind: 'decomposes' },
  ],
  order: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'],
});

/** Node id holding each task status in {@link ALL_GRAPH}. */
const STATUS_NODE: Record<(typeof TASK_STATUSES)[number], string> = {
  backlog: 'n1',
  todo: 'n2',
  in_progress: 'n6',
  in_review: 'n5',
  done: 'n3',
  blocked: 'n4',
  cancelled: 'n7',
};

/** Node id holding each task priority in {@link ALL_GRAPH}. */
const PRIORITY_NODE: Record<(typeof TASK_PRIORITIES)[number], string> = {
  low: 'n2',
  medium: 'n3',
  high: 'n6',
  critical: 'n4',
};

let mediaDark: WritableSignal<boolean>;

function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

function byTestId(fixture: ComponentFixture<GraphCanvas>, testId: string): Element | null {
  return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
}

function nodeIds(fixture: ComponentFixture<GraphCanvas>): string[] {
  return Array.from(harnessRoot(fixture).querySelectorAll('[data-graph-node]')).map(
    (node) => node.getAttribute('data-graph-node') ?? ''
  );
}

function node(fixture: ComponentFixture<GraphCanvas>, id: string): SVGElement {
  return harnessRoot(fixture).querySelector(`[data-graph-node="${id}"]`) as SVGElement;
}

function nodeByStatus(fixture: ComponentFixture<GraphCanvas>, status: string): SVGElement {
  return harnessRoot(fixture).querySelector(`[data-status="${status}"]`) as SVGElement;
}

function nodeByPriority(fixture: ComponentFixture<GraphCanvas>, priority: string): SVGElement {
  return harnessRoot(fixture).querySelector(`[data-priority="${priority}"]`) as SVGElement;
}

function keydown(target: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

function click(target: Element): void {
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
}

function edgePaths(fixture: ComponentFixture<GraphCanvas>): SVGPathElement[] {
  return Array.from(
    (byTestId(fixture, 'graph-canvas-svg') as SVGElement).querySelectorAll('path[marker-end]')
  ) as SVGPathElement[];
}

function zoomButtons(fixture: ComponentFixture<GraphCanvas>): HTMLButtonElement[] {
  return Array.from((byTestId(fixture, 'graph-canvas-zoom') as Element).querySelectorAll('button')) as HTMLButtonElement[];
}

function zoomByLabel(fixture: ComponentFixture<GraphCanvas>, label: string): HTMLButtonElement {
  return zoomButtons(fixture).find((button) => button.getAttribute('aria-label') === label) as HTMLButtonElement;
}

function expectTokens(element: Element | null, classes: string, message: string): void {
  expect(element, message).not.toBeNull();
  const tokens = classes.split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    expect(element?.classList.contains(token), `${message}: ${token}`).toBe(true);
  }
}

function expectSlotRendered(fixture: ComponentFixture<GraphCanvas>, classes: string, message: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(harnessRoot(fixture).querySelectorAll<Element>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `${message} theme slot classes: ${classes}`).toBeTruthy();
}

type ScalarSlot = Exclude<keyof IHarnessGraphCanvasTheme, 'nodeBox' | 'priorityAccent'>;

const BASE_SLOTS: ScalarSlot[] = [
  'root',
  'header',
  'title',
  'actions',
  'button',
  'buttonGhost',
  'srOnly',
  'toolbar',
  'legend',
  'legendItem',
  'legendLine',
  'legendLineDashed',
  'zoom',
  'zoomButton',
  'zoomValue',
  'stage',
  'viewport',
  'svg',
  'edge',
  'arrow',
  'node',
  'nodeAccent',
  'nodeTitle',
  'nodeStatus',
];

const INSPECTOR_SLOTS: ScalarSlot[] = [
  'stageInspector',
  'nodePicked',
  'inspector',
  'inspectorHead',
  'inspectorTitle',
  'inspectorClose',
  'inspectorMeta',
  'inspectorMetaTerm',
  'inspectorMetaValue',
  'inspectorPriorityCritical',
  'inspectorGroup',
  'inspectorGroupTitle',
  'inspectorList',
  'inspectorListItem',
  'inspectorLink',
  'inspectorState',
  'inspectorId',
];

describe('GraphCanvas', () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [GraphCanvas],
      providers: [...harnessTestProviders(api), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<GraphCanvas> {
    return mountHarness(GraphCanvas, inputs);
  }

  it('renders the loading state and disables validation while the graph loads', () => {
    const pending = new Subject<never>();
    api.graph.mockReturnValue(pending.asObservable());

    const fixture = mount();
    const root = harnessRoot(fixture);
    const validate = byTestId(fixture, 'graph-canvas-validate') as HTMLButtonElement;

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(byTestId(fixture, 'graph-canvas')?.getAttribute('aria-busy')).toBe('true');
    expect(normalizeText(byTestId(fixture, 'graph-canvas-state')?.textContent)).toBe('harness.graph.loading');
    expect(validate.disabled).toBe(true);

    expect(byTestId(fixture, 'graph-canvas-alert')).toBeNull();
    expect(byTestId(fixture, 'graph-canvas-svg')).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain('harness.graph.empty');
  });

  it('renders the error state and retries the graph request', () => {
    api.graph.mockReturnValue(throwError(() => ({ status: 503, error: 'boom' })));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const alert = byTestId(fixture, 'graph-canvas-alert') as HTMLElement;

    expect(alert.getAttribute('role')).toBe('alert');
    expect(normalizeText(alert.textContent)).toContain('boom');

    expect(byTestId(fixture, 'graph-canvas-state')).toBeNull();
    expect(byTestId(fixture, 'graph-canvas-svg')).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain('harness.graph.empty');

    (alert.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(api.graph).toHaveBeenCalledTimes(2);
  });

  it('renders the empty state for a graph without nodes', () => {
    api.graph.mockReturnValue(of(graphView()));

    const fixture = mount();
    const root = harnessRoot(fixture);

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(normalizeText(byTestId(fixture, 'graph-canvas-state')?.textContent)).toBe('harness.graph.empty');
    expect(byTestId(fixture, 'graph-canvas-svg')).toBeNull();
    expect(byTestId(fixture, 'graph-canvas-alert')).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain('harness.graph.loading');
  });

  it('renders only the canvas content (no state or alert) for a populated graph', () => {
    const fixture = mount({ graph: DIRECTED_GRAPH });

    expect(byTestId(fixture, 'graph-canvas-viewport')).not.toBeNull();
    expect(byTestId(fixture, 'graph-canvas-svg')).not.toBeNull();
    expect(byTestId(fixture, 'graph-canvas-state')).toBeNull();
    expect(byTestId(fixture, 'graph-canvas-alert')).toBeNull();
  });

  it('draws directed edges with an arrow marker, kind-specific dashes, and a text legend', () => {
    const fixture = mount({ graph: DIRECTED_GRAPH });

    expect(harnessRoot(fixture).querySelector('defs marker#dcf-harness-graph-arrow')).not.toBeNull();

    const edges = edgePaths(fixture);
    expect(edges).toHaveLength(2);
    for (const edge of edges) {
      expect(edge.getAttribute('marker-end')).toBe('url(#dcf-harness-graph-arrow)');
    }

    const solid = edges.filter((edge) => edge.getAttribute('stroke-dasharray') === null);
    const dashed = edges.filter((edge) => edge.getAttribute('stroke-dasharray') === '6 5');
    expect(solid).toHaveLength(1);
    expect(dashed).toHaveLength(1);

    const legend = byTestId(fixture, 'graph-canvas-legend') as HTMLElement;
    expect(legend.getAttribute('role')).toBe('group');
    expect(legend.getAttribute('aria-label')).toBe('harness.graph.legend.title');
    expect(normalizeText(legend.textContent)).toContain('harness.graph.legend.decomposes');
    expect(normalizeText(legend.textContent)).toContain('harness.graph.legend.depends');
    expectTokens(legend.querySelector('[class*="legend-line"]'), harnessGraphCanvasTheme.legendLine, 'legendLine');
    expectTokens(
      Array.from(legend.querySelectorAll('span')).find((item) =>
        item.classList.contains('dcf-harness-graph-canvas__legend-line--dashed')
      ) ?? null,
      harnessGraphCanvasTheme.legendLineDashed,
      'legendLineDashed'
    );
  });

  it('wraps long titles to two lines while exposing the full title on hover and in the name', () => {
    const fixture = mount({ graph: TITLE_GRAPH });
    const long = fixture.componentInstance.layout()?.nodes.find((item) => item.id === 'long');
    const short = fixture.componentInstance.layout()?.nodes.find((item) => item.id === 'short');

    expect(long?.lines.length).toBeLessThanOrEqual(2);
    expect(long?.truncated).toBe(true);
    expect(short?.lines).toEqual(['Short']);
    expect(short?.truncated).toBe(false);

    const longNode = node(fixture, 'long');
    expect(longNode.querySelectorAll('tspan').length).toBeLessThanOrEqual(2);
    expect(normalizeText(longNode.querySelector('title')?.textContent)).toContain(LONG_TITLE);
    expect(longNode.getAttribute('aria-label')).toContain(LONG_TITLE);

    const shortNode = node(fixture, 'short');
    expect(normalizeText(shortNode.querySelector('title')?.textContent)).toBe('Short — harness.graph.status.todo');
    expect(shortNode.getAttribute('aria-label')).toContain('Short');
  });

  it('reveals the full title banner only for a focused, truncated node', () => {
    const fixture = mount({ graph: TITLE_GRAPH });

    node(fixture, 'long').dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    const banner = byTestId(fixture, 'graph-canvas-focus-title');
    expect(banner).not.toBeNull();
    expect(banner?.getAttribute('role')).toBe('note');
    expect(normalizeText(banner?.textContent)).toContain('harness.graph.fullTitle');
    expect(normalizeText(banner?.querySelector('strong')?.textContent)).toBe(LONG_TITLE);

    node(fixture, 'short').dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    expect(byTestId(fixture, 'graph-canvas-focus-title')).toBeNull();
  });

  it('keeps the keyboard help sr-only until the help toggle reveals it', () => {
    const fixture = mount({ graph: DIRECTED_GRAPH });
    const root = harnessRoot(fixture);
    const viewport = byTestId(fixture, 'graph-canvas-viewport') as HTMLElement;
    const help = root.querySelector('[id="dcf-harness-graph-help"]') as HTMLElement;

    expect(help).not.toBeNull();
    expect(byTestId(fixture, 'graph-canvas-help')?.classList.contains('sr-only')).toBe(true);
    expect(viewport.getAttribute('aria-describedby')).toBe('dcf-harness-graph-help');
    expect(root.querySelector('[id="dcf-harness-graph-help-visible"]')).toBeNull();

    const toggle = byTestId(fixture, 'graph-canvas-help-toggle') as HTMLButtonElement;
    expect(toggle).not.toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    toggle.click();
    fixture.detectChanges();

    const visible = root.querySelector('[id="dcf-harness-graph-help-visible"]') as HTMLElement | null;
    expect(visible).not.toBeNull();
    expect(normalizeText(visible?.textContent)).toBe('harness.graph.help');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelectorAll('[id="dcf-harness-graph-help"]').length).toBe(1);
    expect(help.classList.contains('sr-only')).toBe(true);

    toggle.click();
    fixture.detectChanges();

    expect(root.querySelector('[id="dcf-harness-graph-help-visible"]')).toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('exposes a focusable labelled region with the configured fixed height and a font floor', () => {
    const fixture = mount({ graph: DIRECTED_GRAPH, height: 360 });
    const viewport = byTestId(fixture, 'graph-canvas-viewport') as HTMLElement;

    expect(viewport.getAttribute('role')).toBe('region');
    expect(viewport.getAttribute('tabindex')).toBe('0');
    expect(viewport.getAttribute('aria-label')).toBe('harness.graph.canvas');
    expect(viewport.style.height).toBe('360px');

    const buttons = zoomButtons(fixture);
    expect(buttons).toHaveLength(3);
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
      'harness.graph.zoom.out',
      'harness.graph.zoom.reset',
      'harness.graph.zoom.in',
    ]);

    expect(harnessGraphCanvasTheme.nodeTitle).toContain('text-[13px]');
  });

  it('zooms in and out but never below 100%', () => {
    const fixture = mount({ graph: DIRECTED_GRAPH, height: 100 });
    fixture.componentInstance.viewportWidth.set(40);
    fixture.detectChanges();
    const out = zoomByLabel(fixture, 'harness.graph.zoom.out');
    const reset = zoomByLabel(fixture, 'harness.graph.zoom.reset');
    const zoomIn = zoomByLabel(fixture, 'harness.graph.zoom.in');

    expect(fixture.componentInstance.scale()).toBe(1);
    expect(reset.textContent?.trim()).toBe('100%');
    expect(out.disabled).toBe(true);
    expect(zoomIn.disabled).toBe(false);

    zoomIn.click();
    fixture.detectChanges();
    expect(reset.textContent?.trim()).toBe('125%');
    expect(out.disabled).toBe(false);

    out.click();
    fixture.detectChanges();
    expect(reset.textContent?.trim()).toBe('100%');
    expect(out.disabled).toBe(true);

    fixture.componentInstance.zoomOut();
    fixture.detectChanges();
    expect(fixture.componentInstance.scale()).toBeGreaterThanOrEqual(1);
    expect(reset.textContent?.trim()).toBe('100%');
  });

  it('auto-scales a small graph to fill a wide viewport, capped at 150%', () => {
    const fixture = mount({ graph: KEYBOARD_GRAPH, height: 600 });
    fixture.componentInstance.viewportWidth.set(2000);
    fixture.detectChanges();

    const canvas = fixture.componentInstance.layout();
    expect(canvas).not.toBeNull();
    const width = canvas?.width ?? 0;
    const height = canvas?.height ?? 0;

    expect(fixture.componentInstance.autoScale()).toBe(1.5);
    expect(fixture.componentInstance.scale()).toBe(1.5);
    expect(fixture.componentInstance.scaledWidth()).toBe(Math.round(width * 1.5));
    expect(fixture.componentInstance.scaledHeight()).toBe(Math.round(height * 1.5));

    const svg = byTestId(fixture, 'graph-canvas-svg') as SVGElement;
    expect(svg.style.width).toBe(`${Math.round(width * 1.5)}px`);
    expect(svg.style.height).toBe(`${Math.round(height * 1.5)}px`);
  });

  it('never auto-shrinks below 100% for a viewport narrower than the graph', () => {
    const fixture = mount({ graph: KEYBOARD_GRAPH, height: 600 });
    fixture.componentInstance.viewportWidth.set(40);
    fixture.detectChanges();

    const canvas = fixture.componentInstance.layout();
    const width = canvas?.width ?? 0;

    expect(fixture.componentInstance.autoScale()).toBe(1);
    expect(fixture.componentInstance.scale()).toBe(1);
    expect(fixture.componentInstance.scaledWidth()).toBe(width);

    fixture.componentInstance.zoomOut();
    expect(fixture.componentInstance.scale()).toBe(1);
    expect(fixture.componentInstance.scaledWidth()).toBe(width);
  });

  it('keeps a large graph at 100% and scrolls it inside the focusable viewport', () => {
    const fixture = mount({ graph: LARGE_GRAPH, height: 300 });
    fixture.componentInstance.viewportWidth.set(390);
    fixture.detectChanges();

    const canvas = fixture.componentInstance.layout();
    const width = canvas?.width ?? 0;
    const viewport = byTestId(fixture, 'graph-canvas-viewport') as HTMLElement;

    expect(width).toBeGreaterThan(390);
    expect(fixture.componentInstance.autoScale()).toBe(1);
    expect(fixture.componentInstance.scaledWidth()).toBe(width);

    expect(harnessGraphCanvasTheme.viewport).toContain('overflow-auto');
    expect(viewport.getAttribute('role')).toBe('region');
    expect(viewport.getAttribute('tabindex')).toBe('0');
    expect(viewport.style.height).toBe('300px');
  });

  it('keeps node titles legible and the canvas reachable by zoom/scroll at 390px', () => {
    const fixture = mount({ graph: LARGE_GRAPH, height: 480 });
    fixture.componentInstance.viewportWidth.set(390);
    fixture.detectChanges();

    expect(harnessGraphCanvasTheme.root).toContain('max-[480px]:p-2');
    expect(harnessGraphCanvasTheme.stageInspector).toContain('max-[900px]:grid-cols-[minmax(0,1fr)]');
    expect(harnessGraphCanvasTheme.nodeTitle).toContain('text-[13px]');

    const viewport = byTestId(fixture, 'graph-canvas-viewport') as HTMLElement;

    expect(fixture.componentInstance.autoScale()).toBe(1);
    expect(fixture.componentInstance.scaledWidth()).toBeGreaterThan(390);
    expect(viewport.getAttribute('tabindex')).toBe('0');

    const before = fixture.componentInstance.scaledWidth();
    zoomByLabel(fixture, 'harness.graph.zoom.in').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.scaledWidth()).toBeGreaterThan(before);

    const right = keydown(viewport, 'ArrowRight');
    expect(right.defaultPrevented).toBe(true);
    expect(viewport.style.height).toBe('480px');
  });

  it('shows the cycle banner (role=alert) when validation reports a cycle', () => {
    api.validateGraph.mockReturnValue(of({ hasCycle: true, cycle: ['a', 'c', 'a'] }));

    const fixture = mount({ graph: KEYBOARD_GRAPH });
    const banner = byTestId(fixture, 'graph-canvas-cycle') as HTMLElement;

    expect(api.validateGraph).toHaveBeenCalledWith(KEYBOARD_GRAPH.edges);
    expect(banner.getAttribute('role')).toBe('alert');
    expect(normalizeText(banner.textContent)).toContain('harness.graph.cycle');
    expect(normalizeText(banner.textContent)).toContain('a → c → a');
  });

  it('reorders a picked node with the keyboard and announces every step', () => {
    const fixture = mount({ graph: KEYBOARD_GRAPH });
    const alpha = node(fixture, 'a');

    alpha.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(alpha.classList.contains('dcf-harness-graph-canvas__node-box--focused')).toBe(false);
    expect(
      alpha.querySelector('rect[rx="10"]')?.classList.contains('dcf-harness-graph-canvas__node-box--focused')
    ).toBe(true);

    const pick = keydown(alpha, ' ');
    fixture.detectChanges();
    expect(pick.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.pickedId()).toBe('a');
    expect(alpha.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.componentInstance.announcement()).toContain('harness.graph.announce.picked');
    expect(fixture.componentInstance.announcement()).toContain('Alpha');
    expect(nodeIds(fixture)).toEqual(['a', 'b', 'c']);

    const down = keydown(node(fixture, 'a'), 'ArrowDown');
    fixture.detectChanges();
    expect(down.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.orderOverride()).toEqual(['b', 'a', 'c']);
    expect(nodeIds(fixture)).toEqual(['b', 'a', 'c']);
    expect(fixture.componentInstance.announcement()).toContain('harness.graph.announce.movedDown');

    const live = harnessRoot(fixture).querySelector('[aria-live="polite"]');
    expect(live?.getAttribute('aria-live')).toBe('polite');
    expect(normalizeText(live?.textContent)).toContain('harness.graph.announce.movedDown');

    const drop = keydown(node(fixture, 'a'), 'Enter');
    fixture.detectChanges();
    expect(drop.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.pickedId()).toBeNull();
    expect(fixture.componentInstance.announcement()).toContain('harness.graph.announce.dropped');
    expect(fixture.componentInstance.announcement()).toContain('Alpha');
  });

  it('moves a picked node back up and preserves the swap', () => {
    const fixture = mount({ graph: KEYBOARD_GRAPH });

    keydown(node(fixture, 'b'), ' ');
    fixture.detectChanges();
    keydown(node(fixture, 'b'), 'ArrowUp');
    fixture.detectChanges();

    expect(fixture.componentInstance.orderOverride()).toEqual(['b', 'a', 'c']);
    expect(fixture.componentInstance.announcement()).toContain('harness.graph.announce.movedUp');
  });

  it('renders every theme slot and record entry through the DOM from the theme constant', () => {
    const asserted = new Set<string>();
    const check = (fixture: ComponentFixture<GraphCanvas>, slot: ScalarSlot): void => {
      expectSlotRendered(fixture, harnessGraphCanvasTheme[slot], slot);
      asserted.add(slot);
    };

    const populated = mount({ graph: ALL_GRAPH });
    for (const slot of BASE_SLOTS) check(populated, slot);

    for (const status of TASK_STATUSES) {
      const box = nodeByStatus(populated, status).querySelector('rect[rx="10"]');
      expectTokens(box, harnessGraphCanvasTheme.nodeBox[status], `nodeBox.${status}`);
    }
    for (const priority of TASK_PRIORITIES) {
      const accent = nodeByPriority(populated, priority).querySelector('rect[width="4"]');
      expectTokens(accent, harnessGraphCanvasTheme.priorityAccent[priority], `priorityAccent.${priority}`);
    }
    expect(nodeByPriority(populated, 'critical').getAttribute('data-graph-node')).toBe(PRIORITY_NODE.critical);
    expect(nodeByStatus(populated, 'blocked').getAttribute('data-graph-node')).toBe(STATUS_NODE.blocked);

    node(populated, 'n4').dispatchEvent(new Event('focus'));
    populated.detectChanges();
    check(populated, 'focusTitle');
    check(populated, 'focusLabel');
    check(populated, 'nodeFocused');

    click(node(populated, 'n4'));
    populated.detectChanges();
    for (const slot of INSPECTOR_SLOTS) check(populated, slot);

    (byTestId(populated, 'graph-canvas-help-toggle') as HTMLButtonElement).click();
    populated.detectChanges();
    check(populated, 'help');

    api.graph.mockReturnValue(of(graphView()));
    const empty = mount();
    check(empty, 'state');

    api.graph.mockReturnValue(of(KEYBOARD_GRAPH));
    api.validateGraph.mockReturnValue(of({ hasCycle: true, cycle: ['a', 'c', 'a'] }));
    const cycled = mount();
    check(cycled, 'banner');

    const scalarSlots = (Object.keys(harnessGraphCanvasTheme) as (keyof IHarnessGraphCanvasTheme)[]).filter(
      (key): key is ScalarSlot => key !== 'nodeBox' && key !== 'priorityAccent'
    );
    expect(scalarSlots).toHaveLength(47);
    expect(asserted).toEqual(new Set(scalarSlots));
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    const mounted = mount({ graph: DIRECTED_GRAPH, className: 'caller-class' });
    const component = mounted.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-graph-canvas-/);

    const element = byTestId(mounted, 'graph-canvas');
    expect(element?.classList.contains('caller-class')).toBe(true);
    expect(element?.classList.contains('dcf-harness-graph-canvas')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const mounted = mount({ graph: DIRECTED_GRAPH });
    const host = harnessRoot(mounted);
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);

    mediaDark.set(true);
    mounted.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    mounted.componentRef.setInput('enableDarkMode', false);
    mounted.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('has no WCAG A/AA axe violations for a rendered graph', async () => {
    const fixture = mount({ graph: KEYBOARD_GRAPH });

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
