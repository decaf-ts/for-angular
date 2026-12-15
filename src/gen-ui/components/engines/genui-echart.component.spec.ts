import type { Mock } from 'vitest';

import { GenuiEchartComponent } from './genui-echart.component';

type Option = Record<string, unknown>;
type StyleStub = { getPropertyValue(name: string): string };

interface ThemeColors {
  primary: string;
  secondary: string;
  border: string;
}

interface EchartProto {
  themeColors: (this: Harness, element: unknown) => ThemeColors;
  buildOption: (this: Harness, node: unknown) => Option;
  themeDefaults: (this: Harness, option: Option, element: unknown) => Option;
  withThemeDefaults: (this: Harness, option: Option, defaults: Option, patchOnly: boolean) => Option;
  applyTheme: (this: Harness) => void;
}

interface FakeInstance {
  setOption: Mock;
  resize: Mock;
  dispose: Mock;
}

interface Harness {
  doc: { defaultView: { getComputedStyle(element: unknown): StyleStub } };
  host: () => { nativeElement: unknown };
  lastNode: unknown;
  instance: FakeInstance | null;
  failed: { set: Mock };
  data: (node: unknown) => unknown[];
  themeColors: EchartProto['themeColors'];
  buildOption: EchartProto['buildOption'];
  themeDefaults: EchartProto['themeDefaults'];
  withThemeDefaults: EchartProto['withThemeDefaults'];
  applyTheme: EchartProto['applyTheme'];
}

const proto = GenuiEchartComponent.prototype as unknown as EchartProto;

const TOKENS: Record<string, string> = {
  '--dsl-g-font': '#101010',
  '--dsl-g-font-meta': '#202020',
  '--dsl-g-border-strong': '#303030',
};

function fakeInstance(overrides: Partial<FakeInstance> = {}): FakeInstance {
  return { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn(), ...overrides };
}

function makeHarness(instance: FakeInstance | null = fakeInstance()): Harness {
  const style: StyleStub = { getPropertyValue: (name) => TOKENS[name] ?? '' };
  return {
    doc: { defaultView: { getComputedStyle: () => style } },
    host: () => ({ nativeElement: {} }),
    lastNode: null,
    instance,
    failed: { set: vi.fn() },
    data: (node) =>
      ((node as { data?: unknown[] }).data ?? []).filter((datum) => datum !== null && typeof datum === 'object'),
    themeColors: proto.themeColors,
    buildOption: proto.buildOption,
    themeDefaults: proto.themeDefaults,
    withThemeDefaults: proto.withThemeDefaults,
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
};

function authoredOption(harness: Harness): Option {
  return harness.buildOption(AUTHORED_NODE);
}

describe('GenuiEchartComponent authored-style precedence', () => {
  it('keeps authored colors and only fills the theme keys the author left unset', () => {
    const harness = makeHarness();
    const option = authoredOption(harness);
    const merged = harness.withThemeDefaults(option, harness.themeDefaults(option, {}), false);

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
    const harness = makeHarness();
    const option = authoredOption(harness);
    const patch = harness.withThemeDefaults(option, harness.themeDefaults(option, {}), true);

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
