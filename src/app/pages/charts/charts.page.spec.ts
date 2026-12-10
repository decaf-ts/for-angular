/**
 * @module app/pages/charts/charts.page.spec
 * @summary `/charts` demo page contract.
 * @description Proves, through the rendered DOM and the hosted chart engines, that editing the dataset rows reaches
 * the charts, that switching the chart family rebuilds the family-specific configuration (axis fields, stacking,
 * pie fields, scatter symbols), that add/remove row and the line/legend/tooltip switches keep the configuration in
 * sync, that a cleared selector falls back to its default, and that the ApexCharts bar chart renders the same rows
 * and follows the shared switches.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import * as echarts from 'echarts';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../assets/i18n/en.json';
import { I18nParser } from '../../../lib/i18n/Loader';
import { ChartsPage } from './charts.page';
import { type CurvePoint, curveToLatex } from '../../../charts/components/echarts/curve-editor/curve-interpolation';

/** ECharts instance double handed to the hosted chart components. */
interface IEchartsMock {
  readonly element: unknown;
  readonly setOption: ReturnType<typeof vi.fn>;
}

/** Option shape rendered by the ECharts chart families. */
interface IChartOption {
  title?: { text?: string };
  tooltip?: unknown;
  legend?: { show?: boolean };
  xAxis?: { type?: string; data?: unknown[] };
  yAxis?: { type?: string };
  series: {
    type: string;
    name?: string;
    data: unknown[];
    stack?: string;
    smooth?: boolean;
    areaStyle?: object;
    symbolSize?: number;
    radius?: string;
  }[];
}

/** Option shape rendered by the curve editor. */
interface ICurveOption {
  graphic: unknown[];
  series: { data: number[][] }[];
}

/** Chart options held by the real ApexCharts instance behind the hosted chart. */
interface IApexOptions {
  chart: { type: string; height: number; stacked: boolean; animations?: { enabled?: boolean } };
  series: { name: string; data: unknown[] }[];
  xaxis: { categories: string[] };
  legend: { show: boolean };
  tooltip: { enabled: boolean };
}

// ECharts is mocked in `src/test-setup.ts` and spied per test because its canvas renderer cannot run under jsdom.
// ApexCharts stays real: the unit-test builder pre-bundles it as an implicit browser dependency, so `vi.mock('apexcharts')`
// cannot intercept the lazy `import('apexcharts')` of the Apex chart component.
const echartsMocks: IEchartsMock[] = [];

/** Loads the real English app catalog, so every page string is asserted as the user reads it. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

const navControllerMock = {
  navigateRoot: vi.fn(),
  navigateForward: vi.fn(),
  navigateBack: vi.fn(),
};

/** Upper bound for the asynchronous work of the hosted chart engines. */
const engineWait = { timeout: 3000 };

const CHART = '[data-testid="charts-chart"]';
const APEX_CHART = '[data-testid="charts-apex-chart"]';
const CHART_CANVAS = `${CHART} .dcf-chart__canvas`;
const CURVE_CANVAS = '.dcf-curve-editor__chart';
const CATEGORIES = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];
const INITIAL_TABLE = [
  ['Week 1', '18', 'Revenue'],
  ['Week 2', '26', 'Revenue'],
  ['Week 3', '21', 'Revenue'],
  ['Week 4', '34', 'Revenue'],
  ['Week 5', '30', 'Revenue'],
];

// The page renders four chart engines, so a test body is CPU-bound and passes the 5 s default under the
// instrumented full `npm run coverage` run (BUG-08-12-2026-06). The waits inside stay bounded by `engineWait`.
describe('ChartsPage — dataset and family configuration', { timeout: 15_000 }, () => {
  let fixture: ComponentFixture<ChartsPage>;

  /** Root element of the rendered page. */
  function root(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  /** First element of the page matching the selector. */
  function query<T extends Element>(selector: string): T | null {
    return root().querySelector<T>(selector);
  }

  /** Every element of the page matching the selector. */
  function queryAll<T extends Element>(selector: string): T[] {
    return Array.from(root().querySelectorAll<T>(selector));
  }

  /** Renders change detection until the hosted components settle. */
  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
  }

  /** ECharts double created for the element matching the selector. */
  function echartsFor(selector: string): IEchartsMock {
    const element: unknown = query(selector);
    const chart = echartsMocks.find((candidate) => candidate.element === element);
    if (!chart) throw new Error(`No ECharts instance was created for ${selector}`);
    return chart;
  }

  /** Last option rendered by the ECharts instance matching the selector. */
  function lastOption<T extends IChartOption | ICurveOption>(selector: string): T {
    const calls = echartsFor(selector).setOption.mock.calls;
    if (!calls.length) throw new Error(`No option was rendered for ${selector}`);
    return calls[calls.length - 1][0] as T;
  }

  /** Chart options held by the real ApexCharts instance of the hosted chart matching the selector. */
  function apexOptions(selector: string): IApexOptions {
    const host = fixture.debugElement.query(By.css(selector));
    const chart = (host.componentInstance as { chart?: { w: { config: Record<string, unknown> } } }).chart;
    if (!chart) throw new Error(`No ApexCharts instance was created for ${selector}`);
    return chart.w.config as unknown as IApexOptions;
  }

  /** Cell values of the accessible data table a chart renders for screen readers. */
  function chartTable(selector: string): string[][] {
    return queryAll(`${selector} table tbody tr`).map((row) =>
      Array.from(row.querySelectorAll('td')).map((cell) => (cell.textContent ?? '').trim())
    );
  }

  /** Mapped field names a chart uses as data table headers. */
  function chartHeaders(selector: string): string[] {
    return queryAll(`${selector} table th`).map((header) => header.textContent?.trim() ?? '');
  }

  /** Types into one dataset cell the way a user does and lets the charts reload. */
  async function editCell(key: string, rowIndex: number, value: string): Promise<void> {
    const input = query<HTMLInputElement>(`#charts-${key}-${rowIndex}`);
    if (!input) throw new Error(`Missing dataset input #charts-${key}-${rowIndex}`);
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
  }

  /** Toggles one page checkbox through its native input. */
  async function setCheckbox(testId: string, checked: boolean): Promise<void> {
    const input = query<HTMLInputElement>(`[data-testid="${testId}"] input[type="checkbox"]`);
    if (!input) throw new Error(`Missing checkbox ${testId}`);
    input.checked = checked;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
  }

  /** Opens the given select and clicks the option whose translated text matches. */
  async function pickOption(testId: string, optionText: string): Promise<void> {
    const host = query<HTMLElement>(`[data-testid="${testId}"]`);
    const trigger = host?.querySelector<HTMLElement>('[role="combobox"]');
    if (!host || !trigger) throw new Error(`Missing select trigger ${testId}`);
    trigger.click();
    fixture.detectChanges();
    const option = Array.from(host.querySelectorAll<HTMLElement>('[role="option"]')).find(
      (row) => row.textContent?.trim() === optionText
    );
    if (!option) throw new Error(`Missing option "${optionText}" in ${testId}`);
    option.click();
    await settle();
  }

  /** Switches the ECharts chart family through the family selector and waits for the new chart to load its rows. */
  async function pickFamily(type: 'line' | 'bar' | 'pie' | 'scatter'): Promise<void> {
    await pickOption('charts-family', appTranslations.chartsPage[`type_${type}`]);
    await vi.waitFor(() => expect(chartTable(CHART).length).toBeGreaterThan(0), engineWait);
  }

  /** Clicks the kit clear button of the given selector. */
  function clearSelect(testId: string): void {
    const button = query<HTMLButtonElement>(`[data-testid="${testId}"] button[aria-label]`);
    if (!button) throw new Error(`Missing clear button of ${testId}`);
    button.click();
  }

  /** Text the trigger of the given selector shows. */
  function selectorText(testId: string): string {
    return query(`[data-testid="${testId}"] [role="combobox"]`)?.textContent?.trim() ?? '';
  }

  /** Ordinate the curve editor renders at x = 0.375, midway between its second and third control points. */
  function curveMidpoint(): number {
    return lastOption<ICurveOption>(CURVE_CANVAS).series[0].data[45][1];
  }

  beforeAll(() => {
    // jsdom ships no canvas: answer "unsupported" instead of logging an error per palette lookup of ApexCharts.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  beforeEach(async () => {
    vi.clearAllMocks();
    echartsMocks.length = 0;
    vi.mocked(echarts.init).mockImplementation(((element: unknown) => {
      const chart = {
        element,
        setOption: vi.fn(),
        resize: vi.fn(),
        dispose: vi.fn(),
        on: vi.fn(),
        off: vi.fn(),
        convertToPixel: vi.fn((_finder: unknown, point: number[]) => point),
        convertFromPixel: vi.fn((_finder: unknown, pixel: number[]) => pixel),
      };
      echartsMocks.push(chart);
      return chart;
    }) as never);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      }
    );
    // No chart animations: ApexCharts defers each element tween (setTimeout/rAF) past chart.destroy(),
    // and once jsdom tears window down its SSR requestAnimationFrame fallback calls tick(0) at once,
    // so the tween never reaches its end and recurses until "Maximum call stack size exceeded".
    vi.stubGlobal('Apex', { chart: { animations: { enabled: false } } });
    TestBed.configureTestingModule({
      imports: [ChartsPage, TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } })],
      providers: [
        provideRouter([]),
        { provide: NavController, useValue: navControllerMock },
        // The app catalogs interpolate single-brace parameters; the ngx-translate default parser expects double braces.
        { provide: TranslateParser, useClass: I18nParser },
      ],
    });
    await TestBed.compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
    fixture = TestBed.createComponent(ChartsPage);
    await TestBed.inject(NgxMediaService).setColorScheme('light');
    await settle();
    await vi.waitFor(() => expect(apexOptions(APEX_CHART).chart.type).toBe('bar'), engineWait);
    // the global default reached the chart, so no tween outlives the spec
    expect(apexOptions(APEX_CHART).chart.animations?.enabled).toBe(false);
  });

  afterEach(() => {
    // destroy the charts while the stubbed globals they read (Apex, ResizeObserver) still exist
    fixture.destroy();
    vi.mocked(echarts.init).mockReset();
    vi.unstubAllGlobals();
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  it('starts as a smooth line chart over the seeded rows', () => {
    expect(query('[data-testid="charts-family"] [role="combobox"]')?.textContent).toContain(
      appTranslations.chartsPage.type_line
    );
    expect(query('ngx-decaf-line-chart[data-testid="charts-chart"]')).toBeTruthy();
    expect(chartHeaders(CHART)).toEqual(['category', 'value', 'series']);
    expect(chartTable(CHART)).toEqual(INITIAL_TABLE);
    const option = lastOption<IChartOption>(CHART_CANVAS);
    expect(option.xAxis?.data).toEqual(CATEGORIES);
    expect(option.series[0]).toMatchObject({ type: 'line', smooth: true, data: [18, 26, 21, 34, 30] });
    expect(option.series[0].areaStyle).toBeUndefined();
    expect(option.legend?.show).toBe(true);
    expect(option.tooltip).toBeDefined();
    // The canvas carries no title: the kit would draw it over the legend, and the section heading labels the chart.
    expect(option.title).toBeUndefined();
  });

  it('updates the chart dataset when a row value, category, weight, or series changes', async () => {
    await editCell('value', 0, '99');
    await editCell('category', 1, 'Week 2 (edited)');
    await editCell('weight', 2, '11');
    await editCell('series', 3, 'Forecast');

    expect(chartTable(CHART)).toEqual([
      ['Week 1', '99', 'Revenue'],
      ['Week 2 (edited)', '26', 'Revenue'],
      ['Week 3', '21', 'Revenue'],
      ['Week 4', '34', 'Forecast'],
      ['Week 5', '30', 'Revenue'],
    ]);
    // The series edit splits the line into one line per series over the shared categories.
    expect(lastOption<IChartOption>(CHART_CANVAS).series).toMatchObject([
      { type: 'line', name: 'Revenue', data: [99, 26, 21, null, 30] },
      { type: 'line', name: 'Forecast', data: [null, null, null, 34, null] },
    ]);

    // The scatter family maps value to x and weight to y: it proves the weight edit reached the rows.
    await pickFamily('scatter');
    expect(lastOption<IChartOption>(CHART_CANVAS).series).toMatchObject([
      {
        type: 'scatter',
        name: 'Revenue',
        data: [
          [99, 4],
          [26, 6],
          [21, 11],
          [30, 7],
        ],
      },
      { type: 'scatter', name: 'Forecast', data: [[34, 8]] },
    ]);
  });

  it('coerces a non-numeric value edit to zero instead of NaN', async () => {
    await editCell('value', 0, '');

    expect(query<HTMLInputElement>('#charts-value-0')?.value).toBe('0');
    expect(chartTable(CHART)[0]).toEqual(['Week 1', '0', 'Revenue']);
    expect(lastOption<IChartOption>(CHART_CANVAS).series[0].data[0]).toBe(0);
  });

  it('adds and removes rows in place', async () => {
    query<HTMLButtonElement>('[data-testid="charts-add-row"] button')?.click();
    await settle();

    expect(chartTable(CHART)).toHaveLength(6);
    expect(query<HTMLInputElement>('#charts-category-5')?.value).toBe('Week 6');
    expect(query<HTMLInputElement>('#charts-value-5')?.value).toBe('0');

    const removeLabel = appTranslations.chartsPage.remove_row.replace('{index}', '2');
    query<HTMLButtonElement>(`button[aria-label="${removeLabel}"]`)?.click();
    await vi.waitFor(() => expect(chartTable(CHART)).toHaveLength(5), engineWait);

    expect(chartTable(CHART).map((row) => row[0])).toEqual(['Week 1', 'Week 3', 'Week 4', 'Week 5', 'Week 6']);
    expect(lastOption<IChartOption>(CHART_CANVAS).series[0].data).toEqual([18, 21, 34, 30, 0]);
  });

  it('rebuilds the configuration when switching to the bar family', async () => {
    await pickFamily('bar');

    expect(query('ngx-decaf-bar-chart[data-testid="charts-chart"]')).toBeTruthy();
    expect(chartHeaders(CHART)).toEqual(['category', 'value', 'series']);
    const option = lastOption<IChartOption>(CHART_CANVAS);
    expect(option.xAxis?.data).toEqual(CATEGORIES);
    expect(option.yAxis?.type).toBe('value');
    expect(option.series[0]).toMatchObject({ type: 'bar' });
    expect(option.series[0].stack).toBeUndefined();
    expect(query('[data-testid="charts-stack"]')).toBeTruthy();

    await setCheckbox('charts-stack', true);
    expect(lastOption<IChartOption>(CHART_CANVAS).series[0].stack).toBe('total');
  });

  it('rebuilds the configuration when switching to the pie family', async () => {
    await pickFamily('pie');

    expect(query('ngx-decaf-pie-chart[data-testid="charts-chart"]')).toBeTruthy();
    expect(chartHeaders(CHART)).toEqual(['category', 'value']);
    const series = lastOption<IChartOption>(CHART_CANVAS).series[0];
    expect(series.type).toBe('pie');
    expect(series.radius).toBe('62%');
    expect(lastOption<IChartOption>(CHART_CANVAS).title).toBeUndefined();
    expect(series.data).toEqual([
      { name: 'Week 1', value: 18 },
      { name: 'Week 2', value: 26 },
      { name: 'Week 3', value: 21 },
      { name: 'Week 4', value: 34 },
      { name: 'Week 5', value: 30 },
    ]);
  });

  it('rebuilds the configuration when switching to the scatter family', async () => {
    await pickFamily('scatter');

    expect(query('ngx-decaf-scatter-chart[data-testid="charts-chart"]')).toBeTruthy();
    expect(chartHeaders(CHART)).toEqual(['value', 'weight', 'series']);
    const option = lastOption<IChartOption>(CHART_CANVAS);
    expect(option.xAxis?.type).toBe('value');
    expect(option.yAxis?.type).toBe('value');
    expect(option.series[0]).toMatchObject({
      type: 'scatter',
      symbolSize: 14,
      data: [
        [18, 4],
        [26, 6],
        [21, 5],
        [34, 8],
        [30, 7],
      ],
    });
  });

  it('keeps the common legend, tooltip, smooth, and area toggles in sync', async () => {
    await setCheckbox('charts-legend', false);
    await setCheckbox('charts-tooltip', false);
    await setCheckbox('charts-smooth', false);
    await setCheckbox('charts-area', true);

    const option = lastOption<IChartOption>(CHART_CANVAS);
    expect(option.legend?.show).toBe(false);
    expect(option.tooltip).toBeUndefined();
    expect(option.series[0].smooth).toBe(false);
    expect(option.series[0].areaStyle).toEqual({});
    for (const [testId, checked] of [
      ['charts-legend', false],
      ['charts-tooltip', false],
      ['charts-smooth', false],
      ['charts-area', true],
    ] as const) {
      expect(query<HTMLInputElement>(`[data-testid="${testId}"] input[type="checkbox"]`)?.checked, testId).toBe(
        checked
      );
    }
  });

  it('updates the curve editor interpolation and formula signals', async () => {
    const formulaValue = (): string => query<HTMLInputElement>('[data-testid="charts-formula"] input')?.value ?? '';
    const pointsCount = appTranslations.chartsPage.points_count.replace('{count}', '5');
    expect(query('[data-testid="charts-points-count"]')?.textContent?.trim()).toBe(pointsCount);
    expect(lastOption<ICurveOption>(CURVE_CANVAS).graphic).toHaveLength(5);
    expect(curveMidpoint()).toBeCloseTo(0.362946, 5);
    // The curve editor regenerates the LaTeX formula from the seeded points on its first render.
    const formulaBefore = formulaValue();
    expect(formulaBefore).toContain('\\begin{cases}');
    expect(formulaBefore).toContain('^{3}');

    await pickOption('charts-interpolation', appTranslations.chartsPage.interpolation_linear);

    expect(query('[data-testid="charts-interpolation"] [role="combobox"]')?.textContent).toContain(
      appTranslations.chartsPage.interpolation_linear
    );
    expect(curveMidpoint()).toBeCloseTo(0.375, 9);
    expect(lastOption<ICurveOption>(CURVE_CANVAS).graphic).toHaveLength(5);
    expect(query('[data-testid="charts-points-count"]')?.textContent?.trim()).toBe(pointsCount);
    // Switching the interpolation regenerates the formula the editor derived from the seeded points
    // with linear pieces (BUG-23-11-2026-11); the points themselves stay.
    const points = (fixture.componentInstance as unknown as { points: () => CurvePoint[] }).points();
    expect(formulaValue()).toBe(curveToLatex(points, 'linear'));
    expect(formulaValue()).not.toBe(formulaBefore);
  });

  it('restores the default family and interpolation when a selector is cleared', async () => {
    // Clearing while the default is already selected leaves the selector and the chart as they were.
    clearSelect('charts-family');
    await settle();
    expect(selectorText('charts-family')).toContain(appTranslations.chartsPage.type_line);
    expect(query('ngx-decaf-line-chart[data-testid="charts-chart"]')).toBeTruthy();

    await pickFamily('pie');
    expect(selectorText('charts-family')).toContain(appTranslations.chartsPage.type_pie);

    clearSelect('charts-family');
    await vi.waitFor(
      () => expect(selectorText('charts-family')).toContain(appTranslations.chartsPage.type_line),
      engineWait
    );
    await vi.waitFor(() => expect(query('ngx-decaf-line-chart[data-testid="charts-chart"]')).toBeTruthy(), engineWait);
    await vi.waitFor(() => expect(lastOption<IChartOption>(CHART_CANVAS).series[0].type).toBe('line'), engineWait);

    await pickOption('charts-interpolation', appTranslations.chartsPage.interpolation_linear);
    expect(curveMidpoint()).toBeCloseTo(0.375, 9);

    clearSelect('charts-interpolation');
    await settle();
    expect(selectorText('charts-interpolation')).toContain(appTranslations.chartsPage.interpolation_monotonic);
    expect(curveMidpoint()).toBeCloseTo(0.362946, 5);
  });

  it('marks no selector as required and keeps the kit clear button out of the dataset cells', () => {
    for (const testId of ['charts-family', 'charts-interpolation']) {
      const host = query(`[data-testid="${testId}"]`);
      expect(host?.querySelector('[role="combobox"]')?.hasAttribute('aria-required'), testId).toBe(false);
      expect(host?.querySelector('.text-error-600'), `${testId} required mark`).toBeNull();
      expect(host?.querySelector('button[aria-label]'), `${testId} clear button`).toBeTruthy();
    }
    expect(queryAll('table ngx-decaf-input button')).toHaveLength(0);
  });

  it('renders the same rows in the Apex bar chart and follows stack, legend and tooltip', async () => {
    expect(query('ngx-decaf-apex-bar-chart[data-testid="charts-apex-chart"]')).toBeTruthy();
    expect(queryAll(`${APEX_CHART} .apexcharts-svg`)).toHaveLength(1);
    expect(queryAll(`${APEX_CHART} .apexcharts-bar-area`)).toHaveLength(5);
    expect(chartHeaders(APEX_CHART)).toEqual(['category', 'value', 'series']);
    expect(chartTable(APEX_CHART)).toEqual(INITIAL_TABLE);
    expect(apexOptions(APEX_CHART)).toMatchObject({
      chart: { type: 'bar', height: 360, stacked: false },
      series: [{ name: 'Revenue', data: [18, 26, 21, 34, 30] }],
      xaxis: { categories: CATEGORIES },
      legend: { show: true },
      tooltip: { enabled: true },
    });
    expect(query(`${APEX_CHART} .apexcharts-tooltip`)).toBeTruthy();

    await editCell('value', 0, '99');
    await vi.waitFor(
      () => expect(apexOptions(APEX_CHART).series).toMatchObject([{ name: 'Revenue', data: [99, 26, 21, 34, 30] }]),
      engineWait
    );

    await setCheckbox('charts-legend', false);
    await setCheckbox('charts-tooltip', false);
    await vi.waitFor(() => {
      expect(apexOptions(APEX_CHART).legend.show).toBe(false);
      expect(apexOptions(APEX_CHART).tooltip.enabled).toBe(false);
      expect(query(`${APEX_CHART} .apexcharts-tooltip`)).toBeNull();
    }, engineWait);

    await pickFamily('bar');
    await setCheckbox('charts-stack', true);
    await vi.waitFor(() => expect(apexOptions(APEX_CHART).chart.stacked).toBe(true), engineWait);
  }, 15_000);

  it('keeps every upstream data-testid and renders both charts read-only at the upstream height', async () => {
    const testId = (id: string): Element | null => query(`[data-testid="${id}"]`);
    for (const id of [
      'charts-page',
      'charts-title',
      'charts-family',
      'charts-smooth',
      'charts-area',
      'charts-legend',
      'charts-tooltip',
      'charts-add-row',
      'charts-chart',
      'charts-apex-chart',
      'charts-interpolation',
      'charts-formula',
      'charts-points-count',
      'charts-curve-editor',
    ]) {
      expect(testId(id), id).toBeTruthy();
    }
    expect(testId('charts-stack')).toBeNull();
    await pickFamily('bar');
    expect(testId('charts-stack')).toBeTruthy();
    expect(testId('charts-smooth')).toBeNull();
    for (const selector of [CHART, APEX_CHART]) {
      expect(query<HTMLElement>(`${selector} .dcf-chart`)?.style.height, selector).toBe('360px');
      expect(query(`${selector} ngx-decaf-renderer`), selector).toBeNull();
    }
  });

  it('names every dataset input through a label that resolves to a unique id', () => {
    const ids = queryAll('[id^="charts-"]').map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    const cellLabels = queryAll<HTMLLabelElement>('table label[for]');
    expect(cellLabels).toHaveLength(20);
    for (const label of cellLabels) {
      const target = query(`[id="${label.getAttribute('for')}"]`);
      expect(target, `label "${label.textContent?.trim()}" names a dataset input`).toBeInstanceOf(HTMLInputElement);
      expect(label.classList.contains('sr-only')).toBe(true);
    }
    expect(query('label[for="charts-weight-2"]')?.textContent?.trim()).toBe(
      `${appTranslations.chartsPage.column_weight} 3`
    );
    expect(query('label[for="charts-formula-input"]')).toBeTruthy();
    expect(query('#charts-formula-input')).toBeInstanceOf(HTMLInputElement);
  });

  it('surfaces a chart rendering failure next to the chart', async () => {
    expect(query('[role="alert"]')).toBeNull();
    echartsFor(CHART_CANVAS).setOption.mockImplementationOnce(() => {
      throw new Error('render failed');
    });
    await setCheckbox('charts-legend', false);

    expect(query('[role="alert"]')?.textContent?.trim()).toBe(appTranslations.chartsPage.chart_error);
  });
});
