import {
  ECHART_COLOR_CHAINS,
  buildEChartThemeDefaults,
  resolveEChartColorToken,
  resolveEChartThemeColors,
  withEChartThemeDefaults,
} from './echarts-theme';
import type { EChartStyleReader, EChartThemeColors } from './echarts-theme';

const ELEMENT = {} as Element;
const TOKENS: Record<string, string> = {
  '--dsl-g-font': '#101010',
  '--dsl-g-font-meta': '#202020',
  '--dsl-g-border-strong': '#303030',
};

function reader(tokens: Record<string, string>): EChartStyleReader {
  return { getComputedStyle: () => ({ getPropertyValue: (name) => tokens[name] ?? '' }) };
}

const COLORS: EChartThemeColors = { primary: '#101010', secondary: '#202020', border: '#303030' };

const AUTHORED = {
  textStyle: { color: '#abcdef' },
  xAxis: { axisLabel: { color: '#123456' }, data: ['Jan', 'Feb'] },
  series: [{ type: 'bar', data: [3, 7] }],
};

describe('ECHART_COLOR_CHAINS', () => {
  it('keeps the host design-system tokens first and a --dcf-color-* terminal', () => {
    expect(ECHART_COLOR_CHAINS.primary[0]).toBe('--dsl-g-font');
    expect(ECHART_COLOR_CHAINS.secondary.slice(0, 2)).toEqual(['--dsl-g-font-meta', '--dsl-g-font-data']);
    expect(ECHART_COLOR_CHAINS.border[0]).toBe('--dsl-g-border-strong');
    for (const chain of Object.values(ECHART_COLOR_CHAINS)) {
      expect(chain[chain.length - 1]).toMatch(/^--dcf-color-/);
    }
  });
});

describe('resolveEChartThemeColors', () => {
  it('returns the host tokens when they resolve', () => {
    expect(resolveEChartThemeColors(ELEMENT, reader(TOKENS))).toEqual(COLORS);
  });

  it('falls through each chain to the next token when a host token is empty', () => {
    const colors = resolveEChartThemeColors(
      ELEMENT,
      reader({
        '--dsw-alias-label-primary': '#111111',
        '--dsl-g-font-data': '#222222',
        '--decaf-border-color': '#333333',
      })
    );
    expect(colors).toEqual({ primary: '#111111', secondary: '#222222', border: '#333333' });
  });

  it('returns the palette token expression when nothing resolves or there is no view', () => {
    const fallback = {
      primary: 'var(--dcf-color-gray-9)',
      secondary: 'var(--dcf-color-gray-6)',
      border: 'var(--dcf-color-gray-3)',
    };
    expect(resolveEChartThemeColors(ELEMENT, reader({}))).toEqual(fallback);
    expect(resolveEChartThemeColors(ELEMENT, null)).toEqual(fallback);
    expect(resolveEChartThemeColors(null, reader(TOKENS))).toEqual(fallback);
  });

  it('ignores oversized token values', () => {
    expect(resolveEChartThemeColors(ELEMENT, reader({ '--dsl-g-font': 'x'.repeat(257) }))).toEqual({
      primary: 'var(--dcf-color-gray-9)',
      secondary: 'var(--dcf-color-gray-6)',
      border: 'var(--dcf-color-gray-3)',
    });
  });
});

describe('resolveEChartColorToken', () => {
  const style = (tokens: Record<string, string>) => ({ getPropertyValue: (name: string) => tokens[name] ?? '' });
  const chain = ['--dcf-color-primary-shade', '--dcf-color-primary'] as const;

  it('resolves the first non-empty chain member and converts oklch values to hex', () => {
    expect(resolveEChartColorToken(style({ '--dcf-color-primary': '#4c25b8' }), chain)).toBe('#4c25b8');
    expect(resolveEChartColorToken(style({ '--dcf-color-primary-shade': 'oklch(0.5 0.2 250)' }), chain)).toMatch(
      /^#[0-9a-f]{6}$/
    );
  });

  it('dereferences var() references up to depth 8', () => {
    expect(
      resolveEChartColorToken(
        style({ '--dcf-color-primary-shade': 'var(--alias-token)', '--alias-token': 'var(--final-token)', '--final-token': '#123456' }),
        chain
      )
    ).toBe('#123456');
    const deep: Record<string, string> = { '--final-token': '#123456' };
    for (let depth = 0; depth < 8; depth += 1) {
      deep[`--level-${depth}`] = depth === 7 ? '#123456' : `var(--level-${depth + 1})`;
    }
    expect(resolveEChartColorToken(style(deep), ['--level-0', '--dcf-color-primary'])).toBe('#123456');
  });

  it('returns the terminal var() expression when nothing resolves or there is no reader', () => {
    const terminal = 'var(--dcf-color-primary)';
    expect(resolveEChartColorToken(style({}), chain)).toBe(terminal);
    expect(resolveEChartColorToken(null, chain)).toBe(terminal);
    expect(resolveEChartColorToken(undefined, chain)).toBe(terminal);
    expect(resolveEChartColorToken(style({ '--dcf-color-primary-shade': 'var(--missing)' }), chain)).toBe(terminal);
  });
});

describe('buildEChartThemeDefaults', () => {
  it('fills only the keys the option carries', () => {
    expect(buildEChartThemeDefaults({ xAxis: {}, series: [] }, COLORS)).toEqual({
      textStyle: { color: COLORS.primary },
      xAxis: {
        axisLabel: { color: COLORS.secondary },
        axisLine: { lineStyle: { color: COLORS.border } },
        splitLine: { lineStyle: { color: COLORS.border } },
      },
    });
    expect(buildEChartThemeDefaults({ series: [] }, COLORS)).toEqual({ textStyle: { color: COLORS.primary } });
    expect(buildEChartThemeDefaults({ legend: {}, yAxis: {} }, COLORS)).toHaveProperty('legend');
  });
});

describe('withEChartThemeDefaults', () => {
  it('keeps authored colors and only fills the theme keys the author left unset', () => {
    const merged = withEChartThemeDefaults(AUTHORED, buildEChartThemeDefaults(AUTHORED, COLORS), false);

    expect((merged['textStyle'] as { color?: string }).color).toBe('#abcdef');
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

  it('returns only missing appearance keys and never data in patch mode', () => {
    const patch = withEChartThemeDefaults(AUTHORED, buildEChartThemeDefaults(AUTHORED, COLORS), true);

    expect(patch).not.toHaveProperty('series');
    expect(JSON.stringify(patch)).not.toContain('Jan');
    const xAxis = patch['xAxis'] as { axisLabel?: { color?: string }; axisLine?: unknown; splitLine?: unknown };
    expect(xAxis.axisLabel?.color).toBeUndefined();
    expect(xAxis.axisLine).toBeDefined();
    expect(xAxis.splitLine).toBeDefined();
    expect((patch['textStyle'] as { color?: string }).color).toBeUndefined();
  });
});
