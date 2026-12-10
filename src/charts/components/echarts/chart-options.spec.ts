import { LineChartConfigModel } from './chart-config.models';
import { buildChartOption, groupChartRows, normalizeChartConfig } from './chart-options';
import { describe, expect, it } from 'vitest';

interface OptionSeries {
  type: string;
  name?: string;
  data: unknown[];
  stack?: string;
  radius?: string;
}

interface OptionAxis {
  type?: string;
  name?: string;
  nameLocation?: string;
  nameGap?: number;
  data?: unknown[];
}

interface Option {
  title?: { text: string; left: string; top: number };
  legend?: { show?: boolean; selectedMode?: boolean; top: number };
  grid?: { top: number; bottom: number; containLabel: boolean };
  xAxis?: OptionAxis;
  yAxis?: OptionAxis;
  series?: OptionSeries[];
}

function optionOf(type: Parameters<typeof buildChartOption>[0], config: unknown, rows: unknown[]): Option {
  return buildChartOption(type, config as never, rows as never) as unknown as Option;
}

describe('chart-options', () => {
  describe('normalizeChartConfig', () => {
    it('merges family defaults', () => {
      expect(normalizeChartConfig('line')).toMatchObject({
        xField: 'x',
        yField: 'y',
        legend: true,
      });
    });

    it('accepts a decorated configuration model instance', () => {
      const config = new LineChartConfigModel({ xField: 'month', yField: 'sales' });
      expect(normalizeChartConfig('line', config)).toMatchObject({
        xField: 'month',
        yField: 'sales',
      });
    });
  });

  describe('groupChartRows', () => {
    const rows = [
      { x: 'a', y: 1, series: 'one' },
      { x: 'b', y: 2, series: 'two' },
      { x: 'c', y: 3, series: 'one' },
    ];

    it('returns one unnamed group when no series field is set', () => {
      expect(groupChartRows(rows)).toEqual([{ rows }]);
    });

    it('groups rows by series field preserving first-seen order', () => {
      expect(groupChartRows(rows, 'series')).toEqual([
        { name: 'one', rows: [rows[0], rows[2]] },
        { name: 'two', rows: [rows[1]] },
      ]);
    });
  });

  describe('buildChartOption', () => {
    const rows = [
      { x: 'jan', y: 10, series: 'north' },
      { x: 'feb', y: 20, series: 'north' },
      { x: 'jan', y: 5, series: 'south' },
      { x: 'feb', y: 8, series: 'south' },
    ];

    it('builds a line chart with category data and grouped series', () => {
      const option = optionOf('line', { title: 'Sales', xField: 'x', yField: 'y', seriesField: 'series' }, rows);
      const series = option.series as OptionSeries[];

      // with a title, the title is pinned to the top, the legend sits below it and the grid starts below both
      expect(option.title).toEqual({ text: 'Sales', left: 'center', top: 4 });
      expect(option.legend).toMatchObject({ show: true, selectedMode: true, top: 28 });
      expect(option.grid).toMatchObject({ top: 76, containLabel: true });
      expect(option.xAxis?.data).toEqual(['jan', 'feb']);
      expect(option.xAxis).toMatchObject({ type: 'category', name: 'x', nameLocation: 'middle', nameGap: 30 });
      expect(series).toHaveLength(2);
      expect(series[0]).toMatchObject({ type: 'line', name: 'north', data: [10, 20] });
      expect(series[1]).toMatchObject({ type: 'line', name: 'south', data: [5, 8] });
    });

    it('builds a bar chart and supports stacking and horizontal axes', () => {
      const option = optionOf('bar', { xField: 'x', yField: 'y', stack: true, horizontal: true }, rows);
      const series = option.series as OptionSeries[];

      expect(option.xAxis?.type).toBe('value');
      expect(option.yAxis?.data).toEqual(['jan', 'feb']);
      expect(series[0]).toMatchObject({ type: 'bar', stack: 'total' });
    });

    it('builds a pie chart using the name/value fields', () => {
      const option = optionOf('pie', { nameField: 'x', valueField: 'y', radius: '50%' }, [
        { x: 'a', y: 1 },
        { x: 'b', y: 2 },
      ]);
      const series = option.series as OptionSeries[];

      expect(series[0].type).toBe('pie');
      expect(series[0].radius).toBe('50%');
      expect(series[0].data).toEqual([
        { name: 'a', value: 1 },
        { name: 'b', value: 2 },
      ]);
    });

    it('builds a scatter chart with paired coordinates', () => {
      const option = optionOf('scatter', { xField: 'x', yField: 'y' }, [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
      ]);
      const series = option.series as OptionSeries[];

      expect(series[0]).toMatchObject({
        type: 'scatter',
        data: [
          [1, 2],
          [3, 4],
        ],
      });
    });

    it('creates one series by default', () => {
      const option = optionOf('line', {}, [{ x: 'a', y: 1 }]);
      expect(option.series).toHaveLength(1);
    });

    it('keeps the title-less geometry unchanged and still reserves room for the axis name (BUG-23-11-2026-08)', () => {
      const option = optionOf('line', { xField: 'month', yField: 'sales' }, rows);

      expect(option.title).toBeUndefined();
      expect(option.legend).toMatchObject({ show: true, top: 24 });
      expect(option.grid).toMatchObject({ top: 24, bottom: 48, containLabel: true });
      expect(option.xAxis).toMatchObject({ name: 'month', nameLocation: 'middle', nameGap: 30 });
      expect(option.yAxis).toMatchObject({ type: 'value' });
      expect(option.yAxis).not.toHaveProperty('name');
    });

    it('stacks title, legend and grid the same way in every family that draws them (BUG-23-11-2026-08)', () => {
      const withTitle = { title: 'Revenue', xField: 'x', yField: 'y' };

      for (const family of ['bar', 'scatter'] as const) {
        const option = optionOf(family, withTitle, rows);
        expect(option.title, family).toEqual({ text: 'Revenue', left: 'center', top: 4 });
        expect(option.legend, family).toMatchObject({ top: 28 });
        expect(option.grid, family).toMatchObject({ top: 76, bottom: 48, containLabel: true });
      }

      const pie = optionOf('pie', { ...withTitle, nameField: 'x', valueField: 'y' }, rows);
      expect(pie.title).toEqual({ text: 'Revenue', left: 'center', top: 4 });
      expect(pie.legend).toMatchObject({ top: 28 });
      expect(pie.grid).toBeUndefined();
    });

    it('honours a hidden legend without moving the title or the grid', () => {
      const option = optionOf('line', { title: 'Sales', legend: false }, rows);

      expect(option.legend).toMatchObject({ show: false, top: 28 });
      expect(option.grid).toMatchObject({ top: 76 });
    });

    it('centers the name of a horizontal value axis and keeps the vertical axis name at its top', () => {
      const option = optionOf('scatter', { xField: 'width', yField: 'height' }, [{ x: 1, y: 2 }]);

      expect(option.xAxis).toMatchObject({ type: 'value', name: 'width', nameLocation: 'middle', nameGap: 30 });
      expect(option.yAxis).toMatchObject({ type: 'value', name: 'height' });
      expect(option.yAxis).not.toHaveProperty('nameLocation');
    });

    it('keeps the category name on the vertical axis of a horizontal bar chart, where nothing runs past the right edge', () => {
      const option = optionOf('bar', { xField: 'x', horizontal: true }, rows);

      expect(option.yAxis).toMatchObject({ type: 'category', name: 'x', data: ['jan', 'feb'] });
      expect(option.yAxis).not.toHaveProperty('nameLocation');
      expect(option.xAxis).toMatchObject({ type: 'value' });
      expect(option.xAxis).not.toHaveProperty('name');
    });
  });
});
