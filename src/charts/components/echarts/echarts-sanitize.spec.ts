import { sanitizeEChartOption } from './echarts-sanitize';

describe('sanitizeEChartOption', () => {
  it('drops handler/graphic/html/renderer keys at every depth', () => {
    const cleaned = sanitizeEChartOption({
      onclick: 'alert(1)',
      graphic: { elements: [] },
      html: '<script>alert(1)</script>',
      renderer: 'svg',
      series: [{ type: 'bar', label: { formatter: 'alert(1)' }, ONCLICK: 'alert(2)' }],
    });

    expect(cleaned).not.toHaveProperty('onclick');
    expect(cleaned).not.toHaveProperty('graphic');
    expect(cleaned).not.toHaveProperty('html');
    expect(cleaned).not.toHaveProperty('renderer');
    const series = cleaned['series'] as Array<Record<string, unknown>>;
    expect(series[0]).not.toHaveProperty('ONCLICK');
    expect(series[0]?.['label']).toEqual({ formatter: 'alert(1)' });
  });

  it('strips url() and dangerous schemes from string values', () => {
    const cleaned = sanitizeEChartOption({
      title: 'javascript:alert(1)',
      background: 'url(https://evil.example/x.png)',
      note: 'safe text',
    });

    expect(cleaned['title']).not.toContain('javascript');
    expect(cleaned['background']).not.toContain('url(');
    expect(cleaned['note']).toBe('safe text');
  });

  it('forces the tooltip to richText rendering', () => {
    const cleaned = sanitizeEChartOption({ tooltip: { trigger: 'item', renderMode: 'html' } });
    expect(cleaned['tooltip']).toEqual({ trigger: 'item', renderMode: 'richText' });
  });

  it('caps depth and array length', () => {
    let deep: Record<string, unknown> = { leaf: 'ok' };
    for (let index = 0; index < 15; index += 1) deep = { nested: deep };

    const cleaned = sanitizeEChartOption(deep, 3, 4);
    let cursor: unknown = cleaned;
    let levels = 0;
    while (cursor !== null && typeof cursor === 'object') {
      levels += 1;
      cursor = (cursor as Record<string, unknown>)['nested'] ?? null;
    }
    expect(levels).toBeLessThanOrEqual(4);

    const array = sanitizeEChartOption({ data: Array.from({ length: 10 }, (_, index) => index) }, 10, 4);
    expect((array['data'] as unknown[]).length).toBe(4);
  });

  it('returns an object for non-object input', () => {
    expect(sanitizeEChartOption(null)).toEqual({ tooltip: { renderMode: 'richText' } });
    expect(sanitizeEChartOption('nope')).toEqual({ tooltip: { renderMode: 'richText' } });
  });
});
