import { reflectComponentType } from '@angular/core';
import type { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { NavController } from '@ionic/angular';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import * as echarts from 'echarts';
import { Observable, of } from 'rxjs';
import type { TranslationObject } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DcfBarChartComponent } from './bar/bar-chart.component';
import { DcfChartComponent } from './chart/chart.component';
import { DcfLineChartComponent } from './line/line-chart.component';
import { DcfPieChartComponent } from './pie/pie-chart.component';
import { DcfScatterChartComponent } from './scatter/scatter-chart.component';
import { chartTheme } from './chart/theme';
import type { ChartType } from './chart/theme';

const chartMock = { setOption: vi.fn(), resize: vi.fn(), dispose: vi.fn() };

class FakeLoader implements TranslateLoader {
  getTranslation(): Observable<TranslationObject> {
    return of({
      component: {
        chart: {
          aria_label: 'Chart',
          empty: 'Empty',
          type: { line: 'Line', bar: 'Bar', pie: 'Pie', scatter: 'Scatter' },
        },
      },
    } as TranslationObject);
  }
}

const navControllerMock = { navigateRoot: vi.fn(), navigateForward: vi.fn(), navigateBack: vi.fn() };
const cases: { selector: string; type: ChartType; component: unknown }[] = [
  { selector: 'ngx-decaf-chart', type: 'line', component: DcfChartComponent },
  { selector: 'ngx-decaf-line-chart', type: 'line', component: DcfLineChartComponent },
  { selector: 'ngx-decaf-bar-chart', type: 'bar', component: DcfBarChartComponent },
  { selector: 'ngx-decaf-pie-chart', type: 'pie', component: DcfPieChartComponent },
  { selector: 'ngx-decaf-scatter-chart', type: 'scatter', component: DcfScatterChartComponent },
];

const wrapperCases: { type: ChartType; component: Type<DcfChartComponent> }[] = [
  { type: 'line', component: DcfLineChartComponent },
  { type: 'bar', component: DcfBarChartComponent },
  { type: 'pie', component: DcfPieChartComponent },
  { type: 'scatter', component: DcfScatterChartComponent },
];

function expectSlotRendered(root: HTMLElement, classes: string): void {
  const tokens = classes.split(' ').filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((element) =>
      tokens.every((token) => element.classList.contains(token))
    ),
    classes
  ).toBe(true);
}

describe('chart wrappers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(echarts.init).mockReturnValue(chartMock as never);
  });

  afterEach(() => {
    vi.mocked(echarts.init).mockReset();
    vi.restoreAllMocks();
  });

  it.each(cases)('registers the $selector selector', ({ selector, component }) => {
    expect(reflectComponentType(component as never)?.selector).toBe(selector);
  });

  it.each(cases)('$selector renders its $type family', async ({ component: ctor, type }) => {
    TestBed.configureTestingModule({
      imports: [ctor as never, TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeLoader } })],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    });
    const fixture = TestBed.createComponent(ctor as never) as ComponentFixture<DcfChartComponent>;
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('data', [{ x: 'a', y: 1 }]);
    fixture.detectChanges();
    await fixture.whenStable();
    const chart = fixture.componentInstance as unknown as { chartType: ChartType };
    expect(chart.chartType).toBe(type);
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it.each(wrapperCases)('renders $type from the matching wrapper', async ({ component, type }) => {
    TestBed.configureTestingModule({
      imports: [component, TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeLoader } })],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    });
    const fixture = TestBed.createComponent(component);
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('data', [{ x: 'a', y: 1, name: 'A', value: 1 }]);
    fixture.detectChanges();
    await fixture.whenStable();
    await vi.waitFor(() => expect(chartMock.setOption).toHaveBeenCalled());
    const option = chartMock.setOption.mock.calls.at(-1)?.[0] as { series?: { type: string }[] };
    expect(option.series?.[0]?.type).toBe(type);
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('renders every theme slot through the bar wrapper', async () => {
    TestBed.configureTestingModule({
      imports: [
        DcfBarChartComponent,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeLoader } }),
      ],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    });
    const fixture = TestBed.createComponent(DcfBarChartComponent);
    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    fixture.componentRef.setInput('data', [{ x: 'a', y: 1 }]);
    fixture.detectChanges();
    await fixture.whenStable();
    await vi.waitFor(() => expect(fixture.nativeElement.querySelector('table')).toBeTruthy());
    const root = fixture.nativeElement as HTMLElement;
    for (const slot of [
      chartTheme.root,
      chartTheme.form,
      chartTheme.canvas,
      chartTheme.tableWrapper,
      chartTheme.table,
      chartTheme.caption,
    ]) {
      expectSlotRendered(root, slot);
    }
    fixture.componentRef.setInput('data', []);
    fixture.detectChanges();
    await fixture.whenStable();
    await vi.waitFor(() => expect(fixture.nativeElement.querySelector('.dcf-chart__empty')).toBeTruthy());
    expectSlotRendered(root, chartTheme.emptyText);
    fixture.destroy();
    TestBed.resetTestingModule();
  });
});
