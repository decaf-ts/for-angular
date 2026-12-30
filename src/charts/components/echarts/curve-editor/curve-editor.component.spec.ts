import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { CurvePoint, curveToLatex } from './curve-interpolation';
import { DcfCurveEditorComponent, CurveEditorPointEvent } from './curve-editor.component';
import { curveEditorTheme } from './theme';
import type { CurveEditorColorChain } from './theme';
import { AngularEngineKeys, NgxMediaService, WindowColorSchemes } from '@decaf-ts/for-angular';

let chartReady = false;

const chartMock = {
  setOption: vi.fn((_option: unknown, _opts?: unknown) => {
    chartReady = true;
  }),
  resize: vi.fn(() => {
    chartReady = false;
  }),
  dispose: vi.fn(),
  convertToPixel: vi.fn((_finder: unknown, point: [number, number]) =>
    chartReady ? [37 + point[0] * 100, 200 - point[1] * 100] : [Number.NaN, Number.NaN]
  ),
  convertFromPixel: vi.fn((_finder: unknown, pixel: [number, number]) => pixel),
};

describe('DcfCurveEditorComponent', () => {
  let component: DcfCurveEditorComponent;
  let fixture: ComponentFixture<DcfCurveEditorComponent>;

  beforeEach(async () => {
    vi.clearAllMocks();
    chartReady = false;
    TestBed.configureTestingModule({
      imports: [DcfCurveEditorComponent, TranslateModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfCurveEditorComponent);
    component = fixture.componentInstance;
    component['createChart'] = () => chartMock as unknown as ReturnType<DcfCurveEditorComponent['createChart']>;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create and initialize the ECharts instance', () => {
    expect(component).toBeTruthy();
    expect(chartMock.setOption).toHaveBeenCalled();
  });

  it('is registered under the selector ngx-decaf-curve-editor with an elementClass', () => {
    const root = fixture.nativeElement.querySelector('[class]') as HTMLElement;
    expect(root.classList).toContain('dcf-curve-editor');
    expect(component.elementClass).toContain('dcf-curve-editor');
  });

  it('should render the line series and control points', () => {
    component.setPoints([
      { x: 0, y: 0 },
      { x: 0.5, y: 0.5 },
      { x: 1, y: 1 },
    ]);
    fixture.detectChanges();

    expect(chartMock.setOption).toHaveBeenCalled();
    const option = chartMock.setOption.mock.calls[chartMock.setOption.mock.calls.length - 1][0] as {
      series: { data: number[][] }[];
      graphic: unknown[];
    };
    expect(option.series[0].data.length).toBeGreaterThan(2);
    expect(option.graphic).toHaveLength(3);
  });

  it('positions first-render handles after chart layout and recalculates them after resize', async () => {
    fixture.destroy();
    chartReady = false;
    fixture = TestBed.createComponent(DcfCurveEditorComponent);
    component = fixture.componentInstance;
    component.points.set([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    component['createChart'] = () => chartMock as unknown as ReturnType<DcfCurveEditorComponent['createChart']>;
    const curves: CurvePoint[][] = [];
    component.curveChangedEvent.subscribe((curve) => curves.push(curve));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(curves).toHaveLength(1);

    const optionAtFirstPaint = chartMock.setOption.mock.calls.at(-1)?.[0] as {
      graphic: { position: number[] }[];
    };
    expect(optionAtFirstPaint.graphic.map(({ position }) => position)).toEqual([
      [37, 200],
      [137, 100],
    ]);

    const callsBeforeResize = chartMock.setOption.mock.calls.length;
    component.resize();
    const optionAfterResize = chartMock.setOption.mock.calls.at(-1)?.[0] as {
      graphic: { position: number[] }[];
    };
    expect(chartMock.setOption.mock.calls.length).toBeGreaterThan(callsBeforeResize);
    expect(optionAfterResize.graphic.map(({ position }) => position)).toEqual([
      [37, 200],
      [137, 100],
    ]);
    expect(curves).toHaveLength(1);
  });

  it('emits curveChanged with the 121-point sampled curve on setPoints, addPoint and movePoint', () => {
    const curves: CurvePoint[][] = [];
    component.curveChangedEvent.subscribe((curve) => curves.push(curve));

    component.setPoints([
      { x: 0, y: 0 },
      { x: 0.5, y: 0.5 },
      { x: 1, y: 1 },
    ]);

    expect(curves).toHaveLength(1);
    expect(curves[0]).toHaveLength(121);
    expect(curves[0][0]).toEqual({ x: 0, y: 0 });
    expect(curves[0][120]).toEqual({ x: 1, y: 1 });
    expect(curves[0][60]).toEqual({ x: 0.5, y: 0.5 });

    component.addPoint(0.75, 0.9);
    expect(curves).toHaveLength(2);
    expect(curves[1]).toHaveLength(121);
    expect(curves[1][120]).toEqual({ x: 1, y: 1 });

    component.movePoint(1, 0.5, 0.75);
    expect(curves).toHaveLength(3);
    expect(curves[2]).toHaveLength(121);
    expect(curves[2][60]).toEqual({ x: 0.5, y: 0.75 });
  });

  it('adds a point and emits pointAdded', () => {
    const added: CurvePoint[] = [];
    component.pointAddedEvent.subscribe((point) => added.push(point));

    component.setPoints([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    component.addPoint(0.5, 0.25);

    expect(added).toEqual([{ x: 0.5, y: 0.25 }]);
    expect(component.points()).toEqual([
      { x: 0, y: 0 },
      { x: 0.5, y: 0.25 },
      { x: 1, y: 1 },
    ]);
  });

  it('removes a point and emits pointRemoved', () => {
    const removed: CurvePoint[] = [];
    component.pointRemovedEvent.subscribe((point) => removed.push(point));

    component.setPoints([
      { x: 0, y: 0 },
      { x: 0.5, y: 0.5 },
      { x: 1, y: 1 },
    ]);
    component.removePoint(1);

    expect(removed).toEqual([{ x: 0.5, y: 0.5 }]);
    expect(component.points()).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
  });

  it('moves a point, clamps it to the ranges and emits pointMoved', () => {
    const moved: CurveEditorPointEvent[] = [];
    component.pointMovedEvent.subscribe((event) => moved.push(event));

    component.setPoints([
      { x: 0, y: 0 },
      { x: 0.5, y: 0.5 },
      { x: 1, y: 1 },
    ]);
    component.movePoint(1, 0.75, 2);

    expect(component.points()[1]).toEqual({ x: 0.75, y: 1 });
    expect(moved).toHaveLength(1);
    expect(moved[0].index).toBe(1);
    expect(moved[0].previous).toEqual({ x: 0.5, y: 0.5 });
  });

  it('keeps control points ordered when moving across a neighbour', () => {
    component.setPoints([
      { x: 0, y: 0 },
      { x: 0.5, y: 0.5 },
      { x: 1, y: 1 },
    ]);
    component.movePoint(1, -1, 0.5);

    expect(component.points()[1].x).toBe(0);
  });

  it('samples a formula over the x range into points', async () => {
    component.formula.set('x^2');
    fixture.detectChanges();
    await fixture.whenStable();

    const points = component.points();
    expect(points).toHaveLength(21);
    expect(points[0]).toEqual({ x: 0, y: 0 });
    expect(points[points.length - 1]).toEqual({ x: 1, y: 1 });
  });

  it('regenerates a piecewise formula when points change', () => {
    component.points.set([
      { x: 0, y: 0 },
      { x: 0.5, y: 0.6 },
      { x: 1, y: 1 },
    ]);
    fixture.detectChanges();

    expect(component.formula()).toContain('\\begin{cases}');
  });

  it('emits formulaChanged with the regenerated piecewise formula when points change', () => {
    const formulas: string[] = [];
    component.formulaChangedEvent.subscribe((formula) => formulas.push(formula));

    component.points.set([
      { x: 0, y: 0 },
      { x: 0.5, y: 0.6 },
      { x: 1, y: 1 },
    ]);
    fixture.detectChanges();

    expect(formulas).toHaveLength(1);
    expect(formulas[0]).toContain('\\begin{cases}');
    expect(formulas[0]).toBe(component.formula());
  });

  it('regenerates a formula derived from the points when the interpolation changes and emits it (BUG-23-11-2026-11)', () => {
    const formulas: string[] = [];
    component.formulaChangedEvent.subscribe((formula) => formulas.push(formula));
    component.points.set([
      { x: 0, y: 0 },
      { x: 0.5, y: 0.6 },
      { x: 1, y: 1 },
    ]);
    fixture.detectChanges();
    const monotonic = component.formula();
    expect(monotonic).toContain('^{3}');

    fixture.componentRef.setInput('interpolation', 'linear');
    fixture.detectChanges();

    const linear = curveToLatex(component.points(), 'linear');
    expect(component.formula()).toBe(linear);
    expect(linear).not.toBe(monotonic);
    expect(linear).not.toContain('^{3}');
    expect(formulas).toHaveLength(2);
    expect(formulas[1]).toBe(linear);
    // the control points are not moved by the regeneration
    expect(component.points()).toEqual([
      { x: 0, y: 0 },
      { x: 0.5, y: 0.6 },
      { x: 1, y: 1 },
    ]);
  });

  it('exposes interpolation and render registries as writable signals', () => {
    expect(isSignal(component.interpolation)).toBe(true);
    expect(isSignal(component.handlers)).toBe(true);
    expect(isSignal(component.events)).toBe(true);
    component.interpolation.set('linear');
    expect(component.interpolation()).toBe('linear');
  });

  it('keeps a formula supplied by the caller when the interpolation changes and still re-renders the curve (BUG-23-11-2026-11)', async () => {
    await fixture.whenStable();
    const formulas: string[] = [];
    const curves: CurvePoint[][] = [];
    component.formulaChangedEvent.subscribe((formula) => formulas.push(formula));
    component.curveChangedEvent.subscribe((curve) => curves.push(curve));

    component.formula.set('x^2');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(component.points()).toHaveLength(21);
    const formulaRenderCount = curves.length;
    expect(curves[formulaRenderCount - 1]?.[10]?.y).toBeDefined();

    fixture.componentRef.setInput('interpolation', 'linear');
    fixture.detectChanges();
    await vi.waitFor(() => expect(curves.length).toBeGreaterThan(formulaRenderCount));

    expect(component.formula()).toBe('x^2');
    expect(formulas).toEqual([]);
    expect(curves.length).toBeGreaterThan(formulaRenderCount);
    // between the samples x = 0.05 and x = 0.10 the straight segment gives 0.0075 at x = 10/120,
    // where the monotone cubic through the same samples stays below the true x^2 value
    expect(curves.at(-1)?.[10]?.y).toBeCloseTo(0.0075, 6);
    expect(Math.abs((curves[formulaRenderCount - 1]?.[10]?.y ?? 0) - 0.0075)).toBeGreaterThan(1e-4);
  });

  it('emits formulaChanged after applyFormula', async () => {
    const formulas: string[] = [];
    component.formulaChangedEvent.subscribe((formula) => formulas.push(formula));

    await component.applyFormula('x^2');

    expect(formulas).toEqual(['x^2']);
    expect(component.formula()).toBe('x^2');
    expect(component.points()).toHaveLength(21);
  });

  it('returns an empty array and leaves points unchanged for an invalid formula', async () => {
    component.setPoints([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    const before = component.points();

    expect(await component.formulaToPoints('\\frac{')).toEqual([]);

    await component.applyFormula('\\frac{');
    expect(component.points()).toEqual(before);
  });

  it('caches the compute-engine import promise across concurrent calls and retries after failure', async () => {
    type ComputeEngineModule = typeof import('@cortex-js/compute-engine');
    let resolveLoad!: (mod: ComputeEngineModule) => void;
    let rejectLoad!: (reason?: unknown) => void;

    const failSpy = vi.fn().mockImplementationOnce(
      () =>
        new Promise<ComputeEngineModule>((_resolve, reject) => {
          rejectLoad = reject;
        })
    );
    component['importComputeEngine'] = failSpy;
    component.setPoints([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    const before = component.points();

    const failedFirst = component.applyFormula('x^2');
    const failedConcurrent = component.formulaToPoints('x');
    expect(failSpy).toHaveBeenCalledTimes(1);
    rejectLoad(new Error('network error'));

    await expect(failedFirst).resolves.toBeUndefined();
    await expect(failedConcurrent).resolves.toEqual([]);
    expect(component.points()).toEqual(before);

    const realModule = await import('@cortex-js/compute-engine');
    const retrySpy = vi.fn().mockImplementation(
      () =>
        new Promise<ComputeEngineModule>((resolve) => {
          resolveLoad = resolve;
        })
    );
    component['importComputeEngine'] = retrySpy;

    const first = component.formulaToPoints('x^2');
    const second = component.formulaToPoints('x');
    expect(retrySpy).toHaveBeenCalledTimes(1);
    resolveLoad(realModule);

    const [p1, p2] = await Promise.all([first, second]);
    expect(p1).toHaveLength(21);
    expect(p2).toHaveLength(21);
    expect(p2[10].y).toBeCloseTo(0.5, 6);
  });

  it('drops stale formula results when a drag or newer formula supersedes them during load', async () => {
    type ComputeEngineModule = typeof import('@cortex-js/compute-engine');
    const realModule = await import('@cortex-js/compute-engine');
    let resolveLoad!: (mod: ComputeEngineModule) => void;
    component['importComputeEngine'] = vi.fn(
      () =>
        new Promise<ComputeEngineModule>((resolve) => {
          resolveLoad = resolve;
        })
    );

    const formulas: string[] = [];
    component.formulaChangedEvent.subscribe((formula) => formulas.push(formula));
    component.setPoints([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);

    const pendingFormula = component.applyFormula('x^2');
    // formula, formulaSource and formulaGenerated are updated synchronously before the await.
    expect(component.formula()).toBe('x^2');

    // A point move during load regenerates the formula and updates formulaSource.
    component.movePoint(1, 1, 0.5);
    const draggedPoints = component.points();
    const draggedFormula = component.formula();

    resolveLoad(realModule);
    await pendingFormula;

    expect(component.points()).toEqual(draggedPoints);
    expect(component.formula()).toBe(draggedFormula);
    expect(formulas).not.toContain('x^2');

    // Overlapping applyFormula calls: newest formula wins.
    const first = component.applyFormula('x^2');
    const second = component.applyFormula('x');
    await Promise.all([first, second]);
    expect(component.formula()).toBe('x');
    expect(component.points()[10].y).toBeCloseTo(0.5, 6);
  });

  it('drops formula results if the component is destroyed before the import resolves', async () => {
    type ComputeEngineModule = typeof import('@cortex-js/compute-engine');
    const realModule = await import('@cortex-js/compute-engine');
    let resolveLoad!: (mod: ComputeEngineModule) => void;
    component['importComputeEngine'] = vi.fn(
      () =>
        new Promise<ComputeEngineModule>((resolve) => {
          resolveLoad = resolve;
        })
    );

    const formulas: string[] = [];
    component.formulaChangedEvent.subscribe((formula) => formulas.push(formula));
    component.setPoints([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    const before = component.points();

    const pending = component.applyFormula('x^2');
    fixture.destroy();
    resolveLoad(realModule);
    await pending;

    expect(component.points()).toEqual(before);
    expect(formulas).toEqual([]);
  });

  it('handles empty and single-point lists', () => {
    const curves: CurvePoint[][] = [];
    component.curveChangedEvent.subscribe((curve) => curves.push(curve));

    component.setPoints([]);
    expect(component.points()).toEqual([]);
    expect(curves[curves.length - 1]).toEqual([]);

    component.setPoints([{ x: 0.3, y: 0.4 }]);
    expect(component.points()).toEqual([{ x: 0.3, y: 0.4 }]);
    expect(curves[curves.length - 1]).toHaveLength(1);
    expect(curves[curves.length - 1][0]).toEqual({ x: 0.3, y: 0.4 });
  });

  it('removes the last point down to an empty list', () => {
    const curves: CurvePoint[][] = [];
    const formulas: string[] = [];
    component.curveChangedEvent.subscribe((curve) => curves.push(curve));
    component.formulaChangedEvent.subscribe((formula) => formulas.push(formula));

    component.setPoints([{ x: 0.5, y: 0.5 }]);
    component.removePoint(0);

    expect(component.points()).toEqual([]);
    expect(curves[curves.length - 1]).toEqual([]);
    expect(formulas[formulas.length - 1]).toBe('0');
  });

  it('ignores a move with an out-of-range index', () => {
    const moved: CurveEditorPointEvent[] = [];
    component.pointMovedEvent.subscribe((event) => moved.push(event));

    component.setPoints([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    component.movePoint(5, 0.5, 0.5);

    expect(moved).toEqual([]);
    expect(component.points()).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
  });

  it('pins endpoint x positions and blocks endpoint removal when locked', () => {
    fixture.componentRef.setInput('lockEndpoints', true);
    component.setPoints([
      { x: 0.2, y: 0 },
      { x: 0.5, y: 0.5 },
      { x: 0.8, y: 1 },
    ]);
    fixture.detectChanges();

    expect(component.points()[0].x).toBe(0);
    expect(component.points()[2].x).toBe(1);

    component.removePoint(0);
    expect(component.points()).toHaveLength(3);

    component.movePoint(0, 0.7, 0.25);
    expect(component.points()[0]).toEqual({ x: 0, y: 0.25 });
  });

  it('commits a drag through the chart coordinate conversion', () => {
    const moved: CurveEditorPointEvent[] = [];
    component.pointMovedEvent.subscribe((event) => moved.push(event));

    component.setPoints([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    component.onPointDragEnd(1, 0.5, 0.75);

    expect(chartMock.convertFromPixel).toHaveBeenCalled();
    expect(component.points()[1]).toEqual({ x: 0.5, y: 0.75 });
    expect(moved).toHaveLength(1);
  });

  it('declares palette token chains for every colour channel and palette', () => {
    const chains: Record<string, Readonly<Record<'light' | 'dark', CurveEditorColorChain>>> = {
      curveColor: curveEditorTheme.curveColor,
      handleFill: curveEditorTheme.handleFill,
      handleStroke: curveEditorTheme.handleStroke,
    };
    for (const [channel, palettes] of Object.entries(chains)) {
      for (const palette of ['light', 'dark'] as const) {
        const chain = palettes[palette];
        expect(chain.length, `${channel}.${palette}`).toBeGreaterThan(0);
        expect(
          chain.every((token) => token.startsWith('--dcf-')),
          `${channel}.${palette}`
        ).toBe(true);
      }
    }
    expect(curveEditorTheme.curveColor.light).toEqual(['--dcf-color-primary-shade', '--dcf-color-primary']);
    expect(curveEditorTheme.curveColor.dark).toEqual(['--dcf-color-primary', '--dcf-color-primary-shade']);
    expect(curveEditorTheme.handleFill.light).toEqual(['--dcf-background-color', '--dcf-color-gray-1']);
    expect(curveEditorTheme.handleFill.dark).toEqual(['--dcf-background-color', '--dcf-color-gray-9']);
    expect(curveEditorTheme.handleStroke.light).toEqual(curveEditorTheme.curveColor.light);
    expect(curveEditorTheme.handleStroke.dark).toEqual(curveEditorTheme.curveColor.dark);
  });

  it('paints the curve and handles through the palette token chains', () => {
    component.setPoints([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    fixture.detectChanges();

    expect(curveColorOf(chartMock.setOption.mock.calls.length - 1)).toBe('var(--dcf-color-primary)');
    expect(handleColorsOf(chartMock.setOption.mock.calls.length - 1)).toEqual({
      fill: 'var(--dcf-color-gray-1)',
      stroke: 'var(--dcf-color-primary)',
    });

    const host = fixture.nativeElement as HTMLElement;
    host.style.setProperty('--dcf-color-primary-shade', '#4c25b8');
    host.style.setProperty('--dcf-background-color', '#fefefe');
    component.setPoints([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ]);
    fixture.detectChanges();

    expect(curveColorOf(chartMock.setOption.mock.calls.length - 1)).toBe('#4c25b8');
    expect(handleColorsOf(chartMock.setOption.mock.calls.length - 1)).toEqual({
      fill: '#fefefe',
      stroke: '#4c25b8',
    });
    host.style.removeProperty('--dcf-color-primary-shade');
    host.style.removeProperty('--dcf-background-color');
  });

  it('reacts to the color scheme: toggles the dark palette class and recolors the chart', () => {
    const mediaService = TestBed.inject(NgxMediaService);
    const lightColor = curveColorOf(chartMock.setOption.mock.calls.length - 1);
    expect(lightColor).toBe('var(--dcf-color-primary)');

    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();

    expect(fixture.nativeElement.classList).toContain(AngularEngineKeys.DARK_PALETTE_CLASS);
    expect(curveColorOf(chartMock.setOption.mock.calls.length - 1)).toBe('var(--dcf-color-primary-shade)');
    expect(curveColorOf(chartMock.setOption.mock.calls.length - 1)).not.toBe(lightColor);

    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList).not.toContain(AngularEngineKeys.DARK_PALETTE_CLASS);
    expect(curveColorOf(chartMock.setOption.mock.calls.length - 1)).toBe('var(--dcf-color-primary)');
  });

  it('resizes the chart and disposes it on destroy', () => {
    component.resize();
    expect(chartMock.resize).toHaveBeenCalled();

    component.ngOnDestroy();
    expect(chartMock.dispose).toHaveBeenCalled();
  });

  /**
   * Reads the series line color from the option of the given setOption call.
   * @param {number} callIndex - Index into the recorded setOption calls.
   * @return {string | undefined} The line style color, when recorded.
   */
  function curveColorOf(callIndex: number): string | undefined {
    const call = chartMock.setOption.mock.calls[callIndex];
    if (!call) {
      return undefined;
    }
    const option = call[0] as { series?: { lineStyle?: { color?: string } }[] };
    return option.series?.[0]?.lineStyle?.color;
  }

  /**
   * Reads the fill and stroke colours of the first graphic handle from a setOption call.
   * @param {number} callIndex - Index into the recorded setOption calls.
   * @return {{ fill?: string; stroke?: string }} The handle style, when recorded.
   */
  function handleColorsOf(callIndex: number): { fill?: string; stroke?: string } {
    const call = chartMock.setOption.mock.calls[callIndex];
    if (!call) {
      return {};
    }
    const option = call[0] as { graphic?: { style?: { fill?: string; stroke?: string } }[] };
    return { fill: option.graphic?.[0]?.style?.fill, stroke: option.graphic?.[0]?.style?.stroke };
  }

  describe('lazy ECharts', () => {
    let lazy: DcfCurveEditorComponent;
    let lazyFixture: ComponentFixture<DcfCurveEditorComponent>;
    let resolveLoad: () => void;
    let rejectLoad: (reason: unknown) => void;
    let createChart: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      fixture.destroy();
      vi.clearAllMocks();
      lazyFixture = TestBed.createComponent(DcfCurveEditorComponent);
      lazy = lazyFixture.componentInstance;
      createChart = vi.fn(() => chartMock);
      lazy['createChart'] = createChart as unknown as DcfCurveEditorComponent['createChart'];
      lazy['importEcharts'] = () =>
        new Promise((resolve, reject) => {
          resolveLoad = () => resolve({} as typeof import('echarts'));
          rejectLoad = reject;
        });
      lazyFixture.detectChanges();
    });

    it('creates one instance with the last points when they change while the library loads', async () => {
      lazy.setPoints([{ x: 0, y: 0 }]);
      lazy.setPoints([
        { x: 0, y: 1 },
        { x: 1, y: 0 },
      ]);
      lazy.resize();
      expect(createChart).not.toHaveBeenCalled();

      resolveLoad();
      await lazyFixture.whenStable();

      expect(createChart).toHaveBeenCalledTimes(1);
      const option = chartMock.setOption.mock.calls.at(-1)?.[0] as { graphic: unknown[] };
      expect(option.graphic).toHaveLength(2);
    });

    it('creates no instance when destroyed while the library loads', async () => {
      lazyFixture.destroy();
      resolveLoad();
      await lazyFixture.whenStable();

      expect(createChart).not.toHaveBeenCalled();
    });

    it('stays inert without an unhandled rejection when the import fails', async () => {
      rejectLoad(new Error('missing echarts'));
      await lazyFixture.whenStable();

      lazy.setPoints([{ x: 0, y: 0 }]);
      expect(createChart).not.toHaveBeenCalled();
      expect(chartMock.setOption).not.toHaveBeenCalled();
    });
  });
});
