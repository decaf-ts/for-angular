import type { Mock } from 'vitest';

import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { NgxMediaService } from '@decaf-ts/for-angular';
import {
  buildEChartPresetOption,
  buildEChartThemeDefaults,
  resolveEChartThemeColors,
  withEChartThemeDefaults,
} from '@decaf-ts/for-angular/charts';
import type { EChartPresetInput, EChartStyleReader, EChartThemeColors } from '@decaf-ts/for-angular/charts';
import { GenuiAssetLoaderService } from '../../genui-asset-loader.service';
import type { GenuiNode } from '../../types';
import { GenuiEchartComponent } from './genui-echart.component';
import { genuiEchartTheme } from './theme';

type Option = Record<string, unknown>;
type StyleStub = { getPropertyValue(name: string): string };

interface FakeInstance {
  setOption: Mock;
  resize: Mock;
  dispose: Mock;
}

interface Harness {
  doc: { defaultView: EChartStyleReader | null };
  host: () => { nativeElement: unknown };
  lastNode: unknown;
  instance: FakeInstance | null;
  failed: { set: Mock };
  applyTheme: (this: Harness) => void;
}

const proto = GenuiEchartComponent.prototype as unknown as Pick<Harness, 'applyTheme'>;

const TOKENS: Record<string, string> = {
  '--dsl-g-font': '#101010',
  '--dsl-g-font-meta': '#202020',
  '--dsl-g-border-strong': '#303030',
};

const COLORS: EChartThemeColors = { primary: '#101010', secondary: '#202020', border: '#303030' };

function fakeInstance(overrides: Partial<FakeInstance> = {}): FakeInstance {
  return { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn(), ...overrides };
}

function styleOf(tokens: Record<string, string>): StyleStub {
  return { getPropertyValue: (name) => tokens[name] ?? '' };
}

function reader(tokens: Record<string, string>): EChartStyleReader {
  return { getComputedStyle: () => styleOf(tokens) };
}

function makeHarness(instance: FakeInstance | null = fakeInstance(), tokens = TOKENS): Harness {
  return {
    doc: { defaultView: reader(tokens) },
    host: () => ({ nativeElement: {} }),
    lastNode: null,
    instance,
    failed: { set: vi.fn() },
    applyTheme: proto.applyTheme,
  };
}

const AUTHORED_NODE = {
  type: 'echart',
  option: {
    textStyle: { color: '#abcdef' },
    xAxis: { axisLabel: { color: '#123456' }, data: ['Jan', 'Feb'] },
    series: [{ type: 'bar', data: [3, 7] }],
  },
} as unknown as EChartPresetInput;

function authoredOption(): Option {
  return buildEChartPresetOption(AUTHORED_NODE);
}

function themeDefaults(option: Option, colors: EChartThemeColors = COLORS): Option {
  return buildEChartThemeDefaults(option, colors);
}

describe('GenuiEchartComponent authored-style precedence', () => {
  it('keeps authored colors and only fills the theme keys the author left unset', () => {
    const option = authoredOption();
    const merged = withEChartThemeDefaults(option, themeDefaults(option), false);

    const textStyle = merged['textStyle'] as { color?: string };
    expect(textStyle.color).toBe('#abcdef');

    const xAxis = merged['xAxis'] as {
      axisLabel?: { color?: string };
      axisLine?: { lineStyle?: { color?: string } };
      splitLine?: { lineStyle?: { color?: string } };
      data?: string[];
    };
    expect(xAxis.axisLabel?.color).toBe('#123456');
    expect(xAxis.axisLine?.lineStyle?.color).toBe('#303030');
    expect(xAxis.splitLine?.lineStyle?.color).toBe('#303030');
    expect(xAxis.data).toEqual(['Jan', 'Feb']);

    expect(merged).not.toHaveProperty('yAxis');
    expect(merged['series']).toEqual([{ type: 'bar', data: [3, 7] }]);
  });
});

describe('GenuiEchartComponent theme patch', () => {
  it('returns only missing appearance keys and never data', () => {
    const option = authoredOption();
    const patch = withEChartThemeDefaults(option, themeDefaults(option), true);

    expect(patch).not.toHaveProperty('series');
    expect(patch).not.toHaveProperty('xAxis.data');
    expect(JSON.stringify(patch)).not.toContain('Jan');

    const xAxis = patch['xAxis'] as {
      axisLabel?: { color?: string };
      axisLine?: unknown;
      splitLine?: unknown;
    };
    expect(xAxis.axisLabel?.color).toBeUndefined();
    expect(xAxis.axisLine).toBeDefined();
    expect(xAxis.splitLine).toBeDefined();

    const textStyle = patch['textStyle'] as { color?: string };
    expect(textStyle.color).toBeUndefined();
  });

  it('re-applies the patch with merge semantics, preserving zoom and legend state', () => {
    const instance = fakeInstance();
    const harness = makeHarness(instance);
    harness.lastNode = AUTHORED_NODE;

    harness.applyTheme();

    expect(instance.setOption).toHaveBeenCalledTimes(1);
    const [patch, notMerge] = instance.setOption.mock.calls[0] as [Option, boolean];
    expect(notMerge).toBe(false);
    expect(patch).not.toHaveProperty('series');
    expect(JSON.stringify(patch)).not.toContain('Jan');
    expect((patch['xAxis'] as { axisLine?: unknown }).axisLine).toBeDefined();
    expect(harness.failed.set).not.toHaveBeenCalled();
  });

  it('marks the chart failed when the patch application throws', () => {
    const instance = fakeInstance({
      setOption: vi.fn(() => {
        throw new Error('boom');
      }),
    });
    const harness = makeHarness(instance);
    harness.lastNode = AUTHORED_NODE;

    harness.applyTheme();

    expect(harness.failed.set).toHaveBeenCalledWith(true);
  });
});

describe('GenuiEchartComponent palette token chains', () => {
  it('resolves the host design-system tokens that the component passes in', () => {
    const harness = makeHarness();

    expect(resolveEChartThemeColors({} as Element, harness.doc.defaultView)).toEqual({
      primary: '#101010',
      secondary: '#202020',
      border: '#303030',
    });
  });

  it('falls through each chain to the next token when a host token is empty', () => {
    const harness = makeHarness(fakeInstance(), {
      '--dsw-alias-label-primary': '#111111',
      '--dsl-g-font-data': '#222222',
      '--decaf-border-color': '#333333',
    });

    expect(resolveEChartThemeColors({} as Element, harness.doc.defaultView)).toEqual({
      primary: '#111111',
      secondary: '#222222',
      border: '#333333',
    });
  });

  it('returns the palette token expression when the document has no view', () => {
    expect(resolveEChartThemeColors({} as Element, null)).toEqual({
      primary: 'var(--dcf-color-gray-9)',
      secondary: 'var(--dcf-color-gray-6)',
      border: 'var(--dcf-color-gray-3)',
    });

    const harness = makeHarness();
    harness.doc = { defaultView: null };
    expect(resolveEChartThemeColors({} as Element, harness.doc.defaultView)).toEqual({
      primary: 'var(--dcf-color-gray-9)',
      secondary: 'var(--dcf-color-gray-6)',
      border: 'var(--dcf-color-gray-3)',
    });
  });
});

const NODE = {
  type: 'echart',
  title: 'Monthly sessions',
  height: 220,
  preset: 'bar',
  data: [
    { label: 'Jan', value: 12 },
    { label: 'Feb', value: 19 },
  ],
};

const PRESET_DATA = [
  { label: 'Jan', value: 12 },
  { label: 'Feb', value: 19 },
];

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

function loaderProvider(fail = false): { chart: FakeInstance; provider: unknown } {
  const chart = fakeInstance();
  return {
    chart,
    provider: {
      provide: GenuiAssetLoaderService,
      useValue: {
        load: fail
          ? async () => Promise.reject(new globalThis.Error('ECharts asset unavailable'))
          : async () => ({ init: () => chart }),
      },
    },
  };
}

function mount(provider: unknown, node: unknown = NODE): ComponentFixture<GenuiEchartComponent> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [GenuiEchartComponent],
    providers: [provider, mediaProvider()],
  });
  const fixture = TestBed.createComponent(GenuiEchartComponent);
  fixture.componentRef.setInput('node', node as GenuiNode);
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<GenuiEchartComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function expectSlotRendered(fixture: ComponentFixture<GenuiEchartComponent>, slot: string, label: string): void {
  const tokens = slot.split(' ').filter(Boolean);
  const match = Array.from(root(fixture).querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(match, `slot ${label} (${slot}) is not rendered`).not.toBeUndefined();
}

describe('GenuiEchartComponent render contract', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  it('renders the node title and height on the chart host', async () => {
    const { chart, provider } = loaderProvider();
    const fixture = mount(provider);

    expect(root(fixture).querySelector(`figcaption.${genuiEchartTheme.title}`)?.textContent?.trim()).toBe(
      'Monthly sessions'
    );
    const host = root(fixture).querySelector(`.${genuiEchartTheme.root}`) as HTMLElement;
    expect(host).not.toBeNull();
    expect(host.classList.contains(genuiEchartTheme.root)).toBe(true);
    expect(host.style.height).toBe('220px');
    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-label')).toBe('Monthly sessions');
    await vi.waitFor(() => expect(chart.setOption).toHaveBeenCalled());
    fixture.destroy();
  });

  it('renders the localized failure paragraph through the empty slot', async () => {
    const fixture = mount(loaderProvider(true).provider);

    await vi.waitFor(() => expect(root(fixture).querySelector(`.${genuiEchartTheme.empty}`)).not.toBeNull());
    expect(root(fixture).querySelector(`.${genuiEchartTheme.empty}`)?.textContent).toContain(
      'Chart could not be rendered'
    );
    expect(root(fixture).querySelector(`.${genuiEchartTheme.root}`)).toBeNull();
    fixture.destroy();
  });

  it('renders every theme slot through the DOM', async () => {
    const success = mount(loaderProvider().provider);
    for (const slot of ['root', 'title'] as const) {
      expectSlotRendered(success, genuiEchartTheme[slot], slot);
    }
    success.destroy();

    const failed = mount(loaderProvider(true).provider);
    await vi.waitFor(() => expectSlotRendered(failed, genuiEchartTheme.empty, 'empty'));
    failed.destroy();
  });

  it('exposes the IDecafComponent surface and follows the media service dark palette', () => {
    const fixture = mount(loaderProvider().provider);
    const component = fixture.componentInstance;
    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name]), name).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-genui-echart-/);

    const host = root(fixture);
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);

    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    expect(root(fixture).querySelector(`.${genuiEchartTheme.root}`)?.classList.contains('caller-class')).toBe(true);
    fixture.destroy();
  });
});

describe('GenuiEchartComponent preset rendering (BUG-16-12-2026-02)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  it('hands the corrected heatmap option to setOption', async () => {
    const { chart, provider } = loaderProvider();
    const fixture = mount(provider, {
      type: 'echart',
      preset: 'heatmap',
      title: 'Heatmap',
      data: PRESET_DATA,
    } as unknown as GenuiNode);

    await vi.waitFor(() => expect(chart.setOption).toHaveBeenCalled());
    const [option] = chart.setOption.mock.calls[0] as [Option, boolean];
    expect((option['xAxis'] as { type: string }).type).toBe('category');
    expect((option['yAxis'] as { type: string }).type).toBe('category');
    expect(option['visualMap']).toBeDefined();
    const series = (option['series'] as Option[])[0] as Option;
    expect(series['type']).toBe('heatmap');
    expect(series['data']).toEqual([
      [0, 0, 12],
      [1, 0, 19],
    ]);
    expect(fixture.componentInstance.failed()).toBe(false);
    fixture.destroy();
  });

  it('hands the axis-less wordCloud series to setOption', async () => {
    const { chart, provider } = loaderProvider();
    const fixture = mount(provider, {
      type: 'echart',
      preset: 'wordCloud',
      title: 'Words',
      data: PRESET_DATA,
    } as unknown as GenuiNode);

    await vi.waitFor(() => expect(chart.setOption).toHaveBeenCalled());
    const [option] = chart.setOption.mock.calls[0] as [Option, boolean];
    expect(option).not.toHaveProperty('xAxis');
    expect(option).not.toHaveProperty('yAxis');
    const series = (option['series'] as Option[])[0] as Option;
    expect(series['type']).toBe('wordCloud');
    expect(series['data']).toEqual([
      { name: 'Jan', value: 12 },
      { name: 'Feb', value: 19 },
    ]);
    fixture.destroy();
  });

  it('keeps the localized failure state reachable when the engine rejects the option', async () => {
    const chart = fakeInstance({
      setOption: vi.fn(() => {
        throw new Error('xAxis "0" not found');
      }),
    });
    const provider = { provide: GenuiAssetLoaderService, useValue: { load: async () => ({ init: () => chart }) } };
    const fixture = mount(provider, { type: 'echart', preset: 'wordCloud', data: PRESET_DATA } as unknown as GenuiNode);

    await vi.waitFor(() => expect(root(fixture).querySelector(`.${genuiEchartTheme.empty}`)).not.toBeNull());
    expect(root(fixture).querySelector(`.${genuiEchartTheme.empty}`)?.textContent).toContain(
      'Chart could not be rendered'
    );
    fixture.destroy();
  });
});
