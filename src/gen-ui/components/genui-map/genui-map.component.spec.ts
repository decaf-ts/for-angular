import { readFileSync } from 'fs';
import { join } from 'path';

import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { GenuiAssetLoaderService } from '../../genui-asset-loader.service';
import { GENUI_LIMITS } from '../../limits';
import { GenuiBlockState } from '../../render-context';
import type { GenuiNode } from '../../types';
import { GenuiMapComponent } from './genui-map.component';
import { genuiMapTheme } from './theme';

const MAP = {
  type: 'map',
  id: 'route',
  title: 'Lisbon field route',
  locations: [
    { id: 'lisbon', label: 'Lisbon', coordinates: [-9.1393, 38.7223], description: 'Start' },
    { id: 'porto', label: 'Porto', coordinates: [-8.6109, 41.1579], description: 'Midpoint' },
    { id: 'braga', label: 'Braga', coordinates: [-8.4265, 41.5454] },
  ],
  routes: [
    {
      id: 'north',
      label: 'North line',
      coordinates: [
        [-9.1393, 38.7223],
        [-8.6109, 41.1579],
        [-8.4265, 41.5454],
      ],
    },
  ],
} as unknown as GenuiNode;

const EMPTY = { type: 'map', title: 'No valid locations', locations: [] } as unknown as GenuiNode;
const STYLE_URL = 'https://example.test/style.json';
const ENGINE_URL = 'https://example.test/maplibre-gl.js';

/** Fake MapLibre map: records the constructor options and camera calls. */
class FakeMap {
  static last: FakeMap | null = null;
  readonly fitBounds = vi.fn();
  readonly flyTo = vi.fn();
  readonly remove = vi.fn();
  constructor(
    readonly options: { container: HTMLElement; style: string; center: [number, number]; zoom: number }
  ) {
    FakeMap.last = this;
  }
}

/** Fake MapLibre marker: appends the pin element to the map container. */
class FakeMarker {
  static all: FakeMarker[] = [];
  constructor(readonly options: { element: HTMLElement }) {
    FakeMarker.all.push(this);
  }
  setLngLat(): this {
    return this;
  }
  addTo(map: FakeMap): this {
    map.options.container.appendChild(this.options.element);
    return this;
  }
  remove(): void {
    this.options.element.remove();
  }
}

const FAKE_LIB = { Map: FakeMap, Marker: FakeMarker };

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

function state(id?: string): GenuiBlockState {
  const value = new GenuiBlockState();
  if (id !== undefined) value.setField('route', id);
  return value;
}

interface MountSetup {
  styleUrl?: string;
  engineUrl?: string;
  load?: (engine: string, src?: string) => Promise<unknown>;
}

function mount(
  node: GenuiNode = MAP,
  blockState: GenuiBlockState = state(),
  setup: MountSetup = {}
): ComponentFixture<GenuiMapComponent> {
  TestBed.resetTestingModule();
  const load = setup.load ?? (async () => FAKE_LIB);
  TestBed.configureTestingModule({
    imports: [GenuiMapComponent],
    providers: [mediaProvider(), { provide: GenuiAssetLoaderService, useValue: { load } }],
  });
  const fixture = TestBed.createComponent(GenuiMapComponent);
  fixture.componentRef.setInput('node', node);
  fixture.componentRef.setInput('state', blockState);
  if (setup.styleUrl !== undefined) fixture.componentRef.setInput('styleUrl', setup.styleUrl);
  if (setup.engineUrl !== undefined) fixture.componentRef.setInput('engineUrl', setup.engineUrl);
  fixture.detectChanges();
  return fixture;
}

/** Flush the asynchronous engine load and render the resulting signal state. */
async function settle(fixture: ComponentFixture<GenuiMapComponent>): Promise<void> {
  for (let pass = 0; pass < 5; pass++) {
    await Promise.resolve();
    fixture.detectChanges();
  }
}

function root(fixture: ComponentFixture<GenuiMapComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function expectSlotRendered(fixture: ComponentFixture<GenuiMapComponent>, slot: string, label: string): void {
  const tokens = slot.split(' ').filter(Boolean);
  const match = Array.from(root(fixture).querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(match, `slot ${label} (${slot}) is not rendered`).not.toBeUndefined();
}

function stylesheetText(): string {
  return readFileSync(
    join(process.cwd(), 'src/gen-ui/components/genui-map/genui-map.component.scss'),
    'utf8'
  );
}

function click(element: Element): void {
  element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

describe('GenuiMapComponent', () => {
  beforeEach(() => {
    FakeMap.last = null;
    FakeMarker.all = [];
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the title, the accessible canvas and list, and the offline note', () => {
    const fixture = mount();

    expect(root(fixture).querySelector(`figcaption.${genuiMapTheme.title}`)?.textContent?.trim()).toBe(
      'Lisbon field route'
    );
    const canvas = root(fixture).querySelector(`svg.${genuiMapTheme.canvas}`);
    expect(canvas).not.toBeNull();
    expect(canvas?.getAttribute('viewBox')).toBe('0 0 100 60');
    expect(canvas?.getAttribute('role')).toBe('img');
    expect(canvas?.getAttribute('aria-label')).toBe('Interactive map');
    expect(root(fixture).querySelectorAll(`.${genuiMapTheme.marker}`)).toHaveLength(3);
    expect(root(fixture).querySelectorAll(`.${genuiMapTheme.route}`)).toHaveLength(1);
    expect(
      root(fixture).querySelector(`ul.${genuiMapTheme.list}`)?.getAttribute('aria-label')
    ).toBe('Select a location');
    expect(root(fixture).querySelector(`.${genuiMapTheme.note}`)?.textContent).toContain(
      'Offline coordinate map'
    );
    for (const label of ['Lisbon', 'Porto', 'Braga']) {
      expect(root(fixture).querySelector('svg')?.textContent).toContain(label);
    }
    fixture.destroy();
  });

  it('projects the coordinates into the 100x60 view box', () => {
    const fixture = mount({
      type: 'map',
      locations: [
        { id: 'south-west', label: 'SW', coordinates: [-10, 0] },
        { id: 'north-east', label: 'NE', coordinates: [0, 10] },
      ],
    } as unknown as GenuiNode);

    const circles = Array.from(root(fixture).querySelectorAll(`.${genuiMapTheme.marker} circle`));
    expect(circles).toHaveLength(2);
    const coordinates = circles.map((circle) => [
      Number(circle.getAttribute('cx')),
      Number(circle.getAttribute('cy')),
    ]);
    expect(coordinates).toEqual([
      [4, 56],
      [96, 4],
    ]);
    fixture.destroy();
  });

  it('clamps locations and routes to the GENUI_LIMITS caps', () => {
    const locations = Array.from({ length: GENUI_LIMITS.maxMapLocations + 5 }, (_value, index) => ({
      id: `location-${index}`,
      label: `Location ${index}`,
      coordinates: [-10 + index, index] as [number, number],
    }));
    const routes = Array.from({ length: GENUI_LIMITS.maxMapRoutes + 2 }, (_value, index) => ({
      id: `route-${index}`,
      label: `Route ${index}`,
      coordinates: Array.from(
        { length: GENUI_LIMITS.maxMapRoutePoints + 20 },
        (_point, point) => [-10 + point * 0.01, point * 0.01] as [number, number]
      ),
    }));
    const fixture = mount({ type: 'map', locations, routes } as unknown as GenuiNode);
    const component = fixture.componentInstance;

    expect(component.points()).toHaveLength(GENUI_LIMITS.maxMapLocations);
    expect(component.routes()).toHaveLength(GENUI_LIMITS.maxMapRoutes);
    for (const route of component.routes()) {
      expect(route.points.split(' ')).toHaveLength(GENUI_LIMITS.maxMapRoutePoints);
    }
    expect(root(fixture).querySelectorAll(`.${genuiMapTheme.marker}`)).toHaveLength(
      GENUI_LIMITS.maxMapLocations
    );
    fixture.destroy();
  });

  it('selects from the block state and writes the click selection back', () => {
    const blockState = state('porto');
    const fixture = mount(MAP, blockState);
    const porto = Array.from(root(fixture).querySelectorAll(`.${genuiMapTheme.marker}`)).find((marker) =>
      marker.textContent?.includes('Porto')
    );
    expect(porto?.classList.contains(genuiMapTheme.markerSelected)).toBe(true);

    const lisbon = Array.from(root(fixture).querySelectorAll(`.${genuiMapTheme.marker}`)).find((marker) =>
      marker.textContent?.includes('Lisbon')
    );
    click(lisbon as Element);
    fixture.detectChanges();
    expect(blockState.fields()['route']).toBe('lisbon');
    expect(lisbon?.classList.contains(genuiMapTheme.markerSelected)).toBe(true);
    expect(porto?.classList.contains(genuiMapTheme.markerSelected)).toBe(false);

    const items = Array.from(root(fixture).querySelectorAll(`.${genuiMapTheme.list} button`));
    expect(items[2].getAttribute('aria-pressed')).toBe('false');
    click(items[2] as Element);
    fixture.detectChanges();
    expect(blockState.fields()['route']).toBe('braga');
    expect(items[2].classList.contains(genuiMapTheme.itemSelected)).toBe(true);
    expect(items[2].getAttribute('aria-pressed')).toBe('true');
    expect(items[1].getAttribute('aria-pressed')).toBe('false');
    fixture.destroy();
  });

  it('renders the localized empty state when there are no locations', () => {
    const fixture = mount(EMPTY);

    expect(root(fixture).querySelector(`.${genuiMapTheme.empty}`)?.textContent).toContain(
      'No valid locations.'
    );
    expect(root(fixture).querySelector(`svg.${genuiMapTheme.canvas}`)).toBeNull();
    expect(root(fixture).querySelector(`.${genuiMapTheme.note}`)).toBeNull();
    fixture.destroy();
  });

  it('keeps the schematic fallback and never loads the engine without a style URL', () => {
    const load = vi.fn(async () => FAKE_LIB);
    const fixture = mount(MAP, state(), { load });

    expect(load).not.toHaveBeenCalled();
    expect(root(fixture).querySelector(`svg.${genuiMapTheme.canvas}`)).not.toBeNull();
    expect(root(fixture).querySelector(`div.${genuiMapTheme.map}`)).toBeNull();
    expect(root(fixture).querySelectorAll(`.${genuiMapTheme.pin}`)).toHaveLength(0);
    expect(root(fixture).querySelector(`.${genuiMapTheme.note}`)?.textContent).toContain(
      'Offline coordinate map'
    );
    fixture.destroy();
  });

  it('mounts MapLibre from the loader, draws one pin per location and syncs the selection', async () => {
    const load = vi.fn(async () => FAKE_LIB);
    const blockState = state();
    const fixture = mount(MAP, blockState, {
      styleUrl: STYLE_URL,
      engineUrl: ENGINE_URL,
      load,
    });
    await settle(fixture);

    expect(load).toHaveBeenCalledWith('maplibre', ENGINE_URL);
    expect(FakeMap.last?.options.style).toBe(STYLE_URL);
    expect(FakeMap.last?.fitBounds).toHaveBeenCalled();
    expect(root(fixture).querySelector(`div.${genuiMapTheme.map}`)).not.toBeNull();
    expect(root(fixture).querySelector(`svg.${genuiMapTheme.canvas}`)).toBeNull();
    expect(root(fixture).querySelector(`.${genuiMapTheme.note}`)).toBeNull();

    const pins = Array.from(root(fixture).querySelectorAll<HTMLButtonElement>(`.${genuiMapTheme.pin}`));
    expect(pins).toHaveLength(3);
    expect(pins.map((pin) => pin.title)).toEqual(['Lisbon', 'Porto', 'Braga']);
    expect(pins.map((pin) => pin.getAttribute('aria-label'))).toEqual(['Lisbon', 'Porto', 'Braga']);

    click(pins[1]);
    fixture.detectChanges();
    expect(blockState.fields()['route']).toBe('porto');
    expect(pins[1].classList.contains(genuiMapTheme.pinSelected)).toBe(true);
    expect(pins[1].getAttribute('aria-pressed')).toBe('true');
    expect(FakeMap.last?.flyTo).toHaveBeenLastCalledWith({ center: [-8.6109, 41.1579], zoom: 8 });

    const items = Array.from(root(fixture).querySelectorAll(`.${genuiMapTheme.list} button`));
    click(items[2]);
    fixture.detectChanges();
    expect(blockState.fields()['route']).toBe('braga');
    expect(pins[2].classList.contains(genuiMapTheme.pinSelected)).toBe(true);
    expect(pins[1].classList.contains(genuiMapTheme.pinSelected)).toBe(false);
    expect(FakeMap.last?.flyTo).toHaveBeenLastCalledWith({ center: [-8.4265, 41.5454], zoom: 8 });

    for (const slot of ['map', 'pin', 'pinSelected'] as const) {
      expectSlotRendered(fixture, genuiMapTheme[slot], slot);
    }
    fixture.destroy();
    expect(FakeMap.last?.remove).toHaveBeenCalled();
  });

  it('uses the configured asset route when no engine URL is given', async () => {
    const load = vi.fn(async () => FAKE_LIB);
    const fixture = mount(MAP, state(), { styleUrl: STYLE_URL, load });
    await settle(fixture);

    expect(load).toHaveBeenCalledWith('maplibre', undefined);
    expect(fixture.componentInstance.mapReady()).toBe(true);
    fixture.destroy();
  });

  it('falls back to the schematic when the engine fails to load', async () => {
    const load = vi.fn(async () => {
      throw new Error('engine offline');
    });
    const fixture = mount(MAP, state(), { styleUrl: STYLE_URL, load });
    await settle(fixture);

    expect(fixture.componentInstance.failed()).toBe(true);
    expect(fixture.componentInstance.mapReady()).toBe(false);
    expect(root(fixture).querySelector(`div.${genuiMapTheme.map}`)).toBeNull();
    expect(root(fixture).querySelector(`svg.${genuiMapTheme.canvas}`)).not.toBeNull();
    expect(root(fixture).querySelector(`.${genuiMapTheme.note}`)?.textContent).toContain(
      'Offline coordinate map'
    );
    fixture.destroy();
  });

  it('renders every theme slot through the DOM', () => {
    const fixture = mount();
    for (const slot of [
      'root',
      'title',
      'canvas',
      'surface',
      'route',
      'marker',
      'list',
      'note',
    ] as const) {
      expectSlotRendered(fixture, genuiMapTheme[slot], slot);
    }

    click(root(fixture).querySelector(`.${genuiMapTheme.list} button`) as Element);
    fixture.detectChanges();
    for (const slot of ['markerSelected', 'itemSelected'] as const) {
      expectSlotRendered(fixture, genuiMapTheme[slot], slot);
    }
    fixture.destroy();

    const empty = mount(EMPTY);
    expectSlotRendered(empty, genuiMapTheme.empty, 'empty');
    empty.destroy();
  });

  it('reads the moved stylesheet proving the palette mixin and the token chain', () => {
    const scss = stylesheetText();

    expect(scss).toMatch(/^\s*@use\s+['"]\.\.\/genui-palette['"];/);
    expect(scss).toContain('genui-palette.dark-palette');
    for (const token of [
      '--dcf-color-gray-1',
      '--dcf-color-secondary',
      '--dcf-color-warning',
      '--dcf-color-gray-6',
    ]) {
      expect(scss, token).toContain(token);
    }
    const hexes = (scss.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).map((hex) => hex.toLowerCase());
    expect(hexes.filter((hex) => !['#fff', '#ffffff', '#000', '#000000'].includes(hex))).toEqual([]);
    expect(scss).not.toMatch(/(?:rgba?|hsla?)\(/);
  });

  it('exposes the IDecafComponent surface and follows the media service dark palette', () => {
    const fixture = mount();
    const component = fixture.componentInstance;
    for (const name of [
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
      'engineUrl',
      'styleUrl',
    ] as const) {
      expect(isSignal(component[name]), name).toBe(true);
    }
    expect(isSignal(component.mapReady)).toBe(true);
    expect(isSignal(component.failed)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-genui-map-/);

    const figure = root(fixture).querySelector(`figure.${genuiMapTheme.root}`) as HTMLElement;
    expect(figure).not.toBeNull();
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
    fixture.destroy();
  });
});
