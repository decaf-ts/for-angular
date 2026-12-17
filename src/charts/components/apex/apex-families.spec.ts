/**
 * @module charts/components/apex/apex-families.spec
 * @description Every Apex wrapper renders its family and honors the `colors` input.
 * @summary ApexCharts stays real (see apex-chart.component.spec.ts). The wrappers load through the
 * charts public API, never by path (BUG-24-11-2026-04).
 */
import { isSignal } from '@angular/core';
import type { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DcfApexBarChartComponent,
  DcfApexLineChartComponent,
  DcfApexPieChartComponent,
  DcfApexRadarChartComponent,
  DcfApexRadialChartComponent,
} from '@decaf-ts/for-angular/charts';

/** The live ApexCharts instance behind a component. */
interface IApexChart {
  w: {
    config: { chart?: { type?: string; animations?: { enabled?: boolean } }; colors?: string[]; series?: unknown[] };
  };
}

/** Terminal of the first light series chain (`--dcf-color-primary`), the default when `colors` is unset. */
const FIRST_TOKEN = 'var(--dcf-color-primary)';

const cartesian = [
  { x: 'Jan', y: 10 },
  { x: 'Feb', y: 20 },
];
const slices = [
  { name: 'Desktop', value: 48 },
  { name: 'Mobile', value: 33 },
];

const families = [
  { name: 'bar', component: DcfApexBarChartComponent, type: 'bar', rows: cartesian },
  { name: 'line', component: DcfApexLineChartComponent, type: 'area', rows: cartesian },
  { name: 'pie', component: DcfApexPieChartComponent, type: 'donut', rows: slices },
  { name: 'radar', component: DcfApexRadarChartComponent, type: 'radar', rows: cartesian },
  { name: 'radial', component: DcfApexRadialChartComponent, type: 'radialBar', rows: slices },
] as const;

describe('Apex chart wrappers', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ width: 800 }) as DOMRect);
    // jsdom ships no canvas: answer "unsupported" instead of logging an error per palette lookup.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    // No chart animations: ApexCharts defers each element tween (setTimeout/rAF) past chart.destroy(),
    // and once jsdom tears window down its SSR requestAnimationFrame fallback calls tick(0) at once,
    // so the tween never reaches its end and recurses until "Maximum call stack size exceeded".
    vi.stubGlobal('Apex', { chart: { animations: { enabled: false } } });
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [provideRouter([])],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  for (const family of families) {
    describe(family.name, () => {
      let fixture: ComponentFixture<unknown>;

      /** The live ApexCharts instance behind the component. */
      function chart(): IApexChart {
        const instance = (fixture.componentInstance as { chart?: IApexChart }).chart;
        if (!instance) throw new Error('No ApexCharts instance was created');
        return instance;
      }

      beforeEach(async () => {
        await TestBed.compileComponents();
        fixture = TestBed.createComponent(family.component as Type<object>);
        fixture.componentRef.setInput('data', family.rows);
        fixture.detectChanges();
        await vi.waitFor(() => expect(chart().w.config.chart?.type).toBe(family.type), { timeout: 3000 });
        // the global default reached the chart, so no tween outlives the spec
        expect(chart().w.config.chart?.animations?.enabled).toBe(false);
      });

      afterEach(() => {
        // destroy the chart while the stubbed global defaults it reads still exist
        fixture.destroy();
      });

      it('renders its own family with the design tokens by default', () => {
        expect(chart().w.config.colors?.[0]).toBe(FIRST_TOKEN);
        expect(isSignal((fixture.componentInstance as { data: unknown }).data)).toBe(true);
      });

      it('exposes writable handler registries for model render hooks', () => {
        const component = fixture.componentInstance as {
          handlers: { (): unknown; set(value: Record<string, () => unknown>): void };
          events: { (): unknown; set(value: Record<string, () => unknown>): void };
        };
        expect(isSignal(component.handlers)).toBe(true);
        expect(isSignal(component.events)).toBe(true);
        component.handlers.set({ render: () => undefined });
        component.events.set({ change: () => undefined });
        expect(component.handlers()).toHaveProperty('render');
        expect(component.events()).toHaveProperty('change');
      });

      it('replaces the token colors with the colors input and falls back to the tokens when it is cleared', async () => {
        fixture.componentRef.setInput('colors', ['#112233', '#445566']);
        fixture.detectChanges();
        await vi.waitFor(() => expect(chart().w.config.colors?.[0]).toBe('#112233'));

        fixture.componentRef.setInput('colors', undefined);
        fixture.detectChanges();
        await vi.waitFor(() => expect(chart().w.config.colors?.[0]).toBe(FIRST_TOKEN));
      });
    });
  }
});
