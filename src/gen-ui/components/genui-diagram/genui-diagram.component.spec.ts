import { ElementRef, isSignal, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { readFileSync } from 'fs';
import { join } from 'path';
import { GENUI_LIMITS } from '../../limits';
import type { GenuiNode } from '../../types';
import { GenuiDiagramComponent } from './genui-diagram.component';
import { genuiDiagramTheme } from './theme';

const STYLESHEET_PATH = 'src/gen-ui/components/genui-diagram/genui-diagram.component.scss';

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

function mount(node: GenuiNode): ComponentFixture<GenuiDiagramComponent> {
  const fixture = TestBed.createComponent(GenuiDiagramComponent);
  fixture.componentRef.setInput('node', node);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<GenuiDiagramComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

/** Asserts one element carries every class token of a theme slot. */
function expectSlotRendered(fixture: ComponentFixture<GenuiDiagramComponent>, slot: string, label: string): void {
  const tokens = slot.split(' ').filter(Boolean);
  const match = Array.from(root(fixture).querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(match, `slot ${label} (${slot}) is not rendered`).not.toBeUndefined();
}

function stylesheet(): string {
  return readFileSync(join(process.cwd(), STYLESHEET_PATH), 'utf8');
}

const RELEASE: GenuiNode = {
  type: 'diagram',
  id: 'release-flow',
  title: 'Release pipeline',
  variant: 'light',
  nodes: [
    { id: 'client', label: 'Web client', sub: 'Angular 21', type: 'input' },
    { id: 'gateway', label: 'API gateway', sub: 'REST + SSE', type: 'backend' },
    { id: 'engine', label: 'Workflow engine', type: 'focal', tag: 'core' },
    { id: 'db', label: 'Postgres', sub: 'primary + replica', type: 'store' },
    { id: 'mail', label: 'Mail provider', type: 'external' },
    { id: 'audit', label: 'Audit log', type: 'optional' },
    { id: 'auth', label: 'Auth service', type: 'security' },
  ],
  edges: [
    { from: 'client', to: 'gateway', label: 'HTTPS' },
    { from: 'gateway', to: 'engine', label: 'runs', kind: 'accent' },
    { from: 'engine', to: 'mail', label: 'notifies', kind: 'dashed' },
    { from: 'engine', to: 'db', label: 'writes', kind: 'link' },
  ],
  zones: [{ label: 'Cluster', x: 120, y: 20, w: 380, h: 240 }],
} as GenuiNode;

const EMPTY: GenuiNode = { type: 'diagram', title: 'No nodes yet', nodes: [] } as GenuiNode;

describe('GenuiDiagramComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GenuiDiagramComponent],
      providers: [mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the localized empty state with the variant attribute when there are no nodes', () => {
    const fixture = mount(EMPTY);

    const figure = root(fixture).querySelector(`figure.${genuiDiagramTheme.root}`);
    expect(figure).not.toBeNull();
    expect(figure?.getAttribute('data-variant')).toBe('light');
    expect(root(fixture).querySelector(`.${genuiDiagramTheme.empty}`)?.textContent?.trim()).toBe('Empty diagram');
    expect(root(fixture).querySelector('svg')).toBeNull();
  });

  it('renders the title, the variant attribute and the svg accessible name', () => {
    const fixture = mount(RELEASE);

    expect(root(fixture).querySelector(`.${genuiDiagramTheme.title}`)?.textContent?.trim()).toBe('Release pipeline');
    expect(root(fixture).querySelector('figure')?.getAttribute('data-variant')).toBe('light');
    const svg = root(fixture).querySelector('svg');
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('Release pipeline');

    const untitled = mount({ type: 'diagram', nodes: [{ id: 'a', label: 'A' }] } as GenuiNode);
    expect(root(untitled).querySelector('svg')?.getAttribute('aria-label')).toBe('diagram');
    expect(root(untitled).querySelector(`.${genuiDiagramTheme.title}`)).toBeNull();
  });

  it('renders the zones, the routed edges with their kinds and labels, and every node category', () => {
    const fixture = mount(RELEASE);

    const zone = root(fixture).querySelector(`g.${genuiDiagramTheme.zone}`);
    expect(zone).not.toBeNull();
    expect(zone?.querySelector('rect')?.getAttribute('x')).toBe('120');
    expect(zone?.querySelector('text')?.textContent?.trim()).toBe('Cluster');

    const edges = Array.from(root(fixture).querySelectorAll(`path.${genuiDiagramTheme.edge}`));
    expect(edges).toHaveLength(4);
    expect(edges.map((edge) => edge.getAttribute('data-kind'))).toEqual(['solid', 'accent', 'dashed', 'link']);
    const labels = Array.from(root(fixture).querySelectorAll(`text.${genuiDiagramTheme.edgeLabel}`)).map((label) =>
      label.textContent?.trim()
    );
    expect(labels).toEqual(['HTTPS', 'runs', 'notifies', 'writes']);

    const nodes = Array.from(root(fixture).querySelectorAll(`g.${genuiDiagramTheme.node}`));
    expect(nodes.map((node) => node.getAttribute('data-type'))).toEqual([
      'input',
      'backend',
      'focal',
      'store',
      'external',
      'optional',
      'security',
    ]);
    const engine = nodes[2] as HTMLElement;
    expect(engine.querySelector(`.${genuiDiagramTheme.label}`)?.textContent?.trim()).toContain('Workflow engine');
    expect(engine.querySelector(`.${genuiDiagramTheme.tag}`)?.textContent?.trim()).toBe('core');
    expect(nodes[0]?.querySelector(`.${genuiDiagramTheme.sub}`)?.textContent?.trim()).toContain('Angular 21');
  });

  it('resolves every category through palette token expressions and defaults to backend', () => {
    const fixture = mount(RELEASE);
    const component = fixture.componentInstance;
    for (const type of ['focal', 'backend', 'store', 'external', 'input', 'optional', 'security']) {
      const style = component.styleFor(type);
      expect(style.fill, `${type} fill`).toContain('--dcf-color-');
      expect(style.stroke, `${type} stroke`).toContain('--dcf-color-');
      expect(style.fill, `${type} fill carries a literal colour`).not.toMatch(/#[0-9a-f]{3,8}\b|(?:rgba?|hsla?)\(/iu);
      expect(style.stroke, `${type} stroke carries a literal colour`).not.toMatch(/#[0-9a-f]{3,8}\b|(?:rgba?|hsla?)\(/iu);
    }
    expect(component.styleFor('unknown-category')).toEqual(component.styleFor('backend'));
  });

  it('clamps nodes, edges and zones to the GENUI_LIMITS caps', () => {
    const nodes = Array.from({ length: GENUI_LIMITS.maxDiagramNodes + 3 }, (_, index) => ({
      id: `n${index}`,
      label: `Node ${index}`,
      type: index % 2 === 0 ? 'backend' : 'store',
    }));
    const edges = Array.from({ length: GENUI_LIMITS.maxDiagramEdges + 3 }, (_, index) => ({
      from: `n${index % GENUI_LIMITS.maxDiagramNodes}`,
      to: `n${(index + 1) % GENUI_LIMITS.maxDiagramNodes}`,
      label: `e${index}`,
    }));
    const zones = Array.from({ length: GENUI_LIMITS.maxDiagramZones + 2 }, (_, index) => ({
      label: `Zone ${index}`,
      x: index * 10,
      y: index * 10,
      w: 100,
      h: 60,
    }));
    const fixture = mount({ type: 'diagram', title: 'Caps', nodes, edges, zones } as GenuiNode);
    const component = fixture.componentInstance;

    expect(component.boxes()).toHaveLength(GENUI_LIMITS.maxDiagramNodes);
    expect(component.edges()).toHaveLength(GENUI_LIMITS.maxDiagramEdges);
    expect(component.zones()).toHaveLength(GENUI_LIMITS.maxDiagramZones);
    expect(root(fixture).querySelectorAll(`g.${genuiDiagramTheme.node}`)).toHaveLength(GENUI_LIMITS.maxDiagramNodes);
    expect(root(fixture).querySelectorAll(`g.${genuiDiagramTheme.zone}`)).toHaveLength(GENUI_LIMITS.maxDiagramZones);
  });

  it('keeps the public contract and renders every theme slot through the DOM', () => {
    const fixture = mount(RELEASE);
    const component = fixture.componentInstance;
    for (const name of ['title', 'variant', 'layout', 'boxes', 'edges', 'viewBox', 'zones'] as const) {
      expect(isSignal(component[name]), name).toBe(true);
    }
    expect(typeof component.emptyText).toBe('string');
    expect(typeof component.styleFor).toBe('function');
    for (const slot of [
      'root',
      'title',
      'zone',
      'edge',
      'edgeLabel',
      'node',
      'label',
      'sub',
      'tag',
    ] as const) {
      expectSlotRendered(fixture, genuiDiagramTheme[slot], slot);
    }
    expectSlotRendered(mount(EMPTY), genuiDiagramTheme.empty, 'empty');
  });

  it('exposes the IDecafComponent surface and follows the media service dark palette', () => {
    const fixture = mount(RELEASE);
    const component = fixture.componentInstance;
    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name]), name).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-genui-diagram-/);

    const figure = root(fixture).querySelector(`figure.${genuiDiagramTheme.root}`) as HTMLElement;
    expect(figure.classList.contains('caller-class')).toBe(false);
    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    expect(figure.classList.contains('caller-class')).toBe(true);

    const host = root(fixture);
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('keeps the stylesheet palette-only and compiled with the dark mixin', () => {
    const css = stylesheet();
    expect(css.trimStart().startsWith('@use "../genui-palette";')).toBe(true);
    expect(css).toContain('@include genui-palette.dark-palette;');

    const offPalette = [...css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
      .map((match) => match[0].toLowerCase())
      .filter((value) => !['#fff', '#ffffff', '#000', '#000000'].includes(value));
    expect(offPalette, 'off-palette hex values').toEqual([]);

    const functional = [...css.matchAll(/(?:rgba?|hsla?)\(([^)]*)\)/g)]
      .map((match) => match[0])
      .filter((value) => {
        const numbers = (value.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
        return !(numbers.length === 3 && numbers.every((number) => number === 0 || number === 255));
      });
    expect(functional, 'literal functional colours').toEqual([]);
  });
});
