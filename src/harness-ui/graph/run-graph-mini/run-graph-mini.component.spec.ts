/**
 * @module harness-ui/graph/run-graph-mini/run-graph-mini.component.spec
 * @summary Unit and contract coverage for {@link RunGraphMini}: the loading, error
 * and empty states, the supplied graph and its accessible summary, the `label`
 * override, the focusable viewport, every `theme.ts` slot through the DOM, the
 * `IDecafComponent` surface, the dark palette reaction and WCAG A/AA.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { RunGraphMini } from '@decaf-ts/for-angular/harness-ui';
import type { TaskGraphView } from '../../api/types';
import {
  createFakeHarnessApi,
  expectNoAxeViolations,
  graphView,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from '../../testing/harness-ui-testing';
import { harnessRunGraphMiniTheme } from './theme';

const GRAPH: TaskGraphView = graphView({
  nodes: [
    { id: 'a', title: 'Alpha', status: 'todo' },
    { id: 'b', title: 'Beta', status: 'in_progress' },
  ],
  edges: [
    { id: 'e1', from: 'a', to: 'b', kind: 'decomposes' },
    { id: 'e2', from: 'a', to: 'b', kind: 'depends' },
  ],
  order: ['a', 'b'],
});

function expectSlotRendered(fixture: ComponentFixture<RunGraphMini>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(harnessRoot(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

let mediaDark: WritableSignal<boolean>;

/** Media-service stub: records the dark signal and toggles the class on the host. */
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

describe('RunGraphMini', () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [RunGraphMini],
      providers: [...harnessTestProviders(api), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<RunGraphMini> {
    return mountHarness(RunGraphMini, inputs);
  }

  function byTestId<T extends Element = HTMLElement>(
    fixture: ComponentFixture<RunGraphMini>,
    testId: string
  ): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  it('renders the loading state while fetching the graph', () => {
    api.graph.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const status = byTestId(fixture, 'run-graph-mini-state');

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(status?.getAttribute('role')).toBe('status');
    expect(normalizeText(status?.textContent)).toBe('harness.graph.loading');
  });

  it('renders the error state when the graph request fails', () => {
    api.graph.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));

    const fixture = mount();
    const alert = byTestId(fixture, 'run-graph-mini-error');

    expect(alert?.getAttribute('role')).toBe('alert');
    expect(normalizeText(alert?.textContent)).toBe('boom');
  });

  it('renders the empty state when the graph has no nodes', () => {
    api.graph.mockReturnValue(of(graphView()));

    const fixture = mount();
    const status = byTestId(fixture, 'run-graph-mini-state');

    expect(status?.getAttribute('role')).toBe('status');
    expect(normalizeText(status?.textContent)).toBe('harness.graph.empty');
  });

  it('renders nodes and an accessible summary for a supplied graph', () => {
    const fixture = mount({ graph: GRAPH });
    const svg = byTestId<SVGSVGElement>(fixture, 'run-graph-mini-svg');

    expect(normalizeText(byTestId(fixture, 'run-graph-mini-title')?.textContent)).toBe(
      'harness.graph.miniTitle'
    );
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('harness.graph.miniSummary edges=2 nodes=2');
    expect(svg?.querySelectorAll('title')).toHaveLength(2);
    expect(svg?.querySelectorAll('path')).toHaveLength(2);
  });

  it('draws the `depends` edge dashed and leaves the base edge solid', () => {
    const fixture = mount({ graph: GRAPH });
    const paths = Array.from(
      byTestId<SVGSVGElement>(fixture, 'run-graph-mini-svg')?.querySelectorAll('path') ?? []
    );

    expect(paths.map((path) => path.getAttribute('stroke-dasharray'))).toEqual([null, '5 4']);
  });

  it('uses the label input as the visible title when provided', () => {
    const fixture = mount({ graph: GRAPH, label: 'Steps' });

    expect(normalizeText(byTestId(fixture, 'run-graph-mini-title')?.textContent)).toBe('Steps');
  });

  it('makes the scroll viewport keyboard-reachable and labelled', () => {
    const fixture = mount({ graph: GRAPH });
    const viewport = byTestId(fixture, 'run-graph-mini-viewport');

    expect(viewport?.getAttribute('tabindex')).toBe('0');
    expect(viewport?.getAttribute('role')).toBe('group');
    expect(viewport?.getAttribute('aria-label')).toBe('harness.graph.miniTitle');
  });

  it('declares exactly the eleven theme slots', () => {
    expect(Object.keys(harnessRunGraphMiniTheme).sort()).toEqual(
      [
        'edge',
        'edgeDepends',
        'node',
        'nodeStatus',
        'nodeTitle',
        'root',
        'state',
        'stateError',
        'svg',
        'title',
        'viewport',
      ].sort()
    );
  });

  it('renders every theme slot through the DOM from the theme constant', () => {
    const populated = mount({ graph: GRAPH });
    for (const classes of [
      harnessRunGraphMiniTheme.root,
      harnessRunGraphMiniTheme.title,
      harnessRunGraphMiniTheme.viewport,
      harnessRunGraphMiniTheme.svg,
      harnessRunGraphMiniTheme.edge,
      harnessRunGraphMiniTheme.edgeDepends,
      harnessRunGraphMiniTheme.node,
      harnessRunGraphMiniTheme.nodeTitle,
      harnessRunGraphMiniTheme.nodeStatus,
    ]) {
      expectSlotRendered(populated, classes);
    }

    api.graph.mockReturnValue(new Subject<never>().asObservable());
    expectSlotRendered(mount(), harnessRunGraphMiniTheme.state);

    api.graph.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));
    expectSlotRendered(mount(), harnessRunGraphMiniTheme.stateError);
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    const mounted = mount({ graph: GRAPH, className: 'caller-class' });
    const component = mounted.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-run-graph-mini-/);

    const element = byTestId(mounted, 'run-graph-mini');
    expect(element?.classList.contains('caller-class')).toBe(true);
    expect(element?.classList.contains('dcf-harness-run-graph-mini')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const mounted = mount({ graph: GRAPH });
    const host = harnessRoot(mounted);
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);

    mediaDark.set(true);
    mounted.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    mounted.componentRef.setInput('enableDarkMode', false);
    mounted.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('has no WCAG A/AA axe violations for a rendered mini graph', async () => {
    const fixture = mount({ graph: GRAPH });

    await expectNoAxeViolations(harnessRoot(fixture));
  });
});
