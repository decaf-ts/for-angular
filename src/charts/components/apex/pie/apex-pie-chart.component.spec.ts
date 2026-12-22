/**
 * @module charts/components/apex/pie/apex-pie-chart.component.spec
 * @description Contract of the ApexCharts pie wrapper: the `donut` type its family renders by
 * default, the inherited theme slots, the inherited writable models and the handler/event
 * registries.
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
import { DcfApexPieChartComponent } from '@decaf-ts/for-angular/charts';
import { apexChartTheme } from '../apex-chart/theme';

/** The live ApexCharts instance behind the component. */
interface IApexChart {
  w: {
    config: {
      chart?: { type?: string; animations?: { enabled?: boolean } };
      colors?: string[];
      labels?: string[];
    };
  };
}

/** Terminal of the first light series chain (`--dcf-color-primary`), the default when `colors` is unset. */
const FIRST_TOKEN = 'var(--dcf-color-primary)';

const slices = [
  { name: 'Desktop', value: 48 },
  { name: 'Mobile', value: 33 },
];

const updatedSlices = [
  { name: 'Desktop', value: 20 },
  { name: 'Tablet', value: 40 },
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

describe('DcfApexPieChartComponent', () => {
  let fixture: ComponentFixture<DcfApexPieChartComponent>;

  /**
   * @description The live ApexCharts instance behind the component.
   * @return {IApexChart} The instance.
   */
  function chart(): IApexChart {
    const instance = (fixture.componentInstance as unknown as { chart?: IApexChart }).chart;
    if (!instance) throw new Error('No ApexCharts instance was created');
    return instance;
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
      imports: [DcfApexPieChartComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(DcfApexPieChartComponent);
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('data', slices);
    fixture.detectChanges();
    // the pie family renders a donut unless its config opts out
    await vi.waitFor(() => expect(chart().w.config.chart?.type).toBe('donut'), { timeout: 3000 });
    // the global defaults reached the chart, so no tween outlives the spec
    expect(chart().w.config.chart?.animations?.enabled).toBe(false);
  });

  afterEach(() => {
    // destroy the chart while the stubbed globals it reads (Apex, ResizeObserver, canvas) still exist
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders the donut type of the pie family with the design tokens and inherits the writable models and registries', async () => {
    expect(chart().w.config.chart?.type).toBe('donut');
    expect(chart().w.config.colors?.[0]).toBe(FIRST_TOKEN);
    expect(chart().w.config.labels).toEqual(['Desktop', 'Mobile']);

    const component = fixture.componentInstance;
    expect(isSignal(component.data)).toBe(true);
    expect(isSignal(component.config)).toBe(true);
    expect(isSignal(component.handlers)).toBe(true);
    expect(isSignal(component.events)).toBe(true);
    component.handlers.set({ render: () => undefined });
    component.events.set({ change: () => undefined });
    expect(component.handlers()).toHaveProperty('render');
    expect(component.events()).toHaveProperty('change');

    component.data.set(updatedSlices);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(chart().w.config.labels).toEqual(['Desktop', 'Tablet']);
    });

    component.config.set({ title: 'Traffic', nameField: 'name', valueField: 'value' });
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="figure"]')?.getAttribute('aria-label')).toBe('Traffic');
    });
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
