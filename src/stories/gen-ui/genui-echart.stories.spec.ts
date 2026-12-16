import { GenuiEchartComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  DarkMode,
  Default,
  Dispose,
  Error as ErrorStory,
  Options,
  Presets,
} from './genui-echart.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-echart.stories — Storybook contract', () => {
  it('exposes the Gen UI/Echart meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Echart');
    expect(stories.component).toBe(GenuiEchartComponent);
    expect(Default).toBeDefined();
    expect(Presets).toBeDefined();
    expect(Options).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Dispose).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default preset node args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.node.type).toBe('echart');
    expect(metaArgs.node.preset).toBe('bar');
    expect(metaArgs.node.data).toHaveLength(4);
    expect(metaArgs.state).toBeNull();
  });

  it('wires the per-story args, the Default play and disposal', () => {
    expect(argsOf(Options).node.option.series[0].type).toBe('line');
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect(typeof (Presets as any).render).toBe('function');
    expect(typeof (Dispose as any).render).toBe('function');
    expect(typeof (Dispose as any).play).toBe('function');
    expect(typeof (Default as any).play).toBe('function');
  });
});
