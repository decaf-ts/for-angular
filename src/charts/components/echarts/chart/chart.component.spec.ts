import { isSignal } from '@angular/core';
import type { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Condition } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { NavController } from '@ionic/angular';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import * as echarts from 'echarts';
import { Observable, firstValueFrom, of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';
import { DcfChartComponent } from './chart.component';
import { BarChartConfigModel, LineChartConfigModel } from '../chart-config.models';
import { DcfBarChartComponent } from '../bar/bar-chart.component';
import { DcfLineChartComponent } from '../line/line-chart.component';
import { DcfPieChartComponent } from '../pie/pie-chart.component';
import { DcfScatterChartComponent } from '../scatter/scatter-chart.component';
import { chartTheme } from './theme';
import { VirtualDataset } from '../virtual-dataset';
import type { VirtualDatasetQuery } from '../virtual-dataset';

const chartMock = {
  setOption: vi.fn(),
  resize: vi.fn(),
  dispose: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
};
const resizeObserverMock = { observe: vi.fn(), disconnect: vi.fn() };
let initMock: Mock;

interface IRenderedOption {
  title?: { text?: string };
  animation?: boolean;
  backgroundColor?: string;
  color?: string[];
  textStyle?: { color?: string };
  xAxis?: {
    type?: string;
    data?: unknown[];
    axisLabel?: { color?: string };
    splitLine?: { lineStyle?: { color?: string } };
  };
  yAxis?: {
    type?: string;
    data?: unknown[];
    axisLabel?: { color?: string };
    splitLine?: { lineStyle?: { color?: string } };
  };
  legend?: { selectedMode?: boolean };
  aria?: { decal?: { show?: boolean } };
  series?: {
    type: string;
    name?: string;
    data: unknown[];
    stack?: string;
    lineStyle?: { type?: string | number[] };
    symbol?: string;
    itemStyle?: {
      decal?: { color?: string; symbol?: string; dashArrayX?: number[]; dashArrayY?: number[] };
    };
  }[];
}

interface IRenderedSlice {
  itemStyle?: {
    color?: string;
    decal?: { color?: string; symbol?: string; dashArrayX?: number[]; dashArrayY?: number[] };
  };
}

class FakeLoader implements TranslateLoader {
  getTranslation(_lang: string): Observable<TranslationObject> {
    return of({
      component: {
        chart: {
          aria_label: 'Translated {{type}} graphic',
          empty: 'Translated empty chart',
          loading: 'Translated chart loading',
          load_error: 'Translated chart load error',
          table_truncated: 'Showing {{shown}} of {{total}} rows.',
          form: {
            title: 'Translated title',
            x_field: 'Translated horizontal field',
            y_field: 'Translated vertical field',
            series_field: 'Translated series field',
            smooth: 'Translated smooth',
            area: 'Translated area',
            stacked: 'Translated stacked',
            horizontal: 'Translated horizontal',
            name_field: 'Translated name field',
            value_field: 'Translated value field',
            radius: 'Translated radius',
            symbol_size: 'Translated symbol size',
            legend: 'Translated legend',
            tooltip: 'Translated tooltip',
            placeholder: {
              line: 'Placeholder line title',
              bar: 'Placeholder bar title',
              pie: 'Placeholder pie title',
              scatter: 'Placeholder scatter title',
              x_field: 'Placeholder x field',
              y_field: 'Placeholder y field',
              series_field: 'Placeholder series field',
              name_field: 'Placeholder name field',
              value_field: 'Placeholder value field',
              radius: 'Placeholder radius',
            },
          },
          type: { line: 'Line family', bar: 'Bar family', pie: 'Pie family', scatter: 'Scatter family' },
        },
      },
    } as TranslationObject);
  }
}

const navControllerMock = {
  navigateRoot: vi.fn(),
  navigateForward: vi.fn(),
  navigateBack: vi.fn(),
};

const salesRows = [
  { month: 'jan', revenue: 10, region: 'north' },
  { month: 'feb', revenue: 20, region: 'north' },
];

function optionAt(index = chartMock.setOption.mock.calls.length - 1): IRenderedOption {
  return chartMock.setOption.mock.calls[index][0] as IRenderedOption;
}

function expectSlotRendered(root: HTMLElement, classes: string, message: string): void {
  const tokens = classes.split(' ').filter(Boolean);
  const element = Array.from(root.querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(element, message).toBeTruthy();
  for (const token of tokens) expect(element?.classList.contains(token), `${message}: ${token}`).toBe(true);
}

function contrastRatio(foreground: string, background: string): number {
  const luminance = (color: string): number => {
    const channels = color.match(/[\da-f]{2}/gi)?.map((part) => parseInt(part, 16) / 255) ?? [];
    const linear = channels.map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    );
    return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
  };
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return ((values[0] ?? 0) + 0.05) / ((values[1] ?? 0) + 0.05);
}

describe('DcfChartComponent', () => {
  let fixture: ComponentFixture<DcfLineChartComponent>;
  let component: DcfLineChartComponent;

  beforeEach(async () => {
    vi.clearAllMocks();
    initMock = vi.mocked(echarts.init) as unknown as Mock;
    initMock.mockReturnValue(chartMock as never);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = resizeObserverMock.observe;
        disconnect = resizeObserverMock.disconnect;
      }
    );
    TestBed.configureTestingModule({
      imports: [
        DcfLineChartComponent,
        DcfBarChartComponent,
        DcfPieChartComponent,
        DcfScatterChartComponent,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeLoader } }),
      ],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    });
    await TestBed.compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
    fixture = TestBed.createComponent(DcfLineChartComponent);
    component = fixture.componentInstance;
    await TestBed.inject(NgxMediaService).setColorScheme('light');
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('config', { title: 'Sales', xField: 'month', yField: 'revenue' });
    fixture.componentRef.setInput('data', salesRows);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    initMock.mockReset();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.documentElement.style.removeProperty('--dcf-text-color');
    document.documentElement.style.removeProperty('--dcf-background-color');
    document.documentElement.style.removeProperty('--dcf-border-color');
    document.querySelectorAll('[data-chart-test-style]').forEach((style) => style.remove());
  });

  it('creates the ECharts instance and renders the dataset', () => {
    expect(component).toBeTruthy();
    expect(initMock).toHaveBeenCalledTimes(1);
    expect(chartMock.setOption).toHaveBeenCalled();
    expect(optionAt().xAxis?.data).toEqual(['jan', 'feb']);
    expect(optionAt().series?.[0]).toMatchObject({ type: 'line', data: [10, 20] });
  });

  it('sub-queries a VirtualDataset source with datasetQuery (F-2)', async () => {
    const combined = { and: 'combined' } as unknown as Condition<Model>;
    const baseWhere = { and: vi.fn(() => combined) } as unknown as Condition<Model>;
    const subWhere = { attribute: 'region' } as unknown as Condition<Model>;
    const load = vi.fn((..._args: unknown[]) => []);
    const dataset = new VirtualDataset({
      model: 'Sale',
      query: { where: baseWhere, limit: 100, offset: 2 },
      load,
    });
    fixture.componentRef.setInput('data', undefined);
    fixture.componentRef.setInput('dataset', dataset);
    fixture.componentRef.setInput('datasetQuery', { where: subWhere, limit: 5, offset: 3 });
    fixture.detectChanges();

    await fixture.whenStable();
    await vi.waitFor(() => expect(load).toHaveBeenCalled());

    expect(load).toHaveBeenCalledTimes(1);
    expect(baseWhere.and).toHaveBeenCalledWith(subWhere);
    expect(load.mock.calls[0][0]).toMatchObject({ action: 'find', limit: 5, offset: 5, where: combined });
  });

  it('executes an already narrowed view without applying datasetQuery', async () => {
    const load = vi.fn((..._args: unknown[]) => []);
    const dataset = new VirtualDataset({ model: 'Sale', query: { limit: 100 }, load });
    fixture.componentRef.setInput('data', undefined);
    fixture.componentRef.setInput('dataset', dataset.subQuery({ limit: 2 }));
    fixture.componentRef.setInput('datasetQuery', { limit: 9, offset: 4 });
    fixture.detectChanges();

    await fixture.whenStable();
    await vi.waitFor(() => expect(load).toHaveBeenCalled());

    expect(load).toHaveBeenCalledTimes(1);
    expect(load.mock.calls[0][0]).toMatchObject({ action: 'find', limit: 2 });
    expect(load.mock.calls[0][0]).not.toMatchObject({ limit: 9, offset: 4 });
  });

  it('exposes the effective configuration and an accessible label', () => {
    expect(component.resolvedConfig()).toMatchObject({ xField: 'month', yField: 'revenue' });
    expect(component.ariaLabel()).toBe('Sales');
  });

  it('is read-only for READ and editing for CREATE/UPDATE', () => {
    expect(component.isEditing()).toBe(false);
    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    fixture.detectChanges();
    expect(component.isEditing()).toBe(true);
    fixture.componentRef.setInput('operation', OperationKeys.UPDATE);
    fixture.detectChanges();
    expect(component.isEditing()).toBe(true);
  });

  it('renders the decorated configuration model', () => {
    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    fixture.detectChanges();
    expect(component['configModel']()).toBeInstanceOf(LineChartConfigModel);
    expect(fixture.nativeElement.querySelector('ngx-decaf-renderer')).not.toBeNull();
  });

  it('applies a submitted configuration and emits the change', async () => {
    const changes: unknown[] = [];
    const submits: unknown[] = [];
    component.configChangedEvent.subscribe((config) => changes.push(config));
    component.submitEvent.subscribe((event) => submits.push(event));

    await component.handleEvent({
      name: ComponentEventNames.Submit,
      data: { title: 'Revenue', xField: 'month', yField: 'revenue', smooth: true },
    });

    expect(component.resolvedConfig()).toMatchObject({ title: 'Revenue', smooth: true });
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({ title: 'Revenue', smooth: true });
    expect(submits).toHaveLength(1);
  });

  it('forwards non-submit events through listenEvent', async () => {
    const events: unknown[] = [];
    component.listenEvent.subscribe((event) => events.push(event));
    await component.handleEvent({ name: 'custom', data: 1 });
    expect(events).toEqual([{ name: 'custom', data: 1 }]);
  });

  it('disposes the chart on destroy', () => {
    fixture.destroy();
    expect(chartMock.dispose).toHaveBeenCalled();
  });

  it('disconnects the resize observer on destroy', () => {
    fixture.destroy();
    expect(resizeObserverMock.observe).toHaveBeenCalled();
    expect(resizeObserverMock.disconnect).toHaveBeenCalledTimes(1);
  });

  it('exposes config as a model and dataset, datasetQuery, data, height, configChanged and chartError as signals', () => {
    expect(isSignal(component.config)).toBe(true);
    expect(isSignal(component.dataset)).toBe(true);
    expect(isSignal(component.datasetQuery)).toBe(true);
    expect(isSignal(component.data)).toBe(true);
    expect(isSignal(component.height)).toBe(true);
    expect(component.configChangedEvent).toEqual(expect.objectContaining({ emit: expect.any(Function) }));
    expect(component.chartErrorEvent).toEqual(expect.objectContaining({ emit: expect.any(Function) }));
  });

  it('extends DcfFormDirective and joins the theme root classes with the caller className', () => {
    fixture.componentRef.setInput('className', 'consumer-width');
    fixture.detectChanges();
    const root = fixture.nativeElement.querySelector('.dcf-chart') as HTMLElement;
    expect(component).toBeInstanceOf(DcfChartComponent);
    expect(root.classList.contains('consumer-width')).toBe(true);
    expect(chartTheme.root.split(' ').every((token) => root.classList.contains(token))).toBe(true);
  });

  it('applies a numeric height as pixels', () => {
    const root = fixture.nativeElement.firstElementChild as HTMLElement;
    expect(root.style.height).toBe('320px');
    fixture.componentRef.setInput('height', 480);
    fixture.detectChanges();
    expect(root.style.height).toBe('480px');
  });

  describe('data loading', () => {
    it('renders data and ignores dataset when both are set', async () => {
      const execute = vi.fn(() => [{ month: 'ignored', revenue: 0 }]);
      fixture.componentRef.setInput('dataset', { execute });
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(optionAt().xAxis?.data).toEqual(['jan', 'feb']);
      expect(execute).not.toHaveBeenCalled();
    });

    it('loads again when data, dataset, datasetQuery or config change after init', async () => {
      const load = vi.fn(() => [{ month: 'mar', revenue: 30 }]);
      const source = new VirtualDataset({ model: 'Sale', load: load as never });
      fixture.componentRef.setInput('data', undefined);
      fixture.componentRef.setInput('dataset', source);
      fixture.detectChanges();
      await fixture.whenStable();
      await vi.waitFor(() => expect(optionAt().xAxis?.data).toEqual(['mar']));
      fixture.detectChanges();
      expect(load).toHaveBeenCalledTimes(1);

      fixture.componentRef.setInput('datasetQuery', { limit: 2 } satisfies VirtualDatasetQuery);
      fixture.detectChanges();
      await fixture.whenStable();
      await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(2));
      expect(load).toHaveBeenCalledTimes(2);

      fixture.componentRef.setInput('data', [{ month: 'apr', revenue: 40 }]);
      fixture.detectChanges();
      await fixture.whenStable();
      await vi.waitFor(() => expect(optionAt().xAxis?.data).toEqual(['apr']));
      fixture.detectChanges();
      expect(optionAt().xAxis?.data).toEqual(['apr']);
      const calls = chartMock.setOption.mock.calls.length;
      fixture.componentRef.setInput('config', { title: 'New title', xField: 'month', yField: 'revenue' });
      fixture.detectChanges();
      expect(chartMock.setOption.mock.calls.length).toBeGreaterThan(calls);
    });

    it('emits chartError when a load fails', async () => {
      const failure = new Error('dataset unavailable');
      const errors: unknown[] = [];
      component.chartErrorEvent.subscribe((error) => errors.push(error));
      fixture.componentRef.setInput('data', undefined);
      fixture.componentRef.setInput('dataset', { execute: () => Promise.reject(failure) });
      fixture.detectChanges();
      await fixture.whenStable();
      await vi.waitFor(() => expect(errors).toContain(failure));
      expect(errors).toContain(failure);
    });

    it('discards a stale load when a newer one started', async () => {
      let resolveOld: (rows: readonly unknown[]) => void = () => undefined;
      let resolveNew: (rows: readonly unknown[]) => void = () => undefined;
      const old = { execute: () => new Promise<readonly unknown[]>((resolve) => (resolveOld = resolve)) };
      const current = { execute: () => new Promise<readonly unknown[]>((resolve) => (resolveNew = resolve)) };
      fixture.componentRef.setInput('data', undefined);
      fixture.componentRef.setInput('dataset', old);
      fixture.detectChanges();
      fixture.componentRef.setInput('dataset', current);
      fixture.detectChanges();
      resolveNew([{ month: 'new', revenue: 2 }]);
      await fixture.whenStable();
      resolveOld([{ month: 'old', revenue: 1 }]);
      await fixture.whenStable();
      fixture.detectChanges();
      expect(optionAt().xAxis?.data).toEqual(['new']);
    });
  });

  describe('status', () => {
    it('announces loading during the first load and no data only after an empty result', async () => {
      let resolveRows: (rows: readonly unknown[]) => void = () => undefined;
      const firstLoad = new Promise<readonly unknown[]>((resolve) => (resolveRows = resolve));
      const pendingFixture = TestBed.createComponent(DcfLineChartComponent);
      pendingFixture.componentRef.setInput('data', undefined);
      pendingFixture.componentRef.setInput('dataset', { execute: () => firstLoad });
      pendingFixture.detectChanges();
      await vi.waitFor(() => {
        pendingFixture.detectChanges();
        expect(pendingFixture.nativeElement.querySelector('[data-chart-status]')?.textContent?.trim()).toBe(
          'Translated chart loading'
        );
      });
      expect(pendingFixture.nativeElement.querySelector('ngx-decaf-empty-state')).toBeNull();
      resolveRows([]);
      await vi.waitFor(() => {
        pendingFixture.detectChanges();
        expect(pendingFixture.nativeElement.querySelector('[data-chart-status]')?.textContent?.trim()).toBe(
          'Translated empty chart'
        );
      });
      expect(pendingFixture.nativeElement.querySelector('ngx-decaf-empty-state')).not.toBeNull();
      pendingFixture.destroy();
    });

    it('announces a failed load and shows the empty state with an error message', async () => {
      const failure = new Error('dataset unavailable');
      const errors: unknown[] = [];
      const pendingFixture = TestBed.createComponent(DcfLineChartComponent);
      pendingFixture.componentInstance.chartErrorEvent.subscribe((error) => errors.push(error));
      pendingFixture.componentRef.setInput('data', undefined);
      pendingFixture.componentRef.setInput('dataset', { execute: () => Promise.reject(failure) });
      pendingFixture.detectChanges();
      await vi.waitFor(() => {
        pendingFixture.detectChanges();
        expect(pendingFixture.nativeElement.querySelector('[data-chart-status]')?.textContent?.trim()).toBe(
          'Translated chart load error'
        );
        expect(pendingFixture.nativeElement.querySelector('ngx-decaf-empty-state')).toBeTruthy();
      });
      expect(errors).toContain(failure);
      expect(
        pendingFixture.nativeElement.querySelector('ngx-decaf-empty-state ngx-decaf-card-title')?.textContent?.trim()
      ).toBe('Translated chart load error');
      pendingFixture.destroy();
    });

    it('keeps the status live region in the DOM before its text changes', async () => {
      let resolveRows: (rows: readonly unknown[]) => void = () => undefined;
      const firstLoad = new Promise<readonly unknown[]>((resolve) => (resolveRows = resolve));
      const pendingFixture = TestBed.createComponent(DcfLineChartComponent);
      pendingFixture.componentRef.setInput('data', undefined);
      pendingFixture.componentRef.setInput('dataset', { execute: () => firstLoad });
      pendingFixture.detectChanges();
      const status = pendingFixture.nativeElement.querySelector('[data-chart-status]') as HTMLElement;
      expect(status).toBeTruthy();
      await vi.waitFor(() => {
        pendingFixture.detectChanges();
        expect(status.textContent?.trim()).toBe('Translated chart loading');
      });
      resolveRows([{ month: 'jan', revenue: 1 }]);
      await vi.waitFor(() => {
        pendingFixture.detectChanges();
        expect(pendingFixture.nativeElement.querySelector('[data-chart-status]')).toBe(status);
        expect(status.textContent?.trim()).toBe('');
      });
      pendingFixture.destroy();
    });
  });

  describe('editing', () => {
    it('writes the applied configuration back to the config model', async () => {
      const updates: unknown[] = [];
      component.configChangedEvent.subscribe((config) => updates.push(config));
      await component.handleEvent({ name: ComponentEventNames.Submit, data: { title: 'Updated' } });
      expect(component.config()).toMatchObject({ title: 'Updated' });
      expect(updates).toHaveLength(1);
      expect(updates[0]).toMatchObject({ title: 'Updated' });
    });
  });

  describe('i18n', () => {
    it('labels the canvas with the translated type name from a catalog that differs from the literals', () => {
      fixture.componentRef.setInput('config', {});
      fixture.detectChanges();
      const canvas = fixture.nativeElement.querySelector('[role="img"]') as HTMLElement;
      expect(canvas.getAttribute('aria-label')).toBe('Translated Line family graphic');
    });

    it('labels the canvas with the configuration title when it is set', () => {
      fixture.componentRef.setInput('config', { title: 'Monthly revenue' });
      fixture.detectChanges();
      expect((fixture.nativeElement.querySelector('[role="img"]') as HTMLElement).getAttribute('aria-label')).toBe(
        'Monthly revenue'
      );
    });

    it('renders translated labels and placeholders for every configuration control', async () => {
      const cases = [
        {
          wrapper: DcfLineChartComponent,
          labels: [
            'Translated title',
            'Translated horizontal field',
            'Translated vertical field',
            'Translated series field',
            'Translated smooth',
            'Translated area',
            'Translated legend',
            'Translated tooltip',
          ],
          placeholders: [
            'Placeholder line title',
            'Placeholder x field',
            'Placeholder y field',
            'Placeholder series field',
          ],
        },
        {
          wrapper: DcfBarChartComponent,
          labels: [
            'Translated title',
            'Translated horizontal field',
            'Translated vertical field',
            'Translated series field',
            'Translated stacked',
            'Translated horizontal',
            'Translated legend',
            'Translated tooltip',
          ],
          placeholders: [
            'Placeholder bar title',
            'Placeholder x field',
            'Placeholder y field',
            'Placeholder series field',
          ],
        },
        {
          wrapper: DcfPieChartComponent,
          labels: [
            'Translated title',
            'Translated name field',
            'Translated value field',
            'Translated radius',
            'Translated legend',
            'Translated tooltip',
          ],
          placeholders: [
            'Placeholder pie title',
            'Placeholder name field',
            'Placeholder value field',
            'Placeholder radius',
          ],
        },
        {
          wrapper: DcfScatterChartComponent,
          labels: [
            'Translated title',
            'Translated horizontal field',
            'Translated vertical field',
            'Translated series field',
            'Translated symbol size',
            'Translated legend',
            'Translated tooltip',
          ],
          placeholders: [
            'Placeholder scatter title',
            'Placeholder x field',
            'Placeholder y field',
            'Placeholder series field',
          ],
        },
      ];
      for (const testCase of cases) {
        const formFixture = TestBed.createComponent(testCase.wrapper as Type<DcfChartComponent>);
        formFixture.componentRef.setInput('operation', OperationKeys.CREATE);
        formFixture.detectChanges();
        await formFixture.whenStable();
        formFixture.detectChanges();
        const form = formFixture.nativeElement.querySelector('ngx-decaf-crud-form') as HTMLElement;
        expect(form, `${testCase.wrapper.name} form`).toBeTruthy();
        const text = form.textContent ?? '';
        for (const label of testCase.labels) expect(text, `${testCase.wrapper.name}: ${label}`).toContain(label);
        const placeholders = Array.from(form.querySelectorAll<HTMLElement>('[placeholder]')).map((element) =>
          element.getAttribute('placeholder')
        );
        for (const placeholder of testCase.placeholders) {
          expect(placeholders, `${testCase.wrapper.name}: ${placeholder}`).toContain(placeholder);
        }
        expect(text).not.toContain('component.chart.form.');
        formFixture.destroy();
      }
    });
  });

  describe('data table', () => {
    it('renders a visually hidden table with the chart label as caption, one header per mapped field and one row per data row', async () => {
      await vi.waitFor(() => expect(component['chartRows']().length).toBeGreaterThan(0));
      fixture.detectChanges();
      const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
      expect(table.caption?.textContent?.trim()).toBe('Sales');
      expect(Array.from(table.querySelectorAll('th')).map((header) => header.textContent?.trim())).toEqual([
        'month',
        'revenue',
      ]);
      expect(table.querySelectorAll('tbody tr')).toHaveLength(2);
      expect(table.textContent).toContain('jan');
      expect(table.textContent).toContain('20');
    });

    it('updates the table when data or configuration change', async () => {
      fixture.componentRef.setInput('data', [{ label: 'alpha', amount: 7 }]);
      fixture.componentRef.setInput('config', { title: 'Amounts', xField: 'label', yField: 'amount' });
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
      expect(table.caption?.textContent?.trim()).toBe('Amounts');
      expect(Array.from(table.querySelectorAll('th')).map((header) => header.textContent?.trim())).toEqual([
        'label',
        'amount',
      ]);
      expect(table.querySelector('tbody')?.textContent).toContain('alpha');
    });

    it('references the table from the canvas through aria-details and keeps it out of the tab order', async () => {
      await vi.waitFor(() => expect(component['chartRows']().length).toBeGreaterThan(0));
      fixture.detectChanges();
      const canvas = fixture.nativeElement.querySelector('[role="img"]') as HTMLElement;
      const tableId = canvas.getAttribute('aria-details');
      expect(tableId).toBeTruthy();
      expect(document.getElementById(tableId as string)).toBe(fixture.nativeElement.querySelector('table'));
      expect(fixture.nativeElement.querySelector('table[tabindex]')).toBeNull();
      expect(fixture.nativeElement.querySelector('th[tabindex], td[tabindex]')).toBeNull();
    });

    it('shows the translated empty text when there is no row', async () => {
      fixture.componentRef.setInput('data', []);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('table')).toBeNull();
      expect(fixture.nativeElement.querySelector('ngx-decaf-empty-state')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('[data-chart-status]')?.textContent?.trim()).toBe(
        'Translated empty chart'
      );
    });

    it('renders at most two hundred rows and states the total in the caption when truncated', async () => {
      fixture.componentRef.setInput(
        'data',
        Array.from({ length: 205 }, (_, index) => ({ month: `m${index}`, revenue: index }))
      );
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
      expect(table.querySelectorAll('tbody tr')).toHaveLength(200);
      expect(table.caption?.textContent).toContain('Showing 200 of 205 rows.');
    });
  });

  describe('palette', () => {
    it('keeps dark series at 3:1 against the background and distinguishable between neighbours', async () => {
      const style = document.createElement('style');
      style.dataset['chartTestStyle'] = '';
      style.textContent = `
        .dcf-palette-dark {
          --dcf-background-color: #111827;
          --dcf-border-color: #374151;
          --dcf-color-primary: #5b2ecc;
          --dcf-color-secondary: #2563eb;
          --dcf-color-tertiary: #0891b2;
          --dcf-color-danger: #eb445a;
          --dcf-color-warning: #ffa420;
        }
      `;
      document.head.append(style);
      fixture.componentRef.setInput('config', { xField: 'month', yField: 'revenue', seriesField: 'region' });
      fixture.componentRef.setInput('data', [
        { month: 'jan', revenue: 10, region: 'north' },
        { month: 'jan', revenue: 15, region: 'south' },
        { month: 'feb', revenue: 20, region: 'north' },
        { month: 'feb', revenue: 25, region: 'south' },
      ]);
      await TestBed.inject(NgxMediaService).setColorScheme('dark');
      fixture.detectChanges();
      await fixture.whenStable();
      const option = optionAt();
      const series = option.series ?? [];
      expect(series).toHaveLength(2);
      expect(option.color?.every((color) => contrastRatio(color, '#111827') >= 3)).toBe(true);
      for (let index = 1; index < series.length; index += 1) {
        const previous = series[index - 1];
        const current = series[index];
        const colorContrast = contrastRatio(option.color?.[index - 1] ?? '', option.color?.[index] ?? '');
        expect(colorContrast >= 3 || previous.symbol !== current.symbol).toBe(true);
        expect(JSON.stringify(previous.lineStyle?.type)).not.toBe(JSON.stringify(current.lineStyle?.type));
      }
    });

    it('draws split lines with the grid colour and never the text colour', async () => {
      const style = document.createElement('style');
      style.dataset['chartTestStyle'] = '';
      style.textContent = '.dcf-palette-dark { --dcf-text-color: #ffffff; --dcf-border-color: #374151; }';
      document.head.append(style);
      await TestBed.inject(NgxMediaService).setColorScheme('dark');
      fixture.detectChanges();
      const splitLine = optionAt().xAxis?.splitLine?.lineStyle?.color;
      expect(splitLine).toBe('#374151');
      expect(splitLine).not.toBe(optionAt().textStyle?.color);
    });

    it('gives every series a distinct dash and symbol in forced-colors mode', async () => {
      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
          ({
            matches: query === '(forced-colors: active)',
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }) as unknown as MediaQueryList
      );
      fixture.componentRef.setInput('config', { xField: 'month', yField: 'revenue', seriesField: 'region' });
      fixture.componentRef.setInput('data', [
        { month: 'jan', revenue: 10, region: 'north' },
        { month: 'jan', revenue: 15, region: 'south' },
        { month: 'jan', revenue: 20, region: 'west' },
      ]);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      component['renderChart']();
      const series = optionAt().series ?? [];
      expect(series).toHaveLength(3);
      expect(new Set(series.map((item) => JSON.stringify(item.lineStyle?.type))).size).toBe(series.length);
      expect(new Set(series.map((item) => item.symbol)).size).toBe(series.length);
      expect(series.every((item) => item.itemStyle?.decal?.symbol)).toBe(true);
      expect(optionAt().aria?.decal?.show).toBe(true);
    });

    it('reads the palette tokens from the stylesheet and converts oklch values for ECharts', async () => {
      const style = document.createElement('style');
      style.dataset['chartTestStyle'] = '';
      style.textContent = `
        .dcf-palette-dark {
          --dcf-text-color: oklch(100% 0 0);
          --dcf-background-color: oklch(15% 0 0);
          --dcf-border-color: oklch(35% 0 0);
          --dcf-color-primary: oklch(90% 0.05 300);
          --dcf-color-secondary: oklch(90% 0.05 240);
          --dcf-color-tertiary: oklch(90% 0.05 180);
          --dcf-color-danger: oklch(90% 0.05 30);
          --dcf-color-warning: oklch(95% 0 0);
        }
      `;
      document.head.append(style);
      await TestBed.inject(NgxMediaService).setColorScheme('dark');
      fixture.detectChanges();
      component['renderChart']();
      expect(optionAt().textStyle?.color).toBe('#ffffff');
      expect(optionAt().backgroundColor).toBe('#0b0b0b');
      expect(optionAt().color?.[0]).toBe('#e3d7fb');
      expect(optionAt().color?.every((color) => /^#[\da-f]{6}$/i.test(color))).toBe(true);
      expect(optionAt().xAxis?.splitLine?.lineStyle?.color).not.toBe(optionAt().textStyle?.color);
    });

    it('keeps decal patterns at 3:1 against the series colour in dark mode', async () => {
      const style = document.createElement('style');
      style.dataset['chartTestStyle'] = '';
      style.textContent = `
        .dcf-palette-dark {
          --dcf-background-color: #111827;
          --dcf-color-primary: #5b2ecc;
          --dcf-color-secondary: #2563eb;
          --dcf-color-tertiary: #0891b2;
          --dcf-color-danger: #eb445a;
          --dcf-color-warning: #ffa420;
        }
      `;
      document.head.append(style);
      await TestBed.inject(NgxMediaService).setColorScheme('dark');
      fixture.detectChanges();
      component['renderChart']();
      const option = optionAt();
      const firstSeries = option.series?.[0];
      expect(firstSeries?.itemStyle?.decal?.color).toBe('#111827');
      expect(contrastRatio(firstSeries?.itemStyle?.decal?.color ?? '', option.color?.[0] ?? '')).toBeGreaterThanOrEqual(
        3
      );
    });

    it('gives pie slices distinguishable colours and patterns in dark and forced-colors mode', async () => {
      const style = document.createElement('style');
      style.dataset['chartTestStyle'] = '';
      style.textContent = `
        .dcf-palette-dark {
          --dcf-background-color: #111827;
          --dcf-color-primary: #5b2ecc;
          --dcf-color-secondary: #2563eb;
          --dcf-color-tertiary: #0891b2;
          --dcf-color-danger: #eb445a;
          --dcf-color-warning: #ffa420;
        }
      `;
      document.head.append(style);
      await TestBed.inject(NgxMediaService).setColorScheme('dark');
      const pieFixture = TestBed.createComponent(DcfPieChartComponent);
      pieFixture.componentRef.setInput('operation', OperationKeys.READ);
      pieFixture.componentRef.setInput('config', { nameField: 'name', valueField: 'value' });
      pieFixture.componentRef.setInput('data', [
        { name: 'North', value: 10 },
        { name: 'South', value: 20 },
        { name: 'West', value: 30 },
      ]);
      pieFixture.detectChanges();
      await pieFixture.whenStable();
      await vi.waitFor(() => expect(pieFixture.componentInstance['chartRows']()).toHaveLength(3));
      pieFixture.componentInstance['renderChart']();
      const darkSlices = (optionAt().series?.[0].data ?? []) as IRenderedSlice[];
      const darkColors = darkSlices.map((slice) => slice.itemStyle?.color ?? '');
      const darkDecals = darkSlices.map((slice) => slice.itemStyle?.decal);
      expect(new Set(darkColors).size).toBe(3);
      expect(darkColors.every((color) => contrastRatio(color, '#111827') >= 3)).toBe(true);
      expect(new Set(darkDecals.map((decal) => decal?.symbol)).size).toBe(3);
      expect(new Set(darkDecals.map((decal) => JSON.stringify(decal?.dashArrayX))).size).toBe(3);
      expect(darkDecals.every((decal) => decal?.color === '#111827')).toBe(true);

      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
          ({
            matches: query === '(forced-colors: active)',
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }) as unknown as MediaQueryList
      );
      pieFixture.componentInstance['renderChart']();
      const forcedSlices = (optionAt().series?.[0].data ?? []) as IRenderedSlice[];
      expect(forcedSlices.every((slice) => slice.itemStyle?.color === 'CanvasText')).toBe(true);
      expect(new Set(forcedSlices.map((slice) => slice.itemStyle?.decal?.symbol)).size).toBe(3);
      expect(new Set(forcedSlices.map((slice) => JSON.stringify(slice.itemStyle?.decal?.dashArrayX))).size).toBe(3);
      expect(forcedSlices.every((slice) => slice.itemStyle?.decal?.color === 'Canvas')).toBe(true);
      pieFixture.destroy();
    });

    it('draws the grid with a system colour distinct from text and series in forced-colors mode', () => {
      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
          ({
            matches: query === '(forced-colors: active)',
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }) as unknown as MediaQueryList
      );
      component['renderChart']();
      const option = optionAt();
      const grid = option.xAxis?.splitLine?.lineStyle?.color;
      expect(grid).toBe('GrayText');
      expect(grid).not.toBe(option.textStyle?.color);
      expect(option.color?.includes(grid ?? '')).toBe(false);
    });

    it('proves neighbour distinguishability beyond dash and converts oklch tokens to valid colours', async () => {
      const style = document.createElement('style');
      style.dataset['chartTestStyle'] = '';
      style.textContent = `
        .dcf-palette-dark {
          --dcf-background-color: #111827;
          --dcf-color-primary: oklch(90% 0.05 300);
          --dcf-color-secondary: #2563eb;
          --dcf-color-tertiary: #0891b2;
          --dcf-color-danger: #eb445a;
          --dcf-color-warning: #ffa420;
        }
      `;
      document.head.append(style);
      fixture.componentRef.setInput('config', { xField: 'month', yField: 'revenue', seriesField: 'region' });
      fixture.componentRef.setInput('data', [
        { month: 'jan', revenue: 10, region: 'north' },
        { month: 'jan', revenue: 15, region: 'south' },
        { month: 'jan', revenue: 20, region: 'west' },
      ]);
      await TestBed.inject(NgxMediaService).setColorScheme('dark');
      fixture.detectChanges();
      await fixture.whenStable();
      component['renderChart']();
      const series = optionAt().series ?? [];
      const colors = optionAt().color ?? [];
      expect(colors[0]).toBe('#e3d7fb');
      expect(colors.every((color) => /^#[\da-f]{6}$/i.test(color))).toBe(true);
      const rgbDistance = (left: string, right: string): number => {
        const channels = (color: string): number[] =>
          (color.match(/[\da-f]{2}/gi) ?? []).map((part) => Number.parseInt(part, 16));
        const a = channels(left);
        const b = channels(right);
        return Math.hypot((a[0] ?? 0) - (b[0] ?? 0), (a[1] ?? 0) - (b[1] ?? 0), (a[2] ?? 0) - (b[2] ?? 0));
      };
      for (let index = 1; index < series.length; index += 1) {
        expect(rgbDistance(colors[index - 1] ?? '', colors[index] ?? '')).toBeGreaterThan(60);
        expect(series[index - 1].symbol).not.toBe(series[index].symbol);
        expect(JSON.stringify(series[index - 1].lineStyle?.type)).not.toBe(
          JSON.stringify(series[index].lineStyle?.type)
        );
      }
    });
  });

  describe('lib components', () => {
    it('renders ngx-decaf-empty-state when a load returns no row', async () => {
      fixture.componentRef.setInput('data', []);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      const emptyState = fixture.nativeElement.querySelector('ngx-decaf-empty-state') as HTMLElement;
      expect(emptyState).toBeTruthy();
      expect(emptyState.querySelector('ngx-decaf-card-title')?.textContent?.trim()).toBe('Translated empty chart');
    });
  });

  it('receives the dark palette class from NgxMediaService and renders again with the palette text and axis colours', async () => {
    const media = TestBed.inject(NgxMediaService);
    const host = fixture.nativeElement as HTMLElement;
    const before = chartMock.setOption.mock.calls.length;
    await media.setColorScheme('dark');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    expect(chartMock.setOption.mock.calls.length).toBeGreaterThan(before);
    expect(optionAt().textStyle?.color).toBe('var(--dcf-color-gray-9)');
    expect(optionAt().xAxis?.axisLabel?.color).toBe('var(--dcf-color-gray-9)');
    expect(optionAt().xAxis?.splitLine?.lineStyle?.color).toBe('var(--dcf-color-gray-2)');
    expect(optionAt().xAxis?.splitLine?.lineStyle?.color).not.toBe(optionAt().textStyle?.color);
  });

  it('ignores the media service color scheme when enableDarkMode is false', async () => {
    const media = TestBed.inject(NgxMediaService);
    (fixture.nativeElement as HTMLElement).style.setProperty('--dcf-text-color', '#222222');
    fixture.componentRef.setInput('enableDarkMode', false);
    await media.setColorScheme('dark');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).classList.contains('dcf-palette-dark')).toBe(false);
    expect(optionAt().textStyle?.color).toBe('#222222');
  });

  it('renders every theme slot', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expectSlotRendered(root, chartTheme.root, 'root slot');
    expectSlotRendered(root, chartTheme.form, 'form slot');
    expectSlotRendered(root, chartTheme.canvas, 'canvas slot');
    expectSlotRendered(root, chartTheme.tableWrapper, 'table wrapper slot');
    expectSlotRendered(root, chartTheme.table, 'table slot');
    expectSlotRendered(root, chartTheme.caption, 'caption slot');
    fixture.componentRef.setInput('data', []);
    fixture.detectChanges();
    await fixture.whenStable();
    await vi.waitFor(() => expect(fixture.nativeElement.querySelector('.dcf-chart__empty')).toBeTruthy());
    expectSlotRendered(root, chartTheme.emptyText, 'empty text slot');
  });

  it('keeps the upstream legend selection enabled', () => {
    expect(optionAt().legend?.selectedMode).toBe(true);
  });

  describe('accessibility contract', () => {
    it('names the img canvas and resolves every id reference', () => {
      const canvas = fixture.nativeElement.querySelector('[role="img"]') as HTMLElement;
      expect(canvas.getAttribute('aria-label')?.trim()).toBeTruthy();
      const host = fixture.nativeElement as HTMLElement;
      const ids = new Set(Array.from(host.querySelectorAll<HTMLElement>('[id]')).map((element) => element.id));
      for (const element of Array.from(host.querySelectorAll<HTMLElement>('*'))) {
        for (const attribute of ['for', 'aria-describedby', 'aria-labelledby', 'aria-controls', 'aria-details']) {
          const value = element.getAttribute(attribute);
          if (value) for (const id of value.split(/\s+/)) expect(ids.has(id), `${attribute}=${id}`).toBe(true);
        }
      }
    });

    it('gives the table a caption and column headers with scope col', async () => {
      await vi.waitFor(() => expect(component['chartRows']().length).toBeGreaterThan(0));
      fixture.detectChanges();
      const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
      expect(table.caption?.textContent?.trim()).toBe('Sales');
      expect(Array.from(table.querySelectorAll('th')).every((header) => header.getAttribute('scope') === 'col')).toBe(
        true
      );
    });

    it('disables chart animation under prefers-reduced-motion', () => {
      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
          ({
            matches: query === '(prefers-reduced-motion: reduce)',
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }) as unknown as MediaQueryList
      );
      component['renderChart']();
      expect(optionAt().animation).toBe(false);
    });

    it('keeps chart animation on without the reduced-motion preference', () => {
      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
          ({
            matches: false,
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }) as unknown as MediaQueryList
      );
      component['renderChart']();
      expect(optionAt().animation).toBe(true);
    });

    it('uses system colors for chart text and graphics in forced-colors mode', () => {
      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
          ({
            matches: query === '(forced-colors: active)',
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }) as unknown as MediaQueryList
      );
      component['renderChart']();
      expect(optionAt().backgroundColor).toBe('Canvas');
      expect(optionAt().textStyle?.color).toBe('CanvasText');
      expect(optionAt().color?.every((color) => color === 'CanvasText')).toBe(true);
      expect(optionAt().xAxis?.axisLabel?.color).toBe('CanvasText');
    });

    it('keeps palette text and graphics at accessible contrast in light and dark mode', async () => {
      expect(contrastRatio('#111827', '#ffffff')).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio('#ffffff', '#111827')).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio('#4c25b8', '#ffffff')).toBeGreaterThanOrEqual(3);
      expect(contrastRatio('#f0eaff', '#111827')).toBeGreaterThanOrEqual(3);
      const media = TestBed.inject(NgxMediaService);
      await media.setColorScheme('dark');
      fixture.detectChanges();
      await fixture.whenStable();
      expect(optionAt().color?.every((color) => contrastRatio(color, '#111827') >= 3)).toBe(true);
    });
  });
});

describe('DcfChartComponent lazy ECharts', () => {
  type EChartsModule = typeof import('echarts');
  let fixture: ComponentFixture<DcfLineChartComponent>;
  let component: DcfLineChartComponent;
  let resolveLoad: () => void;
  let rejectLoad: (reason: unknown) => void;
  let load: Mock;
  let errors: unknown[];

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.mocked(echarts.init).mockReturnValue(chartMock as never);
    TestBed.configureTestingModule({
      imports: [
        DcfLineChartComponent,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeLoader } }),
      ],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    });
    await TestBed.compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
    fixture = TestBed.createComponent(DcfLineChartComponent);
    component = fixture.componentInstance;
    load = vi.fn(
      () =>
        new Promise<EChartsModule>((resolve, reject) => {
          resolveLoad = () => resolve(echarts);
          rejectLoad = reject;
        })
    );
    component['importEcharts'] = load;
    errors = [];
    component.chartErrorEvent.subscribe((error) => errors.push(error));
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('config', { title: 'Sales', xField: 'month', yField: 'revenue' });
    fixture.componentRef.setInput('data', salesRows);
    fixture.detectChanges();
    await vi.waitFor(() => expect(component['chartRows']()).toHaveLength(2));
  });

  afterEach(() => {
    vi.mocked(echarts.init).mockReset();
  });

  it('creates one instance with the last inputs when they change while the library loads', async () => {
    fixture.componentRef.setInput('data', [{ month: 'mar', revenue: 30 }]);
    fixture.componentRef.setInput('config', { title: 'Later', xField: 'month', yField: 'revenue' });
    fixture.detectChanges();
    await vi.waitFor(() => expect(component['chartRows']()).toHaveLength(1));
    expect(echarts.init).not.toHaveBeenCalled();

    resolveLoad();
    await fixture.whenStable();

    expect(load).toHaveBeenCalledTimes(1);
    expect(echarts.init).toHaveBeenCalledTimes(1);
    expect(chartMock.setOption).toHaveBeenCalledTimes(1);
    expect(optionAt().xAxis?.data).toEqual(['mar']);
    expect(optionAt().title?.text).toBe('Later');
  });

  it('creates no instance when destroyed while the library loads', async () => {
    fixture.destroy();
    resolveLoad();
    await fixture.whenStable();

    expect(echarts.init).not.toHaveBeenCalled();
    expect(errors).toEqual([]);
  });

  it('shows the load error when the import fails and retries on the next render', async () => {
    const failure = new Error('missing echarts');
    rejectLoad(failure);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(errors).toEqual([failure]);
    expect(component.statusKey()).toBe('component.chart.load_error');
    expect(fixture.nativeElement.querySelector('.dcf-chart__empty')).toBeTruthy();

    component['importEcharts'] = () => Promise.resolve(echarts);
    fixture.componentRef.setInput('config', { title: 'Again', xField: 'month', yField: 'revenue' });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(echarts.init).toHaveBeenCalledTimes(1);
    expect(component.statusKey()).toBe('');
    expect(fixture.nativeElement.querySelector('.dcf-chart__empty')).toBeNull();
  });
});
