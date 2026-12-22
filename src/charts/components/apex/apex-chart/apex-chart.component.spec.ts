/**
 * @module charts/components/apex/apex-chart/apex-chart.component.spec
 * @description Container-width driven x-axis labels and the theme-slot contract of the ApexCharts
 * chart components.
 * @summary ApexCharts stays real: the unit-test builder pre-bundles it, so its lazy import cannot
 * be mocked. The host width is stubbed and the resize observer callback is driven by hand. The
 * theme walk renders the base component and asserts every `apexChartTheme` slot through the DOM in
 * the state that renders it.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import {
  TranslateModule,
  TranslateService,
  provideTranslateParser,
  provideTranslateService,
} from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// Keep the behavioral spec on the charts public API, like the demo page. The direct source path is
// covered separately; chart row limits use getters so the test builder cannot capture an early value.
import { I18nParser } from '@decaf-ts/for-angular';
import {
  DcfApexBarChartComponent,
  DcfApexChartComponent,
  DcfApexPieChartComponent,
} from '@decaf-ts/for-angular/charts';
import en from '../../../../lib/i18n/data/en.json';
import pt from '../../../../lib/i18n/data/pt.json';
import { apexChartTheme } from './theme';

/** Label settings the chart holds, as ApexCharts completes them with its defaults. */
interface IApexOptions {
  chart?: {
    type?: string;
    animations?: { enabled?: boolean };
    accessibility?: { enabled?: boolean; description?: string };
    locales?: { name?: string; options?: { a11y?: Record<string, string> } }[];
    defaultLocale?: string;
  };
  legend?: { fontSize?: string };
  yaxis?: { labels?: { style?: { fontSize?: string } } } | { labels?: { style?: { fontSize?: string } } }[];
  xaxis?: {
    categories: string[];
    labels?: { rotate: number; rotateAlways?: boolean; hideOverlappingLabels: boolean; style?: { fontSize?: string } };
  };
}

/** The live ApexCharts instance behind the component. */
interface IApexChart {
  w: { config: IApexOptions };
  updateOptions: (...args: unknown[]) => Promise<unknown>;
}

/** Private chart handle of the component, reached the way the charts page spec does. */
interface IApexChartHolder {
  chart?: IApexChart;
}

const HORIZONTAL = { rotate: 0, hideOverlappingLabels: true };
const ROTATED = { rotate: -45, rotateAlways: true, hideOverlappingLabels: false };

const rows = [
  { x: 'Week 1', y: 18 },
  { x: 'Week 2', y: 26 },
  { x: 'Week 3', y: 21 },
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

/** Resize observer double: every instance records what a component does with it. */
class ResizeObserverStub {
  static instances: ResizeObserverStub[] = [];

  readonly callback: ResizeObserverCallback;
  readonly observe = vi.fn();
  readonly disconnect = vi.fn();

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    ResizeObserverStub.instances.push(this);
  }
}

/** Width the host reports, in pixels. */
let hostWidth = 1280;

describe('DcfApexChartComponent x-axis labels by container width', () => {
  let fixture: ComponentFixture<DcfApexBarChartComponent>;

  /**
   * @description The live ApexCharts instance behind the component.
   * @return {IApexChart} The instance.
   */
  function chart(): IApexChart {
    const instance = (fixture.componentInstance as unknown as IApexChartHolder).chart;
    if (!instance) throw new Error('No ApexCharts instance was created');
    return instance;
  }

  /**
   * @description The resize observer the component created for its own host.
   * @return {ResizeObserverStub} The observer of the host element.
   */
  function hostObserver(): ResizeObserverStub {
    const observer = ResizeObserverStub.instances.find((candidate) =>
      candidate.observe.mock.calls.some(([target]) => target === fixture.nativeElement)
    );
    if (!observer) throw new Error('The component does not observe its host');
    return observer;
  }

  /** Reports a new host width, the way a resize does. */
  function resizeTo(width: number): void {
    hostWidth = width;
    const observer = hostObserver();
    observer.callback([], observer as unknown as ResizeObserver);
  }

  beforeEach(async () => {
    ResizeObserverStub.instances = [];
    hostWidth = 1280;
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
    // jsdom lays nothing out: the host reports the width of the scenario
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ width: hostWidth }) as DOMRect);
    // jsdom ships no canvas: answer "unsupported" instead of logging an error per palette lookup.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    // No chart animations: ApexCharts defers each element tween (setTimeout/rAF) past chart.destroy(),
    // and once jsdom tears window down its SSR requestAnimationFrame fallback calls tick(0) at once,
    // so the tween never reaches its end and recurses until "Maximum call stack size exceeded".
    vi.stubGlobal('Apex', { chart: { animations: { enabled: false } } });
    TestBed.configureTestingModule({
      imports: [DcfApexBarChartComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(DcfApexBarChartComponent);
    fixture.componentRef.setInput('data', rows);
    fixture.detectChanges();
    await vi.waitFor(() => expect(chart().w.config.xaxis?.categories).toEqual(['Week 1', 'Week 2', 'Week 3']), {
      timeout: 3000,
    });
    // the global defaults reached the chart, so no tween outlives the spec
    expect(chart().w.config.chart?.animations?.enabled).toBe(false);
  });

  afterEach(() => {
    // destroy the chart while the stubbed globals it reads (Apex, ResizeObserver) still exist
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('keeps the labels horizontal on a wide host and rotates them once the host is narrower than 480px (BUG-23-11-2026-09)', async () => {
    expect(chart().w.config.xaxis?.labels).toMatchObject(HORIZONTAL);
    expect(hostObserver().observe).toHaveBeenCalledWith(fixture.nativeElement);

    resizeTo(390);
    await vi.waitFor(() => expect(chart().w.config.xaxis?.labels).toMatchObject(ROTATED));

    resizeTo(480);
    await vi.waitFor(() => expect(chart().w.config.xaxis?.labels).toMatchObject(HORIZONTAL));

    // the data follows the new options untouched
    expect(chart().w.config.xaxis?.categories).toEqual(['Week 1', 'Week 2', 'Week 3']);
  });

  it('sends the palette type-scale sizes to the chart options', () => {
    expect(chart().w.config.legend?.fontSize).toBe('14px');
    expect(chart().w.config.xaxis?.labels?.style?.fontSize).toBe('12px');
    const yaxes = chart().w.config.yaxis;
    const yaxis = Array.isArray(yaxes) ? yaxes[0] : yaxes;
    expect(yaxis?.labels?.style?.fontSize).toBe('12px');
  });

  it('does not render again when the host width did not change', async () => {
    const updateOptions = vi.spyOn(chart(), 'updateOptions');

    resizeTo(1280);
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(updateOptions).not.toHaveBeenCalled();
  });

  it('stops observing the host width on destroy', () => {
    const observer = hostObserver();

    fixture.destroy();

    expect(observer.disconnect).toHaveBeenCalledTimes(1);
  });
});

describe('DcfApexChartComponent theme slots', () => {
  let fixture: ComponentFixture<DcfApexChartComponent>;

  beforeEach(async () => {
    // jsdom lays nothing out: the host reports a fixed width.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ width: 1280 }) as DOMRect);
    // jsdom ships no canvas: answer "unsupported" instead of logging an error per palette lookup.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    // No chart animations: ApexCharts defers each element tween (setTimeout/rAF) past chart.destroy(),
    // and once jsdom tears window down its SSR requestAnimationFrame fallback calls tick(0) at once,
    // so the tween never reaches its end and recurses until "Maximum call stack size exceeded".
    vi.stubGlobal('Apex', { chart: { animations: { enabled: false } } });
    TestBed.configureTestingModule({
      imports: [DcfApexChartComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(DcfApexChartComponent);
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('data', rows);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('table')).toBeTruthy();
    });
  });

  afterEach(() => {
    // destroy the chart while the stubbed globals it reads (Apex, canvas) still exist
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders every theme slot in the state that renders it', async () => {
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

describe('DcfApexChartComponent accessibility contract', () => {
  let fixture: ComponentFixture<DcfApexPieChartComponent>;

  /**
   * @description The live ApexCharts instance behind the component.
   * @return {IApexChart} The instance.
   */
  function chart(): IApexChart {
    const instance = (fixture.componentInstance as unknown as IApexChartHolder).chart;
    if (!instance) throw new Error('No ApexCharts instance was created');
    return instance;
  }

  /**
   * @description The rendered SVG carrying the ApexCharts keyboard application role.
   * @return {SVGElement | null} The SVG, when ApexCharts' accessibility layer rendered it.
   */
  function chartSvg(): SVGElement | null {
    return fixture.nativeElement.querySelector('svg[role="application"]') as SVGElement | null;
  }

  /**
   * @description The rendered accessible name of the first ApexCharts legend button.
   * @return {string | null} The legend item's `aria-label`.
   */
  function firstLegendLabel(): string | null {
    const item = fixture.nativeElement.querySelector('[role="button"][tabindex="0"]') as HTMLElement | null;
    return item?.getAttribute('aria-label') ?? null;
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
      imports: [DcfApexPieChartComponent],
      providers: [
        provideRouter([]),
        provideTranslateService({ fallbackLang: 'en', parser: provideTranslateParser(I18nParser) }),
      ],
    });
    await TestBed.compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', en, true);
    translate.setTranslation('pt', pt, true);
    translate.setDefaultLang('en');
    await firstValueFrom(translate.use('en'));
    fixture = TestBed.createComponent(DcfApexPieChartComponent);
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('data', [
      { name: 'Desktop', value: 48 },
      { name: 'Mobile', value: 33 },
    ]);
    fixture.detectChanges();
    await vi.waitFor(() => expect(chart().w.config.chart?.type).toBe('donut'), { timeout: 3000 });
  });

  afterEach(() => {
    // destroy the chart while the stubbed globals it reads (Apex, ResizeObserver, canvas) still exist
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('wraps the chart in a figure named after the translated family and keeps Apex accessibility and keyboard navigation on', () => {
    const root = fixture.nativeElement as HTMLElement;
    const wrapper = root.querySelector('[role="figure"]') as HTMLElement | null;
    expect(wrapper).toBeTruthy();
    expect(wrapper?.getAttribute('aria-label')).toBe('Pie chart');
    const detailsId = wrapper?.getAttribute('aria-details');
    expect(detailsId).toBeTruthy();
    expect(root.querySelector(`[id="${detailsId}"]`)).toBeTruthy();

    expect(chart().w.config.chart?.accessibility?.enabled).not.toBe(false);
    expect(chart().w.config.chart?.accessibility?.description).toBe('Pie chart');
    const svg = chartSvg();
    expect(svg).toBeTruthy();
    expect(svg?.getAttribute('role')).toBe('application');
    expect(svg?.getAttribute('tabindex')).toBe('0');
    const legendItems = root.querySelectorAll('[role="button"][tabindex="0"]');
    expect(legendItems.length).toBeGreaterThan(0);
  });

  it('keeps every role="img" free of focusable descendants', () => {
    const root = fixture.nativeElement as HTMLElement;
    const images = Array.from(root.querySelectorAll('[role="img"]'));
    for (const image of images) {
      expect(
        image.querySelectorAll(
          '[tabindex], [role="button"], [role="application"], button, a[href], input, select, textarea'
        )
      ).toHaveLength(0);
    }
    expect(root.querySelector('[role="figure"] [role="application"]')).toBeTruthy();
  });

  it('labels the SVG description and legend items from the translated catalogs and updates them on language switch', async () => {
    const root = fixture.nativeElement as HTMLElement;
    expect(chartSvg()?.getAttribute('aria-label')).toBe('Pie chart');
    expect(chartSvg()?.querySelector('desc')?.textContent).toBe('Pie chart');
    expect(firstLegendLabel()).toBe('Desktop, visible. Press Enter or Space to toggle.');

    const translate = TestBed.inject(TranslateService);
    await firstValueFrom(translate.use('pt'));
    fixture.detectChanges();
    await vi.waitFor(
      () => expect(root.querySelector('[role="figure"]')?.getAttribute('aria-label')).toBe('Gráfico de pizza'),
      {
        timeout: 3000,
      }
    );
    await vi.waitFor(() => expect(chartSvg()?.getAttribute('aria-label')).toBe('Gráfico de pizza'), { timeout: 3000 });
    expect(chartSvg()?.querySelector('desc')?.textContent).toBe('Gráfico de pizza');
    expect(firstLegendLabel()).toBe('Desktop, visível. Prima Enter ou Espaço para alternar.');
  });
});
