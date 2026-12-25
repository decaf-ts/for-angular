/**
 * @module charts/components/apex/line/apex-line-chart.component.spec
 * @description Contract of the ApexCharts line wrapper: its family, the inherited theme slots, the
 * inherited writable models and the handler/event registries.
 * @summary ApexCharts stays real: the unit-test builder pre-bundles it, so its lazy import cannot
 * be mocked. The wrapper is created directly from the charts public API; the host geometry and the
 * canvas are stubbed and the fixture is destroyed before the globals are unstubbed.
 */
import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DcfApexLineChartComponent } from '@decaf-ts/for-angular/charts';
import { apexChartTheme } from '../apex-chart/theme';

/** The live ApexCharts instance behind the component. */
interface IApexChart {
  w: {
    config: {
      chart?: { type?: string; animations?: { enabled?: boolean } };
      colors?: string[];
    };
    globals?: { categoryLabels?: string[] };
  };
}

/** Terminal of the first light series chain (`--dcf-color-primary`), the default when `colors` is unset. */
const FIRST_TOKEN = 'var(--dcf-color-primary)';

const rows = [
  { x: 'Jan', y: 10 },
  { x: 'Feb', y: 20 },
];

const updatedRows = [
  { x: 'Jan', y: 5 },
  { x: 'Mar', y: 30 },
];

/**
 * @description Asserts that one rendered element carries every class token of a theme slot.
 * @summary Scans the whole fixture tree for a single element whose `classList` contains every
 * token, then asserts each token individually so a partial match fails with the missing class.
 * @param {HTMLElement} root - Fixture root to scan.
 * @param {string} classes - Theme slot class string, read from `apexChartTheme`.
 * @param {string} message - Slot name used in the assertion messages.
 * @return {void}
 */
function expectSlotRendered(root: HTMLElement, classes: string, message: string): void {
  const tokens = classes.split(' ').filter(Boolean);
  const element = Array.from(root.querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(element, message).toBeTruthy();
  for (const token of tokens) expect(element?.classList.contains(token), `${message}: ${token}`).toBe(true);
}

describe('DcfApexLineChartComponent', () => {
  let fixture: ComponentFixture<DcfApexLineChartComponent>;

  /**
   * @description The live ApexCharts instance behind the component.
   * @return {IApexChart} The instance.
   */
  function chart(): IApexChart {
    const instance = (fixture.componentInstance as unknown as { chart?: IApexChart }).chart;
    if (!instance) throw new Error('No ApexCharts instance was created');
    return instance;
  }

  /**
   * @description Reads the SVG the live ApexCharts instance rendered into the fixture.
   * @summary The render proofs read the same attributes the reviewer's live probe reads
   * (`evidence/review-head-live-dom.md`), so a `type: 'line'` regression fails here and not only in
   * the resolved option object.
   * @return {SVGSVGElement} The chart SVG.
   */
  function chartSvg(): SVGSVGElement {
    const svg = (fixture.nativeElement as HTMLElement).querySelector('.apexcharts-canvas svg');
    if (!svg) throw new Error('No ApexCharts SVG was rendered');
    return svg as unknown as SVGSVGElement;
  }

  /**
   * @description Counts the paths painted with a `url(#...)` gradient fill.
   * @return {number} One per rendered area path.
   */
  function gradientFilledPaths(): SVGPathElement[] {
    return Array.from(chartSvg().querySelectorAll('path')).filter((path) =>
      (path.getAttribute('fill') ?? '').startsWith('url(#')
    ) as unknown as SVGPathElement[];
  }

  beforeEach(async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        readonly observe = vi.fn();
        readonly disconnect = vi.fn();
      }
    );
    // jsdom lays nothing out: the host reports a fixed width.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ width: 1280 }) as DOMRect);
    // jsdom ships no canvas: answer "unsupported" instead of logging an error per palette lookup.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    // No chart animations: ApexCharts defers each element tween (setTimeout/rAF) past chart.destroy(),
    // and once jsdom tears window down its SSR requestAnimationFrame fallback calls tick(0) at once,
    // so the tween never reaches its end and recurses until "Maximum call stack size exceeded".
    vi.stubGlobal('Apex', { chart: { animations: { enabled: false } } });
    TestBed.configureTestingModule({
      imports: [DcfApexLineChartComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(DcfApexLineChartComponent);
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('data', rows);
    fixture.detectChanges();
    await vi.waitFor(() => expect(chart().w.config.chart?.type).toBe('area'), { timeout: 3000 });
    // the global defaults reached the chart, so no tween outlives the spec
    expect(chart().w.config.chart?.animations?.enabled).toBe(false);
  });

  afterEach(() => {
    // destroy the chart while the stubbed globals it reads (Apex, ResizeObserver, canvas) still exist
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders the line family with the design tokens and inherits the writable models and registries', async () => {
    expect(chart().w.config.chart?.type).toBe('area');
    expect(chart().w.config.colors?.[0]).toBe(FIRST_TOKEN);

    const component = fixture.componentInstance;
    expect(isSignal(component.data)).toBe(true);
    expect(isSignal(component.config)).toBe(true);
    expect(isSignal(component.handlers)).toBe(true);
    expect(isSignal(component.events)).toBe(true);
    component.handlers.set({ render: () => undefined });
    component.events.set({ change: () => undefined });
    expect(component.handlers()).toHaveProperty('render');
    expect(component.events()).toHaveProperty('change');

    // a category-axis line chart keeps the rendered categories in `globals.categoryLabels`
    component.data.set(updatedRows);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(chart().w.globals?.categoryLabels).toEqual(['Jan', 'Mar']);
    });

    component.config.set({ title: 'Revenue', xField: 'x', yField: 'y' });
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="figure"]')?.getAttribute('aria-label')).toBe('Revenue');
    });
  });

  it('draws visible markers only for isolated points, in their series color (BUG-25-12-2026-02)', async () => {
    const loneRows = [
      { x: 'Jan', y: 42, s: 'Sales' },
      { x: 'Jan', y: 18, s: 'Revenue' },
      { x: 'Feb', y: 24, s: 'Revenue' },
      { x: 'Mar', y: 68, s: 'Sales' },
      { x: 'Apr', y: 45, s: 'Revenue' },
      { x: 'May', y: 35, s: 'Sales' },
      { x: 'Jun', y: 52, s: 'Revenue' },
    ];
    fixture.componentRef.setInput('data', loneRows);
    fixture.componentRef.setInput('config', { xField: 'x', yField: 'y', seriesField: 's' });
    fixture.detectChanges();

    const series = (realIndex: string): Element =>
      Array.from(chartSvg().querySelectorAll('.apexcharts-series')).find(
        (entry) => entry.getAttribute('data:realIndex') === realIndex
      ) as Element;
    const visibleMarkers = (realIndex: string): SVGPathElement[] =>
      Array.from(series(realIndex).querySelectorAll('.apexcharts-marker[default-marker-size="4"]')) as SVGPathElement[];
    await vi.waitFor(
      () => {
        fixture.detectChanges();
        expect(visibleMarkers('1').map((marker) => marker.getAttribute('j'))).toEqual(['3', '5']);
      },
      { timeout: 3000 }
    );

    expect(visibleMarkers('0').map((marker) => marker.getAttribute('j'))).toEqual(['0', '2', '4']);
    for (const realIndex of ['0', '1']) {
      const lineStroke = Array.from(series(realIndex).querySelectorAll('path'))
        .find((path) => (path.getAttribute('stroke') ?? 'none') !== 'none')
        ?.getAttribute('stroke');
      expect(lineStroke, `series ${realIndex} stroke`).toBeTruthy();
      for (const marker of visibleMarkers(realIndex)) {
        expect(marker.getAttribute('fill'), 'marker fill in the series color').toBe(lineStroke);
        expect(marker.getAttribute('stroke'), 'marker stroke in the series color').toBe(lineStroke);
      }
    }

    fixture.componentInstance.data.set([{ x: 'Jan', y: 40 }]);
    fixture.componentInstance.config.set({ xField: 'x', yField: 'y' });
    fixture.detectChanges();
    await vi.waitFor(
      () => {
        fixture.detectChanges();
        expect(visibleMarkers('0').map((marker) => marker.getAttribute('j'))).toEqual(['0']);
      },
      { timeout: 3000 }
    );
  });

  it('renders the reference area fill and a solid stroke for a plain line', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(gradientFilledPaths().length).toBeGreaterThan(0);
    });
    const paths = Array.from(chartSvg().querySelectorAll('path'));
    // the line family must not be stroked with the gradient: that is the `type: 'line'` F1 regression
    expect(paths.some((path) => (path.getAttribute('stroke') ?? '').startsWith('url('))).toBe(false);

    const gradient = chartSvg().querySelector('linearGradient');
    expect(gradient, 'a gradient definition is rendered').toBeTruthy();
    expect(gradient?.getAttribute('x1')).toBe('0');
    expect(gradient?.getAttribute('x2')).toBe('0');
    expect(gradient?.getAttribute('y1')).toBe('0');
    expect(gradient?.getAttribute('y2')).toBe('1');
    const topStop = gradient?.querySelector('stop');
    expect(Number(topStop?.getAttribute('stop-opacity'))).toBe(0.2);
  });

  it('keeps the reference fill for area true and renders a solid line for area false', async () => {
    expect(chart().w.config.chart?.type).toBe('area');
    expect(gradientFilledPaths().length).toBeGreaterThan(0);

    fixture.componentRef.setInput('config', { area: false });
    fixture.detectChanges();
    await vi.waitFor(() => expect(chart().w.config.chart?.type).toBe('line'), { timeout: 3000 });
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(gradientFilledPaths().length).toBe(0);
    });
    // the opt-out must also drop the gradient stroke the area chart painted
    const paths = Array.from(chartSvg().querySelectorAll('path'));
    expect(paths.some((path) => (path.getAttribute('stroke') ?? '').startsWith('url('))).toBe(false);
  });

  it('renders every inherited theme slot in the state that renders it', async () => {
    const root = fixture.nativeElement as HTMLElement;
    expectSlotRendered(root, apexChartTheme.root, 'root slot');
    expectSlotRendered(root, apexChartTheme.canvas, 'canvas slot');
    expectSlotRendered(root, apexChartTheme.tableWrapper, 'table wrapper slot');
    expectSlotRendered(root, apexChartTheme.table, 'table slot');
    expectSlotRendered(root, apexChartTheme.caption, 'caption slot');

    fixture.componentRef.setInput('operation', OperationKeys.UPDATE);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expectSlotRendered(root, apexChartTheme.form, 'form slot');
    });

    fixture.componentRef.setInput('data', []);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('ngx-decaf-empty-state')).toBeTruthy();
    });
    expectSlotRendered(root, apexChartTheme.emptyText, 'empty text slot');
  });
});
