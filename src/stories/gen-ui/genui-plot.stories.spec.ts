import { GenuiPlotComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  Axes,
  DarkMode,
  Default,
  Empty,
  Failure,
  LongLabels,
  Params,
  SeriesKinds,
} from './genui-plot.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-plot.stories — Storybook contract', () => {
  it('exposes the Gen UI/Plot meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Plot');
    expect(stories.component).toBe(GenuiPlotComponent);
    expect(Default).toBeDefined();
    expect(SeriesKinds).toBeDefined();
    expect(Axes).toBeDefined();
    expect(Params).toBeDefined();
    expect(LongLabels).toBeDefined();
    expect(Empty).toBeDefined();
    expect(Failure).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default plot node args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.node.type).toBe('plot');
    expect(metaArgs.node.title).toBe('Waveforms');
    expect(metaArgs.node.series).toHaveLength(3);
    expect(metaArgs.node.series.map((entry: { kind: string }) => entry.kind)).toEqual(['line', 'area', 'scatter']);
  });

  it('wires the per-story axes, params, fallback states and gallery', () => {
    expect(argsOf(Axes).node).toMatchObject({ xMin: -3, xMax: 3, yMin: 0, yMax: 9 });
    expect(argsOf(Params).node.series[0].params).toEqual([{ name: 'a', value: 2, min: 0, max: 4, step: 0.5 }]);
    expect(argsOf(LongLabels).node.series).toHaveLength(2);
    expect(argsOf(Empty).node.series).toEqual([]);
    expect(argsOf(Failure).node.series[0].expr).toBe('sin(');
    expect(typeof (Default as any).play).toBe('function');
    expect(typeof (SeriesKinds as any).render).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
