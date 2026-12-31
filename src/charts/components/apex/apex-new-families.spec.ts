/**
 * @module charts/components/apex/apex-new-families.spec
 * @description Contract of the scatter, funnel, heatmap and treemap Apex families.
 * @summary ApexCharts stays real (see apex-chart.component.spec.ts); the wrappers load through the charts public
 * API. The options are checked as pure functions and each component through its rendered marks and data table.
 */
import { signal } from '@angular/core';
import type { Type, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { TranslateModule } from '@ngx-translate/core';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApexFunnelChartConfigModel,
  ApexHeatmapChartConfigModel,
  ApexTreemapChartConfigModel,
  DcfApexChartComponent,
  DcfApexFunnelChartComponent,
  DcfApexHeatmapChartComponent,
  DcfApexScatterChartComponent,
  DcfApexTreemapChartComponent,
  ScatterChartConfigModel,
  buildApexConfigModel,
  buildApexFunnelOptions,
  buildApexHeatmapOptions,
  buildApexOptions,
  buildApexScatterOptions,
  buildApexTreemapOptions,
} from '@decaf-ts/for-angular/charts';
import type { ApexChartType, IApexPalette } from '@decaf-ts/for-angular/charts';
import en from '../../../lib/i18n/data/en.json';
import pt from '../../../lib/i18n/data/pt.json';

const palette: IApexPalette = {
  colors: ['#112233', '#445566'],
  text: '#101010',
  grid: '#dddddd',
  mode: 'light',
  fontFamily: 'Test',
  fontSizes: { xs: '11px', sm: '13px', base: '15px', lg: '17px', xl: '19px' },
};

const slices = [
  { name: 'Visits', value: 40 },
  { name: 'Orders', value: 10 },
];
const cells = [
  { x: 'Jan', y: 10, series: 'A' },
  { x: 'Feb', y: 20, series: 'A' },
  { x: 'Jan', y: 5, series: 'B' },
];

type Family = {
  type: ApexChartType;
  component: Type<DcfApexChartComponent>;
  rows: Record<string, unknown>[];
  config: object;
  mark: string;
  marks: number;
  cell: string;
  model: Type<unknown>;
};

const families: Family[] = [
  {
    type: 'scatter',
    component: DcfApexScatterChartComponent,
    rows: cells,
    config: { seriesField: 'series' },
    mark: '.apexcharts-scatter-series .apexcharts-marker',
    marks: 3,
    cell: 'Feb',
    model: ScatterChartConfigModel,
  },
  {
    type: 'funnel',
    component: DcfApexFunnelChartComponent,
    rows: slices,
    config: {},
    mark: '.apexcharts-bar-area',
    marks: 2,
    cell: 'Orders',
    model: ApexFunnelChartConfigModel,
  },
  {
    type: 'heatmap',
    component: DcfApexHeatmapChartComponent,
    rows: cells,
    config: { seriesField: 'series' },
    mark: '.apexcharts-heatmap-rect',
    marks: 4,
    cell: 'Feb',
    model: ApexHeatmapChartConfigModel,
  },
  {
    type: 'treemap',
    component: DcfApexTreemapChartComponent,
    rows: slices,
    config: {},
    mark: '.apexcharts-treemap-rect',
    marks: 2,
    cell: 'Orders',
    model: ApexTreemapChartConfigModel,
  },
];

describe('scatter, funnel, heatmap and treemap options', () => {
  it('scatter keeps repeated x values, picks the axis by the data and drops rows without a numeric y', () => {
    const numeric = buildApexScatterOptions(
      {},
      [
        { x: 1, y: 2 },
        { x: 1, y: 3 },
        { x: 2, y: null },
      ],
      palette,
      300
    );
    expect(numeric.series).toEqual([
      {
        name: 'y',
        data: [
          { x: 1, y: 2 },
          { x: 1, y: 3 },
        ],
      },
    ]);
    expect(numeric.xaxis?.max).toBeUndefined();

    const named = buildApexScatterOptions({ seriesField: 'series', symbolSize: 12 }, cells, palette, 300);
    expect(named.series).toEqual([
      {
        name: 'A',
        data: [
          { x: 1, y: 10 },
          { x: 2, y: 20 },
        ],
      },
      { name: 'B', data: [{ x: 1, y: 5 }] },
    ]);
    expect(named.xaxis).toMatchObject({ min: 0, max: 3, tickAmount: 3 });
    const format = named.xaxis?.labels?.formatter as (value: string) => string;
    expect(['0', '1', '2', '3'].map(format)).toEqual(['', 'Jan', 'Feb', '']);
    expect(named.markers?.size).toBe(6);
  });

  it('funnel draws one centered stage per row, in row order, labelled with name and value', () => {
    const options = buildApexFunnelOptions({}, [...slices].reverse(), palette, 300);
    expect(options.series).toEqual([{ name: 'value', data: [10, 40] }]);
    expect(options.plotOptions?.bar).toMatchObject({ horizontal: true, isFunnel: true, distributed: true });
    const format = options.dataLabels?.formatter as unknown as (value: number, o: { dataPointIndex: number }) => string;
    expect(format(40, { dataPointIndex: 1 })).toBe('Visits: 40');
  });

  it('heatmap shades one hue, keeps a gap as null and follows the legend flag', () => {
    const options = buildApexHeatmapOptions({ seriesField: 'series' }, cells, palette, 300);
    expect(options.series).toEqual([
      {
        name: 'A',
        data: [
          { x: 'Jan', y: 10 },
          { x: 'Feb', y: 20 },
        ],
      },
      {
        name: 'B',
        data: [
          { x: 'Jan', y: 5 },
          { x: 'Feb', y: null },
        ],
      },
    ]);
    expect(options.colors).toEqual(['#112233', '#112233']);
    expect(options.plotOptions?.heatmap?.colorScale?.gradientLegend?.enabled).toBe(true);
    expect(buildApexHeatmapOptions({ legend: false }, cells, palette, 300).legend?.show).toBe(false);
  });

  it('treemap sizes one named tile per row', () => {
    const options = buildApexTreemapOptions({}, slices, palette, 300);
    expect(options.series).toEqual([
      {
        name: 'value',
        data: [
          { x: 'Visits', y: 40 },
          { x: 'Orders', y: 10 },
        ],
      },
    ]);
    expect(options.colors).toEqual(['#112233', '#445566']);
  });

  it.each(families)(
    '$type takes color, font and mode from the palette and its texts from both catalogs',
    ({ type, model }) => {
      const options = buildApexOptions(type, {}, slices, { ...palette, mode: 'dark' }, 300);
      expect(options.theme?.mode).toBe('dark');
      expect(options.chart).toMatchObject({ foreColor: '#101010', fontFamily: 'Test' });
      expect(['11px', '13px']).toContain(options.dataLabels?.style?.fontSize ?? options.xaxis?.labels?.style?.fontSize);
      expect(buildApexConfigModel(type, { title: 'T' })).toBeInstanceOf(model);
      for (const catalog of [en, pt]) {
        const chart = catalog.component.chart as unknown as {
          type: Record<string, string>;
          form: { placeholder: Record<string, string> };
        };
        expect(chart.type[type]).toBeTruthy();
        expect(chart.form.placeholder[type]).toBeTruthy();
      }
    }
  );
});

describe('scatter, funnel, heatmap and treemap components', () => {
  let dark: WritableSignal<boolean>;
  let fixture: ComponentFixture<DcfApexChartComponent>;

  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ width: 800 }) as DOMRect);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        readonly observe = vi.fn();
        readonly unobserve = vi.fn();
        readonly disconnect = vi.fn();
      }
    );
    // jsdom implements no SVG geometry, which ApexCharts reads to place the labels inside the bars
    Object.defineProperty(SVGElement.prototype, 'getBBox', {
      configurable: true,
      value: () => ({ x: 0, y: 0, width: 40, height: 12 }),
    });
    // no animations: a tween that outlives the chart recurses once jsdom is gone (apex-families.spec.ts)
    vi.stubGlobal('Apex', { chart: { animations: { enabled: false } } });
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
    dark = signal(false);
    Object.defineProperty(TestBed.inject(NgxMediaService), 'isDarkModeSignal', { value: dark, configurable: true });
  });

  afterEach(() => {
    // destroy the chart while the stubbed globals it reads still exist
    fixture.destroy();
    delete (SVGElement.prototype as { getBBox?: unknown }).getBBox;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  /** Asserts that the host has no WCAG A/AA axe violation; jsdom computes no color, so contrast is off. */
  async function expectNoAxeViolations(host: HTMLElement): Promise<void> {
    const results = await axe.run(host, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.target) }))).toEqual([]);
  }

  it.each(families)(
    '$type renders its marks and data table, follows the dark palette and shows the empty and error states',
    async ({ component, rows, config, mark, marks, cell }) => {
      fixture = TestBed.createComponent(component);
      const host = fixture.nativeElement as HTMLElement;
      const errors = vi.fn();
      fixture.componentInstance.chartErrorEvent.subscribe(errors);
      fixture.componentRef.setInput('config', { ...config, title: 'Family' });
      fixture.componentRef.setInput('colors', palette.colors);
      fixture.componentRef.setInput('data', rows);
      fixture.detectChanges();
      const settle = (check: () => void): Promise<void> =>
        vi.waitFor(
          () => {
            fixture.detectChanges();
            check();
          },
          { timeout: 5000 }
        );

      await settle(() => expect(host.querySelectorAll(mark)).toHaveLength(marks));
      expect(Array.from(host.querySelectorAll('tbody td'), (td) => td.textContent)).toContain(cell);
      expect(host.querySelectorAll('tbody tr')).toHaveLength(rows.length);
      await expectNoAxeViolations(host);

      const mode = (): string =>
        (fixture.componentInstance as unknown as { chart: { w: { config: { theme: { mode: string } } } } }).chart.w
          .config.theme.mode;
      expect(mode()).toBe('light');
      dark.set(true);
      await settle(() => expect(mode()).toBe('dark'));
      await settle(() => expect(host.querySelectorAll(mark)).toHaveLength(marks));
      await expectNoAxeViolations(host);

      fixture.componentRef.setInput('data', []);
      await settle(() => expect(host.querySelector('ngx-decaf-empty-state')).not.toBeNull());
      await settle(() => expect(host.querySelectorAll(mark)).toHaveLength(0));
      expect(errors).not.toHaveBeenCalled();

      fixture.componentRef.setInput('data', undefined);
      fixture.componentRef.setInput('dataset', { execute: () => Promise.reject(new Error('offline')) });
      await settle(() =>
        expect(host.querySelector('[data-chart-status]')?.textContent).toContain('component.chart.load_error')
      );
      expect(errors).toHaveBeenCalledWith(expect.objectContaining({ message: 'offline' }));
    },
    15000
  );

  it('scatter drops the category bounds and labels when a live chart becomes numeric, and takes them back', async () => {
    fixture = TestBed.createComponent(DcfApexScatterChartComponent);
    fixture.componentRef.setInput('data', cells);
    fixture.detectChanges();
    const config = (): {
      xaxis: { min?: number; max?: number; tickAmount?: number; labels: { formatter?: (value: string) => string } };
      tooltip: { x: { formatter?: (value: number) => string } };
      series: { data: unknown[] }[];
    } =>
      (fixture.componentInstance as unknown as { chart: { w: { config: ReturnType<typeof config> } } }).chart.w.config;
    const svgs = (): number => fixture.nativeElement.querySelectorAll('svg.apexcharts-svg').length;
    const expectCategories = (): void => {
      expect(config().xaxis).toMatchObject({ min: 0, max: 3, tickAmount: 3 });
      expect(config().xaxis.labels.formatter?.('1')).toBe('Jan');
      expect(config().tooltip.x.formatter?.(2)).toBe('Feb');
      expect(svgs()).toBe(1);
    };
    await vi.waitFor(expectCategories, { timeout: 5000 });

    fixture.componentRef.setInput('data', [
      { x: 10, y: 1 },
      { x: 90, y: 2 },
    ]);
    await vi.waitFor(
      () => {
        fixture.detectChanges();
        expect(config().series[0].data).toEqual([
          { x: 10, y: 1 },
          { x: 90, y: 2 },
        ]);
        expect(config().xaxis.min).toBeUndefined();
        expect(config().xaxis.max).toBeUndefined();
        expect(config().xaxis.tickAmount).toBeUndefined();
        expect(config().xaxis.labels.formatter?.('1') ?? '1').not.toBe('Jan');
        expect(config().tooltip.x.formatter?.(1) ?? 1).not.toBe('Jan');
        expect(svgs()).toBe(1);
      },
      { timeout: 5000 }
    );

    fixture.componentRef.setInput('data', cells);
    await vi.waitFor(
      () => {
        fixture.detectChanges();
        expectCategories();
      },
      { timeout: 5000 }
    );
  }, 20000);

  it.each(families.filter(({ type }) => type === 'funnel' || type === 'treemap'))(
    '$type tints its marks so the label inside keeps the text color readable',
    async ({ component, rows, mark, marks }) => {
      fixture = TestBed.createComponent(component);
      fixture.componentRef.setInput('colors', ['rgb(17, 34, 51)', '#445566']);
      fixture.componentRef.setInput('data', rows);
      fixture.detectChanges();
      await vi.waitFor(() => expect(fixture.nativeElement.querySelectorAll(mark)).toHaveLength(marks), {
        timeout: 5000,
      });
      for (const element of fixture.nativeElement.querySelectorAll(mark) as NodeListOf<Element>) {
        expect(`${element.getAttribute('fill')} ${element.getAttribute('fill-opacity')}`).toMatch(/0?\.3\b/);
      }
    }
  );
});
