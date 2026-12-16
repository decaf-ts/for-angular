import { GenuiBlockState, GenuiNodeComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  Container,
  DarkMode,
  Default,
  Fallback,
  Gated,
} from './genui-node.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-node.stories — Storybook contract', () => {
  it('exposes the Gen UI/Node meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Node');
    expect(stories.component).toBe(GenuiNodeComponent);
    expect(Default).toBeDefined();
    expect(Container).toBeDefined();
    expect(Gated).toBeDefined();
    expect(Fallback).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the node, state and depth args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.node.type).toBe('text');
    expect(metaArgs.state).toBeInstanceOf(GenuiBlockState);
    expect(metaArgs.depth).toBe(0);
    expect(typeof (Default as any).play).toBe('function');
  });

  it('wires the container, gated, fallback and dark stories with their plays', () => {
    expect(argsOf(Container).node.type).toBe('card');
    expect(argsOf(Container).node.items.length).toBeGreaterThan(0);
    expect(argsOf(Gated).node.enableWhen).toEqual({ field: 'plan', op: 'eq', value: 'pro' });
    expect(typeof (Gated as any).play).toBe('function');
    expect(argsOf(Fallback).node.type).toBe('unknown-widget');
    expect(typeof (Fallback as any).play).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
