/**
 * @module charts/components/echarts/pie/pie-chart.component.spec
 * @description Contract of the ECharts pie wrapper: its live `pie` option with slice colours from
 * the design-token palette, the inherited theme slots in the state that renders each, and the
 * inherited writable models and handler/event registries.
 * @summary Rendering goes through `DcfPieChartComponent`; `echarts.init` is the shared chart mock,
 * the host geometry observer is stubbed, and slots are asserted through the DOM reading
 * `chartTheme`, never a hardcoded class string.
 */
import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { NavController } from '@ionic/angular';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import * as echarts from 'echarts';
import { Observable, of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';
import { DcfPieChartComponent } from './pie-chart.component';
import { CHART_LIGHT_SERIES_TOKENS, chartTheme } from '../chart/theme';

/** The live ECharts instance behind the component. */
interface IRenderedPieOption {
  color?: string[];
  series?: { type: string; data?: { name?: unknown; value?: unknown }[] }[];
}

const chartMock = { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn(), on: vi.fn(), off: vi.fn() };
let initMock: Mock;

const rows = [
  { name: 'Jan', value: 10 },
  { name: 'Feb', value: 20 },
];

const updatedRows = [
  { name: 'Jan', value: 5 },
  { name: 'Mar', value: 30 },
];

class FakeLoader implements TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      component: {
        chart: {
          aria_label: 'Chart {{type}} graphic',
          empty: 'Translated empty chart',
          loading: 'Translated chart loading',
          load_error: 'Translated chart load error',
          type: { line: 'Line family', bar: 'Bar family', pie: 'Pie family', scatter: 'Scatter family' },
        },
      },
    } as TranslationObject);
  }
}

const navControllerMock = { navigateRoot: vi.fn(), navigateForward: vi.fn(), navigateBack: vi.fn() };

/**
 * @description Asserts that one rendered element carries every class token of a theme slot.
 * @summary Scans the whole fixture tree for a single element whose `classList` contains every
 * token, then asserts each token individually so a partial match fails with the missing class.
 * @param {HTMLElement} root - Fixture root to scan.
 * @param {string} classes - Theme slot class string, read from `chartTheme`.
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

describe('DcfPieChartComponent', () => {
  let fixture: ComponentFixture<DcfPieChartComponent>;

  /** The option of the latest `setOption` call. */
  function optionAt(): IRenderedPieOption {
    return chartMock.setOption.mock.calls.at(-1)?.[0] as IRenderedPieOption;
  }

  beforeEach(async () => {
    vi.clearAllMocks();
    initMock = vi.mocked(echarts.init) as unknown as Mock;
    initMock.mockReturnValue(chartMock as never);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        readonly observe = vi.fn();
        readonly disconnect = vi.fn();
      }
    );
    TestBed.configureTestingModule({
      imports: [
        DcfPieChartComponent,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeLoader } }),
      ],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    });
    fixture = TestBed.createComponent(DcfPieChartComponent);
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('data', rows);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('table')).toBeTruthy();
    });
  });

  afterEach(() => {
    fixture.destroy();
    initMock.mockReset();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders the pie family with slice colours from the design-token palette', () => {
    expect(fixture.componentInstance['chartType']).toBe('pie');
    expect(optionAt().series?.[0]?.type).toBe('pie');
    expect(optionAt().series?.[0]?.data?.map((slice) => slice.name)).toEqual(['Jan', 'Feb']);
    const [, terminal] = CHART_LIGHT_SERIES_TOKENS[0];
    expect(optionAt().color?.[0]).toBe(`var(${terminal})`);
    expect(optionAt().color?.every((color) => color.startsWith('var(--dcf-color-'))).toBe(true);

    const host = fixture.nativeElement as HTMLElement;
    host.style.setProperty('--dcf-color-primary', '#4c25b8');
    fixture.componentInstance['renderChart']();
    expect(optionAt().color?.[0]).toBe('#4c25b8');
    host.style.removeProperty('--dcf-color-primary');
    fixture.componentInstance['renderChart']();
    expect(optionAt().color?.[0]).toBe(`var(${terminal})`);
  });

  it('inherits the writable data input and config model and the handler/event registries', async () => {
    const component = fixture.componentInstance;
    expect(isSignal(component.data)).toBe(true);
    expect(isSignal(component.config)).toBe(true);
    expect(isSignal(component.handlers)).toBe(true);
    expect(isSignal(component.events)).toBe(true);
    component.handlers.set({ render: () => undefined });
    component.events.set({ change: () => undefined });
    expect(component.handlers()).toHaveProperty('render');
    expect(component.events()).toHaveProperty('change');

    fixture.componentRef.setInput('data', updatedRows);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(optionAt().series?.[0]?.data?.map((slice) => slice.name)).toEqual(['Jan', 'Mar']);
    });

    component.config.set({ title: 'Revenue', nameField: 'name', valueField: 'value' });
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('Revenue');
    });
  });

  it('renders every inherited theme slot in the state that renders it', async () => {
    const root = fixture.nativeElement as HTMLElement;
    expectSlotRendered(root, chartTheme.root, 'root slot');
    expectSlotRendered(root, chartTheme.canvas, 'canvas slot');
    expectSlotRendered(root, chartTheme.tableWrapper, 'table wrapper slot');
    expectSlotRendered(root, chartTheme.table, 'table slot');
    expectSlotRendered(root, chartTheme.caption, 'caption slot');

    fixture.componentRef.setInput('operation', OperationKeys.UPDATE);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(root.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    });
    expectSlotRendered(root, chartTheme.form, 'form slot');

    fixture.componentRef.setInput('data', []);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(root.querySelector('ngx-decaf-empty-state')).toBeTruthy();
    });
    expectSlotRendered(root, chartTheme.emptyText, 'empty text slot');
  });
});
