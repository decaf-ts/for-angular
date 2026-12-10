/**
 * @module charts/components/apex/apex-chart.component.spec
 * @description Container-width driven x-axis labels of the ApexCharts chart components.
 * @summary ApexCharts stays real: the unit-test builder pre-bundles it, so its lazy import cannot
 * be mocked. The host width is stubbed and the resize observer callback is driven by hand.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// Keep the behavioral spec on the charts public API, like the demo page. The direct source path is
// covered separately; chart row limits use getters so the test builder cannot capture an early value.
import { DcfApexBarChartComponent } from '@decaf-ts/for-angular/charts';

/** Label settings the chart holds, as ApexCharts completes them with its defaults. */
interface IApexOptions {
  chart?: { animations?: { enabled?: boolean } };
  xaxis?: { categories: string[]; labels?: { rotate: number; rotateAlways?: boolean; hideOverlappingLabels: boolean } };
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
