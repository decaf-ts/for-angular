import { GenuiMapComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, { DarkMode, Default, Empty, Selection } from './genui-map.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-map.stories — Storybook contract', () => {
  it('exposes the Gen UI/Map meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Map');
    expect(stories.component).toBe(GenuiMapComponent);
    expect(Default).toBeDefined();
    expect(Selection).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default map node and state args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.node.type).toBe('map');
    expect(metaArgs.node.locations).toHaveLength(3);
    expect(metaArgs.node.routes).toHaveLength(1);
    expect(typeof metaArgs.state.setField).toBe('function');
    expect(typeof metaArgs.state.fields).toBe('function');
  });

  it('wires the per-story state and empty node', () => {
    expect(typeof argsOf(Selection).state.setField).toBe('function');
    expect(argsOf(Selection).state.fields()).toEqual({ route: 'porto' });
    expect(argsOf(Empty).node.type).toBe('map');
    expect(argsOf(Empty).node.locations).toEqual([]);
    expect(typeof (Default as any).play).toBe('function');
  });
});
